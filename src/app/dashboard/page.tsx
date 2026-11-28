"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import type { UserProfile } from "@/lib/auth-store";
import { formatWinRate } from "@/lib/dashboard-format";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { loadDashboardProfile, loadDashboardKeys } from "@/lib/dashboard-session";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { NumericValue } from "@/components/ui/NumericValue";
import OperationalStatusBanner, { OperationalMode } from "@/components/dashboard/OperationalStatusBanner";
import PortfolioKpiGrid, { KpiDataState } from "@/components/dashboard/PortfolioKpiGrid";
import ExecutionReadinessChecklist from "@/components/dashboard/ExecutionReadinessChecklist";
import { resolveExchangeStatus } from "@/lib/exchange-status";
import {
  AlertCircle,
  ArrowRight,
  RefreshCw,
  LineChart,
} from "lucide-react";
import { subscriptionNoticeText } from "@/lib/subscription-notice";

interface KeyResponse {
  id: string;
  exchange: string;
  api_key_masked: string;
  is_testnet: boolean;
  status: string; // "active" | "inactive" | "invalid" | "revoked" | "suspended" | "error"
  created_at?: string | null;
  last_used_at?: string | null;
}

interface SubscriptionOut {
  id: string;
  tier?: string | null;
  status: string;
  is_active: boolean;
  current_period_end?: string | null;
  provider_id?: string | null;
}

interface UserSubscriptionResponse {
  has_active_subscription: boolean;
  subscription?: SubscriptionOut | null;
  notifications: string[];
}

interface PositionOut {
  id: string;
  symbol: string;
  side: string;
  size: number;
  entry_price?: number | null;
  unrealized_pnl?: number | null;
  leverage?: number | null;
  stop_loss?: number | null;
  take_profit?: number | null;
}

interface OrderOut {
  id: string;
  symbol: string;
  side: string;
  status: string;
  size: number;
  price?: number | null;
  timestamp?: string;
}

interface ProviderOut {
  id: string;
  name: string;
  is_verified: boolean;
  win_rate?: number | null;
  total_signals_sent?: number;
  subscriber_count?: number;
}

export default function DashboardOverviewPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [keys, setKeys] = useState<KeyResponse[]>([]);
  const [subData, setSubData] = useState<UserSubscriptionResponse | null>(null);
  const [positions, setPositions] = useState<PositionOut[]>([]);
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [providers, setProviders] = useState<ProviderOut[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isMaintenance, setIsMaintenance] = useState(false);

  const [keysUnavailable, setKeysUnavailable] = useState(false);
  const [providersLoading, setProvidersLoading] = useState(true);
  const cycle = useRef(0);

  // Explicit query states to prevent silent conversion of errors into zero
  const [positionsState, setPositionsState] = useState<KpiDataState>("loading");
  const [ordersState, setOrdersState] = useState<KpiDataState>("loading");

  const fetchDashboardData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    else setIsRefreshing(true);
    setErrorMsg(null);
    setIsMaintenance(false);

    const generation = ++cycle.current;
    const current = () => cycle.current === generation;
    const recordError = (error: unknown) => {
      if (!current()) return;
      const reason = error as { status?: number; statusCode?: number; code?: string; message?: string; detail?: string } | undefined;
      if ((reason?.status ?? reason?.statusCode) === 503 &&
          /maintenance/i.test(reason?.code || reason?.detail || reason?.message || "")) {
        setIsMaintenance(true);
      }
    };
    const load = <T,>(task: Promise<T>, apply: (value: T) => void, onError?: () => void) =>
      task.then((value) => { if (current()) apply(value); }).catch((error: unknown) => {
        if (!current()) return;
        recordError(error);
        onError?.();
      });

    const account = Promise.all([
      load(loadDashboardProfile(), (value) => { if (value) setUser(value); }, () => setErrorMsg("Could not refresh your account details.")),
      load(loadDashboardKeys(), (value) => {
        if (!Array.isArray(value)) throw new Error("Invalid exchange keys response");
        setKeys(value);
        setKeysUnavailable(false);
      }, () => setKeysUnavailable(true)),
    ]).then(() => { if (current()) setIsLoading(false); });

    await Promise.all([
      account,
      load(apiClient<UserSubscriptionResponse>("/billing/subscription"), (value) => { if (value) setSubData(value); }),
      load(apiClient<PositionOut[]>("/trading/positions"), (value) => {
        if (!Array.isArray(value)) throw new Error("Invalid positions response");
        setPositions(value);
        setPositionsState(value.length ? "success" : "empty");
      }, () => setPositionsState("error")),
      load(apiClient<OrderOut[]>("/trading/orders"), (value) => {
        if (!Array.isArray(value)) throw new Error("Invalid orders response");
        setOrders(value);
        setOrdersState(value.length ? "success" : "empty");
      }, () => setOrdersState("error")),
      load(apiClient<ProviderOut[]>("/providers"), (value) => {
        if (Array.isArray(value)) setProviders(value);
      }).finally(() => { if (current()) setProvidersLoading(false); }),
    ]);
    if (current()) setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchDashboardData();
    return () => { cycle.current += 1; };
  }, [fetchDashboardData]);

  // Derive active exchange key
  const activeKey = useMemo(() => {
    return keys.find((k) => k.status === "active") || null;
  }, [keys]);

  const isExchangeConnected = !!activeKey;

  // Authoritative operational mode derivation.
  // This reflects exchange communication health ONLY (active key + last_used_at recency).
  // Positions-feed health is an independent signal (positionsState) surfaced separately,
  // so a failed positions query never demotes verified exchange communication.
  const operationalMode: OperationalMode = useMemo(() => {
    if (isMaintenance) {
      return "maintenance";
    }

    if (keysUnavailable) return "unknown";
    if (!activeKey) return "disconnected";
    const exchange = resolveExchangeStatus({ keys: [activeKey] });
    return exchange.connectionHealth === "connected" ? "optimal" : "degraded";
  }, [activeKey, isMaintenance, keysUnavailable]);

  // Positions count - strictly null when errored or not connected
  const positionsCount = useMemo(() => {
    if (!isExchangeConnected) return null;
    if (positionsState === "error") return null;
    if (positionsState === "empty") return 0;
    return positions.length;
  }, [isExchangeConnected, positionsState, positions]);

  // Aggregate PnL with non-finite and malformed value validation
  const { netUnrealizedPnl, pnlState } = useMemo(() => {
    if (!isExchangeConnected) {
      return { netUnrealizedPnl: null, pnlState: "empty" as KpiDataState };
    }
    if (positionsState === "loading") {
      return { netUnrealizedPnl: null, pnlState: "loading" as KpiDataState };
    }
    if (positionsState === "error") {
      // Do not convert failed data into zero!
      return { netUnrealizedPnl: null, pnlState: "error" as KpiDataState };
    }
    if (positionsState === "empty" || positions.length === 0) {
      // Zero positions genuinely means 0 floating risk
      return { netUnrealizedPnl: 0, pnlState: "empty" as KpiDataState };
    }

    let hasMalformedValue = false;
    let sum = 0;
    for (const p of positions) {
      const val = p.unrealized_pnl;
      if (typeof val === "number" && Number.isFinite(val)) {
        sum += val;
      } else {
        hasMalformedValue = true;
      }
    }

    if (hasMalformedValue) {
      // Malformed value must not silently produce misleading total
      return { netUnrealizedPnl: null, pnlState: "error" as KpiDataState };
    }

    return { netUnrealizedPnl: sum, pnlState: "success" as KpiDataState };
  }, [isExchangeConnected, positionsState, positions]);

  // Filled orders count
  const filledOrdersCount = useMemo(() => {
    if (!isExchangeConnected || ordersState === "error") return null;
    if (ordersState === "empty" || orders.length === 0) return 0;
    const filled = orders.filter((o) => o.status?.toLowerCase() === "filled");
    return filled.length;
  }, [isExchangeConnected, ordersState, orders]);

  // Active provider
  const activeProvider = useMemo(() => {
    if (!subData?.subscription?.provider_id) return null;
    return (
      providers.find((p) => p.id === subData.subscription?.provider_id)?.name ||
      null
    );
  }, [subData, providers]);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="dashboard-loading-state">
        <div aria-hidden="true" className="h-7 w-56 rounded bg-muted" />
        <DashboardSkeleton label="Loading dashboard" overview />
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="dashboard-overview-page">
      {/* Overview Top Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="h2 text-text-primary tracking-tight">
            Overview
          </h1>
          <p className="body-sm text-text-muted mt-1">
            See your positions and what needs your attention.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchDashboardData(true)}
          disabled={isRefreshing}
          className="gap-2 self-start sm:self-auto"
          data-testid="dashboard-refresh-btn"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>Refresh overview</span>
        </Button>
      </div>

      {/* Global Error Banner */}
      {errorMsg && (
        <div
          data-testid="dashboard-error-banner"
          className="rounded-2xl border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDashboardData()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Subscription Notifications Banner (if any) */}
      {subData?.notifications && subData.notifications.length > 0 && (
        <div className="space-y-2" data-testid="subscription-notifications">
          {subData.notifications.map(subscriptionNoticeText).filter(Boolean).map((notif, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-status-warning/30 bg-status-warning/10 p-4 text-sm text-status-warning flex items-center gap-3"
            >
              <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>{notif}</span>
            </div>
          ))}
        </div>
      )}

      {(!user?.email_verified || !isExchangeConnected || !user?.telegram_linked || !subData?.has_active_subscription) && (
        <ExecutionReadinessChecklist
          emailVerified={!!user?.email_verified}
          userEmail={user?.email}
          exchangeConnected={isExchangeConnected}
          activeKeyMasked={activeKey?.api_key_masked}
          activeExchange={activeKey?.exchange}
          telegramLinked={!!user?.telegram_linked}
          telegramUsername={user?.telegram_username}
          subscriptionActive={!!subData?.has_active_subscription}
          subscriptionTier={subData?.subscription?.tier}
        />
      )}

      {/* Exchange status */}
      <OperationalStatusBanner
        mode={operationalMode}
        exchangeName={activeKey?.exchange}
        networkName={activeKey?.is_testnet ? "Testnet" : "Mainnet"}
        providerName={activeProvider}
        subscriptionTier={subData?.subscription?.tier}
        positionsFeedStatus={positionsState}
        onRefresh={() => fetchDashboardData(true)}
      />

      {/* 2. Portfolio KPI Grid */}
      <PortfolioKpiGrid
        positionsCount={positionsCount}
        positionsStatus={positionsState}
        netUnrealizedPnl={netUnrealizedPnl}
        pnlStatus={pnlState}
        filledOrdersCount={filledOrdersCount}
        ordersStatus={ordersState}
        isExchangeConnected={isExchangeConnected}
      />

      {/* 4. Active Positions Table */}
      <Card className="bg-surface-primary border-surface-elevated shadow-xs overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold text-text-primary flex items-center gap-2">
                <LineChart className="h-4 w-4 text-brand-accent" />
                <span>Open positions</span>
              </CardTitle>
              <CardDescription className="text-text-muted mt-0.5">
                Positions on your connected exchange.
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm" className="text-xs gap-1.5">
              <Link href="/dashboard/trading">
                <span>View trading</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {positionsState === "error" ? (
            <div
              data-testid="positions-error-state"
              className="rounded-xl border border-status-warning/30 bg-status-warning/5 p-8 text-center text-text-muted space-y-1"
            >
              <p className="font-semibold text-text-primary text-sm">
                Positions feed unavailable
              </p>
              <p className="text-xs text-text-muted">
                Unable to retrieve open positions from exchange at this time.
              </p>
            </div>
          ) : positions.length === 0 ? (
            <div
              data-testid="positions-empty-state"
              className="rounded-xl border border-dashed border-surface-elevated p-8 text-center text-text-muted space-y-1 bg-surface-canvas/50"
            >
              <p className="font-semibold text-text-primary text-sm">
                No open positions
              </p>
              <p className="text-xs text-text-muted">
                Positions will appear here when they open.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table
                data-testid="positions-table"
                className="w-full text-left text-sm"
              >
                <thead>
                  <tr className="border-b border-surface-elevated text-xs font-medium text-text-muted">
                    <th className="pb-3 pl-2">Symbol</th>
                    <th className="pb-3">Side</th>
                    <th className="pb-3">Size</th>
                    <th className="pb-3">Entry Price</th>
                    <th className="pb-3">Open profit and loss</th>
                    <th className="pb-3 pr-2">Leverage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-elevated/60">
                  {positions.slice(0, 5).map((pos) => {
                    const isLong =
                      pos.side.toUpperCase() === "BUY" ||
                      pos.side.toUpperCase() === "LONG";
                    const pnl = pos.unrealized_pnl ?? 0;
                    return (
                      <tr
                        key={pos.id}
                        className="text-xs hover:bg-surface-secondary/40 transition-colors"
                      >
                        <td className="py-3 pl-2 font-semibold font-mono text-text-primary">
                          {pos.symbol}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 font-bold font-mono text-[11px] ${
                              isLong
                                ? "bg-status-success/10 text-status-success border border-status-success/20"
                                : "bg-status-danger/10 text-status-danger border border-status-danger/20"
                            }`}
                          >
                            {isLong ? "LONG" : "SHORT"}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-text-primary tabular-nums">
                          {pos.size}
                        </td>
                        <td className="py-3 font-mono text-text-secondary tabular-nums">
                          <NumericValue
                            value={pos.entry_price ?? 0}
                            currency="$"
                            size="sm"
                          />
                        </td>
                        <td className="py-3 font-mono tabular-nums">
                          <NumericValue
                            value={pnl}
                            currency="$"
                            signed={true}
                            size="sm"
                          />
                        </td>
                        <td className="py-3 pr-2 font-mono text-text-muted tabular-nums">
                          {pos.leverage ? `${pos.leverage}x` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Signal Providers Spotlight */}
      {providersLoading && <DashboardSkeleton label="Loading signal providers" />}
      {providers.length > 0 && (
        <Card className="bg-surface-primary border-surface-elevated shadow-xs overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold text-text-primary">
                  Signal Providers
                </CardTitle>
                <CardDescription className="text-text-muted mt-0.5">
                  Verified algorithmic and human crypto signal providers on
                  Tadex.
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm" className="text-xs gap-1.5">
                <Link href="/dashboard/providers">
                  <span>Browse All Providers</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {providers.slice(0, 3).map((prov) => (
                <div
                  key={prov.id}
                  className="rounded-xl border border-surface-elevated bg-surface-secondary/40 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-primary text-sm">
                      {prov.name}
                    </span>
                    {prov.is_verified && (
                      <span className="inline-flex items-center rounded-full bg-brand-primary/10 border border-brand-primary/20 px-2 py-0.5 text-[11px] font-medium text-brand-accent">
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-text-muted">
                    <div>
                      <p className="caption-4 text-text-tertiary">Win Rate</p>
                      <p className="font-bold text-text-primary font-mono tabular-nums">
                        {formatWinRate(prov.win_rate)}
                      </p>
                    </div>
                    <div>
                      <p className="caption-4 text-text-tertiary">Signals Sent</p>
                      <p className="font-bold text-text-primary font-mono tabular-nums">
                        {prov.total_signals_sent ?? 0}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-surface-elevated">
                    <Button asChild
                        variant="outline"
                        size="sm"
                        className="w-full text-xs"
                      >
                      <Link href={`/dashboard/providers/${prov.id}`}>
                        View Strategy
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
