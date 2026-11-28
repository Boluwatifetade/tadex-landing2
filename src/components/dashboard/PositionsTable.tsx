"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { formatTradePrice } from "@/lib/dashboard-format";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { RefreshCw, TrendingUp, TrendingDown, Layers } from "lucide-react";

export interface PositionOut {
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

interface PositionsTableProps {
  onSyncSuccess?: () => void;
  onSyncError?: (error: Error) => void;
}

export default function PositionsTable({ onSyncSuccess, onSyncError }: PositionsTableProps = {}) {
  const [positions, setPositions] = useState<PositionOut[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const [fetchError, setFetchError] = useState(false);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  const fetchPositions = useCallback(async () => {
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setIsLoading(true);
    setFetchError(false);
    try {
      const data = await apiClient<PositionOut[]>("/trading/positions", { signal: request.signal });
      if (request.signal.aborted) return;
      if (!Array.isArray(data)) throw new Error("Invalid positions response");
      setPositions(data);
      setHasLoaded(true);
      setCheckedAt(new Date());
      onSyncSuccess?.();
    } catch (err: unknown) {
      if (request.signal.aborted) return;
      const msg = err instanceof Error ? err.message : "Failed to load positions";
      setFetchError(true);
      onSyncError?.(err instanceof Error ? err : new Error(msg));
    } finally {
      if (!request.signal.aborted) setIsLoading(false);
    }
  }, [onSyncSuccess, onSyncError]);

  useEffect(() => {
    fetchPositions();
    return () => requestRef.current?.abort();
  }, [fetchPositions]);

  const formatPnl = (val?: number | null) => {
    if (val === undefined || val === null) return { text: "Unavailable", className: "text-muted-foreground bg-secondary font-medium" };
    const prefix = val > 0 ? "+" : "";
    const text = `${prefix}$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (val > 0) return { text, className: "text-emerald-500 bg-emerald-500/10 font-bold" };
    if (val < 0) return { text, className: "text-destructive bg-destructive/10 font-bold" };
    return { text, className: "text-muted-foreground bg-secondary font-medium" };
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-base font-semibold">Open positions</CardTitle>
              <CardDescription>Positions on your connected exchange.</CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchPositions}
            disabled={isLoading}
            title="Refresh positions"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {hasLoaded && isLoading && <p role="status" className="mb-3 text-xs text-muted-foreground">Updating positions…</p>}
        {hasLoaded && fetchError && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-status-warning">
            <p role="status">
              Couldn’t refresh positions.{checkedAt && (
                <> Last checked at <time dateTime={checkedAt.toISOString()}>{checkedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</time>.</>
              )}
            </p>
            <Button variant="outline" size="sm" onClick={fetchPositions}>Try again</Button>
          </div>
        )}
        {!hasLoaded && isLoading ? (
          <DashboardSkeleton label="Loading open positions..." />
        ) : !hasLoaded && fetchError ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive flex items-center justify-between">
            <span>Couldn’t load positions.</span>
            <Button variant="outline" size="sm" onClick={fetchPositions}>Try again</Button>
          </div>
        ) : positions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground space-y-2">
            <p className="font-semibold text-foreground">No open positions</p>
            <p className="text-xs text-muted-foreground">Positions will appear here when they open.</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Card View (< sm:) */}
            <div className="space-y-3 sm:hidden">
              {positions.map((pos) => {
                const pnl = formatPnl(pos.unrealized_pnl);
                const isLong = (pos.side || "").toLowerCase().includes("buy") || (pos.side || "").toLowerCase().includes("long");

                return (
                  <div key={pos.id} className="rounded-lg border border-border bg-card p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">{pos.symbol}</span>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                          isLong ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"
                        }`}>
                          {isLong ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {pos.side}
                        </span>
                        {pos.leverage && (
                          <span className="text-xs font-semibold text-foreground bg-muted px-1.5 py-0.5 rounded">
                            {pos.leverage}x
                          </span>
                        )}
                      </div>
                      <div>
                        <span className={`rounded-md px-2 py-1 text-xs font-mono ${pnl.className}`}>
                          {pnl.text}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-md bg-muted/30 p-2.5 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Size</span>
                        <span className="text-foreground font-semibold">{pos.size}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Entry Price</span>
                        <span className="text-foreground">{formatTradePrice(pos.entry_price)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Stop Loss</span>
                        <span className="text-muted-foreground">{formatTradePrice(pos.stop_loss)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block uppercase font-sans">Take Profit</span>
                        <span className="text-muted-foreground">{formatTradePrice(pos.take_profit)}</span>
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
                    <th className="py-3 px-2 font-medium">Symbol</th>
                    <th className="py-3 px-2 font-medium">Side</th>
                    <th className="py-3 px-2 font-medium">Size</th>
                    <th className="py-3 px-2 font-medium">Entry Price</th>
                    <th className="py-3 px-2 font-medium">Leverage</th>
                    <th className="py-3 px-2 font-medium">Open profit and loss</th>
                    <th className="py-3 px-2 font-medium">SL / TP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {positions.map((pos) => {
                    const pnl = formatPnl(pos.unrealized_pnl);
                    const isLong = (pos.side || "").toLowerCase().includes("buy") || (pos.side || "").toLowerCase().includes("long");

                    return (
                      <tr key={pos.id} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-2 font-bold text-foreground">{pos.symbol}</td>
                        <td className="py-3 px-2">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                            isLong ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"
                          }`}>
                            {isLong ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {pos.side}
                          </span>
                        </td>
                        <td className="py-3 px-2 font-mono text-foreground">{pos.size}</td>
                        <td className="py-3 px-2 font-mono text-foreground">{formatTradePrice(pos.entry_price)}</td>
                        <td className="py-3 px-2 font-medium text-foreground">{pos.leverage ? `${pos.leverage}x` : "-"}</td>
                        <td className="py-3 px-2 font-mono">
                          <span className={`rounded-md px-2 py-1 text-xs ${pnl.className}`}>
                            {pnl.text}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-xs text-muted-foreground font-mono">
                          <div>SL: {formatTradePrice(pos.stop_loss)}</div>
                          <div>TP: {formatTradePrice(pos.take_profit)}</div>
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
