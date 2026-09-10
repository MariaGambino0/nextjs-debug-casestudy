"use client";

import { useCallback, useEffect, useState } from "react";

const INTERVALS = [
  { label: "every 2s", ms: 2000 },
  { label: "every 5s", ms: 5000 },
  { label: "every 15s", ms: 15000 },
];

export function QueueMonitor() {
  const [intervalMs, setIntervalMs] = useState(INTERVALS[1].ms);
  const [depth, setDepth] = useState<number | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const load = useCallback(async () => {
    const response = await fetch("/api/queue", { cache: "no-store" });
    const data = await response.json();

    setDepth(data.depth);
    setRefreshCount((count) => count + 1);
  }, []);

  useEffect(() => {
    void load();

    // `intervalMs` is a dependency: when the user picks a different rate the
    // old timer is cleared and a new one is created. Leaving it out is the
    // classic stale-closure bug — the timer keeps the rate it was born with.
    const id = setInterval(() => void load(), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, load]);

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

      <p className="mt-3 font-mono text-4xl tabular-nums">{depth ?? "—"}</p>

      <p className="mt-2 text-sm text-black/50 dark:text-white/50">
        refreshed {refreshCount} {refreshCount === 1 ? "time" : "times"}
      </p>
    </div>
  );
}
