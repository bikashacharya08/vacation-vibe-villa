import { NextRequest, NextResponse } from "next/server";
import {
  formatDateUTC,
  getBlockingRanges,
  getOrCreateProperty,
  getUnavailableNights,
  isValidDateString,
} from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const url = new URL(request.url);
    const today = formatDateUTC(new Date());
    const from = url.searchParams.get("from") || today;
    const toParam = url.searchParams.get("to");

    const defaultTo = new Date();
    defaultTo.setUTCMonth(defaultTo.getUTCMonth() + 12);
    const to = toParam || formatDateUTC(defaultTo);

    if (!isValidDateString(from) || !isValidDateString(to) || to <= from) {
      return withCors(errorResponse("Invalid date range", 400), origin);
    }

    const [property, ranges, unavailable] = await Promise.all([
      getOrCreateProperty(),
      getBlockingRanges(),
      getUnavailableNights(from, to),
    ]);

    return withCors(
      NextResponse.json({
        from,
        to,
        unavailable,
        ranges,
        property: {
          nightlyRate: property.nightlyRate,
          cleaningFee: property.cleaningFee,
          currency: property.currency,
          maxGuests: property.maxGuests,
          minStay: property.minStay,
          name: property.name,
        },
      }),
      origin
    );
  } catch (err) {
    console.error("Availability API error:", err);
    return withCors(errorResponse("Internal server error", 500), request.headers.get("origin"));
  }
}
