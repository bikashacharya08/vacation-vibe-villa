import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { sendBookingNotification, sendBookingConfirmation } from "@/lib/email";
import { sendWhatsAppBookingNotification } from "@/lib/whatsapp";
import {
  getOrCreateProperty,
  nightsBetween,
  isValidDateString,
  isRangeAvailable,
  buildQuote,
  formatDateUTC,
} from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";
import { clientIp, rateLimit } from "@/lib/rate-limit";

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
    const ip = clientIp(request);
    const limited = rateLimit(`booking:${ip}`, 10, 60 * 60 * 1000);
    if (!limited.ok) {
      return withCors(
        errorResponse("Too many booking requests. Please try WhatsApp or wait a bit.", 429),
        origin
      );
    }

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

    const today = formatDateUTC(new Date());
    if (checkIn < today) {
      return withCors(errorResponse("Check-in cannot be in the past", 400), origin);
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

      const quote = buildQuote(property, checkIn, checkOut);
      if ("error" in quote) {
        return withCors(errorResponse(quote.error, 400), origin);
      }

      const available = await isRangeAvailable(checkIn, checkOut);
      if (!available) {
        return withCors(
          errorResponse("Those dates are not available. Please choose different dates or WhatsApp us.", 409),
          origin
        );
      }

      nightlyRate = quote.nightlyRate;
      cleaningFee = quote.cleaningFee;
      currency = quote.currency;
      totalPrice = quote.totalPrice;
    } catch (err) {
      console.error("Booking property/availability error:", err);
      return withCors(errorResponse("Booking service unavailable. Please use WhatsApp.", 503), origin);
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

    return withCors(
      NextResponse.json({ success: true, id: booking.id, status: "pending" }),
      origin
    );
  } catch (err) {
    console.error("Booking API error:", err);
    return withCors(errorResponse("Internal server error", 500), request.headers.get("origin"));
  }
}
