"use client";

import { useEffect, useState } from "react";

import type { Member } from "@/lib/team";

type Result = { query: string; members: Member[] };

export default function MembersPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/members?q=${encodeURIComponent(query)}`, {
      signal: controller.signal,
    })
      .then((response) => response.json())
      .then((data: Result) => setResult(data))
      .catch((error: unknown) => {
        // Aborting is expected on every keystroke, so it is not an error.
        if (error instanceof DOMException && error.name === "AbortError") return;
        throw error;
      });

    // Cancelling the in-flight request is what guarantees a slow answer to an
    // old query can never overwrite the answer to the query on screen.
    return () => controller.abort();
  }, [query]);

  // Derived, not stored: we are loading whenever the results on screen belong
  // to a different query than the one in the box. No extra state, no setState
  // in the effect body.
  const loading = result === null || result.query !== query;
  const members = result?.members ?? [];

  return (
    <>
      <h1 className="text-3xl font-semibold">Members</h1>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name, role or email…"
        className="mt-6 w-full rounded-md border border-black/15 bg-transparent px-3 py-2 dark:border-white/20"
      />

      <p className="mt-3 h-5 text-sm text-black/50 dark:text-white/50">
        {loading ? "Searching…" : `${members.length} result(s)`}
      </p>

      <ul className="mt-4 divide-y divide-black/10 dark:divide-white/15">
        {members.map((member) => (
          <li
            key={member.id}
            className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3"
          >
            <span className="font-medium">{member.name}</span>
            <span className="text-sm text-black/50 dark:text-white/50">
              {member.role}
            </span>
            <span className="ms-auto font-mono text-sm tabular-nums">
              {member.openTickets} open
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
