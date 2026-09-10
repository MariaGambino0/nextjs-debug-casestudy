import { NextResponse } from "next/server";

import { searchMembers } from "@/lib/team";

/**
 * Very short queries are answered slowly on purpose.
 *
 * Typing "ada" fires three requests — "a", "ad", "ada" — and the answer to
 * "a" arrives last. That is what makes the search race condition reproducible
 * on every machine instead of only on slow connections.
 */
function latencyFor(query: string): number {
  return query.length <= 1 ? 1200 : 120;
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";

  await new Promise((resolve) => setTimeout(resolve, latencyFor(query)));

  return NextResponse.json({ query, members: searchMembers(query) });
}
