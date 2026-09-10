"use client";

export function IntegrationsPanel() {
  const configured = Boolean(process.env.INTEGRATIONS_WEBHOOK_URL);

  return (
    <div className="rounded-xl border border-black/10 p-5 dark:border-white/15">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-black/50 dark:text-white/50">
        Outgoing webhook
      </h2>

      <p className="mt-3 flex items-center gap-2 text-lg">
        <span
          aria-hidden
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            configured ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
        {configured ? "Configured" : "Not configured"}
      </p>

      <p className="mt-2 text-sm text-black/50 dark:text-white/50">
        {configured
          ? "Events are delivered to your endpoint."
          : "Set INTEGRATIONS_WEBHOOK_URL to start delivering events."}
      </p>
    </div>
  );
}
