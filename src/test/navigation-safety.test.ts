import { afterEach, describe, expect, it, vi } from "vitest";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import nextConfig from "../../next.config";
import { checkoutDestination, httpsDestination, loginDestination, telegramDestination } from "@/lib/navigation-safety";

describe("frontend destination policies", () => {
  it("keeps authenticated routes and falls back for external or unrelated destinations", () => {
    expect(loginDestination("/dashboard/provider?tab=plans#apply")).toBe("/dashboard/provider?tab=plans#apply");
    expect(loginDestination("/admin/users")).toBe("/admin/users");
    expect(loginDestination("https://example.com/")).toBe("/dashboard");
    expect(loginDestination("/login")).toBe("/dashboard");
  });

  it("accepts the two official checkout origins and rejects other origins and HTTP", () => {
    expect(checkoutDestination("https://checkout.paystack.com/order")).toBe("https://checkout.paystack.com/order");
    expect(checkoutDestination("https://checkout.flutterwave.com/v3/hosted/pay/order")).not.toBeNull();
    expect(checkoutDestination("https://example.com/checkout")).toBeNull();
    expect(checkoutDestination("http://checkout.paystack.com/order")).toBeNull();
  });

  it("allows HTTPS evidence and requires official Telegram origins for Telegram links", () => {
    expect(httpsDestination("https://example.com/report.pdf")).not.toBeNull();
    expect(httpsDestination("report.pdf")).toBeNull();
    expect(telegramDestination("https://t.me/example/123")).not.toBeNull();
    expect(telegramDestination("https://example.com/channel")).toBeNull();
  });
});

describe("frontend API environment", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("requires an explicit API URL at build time", () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", undefined);
    expect(() => nextConfig(PHASE_PRODUCTION_BUILD)).toThrow("Set NEXT_PUBLIC_API_BASE_URL");
    expect(() => nextConfig(PHASE_DEVELOPMENT_SERVER)).not.toThrow();
  });

  it("keeps hosted preview and local development separate from the production API", () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.tadexapp.com/api/v1");
    vi.stubEnv("TADEX_DEPLOYMENT_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(() => nextConfig(PHASE_PRODUCTION_BUILD)).toThrow("production deployment environment");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(() => nextConfig(PHASE_DEVELOPMENT_SERVER)).toThrow("production deployment environment");
    expect(() => nextConfig(PHASE_PRODUCTION_BUILD)).not.toThrow();
  });
});
