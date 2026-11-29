import SectionNav from "@/components/ui/SectionNav";

const links = [
  { href: "/admin/execution", label: "Controls", exact: true },
  { href: "/admin/execution/health", label: "Pipeline health" },
  { href: "/admin/execution/reconciliation", label: "Position checks" },
];

export default function AdminExecutionNav() {
  return <SectionNav label="Execution sections" links={links} />;
}
