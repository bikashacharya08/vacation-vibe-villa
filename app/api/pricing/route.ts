import { NextRequest, NextResponse } from "next/server";
import { buildQuote, getOrCreateProperty, isRangeAvailable } from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const url = new URL(request.url);
    const checkIn = url.searchParams.get("checkIn") || "";
    const checkOut = url.searchParams.get("checkOut") || "";

    if (!checkIn || !checkOut) {
      return withCors(errorResponse("checkIn and checkOut are required", 400), origin);
    }

    const property = await getOrCreateProperty();
    const quote = buildQuote(property, checkIn, checkOut);
    if ("error" in quote) {
      return withCors(errorResponse(quote.error, 400), origin);
    }

    const available = await isRangeAvailable(checkIn, checkOut);
    return withCors(NextResponse.json({ ...quote, available }), origin);
  } catch (err) {
    console.error("Pricing API error:", err);
    return withCors(errorResponse("Internal server error", 500), request.headers.get("origin"));
  }
}
