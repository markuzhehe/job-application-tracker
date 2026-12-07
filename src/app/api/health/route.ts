import { NextResponse } from "next/server";

/**
 * Lightweight public health check for deploy diagnosis.
 * Does not touch the database or expose secrets.
 */
export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "job-application-tracker",
    nodeEnv: process.env.NODE_ENV ?? "unknown",
    // Presence flags only — never values.
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    hasAuthSecret: Boolean(
      process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
    ),
    hasAuthUrl: Boolean(process.env.AUTH_URL || process.env.NEXTAUTH_URL),
  });
}
