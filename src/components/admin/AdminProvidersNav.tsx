import SectionNav from "@/components/ui/SectionNav";

const links = [
  { href: "/admin/providers", label: "Directory", exact: true },
  { href: "/admin/providers/applications", label: "Applications" },
  { href: "/admin/providers/verification-queue", label: "Verification queue" },
];

export default function AdminProvidersNav() {
  return <SectionNav label="Providers sections" links={links} />;
}
