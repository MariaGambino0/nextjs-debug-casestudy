"use client";

import { useEffect, useState } from "react";

type Session = {
  user: { name: string; email: string; plan: string };
};

export default function ProfilePage() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/session")
      .then((response) => response.json())
      .then((data: Session) => {
        if (active) setSession(data);
      });

    return () => {
      active = false;
    };
  }, []);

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
