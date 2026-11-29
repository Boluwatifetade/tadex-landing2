import AccountSettings from "@/components/dashboard/AccountSettings";
import ApiKeyManager from "@/components/dashboard/ApiKeyManager";

export default function ConnectionsPage() {
  return (
    <div className="space-y-6">
      <ApiKeyManager />
      <AccountSettings section="connections" />
    </div>
  );
}
