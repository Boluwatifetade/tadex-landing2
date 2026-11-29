import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";

const PRODUCTION_API_HOST = "api.tadexapp.com";
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

const config: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};

export default function nextConfig(phase: string): NextConfig {
  const isBuild = phase === PHASE_PRODUCTION_BUILD;
  const isDevelopment = phase === PHASE_DEVELOPMENT_SERVER;
  if (!isBuild && !isDevelopment) return config;

  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!configured) {
    if (isBuild) throw new Error("Set NEXT_PUBLIC_API_BASE_URL explicitly before building Tadex.");
    return config;
  }

  let api: URL;
  try {
    api = new URL(configured);
  } catch {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be an absolute API URL.");
  }
  const isLoopback = LOOPBACK_HOSTS.has(api.hostname);
  if ((api.protocol !== "https:" && !(api.protocol === "http:" && isLoopback)) ||
      api.username || api.password || api.search || api.hash) {
    throw new Error("Set NEXT_PUBLIC_API_BASE_URL to an HTTPS API URL or a local HTTP loopback URL.");
  }

  const environment = process.env.VERCEL_ENV ?? process.env.TADEX_DEPLOYMENT_ENV;
  const apiHost = api.hostname.replace(/\.$/, "");
  if (apiHost === PRODUCTION_API_HOST && (isDevelopment || environment !== "production")) {
    throw new Error("The Tadex production API requires an explicit production deployment environment.");
  }
  return config;
}
