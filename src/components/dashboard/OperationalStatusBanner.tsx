"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Radio, ShieldAlert } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type OperationalMode =
  | "optimal"
  | "degraded"
  | "disconnected"
  | "maintenance"
  | "unknown";

export interface OperationalStatusBannerProps {
  mode: OperationalMode;
  exchangeName?: string | null;
  networkName?: "Mainnet" | "Testnet" | null;
  providerName?: string | null;
  subscriptionTier?: string | null;
  /**
   * Independent positions-feed health. Deliberately separate from `mode`
   * (exchange communication health) so one signal never masks the other.
   */
  positionsFeedStatus?: "loading" | "success" | "empty" | "error" | "unavailable";
  isLoading?: boolean;
  onRefresh?: () => void;
  className?: string;
}

const modeConfig: Record<
  OperationalMode,
  {
    badgeVariant: "fresh" | "degraded" | "disconnected" | "danger";
    label: string;
    description: string;
    borderClass: string;
    accentGlow: string;
  }
> = {
  optimal: {
    badgeVariant: "fresh",
    label: "Exchange connected",
    description:
      "Your exchange responded to Tadex recently.",
    borderClass: "border-status-success/30",
    accentGlow: "bg-status-success/5",
  },
  degraded: {
    badgeVariant: "degraded",
    label: "Connection needs a check",
    description:
      "Tadex hasn’t heard from your exchange recently.",
    borderClass: "border-status-warning/30",
    accentGlow: "bg-status-warning/5",
  },
  disconnected: {
    badgeVariant: "disconnected",
    label: "Exchange not connected",
    description:
      "Connect Bybit to see your positions.",
    borderClass: "border-surface-elevated",
    accentGlow: "bg-surface-subtle/40",
  },
  unknown: {
    badgeVariant: "degraded",
    label: "Couldn’t check your exchange account",
    description: "Try refreshing Overview to check your connection again.",
    borderClass: "border-status-warning/30",
    accentGlow: "bg-status-warning/5",
  },
  maintenance: {
    badgeVariant: "danger",
    label: "Scheduled maintenance",
    description:
      "Tadex has paused automated trading for maintenance.",
    borderClass: "border-status-danger/30",
    accentGlow: "bg-status-danger/5",
  },
};

export default function OperationalStatusBanner({
  mode,
  exchangeName,
  networkName,
  providerName,
  subscriptionTier,
  positionsFeedStatus = "unavailable",
  isLoading = false,
  className,
}: OperationalStatusBannerProps) {
  if (isLoading) {
    return (
      <div
        data-testid="operational-banner-skeleton"
        className={cn(
          "rounded-2xl border border-surface-elevated bg-surface-primary p-5 sm:p-6 animate-pulse space-y-4",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-6 w-36 rounded-full bg-surface-secondary" />
          <div className="h-4 w-48 rounded-md bg-surface-secondary" />
        </div>
        <div className="h-4 w-3/4 rounded-md bg-surface-secondary" />
        <div className="pt-2 border-t border-surface-elevated flex gap-3">
          <div className="h-6 w-28 rounded-md bg-surface-secondary" />
          <div className="h-6 w-28 rounded-md bg-surface-secondary" />
        </div>
      </div>
    );
  }

  const config = modeConfig[mode];
  const formattedExchange = exchangeName
    ? `${exchangeName.toLowerCase() === "bybit" ? "Bybit" : exchangeName}${networkName === "Testnet" ? " · Test mode" : ""}`
    : "Not connected";

  // Positions feed is only meaningful with a configured key outside maintenance.
  const feedApplicable = mode !== "disconnected" && mode !== "maintenance";
  const feedState: "ok" | "error" | "standby" = !feedApplicable
    ? "standby"
    : positionsFeedStatus === "success" || positionsFeedStatus === "empty"
    ? "ok"
    : positionsFeedStatus === "error"
    ? "error"
    : "standby";
  const feedLabel =
    feedState === "ok"
      ? "Positions available"
      : feedState === "error"
      ? "Couldn’t load positions"
      : "Waiting for positions";

  return (
    <div
      data-testid="operational-status-banner"
      data-mode={mode}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-surface-primary p-5 sm:p-6 transition-all duration-200",
        config.borderClass,
        config.accentGlow,
        className
      )}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Mode Badge & Description */}
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-3">
            <StatusBadge
              variant={config.badgeVariant}
              data-testid="operational-mode-badge"
              size="default"
            >
              {config.label}
            </StatusBadge>
          </div>

          <p className="body-sm text-text-secondary leading-relaxed">
            {config.description}
          </p>
        </div>

        {/* Right: Key Telemetry Summary or Action Trigger */}
        <div className="flex flex-wrap items-center gap-3 pt-2 lg:pt-0">
          {mode === "disconnected" && (
            <Button asChild
                variant="link"
                size="sm"
                className="gap-2 shadow-xs"
                data-testid="banner-connect-key-btn"
              >
              <Link href="/dashboard/keys">
                <KeyRound className="h-4 w-4" />
                <span>Connect Bybit</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}

          {mode === "maintenance" && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-status-danger/30 bg-status-danger/10 px-3.5 py-2 text-xs font-medium text-status-danger">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Automated trading paused</span>
            </div>
          )}

          {mode !== "disconnected" && mode !== "maintenance" && (
            <Button asChild
                variant="outline"
                size="sm"
                className="gap-1.5"
                data-testid="banner-trading-btn"
              >
              <Link href="/dashboard/trading">
                <span>View trading</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="mt-4 pt-3.5 border-t border-surface-elevated/80 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-text-muted">
        <div className="flex items-center gap-1.5">
          <span className="text-text-tertiary">Exchange:</span>
          <span
            data-testid="banner-exchange-telemetry"
            className="font-medium text-text-primary"
          >
            {formattedExchange}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-text-tertiary">Provider:</span>
          <span
            data-testid="banner-provider-telemetry"
            className="font-medium text-text-primary"
          >
            {providerName || "No provider selected"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-text-tertiary">Subscription:</span>
          <span
            data-testid="banner-subscription-telemetry"
            className="font-medium text-text-primary capitalize"
          >
            {subscriptionTier || "Free"}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 ml-auto"
          data-testid="banner-positions-feed"
          data-feed-state={feedState}
        >
          <Radio
            className={cn(
              "h-3 w-3",
              feedState === "ok"
                ? "text-status-success"
                : feedState === "error"
                ? "text-status-warning"
                : "text-text-tertiary"
            )}
          />
          <span
            className={cn(
              "font-mono text-[11px] uppercase",
              feedState === "error" ? "text-status-warning" : "text-text-tertiary"
            )}
          >
            {feedLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
