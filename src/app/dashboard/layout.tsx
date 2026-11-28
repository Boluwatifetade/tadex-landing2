"use client";

import { useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { loadDashboardProfile } from "@/lib/dashboard-session";
import { useAuthStore } from "@/lib/auth-store";
import { isRouteEnabled } from "@/lib/feature-flags";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser, isAuthenticated } = useAuthStore();
  const routeAllowed = isRouteEnabled(pathname);

  useEffect(() => {
    if (!routeAllowed) {
      router.replace("/dashboard");
    }
  }, [routeAllowed, router]);

  const fetchSession = useCallback(async () => {
    try {
      const profile = await loadDashboardProfile();
      if (profile) setUser(profile);
    } catch {
      // The protected route handles session errors. The header can render without profile details.
    }
  }, [setUser]);

  useEffect(() => {
    if (isAuthenticated) fetchSession();
  }, [fetchSession, isAuthenticated]);

  return (
    <ErrorBoundary>
      <ProtectedRoute>
        <div className="min-h-screen bg-surface-canvas text-text-primary flex flex-col">
          <DashboardHeader
            userEmail={user?.email}
            userStatus={user?.status}
            userRole={user?.role}
            userEmailVerified={user?.email_verified}
            telegramLinked={user?.telegram_linked}
            telegramUsername={user?.telegram_username}
          />
          <div className="flex-1 lg:pl-64 pb-20 lg:pb-8">
            <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              {routeAllowed ? children : null}
            </main>
          </div>
        </div>
      </ProtectedRoute>
    </ErrorBoundary>
  );
}
