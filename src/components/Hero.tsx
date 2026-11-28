'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRightIcon } from '@/components/ui/PhosphorIcons';

const SCENARIOS = [
  {
    label: 'Order submitted',
    stopLoss: '72,750 USDT',
    check: 'Stop loss present. Position sizing applied.',
    result: 'Market buy submitted to Bybit',
    detail: '0.0066 BTC · BTCUSDT perpetual',
  },
  {
    label: 'Order skipped',
    stopLoss: 'Missing',
    check: 'A stop loss is required for this signal.',
    result: 'No order sent to Bybit',
    detail: 'Skipped before submission',
  },
] as const;

export default function Hero() {
  const [activeScenario, setActiveScenario] = useState(0);
  const scenario = SCENARIOS[activeScenario];

  return (
    <section className="relative bg-surface-canvas pt-28 pb-12 sm:pt-32 lg:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-5">
          <p className="caption-3 mb-3 text-brand-accent">Tadex beta</p>
          <h1 className="heading-1 hero-heading-gradient">
            Automate Telegram signals on Bybit
          </h1>
          <p className="title-1 mt-4 max-w-lg text-content-secondary">
            Tadex checks incoming signals against your rules before submitting eligible orders on your Bybit account.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/register" className="button-md inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-3 text-content-inverted hover:bg-brand-accentHover focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas">
              Start free <ArrowRightIcon size={18} />
            </Link>
            <a href="#product-demo" className="button-md rounded-xl border border-surface-elevated px-5 py-3 text-content-primary hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-brand-accent">
              Try the demo
            </a>
          </div>
          <p className="body-6 mt-3 text-content-secondary">12 automated trades a month on Free. No credit card required.</p>
        </div>

        <section id="product-demo" tabIndex={-1} aria-labelledby="product-demo-heading" className="scroll-mt-24 rounded-2xl border border-surface-elevated bg-surface-primary shadow-2xl lg:col-span-7">
          <div className="border-b border-surface-elevated p-4 sm:p-6">
            <p className="caption-3 mb-1 text-brand-accent">Simulated execution</p>
            <h2 id="product-demo-heading" className="heading-5 text-content-primary">From signal to order</h2>
            <div role="group" aria-label="Demo scenarios" className="mt-4 grid grid-cols-2 gap-2">
              {SCENARIOS.map(({ label }, index) => (
                <button key={label} type="button" aria-pressed={activeScenario === index} onClick={() => setActiveScenario(index)}
                  className="button-sm min-h-11 rounded-lg border border-surface-elevated px-2 text-content-secondary transition-colors hover:bg-surface-secondary focus-visible:ring-2 focus-visible:ring-brand-accent aria-pressed:border-brand-accent/50 aria-pressed:bg-brand-accentSubtle aria-pressed:text-content-primary">
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true" className="p-4 sm:p-6">
            <ol key={scenario.label} className="execution-demo-steps divide-y divide-surface-elevated">
              <li className="pb-3">
                <h3 className="caption-3 flex items-center gap-2 text-content-secondary">
                  <Image src="/brands/telegram.svg" alt="" width={16} height={16} unoptimized />
                  Telegram signal
                </h3>
                <p className="body-5 mt-1 font-mono text-content-primary">BTCUSDT · Buy · 75,000 USDT</p>
                <p className="body-6 text-content-secondary">Stop loss: {scenario.stopLoss}</p>
              </li>
              <li className="py-3">
                <h3 className="caption-3 text-content-secondary">Risk check</h3>
                <p className="body-5 mt-1 text-content-primary">{scenario.check}</p>
              </li>
              <li className="pt-3">
                <h3 className="caption-3 text-content-secondary">Execution result</h3>
                <p className="title-2 mt-1 text-content-primary">{scenario.result}</p>
                <p className="body-6 text-content-secondary">{scenario.detail}</p>
              </li>
            </ol>
          </div>
        </section>
      </div>
    </section>
  );
}
