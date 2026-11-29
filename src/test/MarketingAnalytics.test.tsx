import { describe, expect, it } from "vitest";
import { filterMarketingEvent } from "@/components/MarketingAnalytics";

describe("marketing analytics privacy", () => {
  it.each(["/reset-password", "/login", "/dashboard/billing/checkout/result", "/admin/users/example", "/anything-new"])(
    "blocks events from %s",
    (path) => {
      expect(filterMarketingEvent({ type: "pageview", url: `https://www.example.com${path}` })).toBeNull();
    },
  );

  it("removes the query and fragment from public page views", () => {
    expect(filterMarketingEvent({ type: "pageview", url: "https://www.example.com/?ref=example#plans" }))
      .toEqual({ type: "pageview", url: "https://www.example.com/" });
  });
});
