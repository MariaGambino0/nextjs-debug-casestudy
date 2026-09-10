import { IntegrationsPanel } from "@/components/IntegrationsPanel";
import { InviteForm } from "@/components/InviteForm";

export default function SettingsPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Settings</h1>

      <div className="mt-8 grid gap-4">
        <IntegrationsPanel />
        <InviteForm />
      </div>
    </>
  );
}
