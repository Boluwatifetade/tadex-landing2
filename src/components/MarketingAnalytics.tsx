"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";

const publicPages = new Set(["/", "/for-providers", "/providers", "/privacy", "/terms", "/security"]);

export function filterMarketingEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== "pageview") return null;
  try {
    const url = new URL(event.url);
    if (!publicPages.has(url.pathname)) return null;
    url.search = "";
    url.hash = "";
    return { ...event, url: url.href };
  } catch {
    return null;
  }
}

export default function MarketingAnalytics() {
  const pathname = usePathname();
  return publicPages.has(pathname) ? <Analytics beforeSend={filterMarketingEvent} /> : null;
}
