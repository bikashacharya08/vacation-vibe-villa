import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { getAdminId } from "@/lib/auth";
import { getOrCreateProperty } from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  const property = await getOrCreateProperty();
  return withCors(NextResponse.json(property), origin);
}

const patchSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  nightlyRate: z.number().min(0).max(10_000_000).optional(),
  cleaningFee: z.number().min(0).max(10_000_000).optional(),
  currency: z.string().min(3).max(3).optional(),
  maxGuests: z.number().int().min(1).max(20).optional(),
  minStay: z.number().int().min(1).max(30).optional(),
  bankName: z.string().max(200).optional(),
  bankAccountName: z.string().max(200).optional(),
  bankAccountNumber: z.string().max(100).optional(),
  bankBranch: z.string().max(200).optional(),
  bankSwift: z.string().max(50).optional(),
  paymentInstructions: z.string().max(2000).optional(),
});

export async function PATCH(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return withCors(
        errorResponse(
          "Validation failed: " + parsed.error.issues.map((e) => e.message).join(", "),
          400
        ),
        origin
      );
    }

    const existing = await getOrCreateProperty();
    const property = await withDb((prisma) =>
      prisma.property.update({
        where: { id: existing.id },
        data: parsed.data,
      })
    );

    return withCors(NextResponse.json(property), origin);
  } catch (err) {
    console.error("Property API error:", err);
    return withCors(errorResponse("Internal server error", 500), origin);
  }
}
