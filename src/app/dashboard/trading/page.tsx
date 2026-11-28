"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { loadDashboardKeys } from "@/lib/dashboard-session";
import { type KeySummary } from "@/lib/exchange-status";
import PositionsTable from "@/components/dashboard/PositionsTable";
import OrdersTable from "@/components/dashboard/OrdersTable";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

type FreshnessState = "fresh" | "syncing" | "stale" | "error";

export default function TradingPage() {
  const [keys, setKeys] = useState<KeySummary[]>([]);
  const [keysUnavailable, setKeysUnavailable] = useState(false);
  const keyRequest = useRef(0);
  const [isKeysLoading, setIsKeysLoading] = useState(true);

  // Freshness tracking
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [freshness, setFreshness] = useState<FreshnessState>("syncing");
  const [secondsAgo, setSecondsAgo] = useState<number>(0);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Cycle tracking ref: execution state freshness is strictly derived from exchange-authoritative positions and orders
  const syncCycleRef = useRef<{
    cycleId: number;
    positions: "pending" | "success" | "error";
    orders: "pending" | "success" | "error";
  }>({
    cycleId: 0,
    positions: "pending",
    orders: "pending",
  });

  const evaluateCycle = useCallback((cycleId: number) => {
    if (syncCycleRef.current.cycleId !== cycleId) return;
    const { positions, orders } = syncCycleRef.current;

    // If either exchange execution component failed, mark error and do not update lastSyncedAt
    if (positions === "error" || orders === "error") {
      setFreshness("error");
      setIsRefreshing(false);
      return;
    }

    // Only when both exchange execution feeds have successfully resolved
    if (positions === "success" && orders === "success") {
      setFreshness("fresh");
      setSecondsAgo(0);
      setLastSyncedAt(new Date());
      setIsRefreshing(false);
    }
  }, []);

  const startSyncCycle = useCallback((newCycleId: number) => {
    syncCycleRef.current = {
      cycleId: newCycleId,
      positions: "pending",
      orders: "pending",
    };
    setFreshness("syncing");
  }, []);

  // Fetch exchange key health independently (Tadex backend credential authority; does not gate exchange execution freshness)
  const fetchExchangeKeys = useCallback(async () => {
    const request = ++keyRequest.current;
    setIsKeysLoading(true);
    try {
      const data = await loadDashboardKeys();
      if (keyRequest.current !== request) return;
      if (!Array.isArray(data)) throw new Error("Invalid exchange keys response");
      setKeys(data);
      setKeysUnavailable(false);
    } catch {
      if (keyRequest.current === request) setKeysUnavailable(true);
    } finally {
      if (keyRequest.current === request) setIsKeysLoading(false);
    }
  }, []);

  const handlePositionsSuccess = useCallback(() => {
    if (syncCycleRef.current.cycleId !== refreshTrigger) return;
    syncCycleRef.current.positions = "success";
    evaluateCycle(refreshTrigger);
  }, [evaluateCycle, refreshTrigger]);

  const handlePositionsError = useCallback(() => {
    if (syncCycleRef.current.cycleId !== refreshTrigger) return;
    syncCycleRef.current.positions = "error";
    evaluateCycle(refreshTrigger);
  }, [evaluateCycle, refreshTrigger]);

  const handleOrdersSuccess = useCallback(() => {
    if (syncCycleRef.current.cycleId !== refreshTrigger) return;
    syncCycleRef.current.orders = "success";
    evaluateCycle(refreshTrigger);
  }, [evaluateCycle, refreshTrigger]);

  const handleOrdersError = useCallback(() => {
    if (syncCycleRef.current.cycleId !== refreshTrigger) return;
    syncCycleRef.current.orders = "error";
    evaluateCycle(refreshTrigger);
  }, [evaluateCycle, refreshTrigger]);

  const sync = useCallback((manual: boolean) => {
    if (manual) setIsRefreshing(true);
    const next = syncCycleRef.current.cycleId + 1;
    startSyncCycle(next);
    setRefreshTrigger(next);
    fetchExchangeKeys();
    return () => { keyRequest.current += 1; };
  }, [startSyncCycle, fetchExchangeKeys]);

  const triggerManualSync = useCallback(() => sync(true), [sync]);

  useEffect(() => {
    startSyncCycle(0);
    fetchExchangeKeys();
    return () => { keyRequest.current += 1; };
  }, [startSyncCycle, fetchExchangeKeys]);

  // Tab-aware polling: Poll every 15s only when tab is active/visible
  useEffect(() => {
    let pollInterval: NodeJS.Timeout | null = null;

    const startPolling = () => {
      if (pollInterval) clearInterval(pollInterval);
      pollInterval = setInterval(() => {
        if (typeof document !== "undefined" && document.visibilityState === "visible") {
          sync(false);
        }
      }, 15000);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        triggerManualSync();
        startPolling();
      } else if (pollInterval) {
        clearInterval(pollInterval);
      }
    };

    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (pollInterval) clearInterval(pollInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [sync, triggerManualSync]);

  // Seconds ago timer calculation
  useEffect(() => {
    const timer = setInterval(() => {
      if (lastSyncedAt) {
        const diff = Math.floor((Date.now() - lastSyncedAt.getTime()) / 1000);
        setSecondsAgo(diff);
        if (diff > 30 && freshness === "fresh") {
          setFreshness("stale");
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lastSyncedAt, freshness]);

  const activeKey = keys.find((k) => k.status === "active") ?? null;

  const isBybit = activeKey?.exchange.toLowerCase() === "bybit";
  const timeAgo = secondsAgo < 3 ? "just now"
    : secondsAgo < 60 ? `${secondsAgo}s ago`
    : `${Math.floor(secondsAgo / 60)} min ago`;

  return (
    <div className="space-y-6">
      <div className="space-y-3 border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Trading</h1>
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          {isKeysLoading && !activeKey ? (
            <div role="status" className="h-6 w-40 rounded bg-muted motion-safe:animate-pulse">
              <span className="sr-only">Checking your exchange account</span>
            </div>
          ) : (
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {activeKey ? (
                  <>
                    {isBybit ? (
                      <Image src="/brands/bybit-dark.svg" alt="Bybit" width={347} height={120} unoptimized
                        className="h-auto w-14 shrink-0 rounded-sm bg-surface-primary px-1 py-0.5" />
                    ) : (
                      <span className="text-sm font-semibold capitalize">{activeKey.exchange}</span>
                    )}
                    {activeKey.is_testnet && (
                      <span className="rounded-md bg-status-warning/10 px-2 py-0.5 text-xs font-medium text-status-warning">Test mode</span>
                    )}
                  </>
                ) : (
                  <span className="text-sm font-medium">{keysUnavailable ? "Couldn’t check your exchange account" : "Connect Bybit to see your positions"}</span>
                )}
                {!keysUnavailable && (
                  <Button asChild variant={activeKey ? "link" : "default"} size="sm" className={activeKey ? "h-auto px-0" : ""}>
                    <Link href="/dashboard/keys">{activeKey ? "Manage API key" : "Connect Bybit"}</Link>
                  </Button>
                )}
              </div>
              {activeKey && (
                <p className="text-xs text-muted-foreground">
                  {keysUnavailable ? "Couldn’t check your exchange account" : `API key ${activeKey.api_key_masked}`}
                </p>
              )}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={triggerManualSync} disabled={isRefreshing} className="gap-2">
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${isRefreshing ? "motion-safe:animate-spin" : ""}`} />
            Refresh trading data
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground" data-testid="trading-data-status">
        {freshness === "error" && "Some trading data couldn’t be refreshed."}
        {freshness !== "error" && !lastSyncedAt && "Waiting for account data"}
        {freshness !== "error" && lastSyncedAt && (
          <time dateTime={lastSyncedAt.toISOString()} title={lastSyncedAt.toLocaleString()}>
            {freshness === "stale" ? "Last checked" : "Checked"} {timeAgo}
          </time>
        )}
      </p>

      {/* Live Positions Table */}
      <PositionsTable
        onSyncSuccess={handlePositionsSuccess}
        onSyncError={handlePositionsError}
      />

      {/* Open Orders Table */}
      <OrdersTable
        onSyncSuccess={handleOrdersSuccess}
        onSyncError={handleOrdersError}
      />
    </div>
  );
}
