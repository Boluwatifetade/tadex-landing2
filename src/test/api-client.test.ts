import { describe, it, expect, beforeEach, vi } from "vitest";
import { apiClient, refreshAccessToken, signOutCurrentSession } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";

describe("apiClient", () => {
  beforeEach(() => {
    useAuthStore.getState().clear();
    vi.restoreAllMocks();
  });

  it("does not restore a session after it has been cleared", async () => {
    let finish!: (response: Response) => void;
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; }));
    globalThis.fetch = fetchMock;

    const first = refreshAccessToken();
    expect(refreshAccessToken()).toBe(first);
    useAuthStore.getState().clear();
    finish(new Response(JSON.stringify({ data: { access_token: "late-test-token" } })));

    await expect(first).resolves.toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("finishes an in-flight refresh before revoking the current cookie and blocks new refreshes", async () => {
    let finish!: (response: Response) => void;
    globalThis.fetch = vi.fn()
      .mockImplementationOnce(() => new Promise<Response>((resolve) => { finish = resolve; }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const pendingRefresh = refreshAccessToken();
    const signingOut = signOutCurrentSession();
    expect(signOutCurrentSession()).toBe(signingOut);
    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    finish(new Response(JSON.stringify({ access_token: "fixture-token" })));
    await pendingRefresh;
    await signingOut;

    expect(fetch).toHaveBeenNthCalledWith(2, expect.stringMatching(/\/auth\/logout$/),
      expect.objectContaining({ method: "POST", credentials: "include" }));
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("does not claim sign-out success when the server cannot revoke the cookie", async () => {
    useAuthStore.getState().setAccessToken("fixture-token");
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    await expect(signOutCurrentSession()).rejects.toMatchObject({ status: 503 });
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it("does not surface internal object values or message strings", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      detail: { message: "Internal diagnostic fixture", nested: { note: "private diagnostic fixture" } },
    }), { status: 500 }));
    await expect(apiClient("/me")).rejects.toMatchObject({
      status: 500, message: "We couldn’t complete that request. Try again.",
    });
  });

  it("preserves structured HTTP errors", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { code: "maintenance", message: "Scheduled maintenance" } }), { status: 503 }),
    );
    await expect(apiClient("/me")).rejects.toMatchObject({ status: 503, code: "maintenance" });
  });

  it("handles 401 -> silent refresh -> retry flow successfully", async () => {
    useAuthStore.getState().setAccessToken("expired_token_123");

    const fetchMock = vi.fn();
    // 1st call: GET /me -> 401
    fetchMock.mockResolvedValueOnce({
      status: 401,
      ok: false,
      json: async () => ({ detail: "Token expired" }),
    });
    // 2nd call: POST /auth/refresh -> 200 OK with new token
    fetchMock.mockResolvedValueOnce({
      status: 200,
      ok: true,
      json: async () => ({ access_token: "refreshed_token_789" }),
    });
    // 3rd call: Retry GET /me -> 200 OK with user profile
    fetchMock.mockResolvedValueOnce({
      status: 200,
      ok: true,
      json: async () => ({ data: { id: "usr_1", email: "trader@tadex.app" } }),
    });

    globalThis.fetch = fetchMock;

    const result = await apiClient<{ id: string; email: string }>("/me");

    expect(result).toEqual({ id: "usr_1", email: "trader@tadex.app" });
    expect(useAuthStore.getState().accessToken).toBe("refreshed_token_789");
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // Verify 2nd call was the refresh request with credentials include
    const refreshCall = fetchMock.mock.calls[1];
    expect(refreshCall[0]).toContain("/auth/refresh");
    expect(refreshCall[1].credentials).toBe("include");

    // Verify 3rd call (retry) used the new Authorization header
    const retryCall = fetchMock.mock.calls[2];
    expect(retryCall[1].headers.Authorization).toBe("Bearer refreshed_token_789");
  });

  it("locks single in-flight refresh promise when multiple concurrent 401 requests occur", async () => {
    useAuthStore.getState().setAccessToken("expired_token_123");

    let refreshCallCount = 0;
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCallCount++;
        return Promise.resolve({
          status: 200,
          ok: true,
          json: async () => ({ access_token: "single_refresh_token_999" }),
        } as Response);
      }
      if (url.endsWith("/req1")) {
        if (useAuthStore.getState().accessToken === "single_refresh_token_999") {
          return Promise.resolve({
            status: 200,
            ok: true,
            json: async () => ({ data: "res1" }),
          } as Response);
        }
        return Promise.resolve({ status: 401, ok: false, json: async () => ({}) } as Response);
      }
      if (url.endsWith("/req2")) {
        if (useAuthStore.getState().accessToken === "single_refresh_token_999") {
          return Promise.resolve({
            status: 200,
            ok: true,
            json: async () => ({ data: "res2" }),
          } as Response);
        }
        return Promise.resolve({ status: 401, ok: false, json: async () => ({}) } as Response);
      }
      return Promise.reject(new Error("Unknown endpoint"));
    });

    globalThis.fetch = fetchMock as any;

    // Fire two concurrent requests
    const [res1, res2] = await Promise.all([
      apiClient<string>("/req1"),
      apiClient<string>("/req2"),
    ]);

    expect(res1).toBe("res1");
    expect(res2).toBe("res2");
    expect(refreshCallCount).toBe(1); // Single in-flight refresh locking confirmed
  });

  it("clears auth store and throws 'Session expired' when refresh fails", async () => {
    useAuthStore.getState().setAccessToken("invalid_token");

    const fetchMock = vi.fn();
    // 1st call: GET /me -> 401
    fetchMock.mockResolvedValueOnce({
      status: 401,
      ok: false,
      json: async () => ({ detail: "Token invalid" }),
    });
    // 2nd call: POST /auth/refresh -> 401 (Refresh cookie expired/revoked)
    fetchMock.mockResolvedValueOnce({
      status: 401,
      ok: false,
      json: async () => ({ detail: "Refresh token revoked" }),
    });

    globalThis.fetch = fetchMock;

    await expect(apiClient("/me")).rejects.toThrow("Session expired");
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("maps a known API error code to a safe message", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      status: 403,
      ok: false,
      json: async () => ({
        detail: {
          message: "Please verify your email before initiating checkout. Check your inbox or request a new link.",
          code: "EMAIL_VERIFICATION_REQUIRED",
        },
      }),
    });
    globalThis.fetch = fetchMock;

    await expect(apiClient("/billing/checkout", { method: "POST" })).rejects.toThrow(
      "Verify your email before continuing. Check your inbox or request a new link."
    );
  });

  it("keeps backend validation details out of user-facing errors", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      status: 422,
      ok: false,
      json: async () => ({
        detail: [
          { msg: "Field 'amount' is required" },
          { message: "Field 'currency' is invalid" },
        ],
      }),
    });
    globalThis.fetch = fetchMock;

    await expect(apiClient("/some-endpoint", { method: "POST" })).rejects.toThrow(
      "Check your details and try again."
    );
  });
});
