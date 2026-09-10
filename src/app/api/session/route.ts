import { NextResponse } from "next/server";

/** Mimics an auth provider that takes a moment to answer. */
export async function GET() {
  await new Promise((resolve) => setTimeout(resolve, 900));

  return NextResponse.json({
    user: { name: "Maria", email: "maria@example.com", plan: "Team" },
  });
}
