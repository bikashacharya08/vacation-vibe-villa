import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { sendBookingNotification, sendBookingConfirmation } from "@/lib/email";
import { sendWhatsAppBookingNotification } from "@/lib/whatsapp";
import { getOrCreateProperty, nightsBetween, isValidDateString } from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

const schema = z.object({
  name: z.string().min(1).max(200),
  phone: z.string().min(1).max(50),
  email: z.string().email().max(255).optional().or(z.literal("")),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date"),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date"),
  guests: z.number().int().min(1).max(10),
  message: z.string().max(2000).default(""),
});

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const body = await request.json();

    if (body.website !== undefined && body.website !== "") {
      return withCors(errorResponse("Spam detected", 400), origin);
    }

    const parsed = schema.safeParse({
      ...body,
      email: body.email && body.email !== "guest@direct.booking" ? body.email : undefined,
      guests: typeof body.guests === "string" ? Number(body.guests) : body.guests,
    });

    if (!parsed.success) {
      return withCors(
        errorResponse(
          "Validation failed: " + parsed.error.issues.map((e) => e.message).join(", "),
          400
        ),
        origin
      );
    }

    const { name, phone, checkIn, checkOut, guests, message } = parsed.data;
    const email = parsed.data.email?.trim() || "";

    if (!isValidDateString(checkIn) || !isValidDateString(checkOut)) {
      return withCors(errorResponse("Invalid date format", 400), origin);
    }

    const nights = nightsBetween(checkIn, checkOut);
    if (nights < 1) {
      return withCors(errorResponse("Check-out must be after check-in", 400), origin);
    }

    if (!process.env.DATABASE_URL) {
      return withCors(errorResponse("Booking service unavailable. Please use WhatsApp.", 503), origin);
    }

    let nightlyRate = 0;
    let cleaningFee = 0;
    let totalPrice = 0;
    let currency = "NPR";
    try {
      const property = await getOrCreateProperty();
      if (guests > property.maxGuests) {
        return withCors(errorResponse(`Maximum ${property.maxGuests} guests allowed`, 400), origin);
      }
      nightlyRate = property.nightlyRate;
      cleaningFee = property.cleaningFee;
      currency = property.currency;
      totalPrice = nights * nightlyRate + cleaningFee;
    } catch {
      /* pricing optional for request flow */
    }

    const booking = await withDb((prisma) =>
      prisma.booking.create({
        data: {
          name,
          email: email || "—",
          phone,
          checkIn,
          checkOut,
          guests,
          message: message || "",
          nights,
          nightlyRate,
          cleaningFee,
          totalPrice,
          currency,
          status: "pending",
          paymentStatus: "awaiting_transfer",
          paymentMethod: "bank_transfer",
          source: "website",
        },
      })
    );

    const payload = {
      name,
      email: email || phone,
      phone,
      checkIn,
      checkOut,
      guests,
      message: message || "",
      nights,
      totalPrice,
      currency,
      bookingId: booking.id,
    };

    (async () => {
      try {
        await sendBookingNotification(payload);
      } catch (err) {
        console.error("Owner notification failed:", err);
      }
      if (email) {
        try {
          await sendBookingConfirmation(payload);
        } catch (err) {
          console.error("Guest email failed:", err);
        }
      }
      try {
        await sendWhatsAppBookingNotification({ ...payload, id: booking.id });
      } catch (err) {
        console.error("WhatsApp notification failed:", err);
      }
    })();

    return withCors(NextResponse.json({ success: true, id: booking.id }), origin);
  } catch (err) {
    console.error("Booking API error:", err);
    return withCors(errorResponse("Internal server error", 500), request.headers.get("origin"));
  }
}
