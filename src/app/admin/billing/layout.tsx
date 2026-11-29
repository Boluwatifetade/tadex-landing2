import AdminBillingNav from "@/components/admin/AdminBillingNav";

export default function BillingLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <AdminBillingNav />
      {children}
    </main>
  );
}
