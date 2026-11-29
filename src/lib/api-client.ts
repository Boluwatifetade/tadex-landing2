// Central fetch wrapper for Tadex API endpoints
import { useAuthStore } from "./auth-store";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") || "http://localhost:8000/api/v1";

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function responseError(status: number, body: unknown): ApiError {
  const payload = asRecord(body);
  const rawCode = asRecord(payload?.error)?.code ?? asRecord(payload?.detail)?.code ?? payload?.code;
  const code = typeof rawCode === "string" && /^[a-z][a-z0-9_]{0,63}$/i.test(rawCode) ? rawCode : undefined;
  const messageByStatus: Partial<Record<number, string>> = {
    400: "Check your details and try again.",
    401: "Sign in or check your credentials and try again.",
    403: "You don’t have permission to do that.",
    404: "We couldn’t find what you requested.",
    409: "This has changed. Refresh the page and try again.",
    422: "Check your details and try again.",
    429: "Too many requests. Wait a moment and try again.",
  };
  const message = code?.toUpperCase() === "EMAIL_VERIFICATION_REQUIRED"
    ? "Verify your email before continuing. Check your inbox or request a new link."
    : messageByStatus[status] ?? "We couldn’t complete that request. Try again.";
  return new ApiError(message, status, code);
}

let refreshRequest: { version: number; promise: Promise<string | null> } | undefined;
let logoutRequest: Promise<void> | undefined;

export function signOutCurrentSession(): Promise<void> {
  if (logoutRequest) return logoutRequest;
  const { sessionVersion } = useAuthStore.getState();
  logoutRequest = Promise.resolve(refreshRequest?.promise)
    .then(async () => {
      if (useAuthStore.getState().sessionVersion !== sessionVersion) throw new Error("Session changed");
      await apiClient("/auth/logout", { method: "POST" }, { skipAuth: true });
      if (useAuthStore.getState().sessionVersion === sessionVersion) useAuthStore.getState().clear();
    })
    .finally(() => { logoutRequest = undefined; });
  return logoutRequest;
}

export function refreshAccessToken(): Promise<string | null> {
  if (logoutRequest) return Promise.resolve(null);
  const { sessionVersion } = useAuthStore.getState();
  if (refreshRequest?.version === sessionVersion) return refreshRequest.promise;

  const promise: Promise<string | null> = fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  })
    .then(async (response) => {
      if (!response.ok) return null;
      const json = await response.json();
      const token = json?.access_token ?? json?.data?.access_token;
      if (typeof token !== "string" || !token || useAuthStore.getState().sessionVersion !== sessionVersion) {
        return null;
      }
      useAuthStore.setState({ accessToken: token, isAuthenticated: true });
      return token;
    })
    .catch(() => null)
    .finally(() => {
      if (refreshRequest?.promise === promise) refreshRequest = undefined;
    });

  refreshRequest = { version: sessionVersion, promise };
  return promise;
}

export async function apiClient<T>(
  path: string,
  options: RequestInit = {},
  { skipAuth = false }: { skipAuth?: boolean } = {}
): Promise<T> {
  const { accessToken: token, sessionVersion } = useAuthStore.getState();

  const doFetch = (accessToken: string | null) =>
    fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken && !skipAuth
          ? { Authorization: `Bearer ${accessToken}` }
          : {}),
        ...options.headers,
      },
    });

  let res = await doFetch(token);

  // Access token expired mid-session -> silent refresh, then retry once.
  if (res.status === 401 && !skipAuth) {
    if (logoutRequest) throw new Error("Signing out");
    const current = useAuthStore.getState();
    if (current.sessionVersion !== sessionVersion || options.signal?.aborted) throw new Error("Request superseded");
    const newToken = current.accessToken && current.accessToken !== token
      ? current.accessToken
      : await refreshAccessToken();
    if (useAuthStore.getState().sessionVersion !== sessionVersion || options.signal?.aborted) throw new Error("Request superseded");
    if (!newToken) {
      useAuthStore.getState().clear();
      throw new Error("Session expired");
    }
    res = await doFetch(newToken);
  }

  if (!skipAuth && useAuthStore.getState().sessionVersion !== sessionVersion) throw new Error("Request superseded");

  if (res.status === 204) {
    return null as T;
  }

  if (!res.ok) {
    const body: unknown = await res.json().catch(() => null);
    throw responseError(res.status, body);
  }

  const json = await res.json();
  if (json?.success === false) throw responseError(res.status, json);
  if (json && typeof json === "object" && "data" in json && json.data !== undefined) {
    return json.data as T;
  }
  return json as T;
}
