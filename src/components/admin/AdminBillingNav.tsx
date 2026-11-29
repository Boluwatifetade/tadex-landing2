import SectionNav from "@/components/ui/SectionNav";

const links = [
  { href: "/admin/billing/transactions", label: "Transactions" },
  { href: "/admin/billing/subscriptions", label: "Subscriptions" },
  { href: "/admin/billing/fees", label: "Fees" },
];

export default function AdminBillingNav() {
  return <SectionNav label="Billing sections" links={links} />;
}
