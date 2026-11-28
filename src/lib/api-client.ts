// Central fetch wrapper for Tadex API endpoints
import { useAuthStore } from "./auth-store";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") || "http://localhost:8000/api/v1";

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: { message: string; code?: string };
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

let refreshRequest: { version: number; promise: Promise<string | null> } | undefined;

export function refreshAccessToken(): Promise<string | null> {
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
    let code: string | undefined;
    let message = `Request failed with status ${res.status}`;
    try {
      const errJson = await res.json();
      code = errJson?.error?.code ?? errJson?.detail?.code ?? errJson?.code;
      if (typeof errJson.detail === "string") {
        message = errJson.detail;
      } else if (Array.isArray(errJson.detail) && errJson.detail.length > 0) {
        message = errJson.detail.map((e: { msg?: string; message?: string }) => e.msg || e.message).join(", ");
      } else if (errJson.detail && typeof errJson.detail === "object") {
        const d = errJson.detail as Record<string, unknown>;
        message = (d.message as string) || (d.code as string) || JSON.stringify(d);
      } else if (errJson.error?.message) {
        message = errJson.error.message;
      } else if (errJson.message) {
        message = errJson.message;
      }
    } catch {
      /* non-JSON error body, keep default message */
    }
    throw new ApiError(message, res.status, code);
  }

  const json = await res.json();
  if (json?.success === false) throw new ApiError(json.error?.message || "Request failed", res.status, json.error?.code);
  if (json && typeof json === "object" && "data" in json && json.data !== undefined) {
    return json.data as T;
  }
  return json as T;
}
