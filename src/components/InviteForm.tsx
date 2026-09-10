"use client";

import { useState } from "react";

/**
 * Holds local state, so it has to be a Client Component. Without the
 * "use client" directive above, `next build` fails outright.
 */
export function InviteForm() {
  const [email, setEmail] = useState("");
  const [invited, setInvited] = useState<string[]>([]);

  function invite(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setInvited((list) => [...list, trimmed]);
    setEmail("");
  }

  return (
    <div className="rounded-xl border border-black/10 p-5 dark:border-white/15">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-black/50 dark:text-white/50">
        Invite a teammate
      </h2>

      <form onSubmit={invite} className="mt-3 flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@company.com"
          className="min-w-0 flex-1 rounded-md border border-black/15 bg-transparent px-3 py-2 dark:border-white/20"
        />
        <button
          type="submit"
          className="rounded-md bg-foreground px-4 py-2 text-background"
        >
          Invite
        </button>
      </form>

      {invited.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-black/60 dark:text-white/60">
          {invited.map((address) => (
            <li key={address}>Invitation queued for {address}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
