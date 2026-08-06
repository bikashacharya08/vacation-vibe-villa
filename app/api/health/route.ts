import { NextResponse } from "next/server";
import { withDb } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const started = Date.now();
  const checks: Record<string, "ok" | "error" | "skipped"> = {
    app: "ok",
    database: "skipped",
  };

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        status: "degraded",
        checks,
        latencyMs: Date.now() - started,
      },
      { status: 503 }
    );
  }

  try {
    await withDb((prisma) => prisma.$queryRaw`SELECT 1`);
    checks.database = "ok";
    return NextResponse.json({
      status: "ok",
      checks,
      latencyMs: Date.now() - started,
    });
  } catch {
    checks.database = "error";
    return NextResponse.json(
      {
        status: "error",
        checks,
        latencyMs: Date.now() - started,
      },
      { status: 503 }
    );
  }
}
