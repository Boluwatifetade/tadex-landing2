"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { formatTradePrice } from "@/lib/dashboard-format";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { RefreshCw, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

export interface OrderOut {
  id: string;
  symbol: string;
  side: string;
  status: string;
  size: number;
  price?: number | null;
  order_type?: string | null;
  stop_loss?: number | null;
  take_profit?: number | null;
  timestamp?: string | null;
}

interface OrdersTableProps {
  onSyncSuccess?: () => void;
  onSyncError?: (error: Error) => void;
}

export default function OrdersTable({ onSyncSuccess, onSyncError }: OrdersTableProps = {}) {
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const [fetchError, setFetchError] = useState(false);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchOrders = useCallback(async () => {
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setIsLoading(true);
    setFetchError(false);
    try {
      const query = statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const data = await apiClient<OrderOut[]>(`/trading/orders${query}`, { signal: request.signal });
      if (request.signal.aborted) return;
      if (!Array.isArray(data)) throw new Error("Invalid orders response");
      setOrders(data);
      setHasLoaded(true);
      setCheckedAt(new Date());
      onSyncSuccess?.();
    } catch (err: unknown) {
      if (request.signal.aborted) return;
      const msg = err instanceof Error ? err.message : "Failed to load orders";
      setFetchError(true);
      onSyncError?.(err instanceof Error ? err : new Error(msg));
    } finally {
      if (!request.signal.aborted) setIsLoading(false);
    }
  }, [statusFilter, onSyncSuccess, onSyncError]);

  useEffect(() => {
    fetchOrders();
    return () => requestRef.current?.abort();
  }, [fetchOrders]);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Recent";
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recent";
    }
  };

  const renderStatusBadge = (statusStr: string) => {
    const s = (statusStr || "").toLowerCase();
    if (s === "filled" || s === "success") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-500 capitalize">
          <CheckCircle className="h-3 w-3" />
          {statusStr}
        </span>
      );
    }
    if (s === "pending" || s === "submitted" || s === "new" || s === "partially_filled" || s === "open") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-500 capitalize">
          <Clock className="h-3 w-3" />
          {statusStr}
        </span>
      );
    }
    if (s === "cancelled" || s === "canceled") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground capitalize">
          <XCircle className="h-3 w-3" />
          {statusStr}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive capitalize">
        <AlertCircle className="h-3 w-3" />
        {statusStr || "failed"}
      </span>
    );
  };

  const filterOptions = [
    { label: "All Orders", value: "all" },
    { label: "Filled", value: "filled" },
    { label: "Pending", value: "pending" },
    { label: "Cancelled", value: "cancelled" },
    { label: "Failed", value: "failed" },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-semibold">Order history</CardTitle>
            <CardDescription>See orders and whether they went through.</CardDescription>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
            {/* Mobile Dropdown Select */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders by status"
              className="sm:hidden rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {/* Desktop Filter Button Group */}
            <div className="hidden sm:flex items-center rounded-lg border border-border p-1 bg-muted/30">
              {filterOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={statusFilter === opt.value}
                  onClick={() => setStatusFilter(opt.value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    statusFilter === opt.value
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchOrders}
              disabled={isLoading}
              title="Refresh orders"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {hasLoaded && isLoading && <p role="status" className="mb-3 text-xs text-muted-foreground">Updating orders…</p>}
        {hasLoaded && fetchError && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-status-warning">
            <p role="status">
              Couldn’t refresh orders.{checkedAt && (
                <> Last checked at <time dateTime={checkedAt.toISOString()}>{checkedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</time>.</>
              )}
            </p>
            <Button variant="outline" size="sm" onClick={fetchOrders}>Try again</Button>
          </div>
        )}
        {!hasLoaded && isLoading ? (
          <DashboardSkeleton label="Loading order history..." />
        ) : !hasLoaded && fetchError ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive flex items-center justify-between">
            <span>Couldn’t load orders.</span>
            <Button variant="outline" size="sm" onClick={fetchOrders}>Try again</Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground space-y-2">
            <p className="font-semibold text-foreground">No orders yet.</p>
            <p className="text-xs text-muted-foreground">Executed trade orders will be recorded here.</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Card View (< sm:) */}
            <div className="space-y-3 sm:hidden">
              {orders.map((ord) => {
                const isBuy = (ord.side || "").toLowerCase().includes("buy");

                return (
                  <div key={ord.id} className="rounded-lg border border-border bg-card p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">{ord.symbol}</span>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                          isBuy ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"
                        }`}>
                          {ord.side}
                        </span>
                        <span className="text-muted-foreground font-medium">{ord.order_type || "Market"}</span>
                      </div>
                      <div>{renderStatusBadge(ord.status)}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-md bg-muted/30 p-2.5 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Size / Price</span>
                        <span className="text-foreground font-semibold">{ord.size} @ {formatTradePrice(ord.price)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Time</span>
                        <span className="text-muted-foreground">{formatDate(ord.timestamp)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Stop Loss</span>
                        <span className="text-muted-foreground">{formatTradePrice(ord.stop_loss)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Take Profit</span>
                        <span className="text-muted-foreground">{formatTradePrice(ord.take_profit)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (>= sm:) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                    <th className="py-3 px-2 font-medium">Time</th>
                    <th className="py-3 px-2 font-medium">Symbol</th>
                    <th className="py-3 px-2 font-medium">Side</th>
                    <th className="py-3 px-2 font-medium">Type</th>
                    <th className="py-3 px-2 font-medium">Size</th>
                    <th className="py-3 px-2 font-medium">Price</th>
                    <th className="py-3 px-2 font-medium">Status</th>
                    <th className="py-3 px-2 font-medium">SL / TP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((ord) => {
                    const isBuy = (ord.side || "").toLowerCase().includes("buy");

                    return (
                      <tr key={ord.id} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-2 text-xs text-muted-foreground whitespace-nowrap">{formatDate(ord.timestamp)}</td>
                        <td className="py-3 px-2 font-bold text-foreground">{ord.symbol}</td>
                        <td className="py-3 px-2">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                            isBuy ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"
                          }`}>
                            {ord.side}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-xs font-medium text-foreground">{ord.order_type || "Market"}</td>
                        <td className="py-3 px-2 font-mono text-foreground">{ord.size}</td>
                        <td className="py-3 px-2 font-mono text-foreground">{formatTradePrice(ord.price)}</td>
                        <td className="py-3 px-2">{renderStatusBadge(ord.status)}</td>
                        <td className="py-3 px-2 text-xs text-muted-foreground font-mono">
                          <div>SL: {formatTradePrice(ord.stop_loss)}</div>
                          <div>TP: {formatTradePrice(ord.take_profit)}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
