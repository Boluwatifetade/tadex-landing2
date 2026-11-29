import SectionNav from "@/components/ui/SectionNav";

const links = [
  { href: "/dashboard/settings", label: "Account", exact: true },
  { href: "/dashboard/settings/connections", label: "Connections" },
  { href: "/dashboard/settings/security", label: "Security" },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
      <SectionNav label="Settings sections" links={links} />
      {children}
    </div>
  );
}
