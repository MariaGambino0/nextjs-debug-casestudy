"use client";

import { useEffect, useState } from "react";

import type { Member } from "@/lib/team";

export default function MembersPage() {
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetch(`/api/members?q=${encodeURIComponent(query)}`)
      .then((response) => response.json())
      .then((data: { members: Member[] }) => {
        setMembers(data.members);
        setLoading(false);
      });
  }, [query]);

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
