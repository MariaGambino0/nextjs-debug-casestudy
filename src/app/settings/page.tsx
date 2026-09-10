import { IntegrationsPanel } from "@/components/IntegrationsPanel";
import { InviteForm } from "@/components/InviteForm";

/**
 * A Server Component: it is the only place allowed to look at a server-only
 * environment variable. The Client Component below receives a boolean, never
 * the URL itself.
 */
export default function SettingsPage() {
  const configured = Boolean(process.env.INTEGRATIONS_WEBHOOK_URL);

  return (
    <>
      <h1 className="text-3xl font-semibold">Settings</h1>

      <div className="mt-8 grid gap-4">
        <IntegrationsPanel configured={configured} />
        <InviteForm />
      </div>
    </>
  );
}
