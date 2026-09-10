import { NextResponse } from "next/server";

/**
 * Returns a queue depth that changes on every call, so the polling
 * interval on the dashboard is visibly doing something (or visibly not).
 */
export async function GET() {
  const depth = 40 + Math.floor(Math.random() * 25);

  return NextResponse.json({ depth, at: new Date().toISOString() });
}
