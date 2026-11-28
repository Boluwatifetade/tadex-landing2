import { apiClient } from "./api-client";
import { useAuthStore, type UserProfile } from "./auth-store";
import type { KeySummary } from "./exchange-status";

function shareInFlight<T>(url: string) {
  let entry: { version: number; promise: Promise<T> } | undefined;
  return () => {
    const version = useAuthStore.getState().sessionVersion;
    if (entry?.version === version) return entry.promise;
    const promise = apiClient<T>(url).finally(() => {
      if (entry?.promise === promise) entry = undefined;
    });
    entry = { version, promise };
    return promise;
  };
}

export const loadDashboardProfile = shareInFlight<UserProfile>("/me");
export const loadDashboardKeys = shareInFlight<KeySummary[]>("/keys");
