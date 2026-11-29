"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ReadinessChecklistItem {
  id: string;
  title: string;
  subtitle: string;
  completed: boolean;
  href: string;
  actionText: string;
}

export interface ExecutionReadinessChecklistProps {
  emailVerified: boolean;
  userEmail?: string | null;
  exchangeConnected: boolean;
  activeKeyMasked?: string | null;
  activeExchange?: string | null;
  telegramLinked: boolean;
  telegramUsername?: string | null;
  subscriptionActive: boolean;
  subscriptionTier?: string | null;
  isLoading?: boolean;
  className?: string;
}

export default function ExecutionReadinessChecklist({
  emailVerified,
  userEmail,
  exchangeConnected,
  activeKeyMasked,
  activeExchange,
  telegramLinked,
  telegramUsername,
  subscriptionActive,
  subscriptionTier,
  isLoading = false,
  className,
}: ExecutionReadinessChecklistProps) {
  const items: ReadinessChecklistItem[] = [
    {
      id: "email",
      title: "Email address",
      subtitle: emailVerified
        ? userEmail || "Email verified"
        : "Confirm the email address you use for Tadex.",
      completed: emailVerified,
      href: "/dashboard/settings",
      actionText: emailVerified ? "Verified" : "Verify email",
    },
    {
      id: "exchange",
      title: "Bybit account",
      subtitle:
        exchangeConnected && activeExchange
          ? `Key configured: ${activeExchange.toUpperCase()} (${activeKeyMasked || "****"})`
          : "Add a Bybit API key with trading permissions.",
      completed: exchangeConnected,
      href: "/dashboard/keys",
      actionText: exchangeConnected ? "Manage API key" : "Connect Bybit",
    },
    {
      id: "telegram",
      title: "Telegram alerts",
      subtitle: telegramLinked
        ? (telegramUsername ? `@${telegramUsername.replace(/^@/, "")}` : "Telegram linked")
        : "Link Telegram to get trade alerts.",
      completed: telegramLinked,
      href: "/dashboard/settings/connections",
      actionText: telegramLinked ? "Linked" : "Link Telegram",
    },
    {
      id: "subscription",
      title: "Trading plan",
      subtitle: subscriptionActive
        ? `Tier: ${subscriptionTier || "Active"}`
        : "Find the plan that fits how you trade.",
      completed: subscriptionActive,
      href: "/dashboard/billing",
      actionText: subscriptionActive ? "Manage plan" : "Choose a plan",
    },
  ];

  const completedCount = items.filter((i) => i.completed).length;
  const nextStep = items.find((item) => !item.completed);
  const isFullyReady = !nextStep;

  if (isLoading) {
    return (
      <div
        data-testid="readiness-checklist-skeleton"
        className={cn(
          "rounded-2xl border border-surface-elevated bg-surface-primary p-5 sm:p-6 animate-pulse space-y-4",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 rounded-md bg-surface-secondary" />
          <div className="h-5 w-28 rounded-full bg-surface-secondary" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 rounded-xl border border-surface-elevated bg-surface-secondary/50"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <Card
      data-testid="execution-readiness-checklist"
      className={cn("bg-surface-primary border-surface-elevated shadow-xs", className)}
    >
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2 text-text-primary">
              <ShieldCheck className="h-5 w-5 text-brand-accent shrink-0" />
              <span>Set up your account</span>
            </CardTitle>
            <CardDescription className="text-text-muted mt-0.5">
              Finish setup to use all the features available on your plan.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <span
              data-testid="readiness-progress-pill"
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors",
                isFullyReady
                  ? "bg-status-success/10 text-status-success border-status-success/30"
                  : "bg-surface-secondary text-text-secondary border-surface-elevated"
              )}
            >
              {isFullyReady
                ? "Setup complete"
                : `${completedCount} of ${items.length} complete`}
            </span>
          </div>
        </div>
      </CardHeader>

      {nextStep && (
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-text-primary">Next step</p>
            <p className="text-sm text-text-muted">{nextStep.subtitle}</p>
          </div>
          <Button asChild size="sm"><Link href={nextStep.href}>{nextStep.actionText}</Link></Button>
        </CardContent>
      )}
      <CardContent>
        <details className="border-t border-surface-elevated pt-3">
          <summary className="cursor-pointer text-sm font-medium text-text-secondary">See setup steps</summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((step, idx) => (
              <div
                key={step.id}
                data-testid={`checklist-step-${step.id}`}
                className={cn(
                  "flex flex-col justify-between rounded-xl border p-4 transition-colors duration-150",
                  step.completed
                    ? "border-status-success/30 bg-status-success/5"
                    : "border-surface-elevated bg-surface-subtle/50 hover:bg-surface-subtle"
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
                      Step {idx + 1}
                    </span>
                    {step.completed ? (
                      <CheckCircle2
                        data-testid={`icon-completed-${step.id}`}
                        className="h-4 w-4 text-status-success"
                      />
                    ) : (
                      <Clock
                        data-testid={`icon-pending-${step.id}`}
                        className="h-4 w-4 text-text-tertiary"
                      />
                    )}
                  </div>

                  <p className="mt-2.5 text-sm font-semibold text-text-primary">
                    {step.title}
                  </p>
                  <p className="mt-1 text-xs text-text-muted line-clamp-2 leading-relaxed">
                    {step.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-surface-elevated/60">
                  <Button asChild
                      variant={step.completed ? "ghost" : "outline"}
                      size="sm"
                      className="w-full text-xs h-8"
                    >
                    <Link href={step.href}>
                      <span>{step.actionText}</span>
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
