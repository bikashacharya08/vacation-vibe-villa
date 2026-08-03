import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { sendBookingNotification, sendBookingConfirmation } from "@/lib/email";
import { sendWhatsAppBookingNotification } from "@/lib/whatsapp";
import {
  buildQuote,
  getOrCreateProperty,
  isRangeAvailable,
} from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

const schema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(255),
  phone: z.string().min(1).max(50),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date format"),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date format"),
  guests: z.number().int().min(1),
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

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return withCors(
        errorResponse(
          "Validation failed: " + parsed.error.issues.map((e) => e.message).join(", "),
          400
        ),
        origin
      );
    }

    if (!process.env.DATABASE_URL) {
      console.error("DATABASE_URL is not configured");
      return withCors(errorResponse("Booking service is unavailable. Please try again later.", 503), origin);
    }

    const property = await getOrCreateProperty();

    if (parsed.data.guests > property.maxGuests) {
      return withCors(
        errorResponse(`Maximum ${property.maxGuests} guests allowed`, 400),
        origin
      );
    }

    const quote = buildQuote(property, parsed.data.checkIn, parsed.data.checkOut);
    if ("error" in quote) {
      return withCors(errorResponse(quote.error, 400), origin);
    }

    const available = await isRangeAvailable(parsed.data.checkIn, parsed.data.checkOut);
    if (!available) {
      return withCors(
        errorResponse("Those dates are not available. Please choose different dates.", 409),
        origin
      );
    }

    const booking = await withDb((prisma) =>
      prisma.booking.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
          checkIn: parsed.data.checkIn,
          checkOut: parsed.data.checkOut,
          guests: parsed.data.guests,
          message: parsed.data.message,
          nights: quote.nights,
          nightlyRate: quote.nightlyRate,
          cleaningFee: quote.cleaningFee,
          totalPrice: quote.totalPrice,
          currency: quote.currency,
          status: "confirmed",
          paymentStatus: "awaiting_transfer",
          paymentMethod: "bank_transfer",
          source: "website",
        },
      })
    );

    const emailPayload = {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      guests: parsed.data.guests,
      message: parsed.data.message,
      nights: quote.nights,
      totalPrice: quote.totalPrice,
      currency: quote.currency,
      nightlyRate: quote.nightlyRate,
      cleaningFee: quote.cleaningFee,
      bankName: property.bankName,
      bankAccountName: property.bankAccountName,
      bankAccountNumber: property.bankAccountNumber,
      bankBranch: property.bankBranch,
      bankSwift: property.bankSwift,
      paymentInstructions: property.paymentInstructions,
      bookingId: booking.id,
    };

    (async () => {
      try {
        await sendBookingNotification(emailPayload);
      } catch (err) {
        console.error("Failed to send owner booking notification:", err);
      }

      try {
        await sendBookingConfirmation(emailPayload);
      } catch (err) {
        console.error("Failed to send guest confirmation email:", err);
      }

      try {
        await sendWhatsAppBookingNotification({ ...emailPayload, id: booking.id });
      } catch (err) {
        console.error("Failed to send WhatsApp notification:", err);
      }
    })();

    return withCors(
      NextResponse.json({
        success: true,
        id: booking.id,
        booking: {
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          guests: booking.guests,
          nights: booking.nights,
          totalPrice: booking.totalPrice,
          currency: booking.currency,
          nightlyRate: booking.nightlyRate,
          cleaningFee: booking.cleaningFee,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
        },
        payment: {
          method: "bank_transfer",
          bankName: property.bankName,
          bankAccountName: property.bankAccountName,
          bankAccountNumber: property.bankAccountNumber,
          bankBranch: property.bankBranch,
          bankSwift: property.bankSwift,
          paymentInstructions: property.paymentInstructions,
          totalPrice: quote.totalPrice,
          currency: quote.currency,
        },
      }),
      origin
    );
  } catch (err) {
    console.error("Booking API error:", err);
    return withCors(errorResponse("Internal server error", 500), request.headers.get("origin"));
  }
}
