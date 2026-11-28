'use client';

import Link from 'next/link';
import ScrollReveal from '@/components/ui/ScrollReveal';
import {
  KeyIcon,
  SlidersIcon,
  LightningIcon,
  ArrowRightIcon,
  CheckIcon,
} from '@/components/ui/PhosphorIcons';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: KeyIcon,
      title: 'Connect Bybit and Telegram',
      bullets: [
        'Create a Tadex account, then connect a Bybit key with read and trade permissions. Keep withdrawals disabled.',
        'Pair your Telegram account for execution alerts.',
        'Funds stay on Bybit. Tadex encrypts API credentials at rest.',
      ],
    },
    {
      number: '02',
      icon: SlidersIcon,
      title: 'Set Your Rules',
      bullets: [
        'Choose which verified signal channels to follow.',
        'Define position sizing (fixed margin or risk % per trade).',
        'Require a stop loss on incoming signals.',
      ],
    },
    {
      number: '03',
      icon: LightningIcon,
      title: 'Review execution',
      bullets: [
        'Tadex evaluates signals and submits eligible orders.',
        'Review submitted orders and their statuses.',
      ],
    },
  ];

  return (
    <section className="py-20 lg:py-24 bg-surface-canvas" id="how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          {/* Section Header */}
          <div className="max-w-[680px] mb-12">
            <h2 className="heading-2 text-content-primary mb-4">
              How Tadex works
            </h2>
            <p className="title-1 text-content-secondary">
              No downloads. No complex code. Just connect, configure, and go.
            </p>
          </div>

          {/* Setup steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  className="relative bg-surface-primary hover:bg-surface-subtle rounded-2xl p-6 border border-surface-elevated transition-[background-color,transform] duration-500 ease-weighted hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="heading-5 text-content-tertiary font-mono">
                        {step.number}
                      </span>
                      <div className="w-12 h-12 rounded-xl bg-surface-secondary border border-surface-elevated text-brand-accent flex items-center justify-center">
                        <Icon size={22} />
                      </div>
                    </div>

                    <h3 className="title-2 text-content-primary mb-4">
                      {step.title}
                    </h3>

                    <ul className="space-y-3">
                      {step.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 body-6 text-content-secondary"
                        >
                          <CheckIcon
                            size={16}
                            className="text-brand-accent flex-shrink-0 mt-0.5"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA Under Steps */}
          <div className="flex flex-col items-start">
            <Link href="#pricing" className="inline-flex items-center justify-center gap-2 bg-brand-accent hover:bg-brand-accentHover text-content-inverted button-md px-6 py-3 rounded-xl transition-[background-color,transform] duration-300 ease-weighted hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas">
                <span>View pricing</span>
                <ArrowRightIcon size={18} />
              </Link>
            <p className="caption-4 text-content-tertiary mt-2">
              No credit card required
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}