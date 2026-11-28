"use client";

import { useModalFocus } from "@/lib/use-modal-focus";

import { useEffect, useState, useCallback, useRef } from "react";
import { apiClient } from "@/lib/api-client";
import { checkoutDestination } from "@/lib/navigation-safety";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Loader2, X, ShieldCheck, HelpCircle, Receipt, AlertTriangle } from "lucide-react";
import { formatCurrencyAmount } from "@/lib/currency";
import { PlanOut } from "./PricingGrid";

export interface CheckoutQuoteResponse {
  months: number;
  currency: string;
  provider_monthly_cents: number;
  platform_monthly_cents: number;
  provider_total_cents: number;
  platform_total_cents: number;
  total_cents: number;
  provider_monthly_amount: number;
  platform_monthly_amount: number;
  provider_total_amount: number;
  platform_total_amount: number;
  total_amount: number;
  resolved_settlement?: string | null;
  provider_name?: string | null;
}

export interface CheckoutInitiateResponse {
  authorization_url: string;
  reference: string;
  provider_name: string;
  status: string;
}

interface CheckoutQuoteModalProps {
  plan: PlanOut | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CheckoutQuoteModal({ plan, isOpen, onClose }: CheckoutQuoteModalProps) {
  const [durationMonths, setDurationMonths] = useState<number>(1);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const [quotedSelection, setQuotedSelection] = useState<{ key: string; data: CheckoutQuoteResponse } | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const selectionKey = JSON.stringify([plan?.id, selectedCurrency, durationMonths]);
  const quote = quotedSelection?.key === selectionKey ? quotedSelection.data : null;
  const [isLoading, setIsLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [isInitiatingPayment, setIsInitiatingPayment] = useState(false);
  const [initiateError, setInitiateError] = useState<string | null>(null);

  const handleProceedToPayment = async () => {
    if (!plan || !quote || isInitiatingPayment) return;
    setIsInitiatingPayment(true);
    setInitiateError(null);

    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const res = await apiClient<CheckoutInitiateResponse>("/billing/checkout", {
        method: "POST",
        body: JSON.stringify({
          plan_id: plan.id,
          currency: selectedCurrency,
          duration_months: durationMonths,
          success_url: `${origin}/dashboard/billing/checkout/result`,
          cancel_url: `${origin}/dashboard/billing/checkout/result?status=cancelled`,
        }),
      });

      const destination = checkoutDestination(res?.authorization_url);
      if (!destination) {
        throw new Error("The payment provider returned an invalid checkout link. Please try again.");
      }

      if (typeof window !== "undefined" && res?.reference) {
        try {
          sessionStorage.setItem(
            "tadex_pending_checkout_ref",
            JSON.stringify({
              reference: res.reference,
              plan_id: plan.id,
              plan_name: plan.name,
              currency: selectedCurrency,
              initiated_at: new Date().toISOString(),
            })
          );
        } catch {
          // Non-blocking
        }
      }
      window.location.href = destination;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to initiate payment process";
      setInitiateError(msg);
      setIsInitiatingPayment(false);
    }
  };

  // Initialize selected currency when plan changes
  useEffect(() => {
    if (plan) {
      if (plan.supported_currencies && plan.supported_currencies.length > 0) {
        setSelectedCurrency(plan.supported_currencies[0]);
      } else {
        setSelectedCurrency(plan.currency || "USD");
      }
    }
  }, [plan]);

  const fetchQuote = useCallback(async () => {
    if (!plan) return;
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setIsLoading(true);
    setQuotedSelection(null);
    setQuoteError(null);

    try {
      const resp = await apiClient<CheckoutQuoteResponse>("/billing/checkout-quote", {
        signal: request.signal,
        method: "POST",
        body: JSON.stringify({
          plan_id: plan.id,
          currency: selectedCurrency,
          duration_months: durationMonths,
        }),
      });
      if (request.signal.aborted) return;
      if (resp?.months !== durationMonths || resp.currency?.toUpperCase() !== selectedCurrency.toUpperCase()
          || !Number.isFinite(resp.total_amount)) {
        throw new Error("The quote does not match your selection. Please retry.");
      }
      setQuotedSelection({ key: selectionKey, data: resp });
    } catch (err: unknown) {
      if (request.signal.aborted) return;
      const msg = err instanceof Error ? err.message : "Failed to calculate checkout quote";
      setQuoteError(msg);
    } finally {
      if (!request.signal.aborted) setIsLoading(false);
    }
  }, [plan, selectedCurrency, durationMonths, selectionKey]);

  useEffect(() => {
    if (isOpen && plan) {
      setQuotedSelection(null);
      setQuoteError(null);
      setInitiateError(null);
      fetchQuote();
    }
    return () => requestRef.current?.abort();
  }, [isOpen, plan, fetchQuote]);

  const closeQuote = () => {
    if (!isInitiatingPayment) onClose();
  };
  const dialogRef = useModalFocus(isOpen, closeQuote);
  if (!isOpen || !plan) return null;

  const formatCurrency = (amount: number, curr: string) => {
    return formatCurrencyAmount(amount, curr);
  };

  const durationOptions = [
    { label: "1 Month", months: 1 },
    { label: "3 Months", months: 3 },
    { label: "6 Months", months: 6 },
    { label: "12 Months", months: 12 },
  ];

  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Checkout quote" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card shadow-2xl text-card-foreground p-6 space-y-6">
        {/* Close Button */}
        <button
          onClick={closeQuote}
          disabled={isInitiatingPayment}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" />
          <span className="sr-only">Close</span>
        </button>

        {/* Modal Header */}
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Review your payment</h2>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Check the price and fees for <strong>{plan.name}</strong>.
          </p>
        </div>

        {/* Controls: Duration & Currency Selector */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          {/* Duration Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="checkout-duration-select" className="text-xs font-medium text-foreground">
              Duration
            </label>
            <select
              id="checkout-duration-select"
              value={durationMonths}
              onChange={(e) => setDurationMonths(Number(e.target.value))}
              disabled={isLoading}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {durationOptions.map((opt) => (
                <option key={opt.months} value={opt.months}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Currency Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="checkout-currency-select" className="text-xs font-medium text-foreground">
              Payment currency
            </label>
            <select
              id="checkout-currency-select"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              disabled={isLoading}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {(plan.supported_currencies || [plan.currency || "USD"]).map((curr) => (
                <option key={curr} value={curr}>
                  {curr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quote Calculation Area */}
        <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-6 text-muted-foreground space-y-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs font-medium">Calculating your total…</p>
            </div>
          ) : quoteError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center justify-between">
              <span>{quoteError}</span>
              <Button variant="outline" size="sm" onClick={fetchQuote}>Retry</Button>
            </div>
          ) : quote ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">
                Price breakdown ({quote.months} {quote.months === 1 ? "Month" : "Months"})
              </h3>

              {/* Signal provider fee Line Item */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <span>Signal provider fee</span>
                  <span className="text-[10px] text-muted-foreground/70">({quote.provider_name || "Provider"})</span>
                </span>
                <span className="font-mono font-medium text-foreground">
                  {formatCurrency(quote.provider_total_amount, quote.currency)}
                </span>
              </div>

              {/* Tadex fee Line Item (MUST BE VISIBLY SEPARATE AND CLEARLY LABELED) */}
              <div className="flex items-center justify-between text-sm p-2.5 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-foreground">Tadex fee</span>
                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-medium">Tadex</span>
                </div>
                <span className="font-mono font-semibold text-primary">
                  {formatCurrency(quote.platform_total_amount, quote.currency)}
                </span>
              </div>

              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="text-base font-bold text-foreground">Total to pay</span>
                <span className="text-lg font-bold font-mono text-foreground">
                  {formatCurrency(quote.total_amount, quote.currency)}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Action Button & Disclaimer */}
        <div className="space-y-3">
          {initiateError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold block">
                  {initiateError.toLowerCase().includes("verify your email") || initiateError.toLowerCase().includes("email_verification_required")
                    ? "Verify your email to continue"
                    : "Couldn’t open checkout"}
                </span>
                <span className="text-destructive/90 leading-relaxed block">{initiateError}</span>
              </div>
            </div>
          )}

          <Button
            onClick={handleProceedToPayment}
            disabled={isLoading || !quote || isInitiatingPayment}
            className="w-full text-xs font-semibold py-3 flex items-center justify-center gap-2"
          >
            {isInitiatingPayment ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Opening checkout…
              </>
            ) : (
              "Continue to payment"
            )}
          </Button>
          <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            You’ll finish paying on the payment provider’s website.
          </p>
        </div>
      </div>
    </div>
  );
}
