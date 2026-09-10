"use client";

import { useEffect, useState } from "react";

type Session = {
  user: { name: string; email: string; plan: string };
};

/**
 * `response.json()` returns `any`, so the compiler cannot protect this
 * boundary — we have to. Anything that does not match the expected shape is
 * rejected here instead of blowing up three components later.
 */
function isSession(value: unknown): value is Session {
  if (typeof value !== "object" || value === null) return false;

  const user = (value as { user?: unknown }).user;
  if (typeof user !== "object" || user === null) return false;

  const { name, email, plan } = user as Record<string, unknown>;
  return (
    typeof name === "string" &&
    typeof email === "string" &&
    typeof plan === "string"
  );
}

export default function ProfilePage() {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/session")
      .then((response) => response.json())
      .then((data: unknown) => {
        if (!active) return;

        if (isSession(data)) {
          setSession(data);
        } else {
          setError("The session endpoint returned an unexpected shape.");
        }
      })
      .catch(() => {
        if (active) setError("Could not load the session.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <>
        <h1 className="text-3xl font-semibold">Profile</h1>
        <p className="mt-6 rounded-md border border-amber-500/40 bg-amber-500/10 p-4">
          {error}
        </p>
      </>
    );
  }

  // The session takes ~900ms to arrive. Until it does, `session` is null and
  // reaching into `session.user` would throw. Render a skeleton instead.
  if (!session) {
    return (
      <>
        <h1 className="text-3xl font-semibold">Profile</h1>
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-5 w-48 animate-pulse rounded bg-black/10 dark:bg-white/15" />
          <div className="h-5 w-64 animate-pulse rounded bg-black/10 dark:bg-white/15" />
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Profile</h1>

      <dl className="mt-6 space-y-3">
        <Row label="Name" value={session.user.name} />
        <Row label="Email" value={session.user.email} />
        <Row label="Plan" value={session.user.plan} />
      </dl>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 text-black/50 dark:text-white/50">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
