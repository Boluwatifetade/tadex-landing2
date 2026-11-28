"use client";

import AdminRoute from "@/components/admin/AdminRoute";
import AdminHeader from "@/components/admin/AdminHeader";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useAuthStore } from "@/lib/auth-store";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const adminEmail = useAuthStore((state) => state.user?.email);

  return (
    <AdminRoute>
      <ErrorBoundary>
        <div className="min-h-screen bg-background text-foreground flex flex-col">
          <AdminHeader adminEmail={adminEmail} />
          <div className="flex-1">{children}</div>
        </div>
      </ErrorBoundary>
    </AdminRoute>
  );
}
