import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { getAdminId } from "@/lib/auth";
import { isValidDateString } from "@/lib/booking";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  const blocks = await withDb((prisma) =>
    prisma.blockedDate.findMany({ orderBy: { startDate: "asc" } })
  );
  return withCors(NextResponse.json(blocks), origin);
}

const postSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().max(500).default(""),
});

export async function POST(request: NextRequest) {
  const adminId = getAdminId(request);
  const origin = request.headers.get("origin");
  if (!adminId) return withCors(errorResponse("Unauthorized", 401), origin);

  try {
    const body = await request.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) return withCors(errorResponse("Invalid request", 400), origin);

    const { startDate, endDate, reason } = parsed.data;
    if (!isValidDateString(startDate) || !isValidDateString(endDate) || endDate <= startDate) {
      return withCors(errorResponse("End date must be after start date", 400), origin);
    }

    const block = await withDb((prisma) =>
      prisma.blockedDate.create({ data: { startDate, endDate, reason } })
    );
    return withCors(NextResponse.json(block), origin);
  } catch (err) {
    console.error("Blocks API error:", err);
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
    if (!id) return withCors(errorResponse("Invalid block ID", 400), origin);

    await withDb((prisma) => prisma.blockedDate.delete({ where: { id } }));
    return withCors(NextResponse.json({ success: true }), origin);
  } catch (err) {
    console.error("Blocks API delete error:", err);
    return withCors(errorResponse("Internal server error", 500), origin);
  }
}
