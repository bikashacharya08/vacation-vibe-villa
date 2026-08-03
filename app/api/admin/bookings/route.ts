import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { getAdminId } from "@/lib/auth";
import { sendBookingStatusEmail } from "@/lib/email";
import { isRangeAvailable, nightsBetween, getOrCreateProperty } from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  const adminId = getAdminId(request);
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), request.headers.get("origin"));

  const bookings = await withDb((prisma) => prisma.booking.findMany({ orderBy: { createdAt: "desc" } }));
  return withCors(NextResponse.json(bookings), request.headers.get("origin"));
}

const patchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["pending", "confirmed", "cancelled"]).optional(),
  paymentStatus: z.enum(["awaiting_transfer", "paid", "waived", "refunded"]).optional(),
});

const createSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(255),
  phone: z.string().min(1).max(50).default(""),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guests: z.number().int().min(1).max(20),
  message: z.string().max(2000).default(""),
  status: z.enum(["pending", "confirmed", "cancelled"]).default("confirmed"),
  paymentStatus: z.enum(["awaiting_transfer", "paid", "waived", "refunded"]).default("awaiting_transfer"),
  totalPrice: z.number().min(0).optional(),
});

export async function POST(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return withCors(errorResponse("Invalid request", 400), origin);

    const available = await isRangeAvailable(parsed.data.checkIn, parsed.data.checkOut);
    if (!available && parsed.data.status !== "cancelled") {
      return withCors(errorResponse("Dates overlap an existing booking or block", 409), origin);
    }

    const property = await getOrCreateProperty();
    const nights = nightsBetween(parsed.data.checkIn, parsed.data.checkOut);
    if (nights < 1) return withCors(errorResponse("Check-out must be after check-in", 400), origin);

    const totalPrice =
      parsed.data.totalPrice ?? nights * property.nightlyRate + property.cleaningFee;

    const booking = await withDb((prisma) =>
      prisma.booking.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone || "—",
          checkIn: parsed.data.checkIn,
          checkOut: parsed.data.checkOut,
          guests: parsed.data.guests,
          message: parsed.data.message,
          nights,
          nightlyRate: property.nightlyRate,
          cleaningFee: property.cleaningFee,
          totalPrice,
          currency: property.currency,
          status: parsed.data.status,
          paymentStatus: parsed.data.paymentStatus,
          paymentMethod: "bank_transfer",
          source: "admin",
        },
      })
    );

    return withCors(NextResponse.json(booking), origin);
  } catch (err) {
    console.error("Bookings API create error:", err);
    return withCors(errorResponse("Internal server error", 500), origin);
  }
}

export async function PATCH(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return withCors(errorResponse("Invalid request", 400), origin);

    const data: { status?: string; paymentStatus?: string } = {};
    if (parsed.data.status) data.status = parsed.data.status;
    if (parsed.data.paymentStatus) data.paymentStatus = parsed.data.paymentStatus;

    if (Object.keys(data).length === 0) {
      return withCors(errorResponse("Nothing to update", 400), origin);
    }

    if (parsed.data.status === "confirmed") {
      const existing = await withDb((prisma) =>
        prisma.booking.findUnique({ where: { id: parsed.data.id } })
      );
      if (existing) {
        const available = await isRangeAvailable(
          existing.checkIn,
          existing.checkOut,
          existing.id
        );
        if (!available) {
          return withCors(
            errorResponse("Cannot confirm — dates overlap another booking or block", 409),
            origin
          );
        }
      }
    }

    const booking = await withDb((prisma) =>
      prisma.booking.update({
        where: { id: parsed.data.id },
        data,
      })
    );

    if (
      booking.email &&
      parsed.data.status &&
      (parsed.data.status === "confirmed" || parsed.data.status === "cancelled")
    ) {
      (async () => {
        try {
          await sendBookingStatusEmail({
            name: booking.name,
            email: booking.email,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
            guests: booking.guests,
            status: parsed.data.status as "confirmed" | "cancelled",
            totalPrice: booking.totalPrice,
            currency: booking.currency,
            nights: booking.nights,
          });
        } catch (err) {
          console.error("Failed to send booking status email:", err);
        }
      })();
    }

    return withCors(NextResponse.json(booking), origin);
  } catch (err) {
    console.error("Bookings API error:", err);
    return withCors(errorResponse("Internal server error", 500), origin);
  }
}

export async function DELETE(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  try {
    const url = new URL(request.url);
    const id = parseInt(url.searchParams.get("id") || "", 10);
    if (!id) return withCors(errorResponse("Invalid booking ID", 400), origin);

    await withDb((prisma) => prisma.booking.delete({ where: { id } }));
    return withCors(NextResponse.json({ success: true }), origin);
  } catch (err) {
    console.error("Bookings API delete error:", err);
    return withCors(errorResponse("Internal server error", 500), origin);
  }
}
