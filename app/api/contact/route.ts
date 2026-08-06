import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withDb } from "@/lib/prisma";
import { sendContactNotification } from "@/lib/email";
import { errorResponse, corsResponse, withCors } from "@/lib/api-utils";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  message: z.string().min(1).max(5000),
});

export async function OPTIONS(request: NextRequest) {
  return corsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const ip = clientIp(request);
    const limited = rateLimit(`contact:${ip}`, 8, 60 * 60 * 1000);
    if (!limited.ok) {
      return withCors(
        errorResponse("Too many messages. Please try again later or use WhatsApp.", 429),
        origin
      );
    }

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

    await withDb((prisma) => prisma.message.create({ data: parsed.data }));

    try {
      await sendContactNotification(parsed.data);
    } catch (err) {
      console.error("Failed to send contact email:", err);
    }

    return withCors(NextResponse.json({ success: true }), origin);
  } catch (err) {
    console.error("Contact API error:", err);
    return withCors(errorResponse("Internal server error", 500), request.headers.get("origin"));
  }
}
