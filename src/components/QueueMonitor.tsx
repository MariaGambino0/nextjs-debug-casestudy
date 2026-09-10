"use client";

import { useEffect, useState } from "react";

const INTERVALS = [
  { label: "every 2s", ms: 2000 },
  { label: "every 5s", ms: 5000 },
  { label: "every 15s", ms: 15000 },
];

type Snapshot = { depth: number; at: string };

export function QueueMonitor() {
  const [intervalMs, setIntervalMs] = useState(INTERVALS[1].ms);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;

    // Defined inside the effect so it closes over this run's `active` flag,
    // and so state is only ever set from the promise callback.
    const load = () =>
      fetch("/api/queue", { cache: "no-store" })
        .then((response) => response.json())
        .then((data: Snapshot) => {
          if (!active) return;
          setSnapshot(data);
          setRefreshCount((count) => count + 1);
        })
        .catch(() => {
          // A transient failure is not worth surfacing: the next tick retries.
        });

    void load();

    // `intervalMs` is a dependency: when the user picks a different rate the
    // old timer is cleared and a new one is created. Leaving it out is the
    // classic stale-closure bug — the timer keeps the rate it was born with.
    const id = setInterval(() => void load(), intervalMs);

    return () => {
      active = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return (
    <div className="rounded-xl border border-black/10 p-5 dark:border-white/15">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-black/50 dark:text-white/50">
          Queue depth
        </h2>

        <select
          aria-label="Refresh rate"
          value={intervalMs}
          onChange={(event) => setIntervalMs(Number(event.target.value))}
          className="rounded-md border border-black/15 bg-transparent px-2 py-1 text-sm dark:border-white/20"
        >
          {INTERVALS.map((option) => (
            <option key={option.ms} value={option.ms}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-3 font-mono text-4xl tabular-nums">
        {snapshot?.depth ?? "—"}
      </p>

      <p className="mt-2 text-sm text-black/50 dark:text-white/50">
        refreshed {refreshCount} {refreshCount === 1 ? "time" : "times"}
      </p>
    </div>
  );
}
