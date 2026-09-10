import { QueueMonitor } from "@/components/QueueMonitor";
import { teamStats } from "@/lib/team";

export default function DashboardPage() {
  const stats = teamStats();

  return (
    <>
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-black/60 dark:text-white/60">
        A deliberately small app. Each page hosts one realistic production bug —
        see <code>CASE-STUDY.md</code>.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Members" value={stats.total} />
        <Stat label="Active now" value={stats.active} />
        <Stat label="Open tickets" value={stats.openTickets} />
      </div>

      <div className="mt-4">
        <QueueMonitor />
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-black/10 p-5 dark:border-white/15">
      <p className="text-sm font-semibold uppercase tracking-wider text-black/50 dark:text-white/50">
        {label}
      </p>
      <p className="mt-3 font-mono text-4xl tabular-nums">{value}</p>
    </div>
  );
}
