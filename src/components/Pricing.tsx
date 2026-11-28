'use client';

import Link from 'next/link';
import ScrollReveal from '@/components/ui/ScrollReveal';
import {
  CheckIcon,
  LightningIcon,
  CrownIcon,
  ShieldCheckIcon,
  LockIcon,
} from '@/components/ui/PhosphorIcons';

export default function Pricing() {
  return (
    <section className="py-20 lg:py-24 bg-surface-canvas relative" id="pricing">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <ScrollReveal>
          {/* Section Header */}
          <div className="max-w-[680px] mb-16">
            <h2 className="heading-2 text-content-primary mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="title-1 text-content-secondary">
              Pricing for the Tadex beta. Provider subscriptions are priced separately.
            </p>
          </div>

          {/* 2 Trader Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto mb-12">
            {/* Card 1: Free Tier */}
            <div className="bg-surface-primary rounded-2xl border border-surface-elevated p-8 flex flex-col justify-between transition-[background-color,transform] duration-500 ease-weighted hover:-translate-y-1">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-xl bg-surface-subtle border border-surface-elevated flex items-center justify-center text-content-secondary">
                    <LightningIcon size={24} />
                  </div>
                  <span className="caption-3 text-content-tertiary bg-surface-subtle px-3 py-1 rounded-full border border-surface-elevated">
                    Free Tier
                  </span>
                </div>

                <h3 className="heading-5 text-content-primary mb-1">Free</h3>
                <p className="caption-4 text-content-tertiary mb-6">
                  Best for: Trying automated execution and small trading setups
                </p>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="heading-3 text-content-primary">₦0</span>
                    <span className="body-5 text-content-tertiary">/ forever</span>
                  </div>
                  <p className="caption-4 text-content-tertiary mt-1">Forever free</p>
                </div>

                <div className="h-px bg-surface-elevated my-6" />

                <div className="mb-8">
                  <p className="caption-3 text-content-primary mb-4">Includes:</p>
                  <ul className="space-y-3 body-6 text-content-secondary">
                    <li className="flex items-start gap-3">
                      <CheckIcon size={16} className="text-brand-accent flex-shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-semibold text-content-primary">
                          12 automated trades
                        </strong>{' '}
                        per month across free communities
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckIcon size={16} className="text-brand-accent flex-shrink-0 mt-0.5" />
                      <span>Connect your Bybit trade-only API key</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckIcon size={16} className="text-brand-accent flex-shrink-0 mt-0.5" />
                      <span>Real-time execution logs & order history</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckIcon size={16} className="text-brand-accent flex-shrink-0 mt-0.5" />
                      <span>Mandatory stop-loss enforcement on signal intake</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckIcon size={16} className="text-brand-accent flex-shrink-0 mt-0.5" />
                      <span>Single Telegram pairing for execution notifications</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <Link href="/register" className="block w-full text-center bg-surface-secondary hover:bg-surface-elevated text-content-primary border border-surface-elevated py-3 px-4 button-md rounded-xl transition-[background-color,transform] duration-300 ease-weighted active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent">
                  Start free
                </Link>
                <p className="caption-4 text-content-tertiary text-center mt-2">
                  No credit card required
                </p>
                <div className="h-px bg-surface-elevated my-4" />
                <p className="caption-5 text-content-tertiary text-center">
                  Paid signal communities set their own subscription prices.
                </p>
              </div>
            </div>

            {/* Card 2: Tadex Premium (Launch Offer) */}
            <div className="bg-surface-subtle text-content-primary rounded-2xl border border-brand-accent p-8 relative flex flex-col justify-between transition-[background-color,transform] duration-500 ease-weighted hover:-translate-y-1">

              <div>
                <div className="flex items-center justify-between mb-6 mt-1">
                  <div className="w-12 h-12 rounded-xl bg-brand-accentSubtle border border-brand-accent/40 text-brand-accent flex items-center justify-center">
                    <CrownIcon size={24} />
                  </div>
                  <span className="caption-3 text-brand-accent bg-brand-accentSubtle border border-brand-accent/40 px-3 py-1 rounded-full">
                    Beta pricing
                  </span>
                </div>

                <h3 className="heading-5 text-content-primary mb-1">
                  Tadex Premium
                </h3>
                <p className="caption-4 text-content-secondary mb-6">
                  Best for: Active traders following multiple channels with custom risk sizing
                </p>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="heading-3 text-brand-accent">₦5,000</span>
                    <span className="body-5 text-content-secondary">/ month</span>
                  </div>
                  <p className="caption-3 text-brand-accent mt-1">
                    Beta launch price
                  </p>
                </div>

                <div className="h-px bg-surface-elevated my-6" />

                <div className="mb-8">
                  <p className="caption-3 text-content-primary mb-4">Premium trade allowance</p>
                  <ul className="space-y-3 body-6 text-content-secondary">
                    <li className="flex items-start gap-2.5">
                      <CheckIcon size={16} className="text-brand-accent flex-shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-semibold text-content-primary">
                          Unlimited automated trades
                        </strong>{' '}
                        for free communities
                      </span>
                    </li>
                  </ul>
                  <h4 className="title-4 mt-6 mb-2 text-content-primary">Planned Premium features</h4>
                  <ul className="list-disc space-y-2 ps-5 body-6 text-content-secondary">
                    <li>Execution queue prioritization</li>
                    <li>Portfolio risk controls, including drawdown caps and daily loss limits</li>
                    <li>Auto break-even, trailing stops and partial take-profit targets</li>
                    <li>Execution analytics and slippage reporting</li>
                  </ul>
                </div>
              </div>

              <div>
                <Link href="/register" className="block w-full text-center bg-brand-accent hover:bg-brand-accentHover text-content-inverted py-3 px-4 button-md rounded-xl transition-[background-color,transform] duration-300 ease-weighted active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent shadow-xs">
                  Start free
                </Link>
                <p className="caption-4 text-brand-accent text-center mt-2">
                  Select your preferred plan inside your dashboard after registration
                </p>
                <div className="h-px bg-surface-elevated my-4" />
                <p className="caption-5 text-content-tertiary text-center">
                  Planned features are in development and availability may vary during beta.
                </p>
              </div>
            </div>
          </div>

          {/* Truthful Security & Infrastructure Strip */}
          <div className="flex flex-wrap items-center justify-center gap-6 caption-2 text-content-tertiary mb-12 max-w-4xl mx-auto text-center">
            <div className="flex items-center gap-2">
              <LockIcon size={16} className="text-brand-accent" />
              <span>Fernet symmetric encryption at rest for API credentials</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheckIcon size={16} className="text-brand-accent" />
              <span>Trade-only API permissions required (withdrawals rejected)</span>
            </div>
          </div>

          {/* Explainer Block: How Tadex Pricing Works */}
          <div className="bg-surface-primary rounded-2xl p-8 border border-surface-elevated max-w-4xl mx-auto">
            <h3 className="title-1 text-content-primary mb-4">
              How Tadex Pricing Works
            </h3>
            <div className="space-y-4 body-6 text-content-secondary">
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-brand-accent mt-2 flex-shrink-0" />
                <p>
                  <strong className="font-semibold text-content-primary">
                    Free communities:
                  </strong>{' '}
                  Free tier includes 12 automated trades/month across all free channels. Premium expands that allowance to unlimited trades for free communities.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-brand-accent mt-2 flex-shrink-0" />
                <p>
                  <strong className="font-semibold text-content-primary">
                    Paid VIP communities:
                  </strong>{' '}
                  Providers set their own subscription prices. Tadex is building subscriber billing for providers.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-brand-accent mt-2 flex-shrink-0" />
                <p>
                  <strong className="font-semibold text-content-primary">
                    Tadex Premium:
                  </strong>{' '}
                  Review your plan and available features in the dashboard before upgrading.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
