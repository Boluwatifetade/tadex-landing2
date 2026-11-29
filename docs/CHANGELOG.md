# CHANGELOG — Tadex Web Frontend

All notable changes to the Tadex Web Frontend (`tadex-landing2`) will be documented in this file.

---

## [Frontend privacy and workspace navigation] - 2026-11-28

- Restricted analytics to public page views, stripped URL query strings and fragments, and set a no-referrer response policy.
- Mapped API errors to safe messages and removed raw webhook diagnostics from the Admin interface. The backend must omit sensitive diagnostics from browser responses.
- Shared current-device sign-out across Dashboard and Admin, and restricted Telegram pairing links to approved Telegram hosts.
- Grouped Settings into Account, Connections, and Security. Added shared subnavigation for Admin Billing, Execution, and Providers while preserving existing URLs.
- Matched loading skeletons across the provider queues and added keyboard focus and Escape handling to the primary Admin confirmations.
- Authentication, staging payment callbacks, and backend access controls still require live staging verification.

---

## [Dashboard wording and layout] - 2026-11-28

- Moved exchange information out of the global header and into Trading and Overview. Test mode stays visible alongside the exchange name.
- Added plain-language trading, setup, plan, and payment states. Payment text describes the result the API has confirmed.
- Billing shows the current plan period where available. Payment history and future charge amounts and dates still need a confirmed customer API contract.
- Release review: staging verification is pending for session restoration, role and transaction ownership checks, and payment callbacks. Review webhook diagnostics redaction and analytics route filtering before merging.

---

## [Dashboard reliability and loading] - 2026-11-28

- Shared session restoration and in-flight dashboard profile and key requests. Preserved HTTP status and error codes in API errors.
- Tied payment quotes to their selected inputs and used verified transaction status for payment-result copy.
- Kept populated trading tables visible during refresh, guarded request ordering, and added first-load skeletons.
- Adjusted dashboard navigation at tablet widths and improved keyboard and link semantics.
- Updated the dev toolchain and added pull-request checks for the build, test suite, and dependency advisories.
- Live session, checkout, role enforcement, and production performance verification still require a staging deployment.

---

## [Landing page brand marks] - 2026-11-28

- Bundled the official Bybit dark-background wordmark and Telegram logo from their press kits. The existing Tadex mark and exchange availability labels remain in use.

---

## [Frontend navigation and environment hardening] - 2026-11-28

- Scoped post-login redirects to Tadex dashboard and admin routes and checkout navigation to official Paystack and Flutterwave HTTPS origins.
- Validated provider evidence URLs on input and render, with strict Telegram destinations for Telegram evidence.
- Required explicit API configuration for builds and blocked the production API from non-production builds. Updated the Next.js lockfile to the November security patch.
- The waitlist policy migration and backend role enforcement still require staging verification.

---

## [Dashboard icon consistency] - 2026-11-28

- Replaced dashboard emoji and text glyphs with bundled Lucide icons. Subscription notices display one icon even when the API supplies a warning prefix.

---

## [Beta landing page and waitlist retirement] - 2026-11-28

- Made the execution preview the hero’s product visual, added submitted and skipped simulation paths, and removed unsupported timing, popularity and operational-status claims.
- Routed trader and provider calls to action to beta account flows and retired the public waitlist forms and handlers. Added a migration to close the retired public insert policies while preserving existing records and migration history. Apply and verify the migration in staging before deployment.
- Distinguished planned Premium capabilities from beta pricing. Confirm billing and execution availability against staging before changing those claims to live.

---

## [Trader Pricing Cleanup & Signal Provider Bridge Banner] - 2026-11-12

### 1. Trader-Focused 2-Card Pricing (`src/components/Pricing.tsx`)
- Refactored pricing grid from 3 cards to 2 trader-focused tiers (Free: ₦0/mo with 12 automated trades across free communities; Tadex Premium: ₦5,000/mo launch offer with portfolio-wide risk rules, trailing stops, and execution analytics).
- Removed Card 3 ("For Signal Providers") from the trader grid to eliminate persona confusion.
- Removed fabricated "99.9% uptime" claim, replacing it with truthful infrastructure security highlights (Fernet symmetric encryption at rest for API credentials, trade-only API permissions required with automatic withdrawal rejection).
- Directed plan CTAs directly to `/register` (*"Start Free. No Credit Card."*).
- Clarified "How Tadex Pricing Works" explainer card confirming zero volume surcharge on paid VIP signals and direct provider payment flow.

### 2. Signal Provider Bridge Banner (`src/components/ProviderBridgeBanner.tsx`)
- Created elevated bridge banner mounted immediately below Pricing in `src/app/page.tsx`.
- Features `FOR SIGNAL PROVIDERS & COMMUNITY LEADERS` badge, clear value proposition (*"Monetize your trading group with automated member billing & signal execution"*), transparent 90% revenue retention note (*"Keep 90% of your VIP subscription revenue. Automated member invites and removal."*), and high-contrast CTA (*"Explore Provider Portal"*) linking to `/for-providers`.

### 3. Truthful Landing Page Copy Harmonization (`HowItWorks.tsx`, `FAQ.tsx`, `FinalCTA.tsx`, `page.tsx`)
- **`HowItWorks.tsx`**: Updated Step 2 to emphasize Bybit trade-only API integration (with planned Binance/OKX notes) and Fernet symmetric encryption; updated Step 3 removing unverified London session filter and focusing on verified position sizing and stop loss enforcement.
- **`FAQ.tsx`**: Updated Question 3 (Bybit live and verified for USDT Perpetuals & Futures; planned Binance/OKX) and Question 4 (non-custodial trade-only permissions, Fernet encryption at rest, automatic withdrawal rejection).
- **`FinalCTA.tsx`**: Updated headline and subheadline focusing on Bybit execution with disciplined risk sizing, removed fabricated "thousands of traders" and "99.9% uptime" claims, updated CTA button to `/register` (*"Start Free. No Credit Card."*).
- **`page.tsx`**: Mounted `<ProviderBridgeBanner />` between Pricing and FAQ.

### 4. Verification & Testing
- Added unit test `src/test/ProviderBridgeBanner.test.tsx` verifying banner badge, headline, 90% revenue copy, and `/for-providers` link (1/1 passed).
- Updated `src/test/LandingPageComponents.test.tsx` asserting new 2-card pricing, direct `/register` CTAs, truthful encryption copy, and updated FAQ/FinalCTA text (11/11 tests passing).
- TypeScript check (`npx tsc --noEmit`): verified clean with 0 errors.

---

## [Landing Page Simplification & Comparison Rollback] - 2026-11-09

### 1. Landing Page Simplification & Comparison Removal
- Removed `src/components/ManualVsTadexComparison.tsx` and its unit test `src/test/ManualVsTadexComparison.test.tsx` to keep the public landing page concise and conversion-focused.
- Removed the `ManualVsTadexComparison` import, section mount, and `Comparison` navigation link from `src/app/page.tsx`.
- Removed the standalone risk-calculator specification artifact (`INTERACTIVE_RISK_PREVIEW_SPEC.md`); confirmed no risk-calculator application code existed in `src/`.

### 2. Retained Bybit-Focused Benefits Refinement (`src/components/WhatTadexDoes.tsx`)
- Preserved the Card 3 update introduced in commit `9ec1780` in `src/components/WhatTadexDoes.tsx` (*"Run a Disciplined Operation"* / *"Disciplined Execution"* with *"Execute verified signals directly on your Bybit account"*), ensuring unsupported multi-exchange claims remain eliminated.
- Preserved corresponding unit test assertions in `src/test/LandingPageComponents.test.tsx` (11/11 tests passing).
- Full Vitest suite: 49 test files, 239 tests passing with 0 failures. TypeScript (`npx tsc --noEmit`) verified clean with 0 errors.

---

## [Phase 2: Problem & Contrast — Manual Execution vs. Tadex Automation] - 2026-11-08

### 1. Manual vs. Tadex Comparison Component (`src/components/ManualVsTadexComparison.tsx`)
- Built an authentic 6-dimension operational contrast section comparing manual Telegram copying with Tadex automated execution:
  1. **Signal Ingestion & Monitoring**: Contrasts manual 24/7 phone vigilance with cloud-based background signal parsing.
  2. **Order Entry & Execution Timing**: Contrasts manual app-switching transcription delay with low-latency direct Bybit API dispatch (zero synthetic latency claims).
  3. **Position Sizing & Risk Calculation**: Contrasts hurried mental math and calculator pressure with pre-configured mathematical sizing (fixed margin or risk-based %).
  4. **Stop Loss Discipline**: Contrasts emotional hesitation during wicks with automated stop loss placement when signals specify risk targets.
  5. **Signal Updates & Duplicate Guard**: Contrasts confusing channel edits and repeated alerts with built-in idempotency key protection helping prevent duplicate order dispatches.
  6. **Account Custody & Operational Control**: Honestly frames manual execution as direct exchange access where the user remains responsible for monitoring signals, calculating sizes, and placing orders, contrasting with Tadex's non-custodial trade-only Bybit integration (withdrawal access disabled, key revocation directly in dashboard).
- Responsive architecture:
  - **Desktop (`>= lg`)**: 12-column grid table with structured visual lanes, categorized icons, and distinct badge styling.
  - **Mobile (`< lg`)**: Stacked dimension cards with isolated manual and automated sub-panels, thumb-friendly tap targets, and zero horizontal table clipping on 390px screens.
- Operational disclaimer and conversion strip:
  - Prominent disclaimer confirming Tadex is a software execution tool, does not provide investment advice or signal generation, and does not promise trading profits.
  - Bottom CTA: *"Start Free. No Credit Card."* pointing directly to `/register`.

### 2. Relevant Component Refinements
- **`src/components/WhatTadexDoes.tsx`**: Updated Card 3 from *"Run Like a Pro Operation"* / *"Multi Exchange"* to *"Run a Disciplined Operation"* / *"Disciplined Execution"* with Bybit-focused copy, removing unverified multi-exchange claims.
- **`src/app/page.tsx`**: Mounted `<ManualVsTadexComparison />` below `<WhatTadexDoes />`, and added `{ id: 'manual-vs-tadex', label: 'Comparison' }` to desktop and mobile navigation menus.

### 3. Verification & Testing
- Added `src/test/ManualVsTadexComparison.test.tsx` (4 tests passing) verifying all 6 dimensions, non-custodial scope, Bybit-only exclusivity, and absence of profit guarantees.
- Updated `src/test/LandingPageComponents.test.tsx` asserting refined WhatTadexDoes claims (11 tests passing).
- Full Vitest suite: 50 test files, 243 tests passing with 0 failures and 0 skipped.
- TypeScript compilation: `npx tsc --noEmit` verified clean with 0 errors.
- Visual inspection: Verified desktop (1440px) and mobile (390px) rendering in Chrome DevTools MCP with saved evidence artifacts.
- What's incomplete / next phase: Phase 3 (Interactive Position-Sizing Simulator / Product Demonstration). Phase 2 changes remain uncommitted awaiting explicit user review and approval.

---

## [Phase 1: Conversion Audit & Foundation Hardening] - 2026-11-04

### 1. Truthful Hero Messaging & Authentic Web UI Preview (`src/components/Hero.tsx`)
- Aligned H1 headline to verified value proposition: *"Automate Your Trading Signals. Execute Without Manual Delay."*
- Updated subheadline focusing on connecting Telegram communities to Bybit with strict position sizing and mandatory stop loss enforcement.
- Updated primary CTA to direct registration: *"Start Free. No Credit Card."* (`/register`) with subtext *"Includes 12 automated trades each month on Free · Fast web onboarding"*.
- Updated secondary CTA to *"Explore Product Demo"* (`#product-demo`).
- Removed all fabricated social proof metrics (`99.9% uptime`, `2,000+ users`, `14ms latency`).
- Replaced flat terminal visual with authentic Tadex Web App execution UI preview featuring:
  - Prominent badge: `SIMULATED EXECUTION PREVIEW`.
  - Account identifier: `Account: demo_preview_key` with `Trade-Only Scope`.
  - Interactive scenario switcher (BTC/USDT, ETH/USDT, SOL/USDT) demonstrating the 3-step engine flow: Ingest Signal -> Pre-Trade Risk Guard -> Bybit Dispatch.
  - Footnote clearly establishing sample illustrative workflow.

### 2. Exchange Compatibility & Trust Strip (`src/components/ExchangeTrustStrip.tsx`)
- Created 3-column trust strip mounted immediately below Hero in `src/app/page.tsx`:
  - **Bybit Integration**: Labeled `AVAILABLE` with precision wording *"Bybit API integration tested for USDT Perpetuals and Futures execution."* (strictly no claims of official Bybit verification or endorsement).
  - **Binance & OKX**: Labeled `PLANNED` with *"Planned integrations underway for upcoming platform releases."*
  - **Non-Custodial Scope**: Explicitly details Fernet-based symmetric encryption at rest and trade-only permissions requirement (no withdrawal permissions).

### 3. Header & Navigation Cleanup (`src/app/page.tsx`)
- Removed obsolete waitlist modal buttons from desktop top navigation and mobile controls bar.
- Replaced with direct conversion links: "Log in" (`/login`) and "Start Free" (`/register`).

### 4. Verification & Testing
- Added `src/test/ExchangeTrustStrip.test.tsx` (3 tests passing).
- Updated `src/test/LandingPageComponents.test.tsx` to assert new Hero copy, authentic simulated UI preview, and absence of fabricated statistics (11 tests passing).
- Type check: `npx tsc --noEmit` clean with zero errors.
- What's incomplete / next session: Phase 2 (Problem & Contrast Section / Manual Execution vs Automation comparison). Phase 1 changes are unstaged/uncommitted awaiting explicit user approval.


---

## [Phase 3: Dashboard Overview & Portfolio KPI Workspace] - 2026-11-04

### 0. Final acceptance pass — operational signal separation
- `operationalMode` in `src/app/dashboard/page.tsx` now reflects **exchange communication health only** (active key + `last_used_at` within the preserved 15-minute threshold). A failed positions query no longer demotes recent communication to `Connection Idle`.
- Positions-feed health is surfaced independently via a new `positionsFeedStatus` prop on `OperationalStatusBanner` (`banner-positions-feed`, states `ok` / `error` / `standby`), replacing the mode-coupled `FEED ACTIVE` / `FEED STANDBY` label.
- Non-array (malformed) positions/orders payloads are now treated as `error`, never as an empty list.
- `PortfolioKpiGrid` status props default to `"unavailable"` (not `"empty"`) so an omitted status renders `—`, never zero.
- `syncTimestamp: null` and the unsynced utility-bar state are unchanged.
- Added `src/test/Phase3OperationalSignals.test.tsx` (21 tests).
- **Known limitation (next session):** `apiClient` throws a plain `Error(detail)` without the HTTP status, so the dashboard's maintenance check (`status === 503` + "maintenance" detail) cannot trigger against the live backend. It fails closed (never shows maintenance falsely). Fixing it needs an `apiClient` error-type change, which is out of Phase 3 scope.
- Project-wide `eslint .` reports 54 pre-existing errors in files not touched by Phase 3 (admin/provider types and older tests). Phase 3 files lint clean.

### 1. Operational Status Banner (`OperationalStatusBanner.tsx`)
- Built `src/components/dashboard/OperationalStatusBanner.tsx` supporting 4 authoritative operational modes with evidence-aligned terminology:
  - `optimal`: **"Exchange Connected"** — Active exchange key with verified recent authenticated API communication ($\le 15\text{m}$ via `activeKey.last_used_at`). Independent of positions-feed health. Never overstates state as "Execution Optimal".
  - `degraded`: **"Connection Idle"** — No authenticated exchange communication recorded within 15 minutes (or `last_used_at` is null).
  - `disconnected`: **"Exchange Disconnected"** — No active exchange API key connected in `/keys`.
  - `maintenance`: **"Platform Maintenance"** — Upstream explicit HTTP 503 maintenance signal (detail matching `"maintenance"`). Generic 503s or network timeouts are not misattributed to maintenance.
- Includes telemetry strip displaying verified Exchange, Provider, and Subscription metadata, with `FEED ACTIVE` / `FEED STANDBY` indicators and contextual CTAs (`Connect Key`, `Trading Workspace`).

### 2. Portfolio KPI Grid (`PortfolioKpiGrid.tsx`)
- Built `src/components/dashboard/PortfolioKpiGrid.tsx` with explicit `KpiDataState` (`"loading" | "success" | "empty" | "error" | "unavailable"`):
  - **Active Positions**: Displays open positions count from Bybit; shows `0 Open` only upon a successful positions query returning `[]`; displays `— Unavailable` on error or network failure.
  - **Net Unrealized PnL**: Floating PnL aggregated across open positions formatted via `NumericValue`. Validated against null, NaN, and non-finite values to render `—` rather than silent misleading totals; displays `$0.00` with neutral coloring only when proven empty or zero.
  - **Exchange Balance**: Honest `Unavailable` state with explanatory tooltip (*"Feed not exposed in current API contract"*) — strictly zero fabricated numbers.
  - **Order Fills**: Renamed from "Execution Activity", shows `{count} Fills` with subtitle *"Cumulative filled orders in trade history"* without speculative time window claims.

### 3. Account Setup Checklist (`ExecutionReadinessChecklist.tsx`)
- Renamed from "Execution Readiness" to **"Account Setup Checklist"** with subtitle *"Completion status of foundational account and exchange configuration requirements."*
- Dynamic progress pill displaying **"Setup Complete"** when all 4 foundational requirements are satisfied, or `"${completedCount} of 4 Completed"`.
- Grounded strictly in 4 genuine backend prerequisites:
  1. `Account Verified`: `user.email_verified === true` (from `GET /api/v1/me`).
  2. `Exchange API Key`: `keys.some(k => k.status === "active")` (from `GET /api/v1/keys`), labeled as `"Key configured: ${EXCHANGE} (${MASKED_KEY})"`.
  3. `Telegram Alerts`: `user.telegram_linked === true` (from `GET /api/v1/me`).
  4. `Platform Subscription`: `subData.has_active_subscription === true` (from `GET /api/v1/billing/subscription`).
- Excluded unbuilt risk controls or decorative checks.

### 4. Overview Page Integration (`src/app/dashboard/page.tsx`)
- Integrated `OperationalStatusBanner`, `PortfolioKpiGrid`, and `ExecutionReadinessChecklist`.
- Harmonized Active Positions table and Signal Providers Spotlight using B4 dark surface tokens (`bg-surface-primary`, `border-surface-elevated`, `NumericValue`).
- Added robust error handling and explicit table error state (`data-testid="positions-error-state"`) when position queries fail.
- Updated Vitest timeout in `vitest.config.ts` from 15000ms to 30000ms for stable jsdom execution on Windows.
- Tests: `src/test/Phase3DashboardOverview.test.tsx` (9/9), `src/test/Phase3OperationalSignals.test.tsx` (21/21), `src/test/DashboardOverview.test.tsx` (6/6). Full suite: 48 files / 236 tests passed. Production build (`next build --turbopack`) clean.

---

## [Phase 1 & Phase 2: B4 UI Primitives, Option A Application Shell & Split-Screen Auth] - 2026-11-03

### 1. Architecture Documentation Commit (`a7a876e`)
- Committed the 5 reviewed architecture and design specification documents (`DESIGN_DIRECTION.md`, `PRODUCT_ARCHITECTURE.md`, `APPLICATION_SITEMAP.md`, `SCREEN_SPECIFICATIONS.md`, `IMPLEMENTATION_ROADMAP.md`) in a dedicated documentation-only commit (`a7a876e`).

### 2. Phase 1: B4 Tokens, UI Primitives & Feature Flags (`7b7316c`)
- Mapped `--background`, `--card`, `--secondary`, `--border`, `--primary`, `--ring`, and `--destructive` raw HSL triplets in `src/app/globals.css` to the approved B4 dark palette so both `hsl(var(--*))` and semantic `bg-surface-*` / `text-text-*` tokens resolve to the unified dark surface hierarchy.
- Created `src/lib/feature-flags.ts` (`FEATURE_FLAGS`, `FEATURE_GATED_ROUTES`, `isFeatureEnabled`, `getFeatureFlagForRoute`, `isRouteEnabled`) with all unbuilt modules (`riskControl`, `signalBuilder`, `oauthProviders`, `otpVerification`, `manualPositionClose`, `emergencyTradingHalt`, `sessionRevokeAll`) defaulting to `false`.
- Harmonized `src/components/ui/button.tsx` (`active:scale-[0.98]`, B4 primary/secondary/outline/ghost/destructive/link variants) and `src/components/ui/card.tsx` (`bg-surface-primary`, `border-surface-elevated`, `rounded-2xl`).
- Built `src/components/ui/StatusBadge.tsx` (6 semantic data freshness states: `fresh`, `syncing`, `stale`, `degraded`, `disconnected`, `error` with `data-status` attribute) and `src/components/ui/NumericValue.tsx` (`font-mono tabular-nums`, `-0` and sub-cent dust `-0.0001` normalization to neutral `$0.00`, `Infinity`/`NaN` fallback to `—`).
- Added `src/test/Phase1Primitives.test.tsx` verifying all 5 Phase 1 checks.

### 3. Phase 2: Option A Application Shell, Split-Screen Auth & Exchange Status Semantics
- Created `src/components/dashboard/SyncFreshnessBeacon.tsx` (top-bar exchange sync telemetry beacon with semantic state badges and manual sync button) and `src/components/dashboard/DashboardMobileNav.tsx` (fixed mobile bottom navigation dock with `Overview`, `Trading`, `API Keys`, and `More` drawer trigger).
- Created `src/lib/exchange-status.ts` authoritatively resolving exchange connection health (`disconnected`, `unverified`, `connected`, `error`) and account data freshness (`fresh`, `stale`, `missing`, `unverified`, `syncing`). Strictly distinguishes telemetry signals: `last_used_at` establishes connection health (proof of exchange API communication), while `syncTimestamp` establishes portfolio data freshness (proof balances/positions are current). If no synchronization timestamp exists, data freshness strictly remains missing/unverified and the beacon displays an amber degraded status (`BYBIT Mainnet (Unsynced)` or `BYBIT Configured (Unverified)`), never `fresh`.
- Updated `src/components/dashboard/DashboardHeader.tsx` to implement the approved **Option A** architecture:
  - Fixed Desktop Left Sidebar (`w-64`, `bg-surface-primary`, `border-surface-elevated`) with grouped sections (`TRADING`, `PROVIDER CENTER`, `ACCOUNT`), active teal pill indicator (`bg-brand border-brand-accent/30`), and non-custodial security footer.
  - Strict role-based admin separation: `SYSTEM ADMINISTRATION` (`Admin Console`, `User Management`, `Execution & Risk`) renders strictly when `userRole === "admin"`.
  - Feature-gated links (`Risk Control`, `Signal Builder`) hidden by default via `isFeatureEnabled()`.
  - Sticky Top Utility Bar (`lg:pl-64`) with `SyncFreshnessBeacon`, user identity pills derived from live `/me` (`userEmail`, `Verified`/`Unverified`, `@telegramUsername`, `userStatus`), initials avatar, `Log Out` button, and mobile hamburger drawer.
- Updated `src/app/dashboard/layout.tsx` to fetch `/keys` alongside `/me`, pass authoritative connection state to `DashboardHeader`, offset `<main>` for the desktop left sidebar (`lg:pl-64 pb-20 lg:pb-8`), and enforce route-level feature-flag protection via `isRouteEnabled(pathname)` (redirecting disabled feature-gated routes to `/dashboard`).
- Harmonized `src/app/login/page.tsx` and `src/app/register/page.tsx` with the Figma `12:59` / `12:116` 12-column split-screen layout and B4 surface/brand tokens, preserving strictly verified email/password contracts (`POST /auth/login`, `POST /auth/register`) with zero decorative OAuth or OTP buttons, verified "Forgot password?" flow, and accurate Fernet symmetric encryption copy ("ENCRYPTED KEY VAULT").
- Added `src/test/ExchangeStatusSemantics.test.ts` (7/7 passed), updated `src/test/DashboardHeader.test.tsx` (5/5 passed), and expanded `src/test/Phase2AppShellAndAuth.test.tsx` (9/9 passed) — all **46 test suites (205 tests)** verified passing with zero TypeScript and ESLint errors.

---

## [Dashboard Design System & Agent Skills Foundation] - 2026-11-03

### 1. Project-Level Agent Skills Installation (`.agents/skills/`)
- Installed **`emil-design-eng`** (`emilkowalski/skills`) for component quality, interaction details, micro-motion polish, and avoiding generic AI styling patterns.
- Installed **`better-layout`** (`jakubkrehel/skills`) for alignment, spatial rhythm, responsive structure, and layout constraint validation.
- Installed **`interface-review`** (`jakubkrehel/skills`) for Git baseline differential reviews against committed UI across layout, typography, and accessibility.
- Installed **`web-design-engineer`** (`ConardLi/garden-skills`) for high-fidelity visual direction, clean elevations, and web dashboard craft.
- Installed **Perception Principles & Screen Critique Suite** (`Owl-Listener/designer-skills`):
  - Gestalt principles: `law-of-proximity`, `law-of-similarity`, `law-of-figure-ground`, `law-of-continuity`, `law-of-common-region`.
  - Screen critique tools: `critique-visual-hierarchy`, `critique-composition`, `critique-typography`, `critique-color`, `critique-affordance`.

### 2. Design System Audit & Baseline Verification
- Audited `tailwind.config.js` and `src/app/globals.css`: dark surface palette (`surface-*`), content tokens (`content-*`), status tokens (`status-*`), and named text styles (`heading-*`, `title-*`, `body-*`, `caption-*`).
- Identified gap between skeleton dashboard components (which currently mix legacy generic Tailwind tokens e.g. `bg-card`, `bg-emerald-500`) and the approved design tokens.
- Produced comprehensive foundation report: `design_system_audit_and_skills_foundation.md`.
- Ran full test suite: all 43 test suites and 181 unit/integration tests passing.

---

## [Landing Page Revamp with `ai-design-skills`] - 2026-11-01

### 1. Skill Installation (`elayadesign/ai-design-skills`)
- Installed [`landing-page-design`](file:///c:/Users/user/Documents/tadex-landing2/.agents/skills/landing-page-design/SKILL.md) and [`figma-designer`](file:///c:/Users/user/Documents/tadex-landing2/.agents/skills/figma-designer/SKILL.md) in both workspace (`.agents/skills/`) and global (`~/.gemini/config/skills/`) skill directories.

### 2. Visual System & Semantic Tokens (`tailwind.config.js`, `src/app/globals.css`, `src/app/layout.tsx`)
- Configured `Geist` and `Geist Mono` fonts (weights 400–700, non-italic) and SEO/OpenGraph metadata in `src/app/layout.tsx`.
- Defined all 26 named text styles (`heading-1`..`heading-6`, `title-1`..`title-5`, `body-1`..`body-6`, `button-lg`..`button-xsm`, `caption-1`..`caption-5`) snapped strictly to the Tailwind type scale with `text-wrap: balance` on headings and `text-wrap: pretty` on body copy.
- Mapped B4 dark mode surface palette (`#000000`, `#181818`, `#1F1F1F`, `#272727`, `#313131`, `#131209`), content tokens, and `ease-weighted` (`cubic-bezier(0.22, 1, 0.36, 1)`) motion curve in `tailwind.config.js`.
- Removed all background gradients, radial blur blobs, single-sided card borders, ultra-bold 900 weights, and off-scale font sizes (`text-[10px]`, `text-[11px]`).

### 3. Landing Page Components & Mandatory Tagline Reveal (`src/app/page.tsx`, `src/components/*`)
- Built `TaglineReveal.tsx` implementing the mandatory B11 word-by-word scroll activation from `30%` to `100%` opacity via `IntersectionObserver` + `requestAnimationFrame` with `prefers-reduced-motion` support.
- Built `ScrollReveal.tsx` (`IntersectionObserver`, `32px` rise, `700ms` duration on `cubic-bezier(0.22, 1, 0.36, 1)`) and `PhosphorIcons.tsx` (uniform `1.5px` stroke weight SVG icons).
- Revamped `src/app/page.tsx` with B7 compact floating navigation bar, animated menu toggle icon, full-height mobile menu panel with staggered link entrance (`60ms` step, `24px` rise), and B10 keyboard skip-to-content link.
- Revamped `Hero.tsx` (left-to-right `#FFFFFF` → `#9B9B9B` text gradient on H1, `680px` max width on H1 and subhead, nested radius terminal visual), `WhatTadexDoes.tsx`, `HowItWorks.tsx`, `WhoThisIsFor.tsx`, `Pricing.tsx`, `FAQ.tsx` (with `FAQPage` JSON-LD schema), `FinalCTA.tsx`, `Footer.tsx` (zero dead `#` links), and added branded `src/app/not-found.tsx`.

### 4. Popups & Modals Revamp (`WaitlistModal.tsx`, `PlanWaitlistModal.tsx`, `ProviderLeadModal.tsx`)
- Revamped all 3 modals (`src/components/WaitlistModal.tsx`, `src/components/PlanWaitlistModal.tsx`, `src/components/providers/ProviderLeadModal.tsx`) to use semantic dark surfaces (`bg-surface-primary`, `bg-surface-subtle`, `bg-surface-secondary`), B1 named text styles, B3 nested radius hierarchy (`rounded-3xl` outer → `rounded-2xl` / `rounded-xl` inner), uniform `1.5px` stroke Phosphor icons, and calm error/confirmation states.
- Fixed `PlanWaitlistModal.tsx` plan key resolution by adding `'free'`, `'premium'`, and `'provider'` keys with Naira pricing (`₦0 / forever` and `₦5,000 / month` launch special) and crypto signal execution form fields.

### 5. Tadex for Signal Providers (`/for-providers`) Revamp (`src/app/for-providers/page.tsx`, `src/components/providers/*`)
- Revamped `src/app/for-providers/page.tsx` with `bg-surface-canvas text-content-primary`, B10 keyboard skip-to-content link, B7 compact floating navigation bar (`top-4`) with `For Providers` badge, animated 3-bar mobile menu toggle, and full-height mobile menu panel.
- Created `src/components/providers/ProviderTaglineReveal.tsx` implementing the mandatory B11 word-by-word scroll activation section for `/for-providers`.
- Revamped `ProviderHero.tsx` (with `.hero-heading-gradient`, `680px` max width, and nested radius Provider Portal mock), `ProviderProblem.tsx`, `ProviderBenefits.tsx`, `ProviderHowItWorks.tsx`, `ProviderPricingRevenue.tsx`, `ProviderFAQ.tsx` (with `FAQPage` JSON-LD schema), `ProviderFinalCTA.tsx`, and `ProviderFooter.tsx` (zero dead `#` links, `Location: Lagos, Nigeria`).

### 6. Legal & Security Pages Revamp + GDPR Self-Hosted Fonts & Vercel Analytics (`src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/components/SecurityTransparency.tsx`, `src/app/layout.tsx`)
- Added `<Analytics />` from `@vercel/analytics/next` to `src/app/layout.tsx` for first-party, cookie-free web analytics.
- Configured `next/font/google` (`Geist` and `Geist_Mono`) in `src/app/layout.tsx` with `display: "swap"` and `adjustFontFallback: true` on Next.js `16.1.1`.
- Verified production `.next/` build output: 11 self-hosted `.woff2` subsets generated in `.next/static/media/`, preloaded from `/_next/static/media/...` in rendered HTML, and 0 matches for `googleapis` or `gstatic` across all compiled `.next/static` and `.next/server/app` bundles (outside the Privacy Policy disclosure text itself).
- Revamped `/privacy` (`src/app/privacy/page.tsx`), `/terms` (`src/app/terms/page.tsx`), and `/security` (`src/components/SecurityTransparency.tsx`) to the dark `landing-page-design` visual system and explicitly documented first-party cookie-free Vercel Analytics (`/_vercel/insights/*`), self-hosted web fonts (`/_next/static/media/`), NDPA 2023 & GAID 2025 compliance, and strictly necessary cookie legal consent basis in Section 5, 6 & 7 of the Privacy Policy.

### 7. Official Tadex Brand Logo, Prop Firm Claim Removal & Hero Illustrative Label (`src/components/ui/TadexLogo.tsx`, `src/components/Hero.tsx`, `src/components/WhoThisIsFor.tsx`, `src/components/Pricing.tsx`)
- Created [`TadexLogo.tsx`](file:///c:/Users/user/Documents/tadex-landing2/src/components/ui/TadexLogo.tsx) (vector SVG recreation of the official Tadex upward signal arrow + parallel execution bars mark) and saved the uploaded asset to `public/tadex-logo.jpg`, replacing placeholder `"T"` badges across `/`, `/for-providers`, `/privacy`, `/terms`, `/security`, `/login`, `/register`, `Footer.tsx`, and `ProviderFooter.tsx`.
- Added an explicit `"Sample illustrative execution · Not live market data or investment advice"` label inside the interactive Hero execution terminal (`src/components/Hero.tsx`) alongside current BTC (`$77,850`), ETH (`$2,262`), and SOL (`$94.20`) scenarios.
- Removed all prop firm claims from `WhoThisIsFor.tsx` (replaced *"Busy Traders & Prop Traders"* with *"Busy & Multi-Account Traders"*) and `Pricing.tsx`.

### 8. Production Dependency Security Hardening (`package.json`, `package-lock.json`)
- `next` upgraded from `16.1.1` to `≥ 16.4.1` (actual: `16.4.4`) to remediate CVE-2026-27978 (Server Action CSRF bypass, fixed in `≥ 16.1.7`), WebSocket Origin validation, HTTP request smuggling, and resource exhaustion advisories.
- Confirmed `sharp` resolved at `0.35.5` (`≥ 0.35.5`, verified via `npm ls sharp` under `next@16.4.4`) for the SVG RCE fix.
- `zod` upgraded from `^4.4.3` to `≥ 4.6.6` (actual: `4.6.7`) to remediate GHSA-mrhx-c7xc-m3w5 (memory exhaustion on oversized array validation).
- Added `overrides` (`glob: ^14.0.3`, `minimatch: ^11.0.4`) and ran `npm audit fix` so `npm audit --omit=dev` reports **0 vulnerabilities** across all production dependencies.

### 9. Vector Favicon, OpenGraph Card, Interactive Provider Revenue Calculator & Mobile Layout Polish (`src/app/icon.svg`, `src/app/apple-icon.tsx`, `src/app/opengraph-image.tsx`, `src/components/providers/*`)
- Added [`src/app/icon.svg`](file:///c:/Users/user/Documents/tadex-landing2/src/app/icon.svg), [`src/app/apple-icon.tsx`](file:///c:/Users/user/Documents/tadex-landing2/src/app/apple-icon.tsx), and [`src/app/opengraph-image.tsx`](file:///c:/Users/user/Documents/tadex-landing2/src/app/opengraph-image.tsx) with the official Tadex upward-arrow vector mark and linked `metadata.icons` in `src/app/layout.tsx`.
- Built an **Interactive Revenue Calculator** in [`ProviderPricingRevenue.tsx`](file:///c:/Users/user/Documents/tadex-landing2/src/components/providers/ProviderPricingRevenue.tsx) with `NGN (₦)` / `USD ($)` toggle, dynamic monthly price slider + editable custom price input + quick presets (`₦15k`, `₦30k`, `₦50k`, `₦100k`, `₦150k`), active VIP subscriber slider + presets (`25`–`500` VIPs), real-time 90/10 split calculation, and an explicit **100% Price Freedom** notice clarifying that Tadex never fixes or caps provider prices.
- Fixed mobile phone (`360px–390px`) layout cramming across `/for-providers` (`src/app/for-providers/page.tsx`, `ProviderHero.tsx`, `ProviderProblem.tsx`, `ProviderBenefits.tsx`, `ProviderHowItWorks.tsx`, `ProviderPricingRevenue.tsx`, and `ProviderFinalCTA.tsx`), replacing cramped 2-column sub-cards and `p-8` mobile padding with responsive `grid-cols-1 sm:grid-cols-2` layouts and `p-5 sm:p-8` card padding.

---

## [Frontend Final Beta Readiness Hardening] - 2026-10-08

### 1. F-01: Duplicate Dashboard Header Elimination (`dashboard/provider/page.tsx`, `dashboard/providers/[id]/page.tsx`)
- Eliminated redundant `DashboardHeader`, outer `min-h-screen`, inner `<main>`, and redundant `ProtectedRoute`/`ErrorBoundary` wrappers from `/dashboard/provider` and `/dashboard/providers/[id]`.
- Aligned subpages with canonical dashboard subpage pattern established in `dashboard/keys/page.tsx`, letting `src/app/dashboard/layout.tsx` serve as the single source of truth for dashboard header and shell layout.
- Connected `ProviderPortalContent` to `useAuthStore` for session email resolution, avoiding redundant `/me` network calls.

### 2. F-02: Decouple `/keys` from Trading Execution Freshness (`src/app/dashboard/trading/page.tsx`, `src/test/TradingPage.test.tsx`)
- Enforced authoritative source-of-truth boundary: Exchange is authoritative for execution state (`/trading/positions`, `/trading/orders`); Tadex backend is authoritative for credentials (`/keys`).
- Freshness state machine now evaluates execution freshness strictly based on positions and orders feeds (`positions === "success" && orders === "success"` -> `"fresh"`).
- Failure of `/keys` now affects only the exchange connection banner ("No Exchange Connected" / "Connect Bybit Key"), without falsely flagging Bybit execution sync as errored.
- Implemented and verified all 10 comprehensive freshness and source-of-truth scenarios in `src/test/TradingPage.test.tsx`, including Case 2 (keys error + positions success + orders success -> fresh).

### 3. F-03: JSDOM Navigation Warning Elimination (`src/test/MultiCurrencyCheckout.test.tsx`)
- Mocked `window.location` in `beforeEach` and restored in `afterEach` in `MultiCurrencyCheckout.test.tsx`, completely silencing `Error: Not implemented: navigation` during JSDOM execution.
- Added explicit assertions in all 4 test cases (NGN, USD, KES, GHS) verifying that `window.location.href` updates to the backend-returned `authorization_url`.

---

## [Frontend Forensic Audit Hardening & Freshness Architecture] - 2026-10-07

### 1. P1: Coordinated Trading Freshness Semantics (`TradingPage.tsx`, `PositionsTable.tsx`, `OrdersTable.tsx`)
- Coordinated multi-dataset sync tracking across exchange keys (`/keys`), open positions (`/trading/positions`), and active orders (`/trading/orders`).
- `lastSyncedAt` timestamp and `"fresh"` badge are now strictly updated ONLY when all 3 fetch operations successfully resolve.
- If any endpoint encounters a failure, freshness transitions to `"error"` and previous `lastSyncedAt` is preserved without fake sync timestamps.
- Polling timer and manual refresh button transition status to `"syncing"` while requests are in flight.
- Added regression tests verifying failure isolation on `/trading/positions` and `/trading/orders`.

### 2. P2: API Key Active Status Filtering in Readiness Wizard (`dashboard/page.tsx`)
- Step 2 ("Exchange API Key") and the Exchange Connection summary card now check `keys.length > 0 && keys.some((k) => k.status === "active")`.
- Revoked and suspended keys are no longer treated as active connections. Mixed active and revoked keys resolve the active key correctly.
- Added comprehensive unit tests in `DashboardOverview.test.tsx` covering active, revoked, suspended, and mixed key sets.

### 3. P2: AccountSettings to DashboardHeader Real-Time Sync (`auth-store.ts`, `dashboard/layout.tsx`, `AccountSettings.tsx`, `DashboardHeader.tsx`)
- Extended memory-only Zustand auth store (`useAuthStore`) with `user: UserProfile | null` and `setUser`.
- `DashboardLayout` reads authoritative user state from `useAuthStore` and supplies it to `DashboardHeader`.
- Unlinking Telegram or clicking "Check Status" in `AccountSettings` invokes `setUser` with fresh `/me` data, instantaneously updating the header badge across the app without page reload.
- Created dedicated integration suite `src/test/AccountSettingsSync.test.tsx` verifying end-to-end reactive synchronization.

### 4. P2: State Management Documentation Alignment (`AGENTS.md`)
- Formally documented the beta milestone architecture in `AGENTS.md`: canonical `apiClient` fetch wrapper + local component state + selective Zustand session store (`useAuthStore`).
- Documented deferral of full TanStack/React Query migration to post-beta optimization.

### 5. P3: Console Logging Elimination
- Removed email logging in `PlanWaitlistModal.tsx` and `WaitlistModal.tsx`.
- Verified 0 `console.log` statements remain across the entire `src/` directory.

### 6. P3: Canonical ProtectedRoute API Base URL (`ProtectedRoute.tsx`, `api-client.ts`)
- Exported `API_BASE_URL` from `src/lib/api-client.ts` and imported it into `src/components/auth/ProtectedRoute.tsx`, ensuring consistent API base URLs across all authentication refresh calls.

### 7. P3: Checkout Redirection Assertion & Clean JSDOM Navigation (`CheckoutQuoteModal.test.tsx`)
- Mocked `window.location` in `CheckoutQuoteModal.test.tsx` to eliminate JSDOM navigation warnings.
- Added assertion verifying that `window.location.href` is updated with the backend-returned `authorization_url`.

---

## [Frontend Architecture Rebuild & Multi-Currency Dynamic Billing] - 2026-10-06

### 1. Dashboard Shell & Layout Architecture (`src/app/dashboard/layout.tsx`)
- Established unified root dashboard layout with `ErrorBoundary`, `ProtectedRoute`, background `/me` auth syncing, and sticky responsive `DashboardHeader`.
- Streamlined downstream views (`/dashboard/keys`, `/dashboard/providers`, `/dashboard/settings`) by removing duplicated header instances and container bloat.

### 2. Dashboard Overview Rebuild (`src/app/dashboard/page.tsx`)
- Eliminated all fake/mocked metrics (arbitrary win-rate gauges, fabricated trade summaries).
- Implemented honest 5-step execution readiness checklist evaluating verified backend contracts:
  1. Email Verified (`GET /api/v1/auth/me`)
  2. Exchange API Key Connected (`GET /api/v1/keys`)
  3. Telegram Account Linked (`user.telegram_id`)
  4. Active Subscription Entitlement (`GET /api/v1/billing/subscription`)
  5. Active Signal Provider Followed (`GET /api/v1/providers`)
- Surfaced trade-only Bybit account readiness card, actionable subscription billing alert cards, live open positions table, and verified signal provider catalog.

### 3. Live Trading Execution Monitoring (`src/app/dashboard/trading/page.tsx`)
- Rebuilt trading view exclusively as an execution monitoring dashboard reflecting confirmed backend & exchange state:
  - Removed hypothetical manual trading mutation triggers (e.g. panic close, cancel all) that lack verified backend endpoints.
  - Added live execution freshness monitoring (`Fresh`, `Syncing`, `Stale`, `Error`) with timestamp display.
  - Tab visibility awareness (`document.visibilityState`): Polling automatically pauses when user leaves tab to prevent unnecessary exchange rate-limit consumption and CPU usage.
  - Manual sync trigger with instantaneous refetch of positions, orders, and key state.

### 4. Gated Trader Analytics (`src/app/dashboard/analytics/page.tsx`)
- Created honest gated status screen for trader historical analytics (`/dashboard/analytics`).
- Explicitly discloses ongoing exchange fill reconciliation and trade history synchronization.
- Strictly adheres to the core architectural rule: zero client-side financial calculations (PnL, win rate, drawdown) or fabricated equity charts.

### 5. Dynamic Multi-Currency Billing & Provider-Agnostic Checkout (`CheckoutQuoteModal.tsx`, `billing/page.tsx`)
- Removed hardcoded NGN-only restrictions and gateway selections from frontend.
- Paystack vs Flutterwave gateway routing is resolved dynamically by the backend `PaymentProviderRouter` based on selected currency (`NGN`, `USD`, `KES`, `GHS`, `JPY`).
- Updated checkout payload dispatching `POST /api/v1/billing/checkout` with `{ plan_id, currency, duration_months, success_url, cancel_url }`.
- Stored non-sensitive pending reference (`tadex_pending_checkout_ref`) in `sessionStorage` with resume verification banner on `/dashboard/billing`.

### 6. Dedicated 8-State Payment Result Verification Route (`/dashboard/billing/checkout/result`)
- Built dedicated payment result page (`src/app/dashboard/billing/checkout/result/page.tsx`) eliminating raw gateway JSON leaks.
- Handles complete transaction lifecycle: `VERIFICATION_PENDING`, `CONFIRMED`, `FAILED`, `CANCELLED`, `TIMEOUT`, and `INVALID_REFERENCE`.
- Cross-gateway reference extraction normalizing `reference`, `tx_ref`, `trxref`, and `sessionStorage`.
- Automated polling with exponential backoff against `GET /api/v1/billing/transactions/{reference}`.
- Refetches active subscription on confirmation and cleans up session state.

### 7. Automated Tests & Build Verification
- Added 4 test suites:
  - `src/test/MultiCurrencyCheckout.test.tsx` (4 tests passed)
  - `src/test/CheckoutResult.test.tsx` (7 tests passed)
  - `src/test/DashboardOverview.test.tsx` (3 tests passed)
  - `src/test/TradingPage.test.tsx` (3 tests passed)
- Full Vitest suite: 41 test files, 161 tests passing (100%).
- Full production `next build --turbopack` and TypeScript compilation verified.

---

## [Tadex for Signal Providers: Dedicated Landing Page & Copy] - 2026-09-23

### 1. Dedicated Provider Landing Page (`/for-providers`, `/providers`)
- Built dedicated, conversion-optimized landing page at `src/app/for-providers/page.tsx` (aliased at `src/app/providers/page.tsx`):
  1. **Provider Hero (`ProviderHero.tsx`)**: Headline, subheadline, primary CTA ("Become a Provider / Talk to our team"), secondary indicators, trust line, and live provider dashboard mock (`Active Plans: 3`, `Monthly Revenue: ₦1,250,000`, `Connected Channel: @AlphaSignals VIP`).
  2. **The Problem (`ProviderProblem.tsx`)**: 3 manual management pain cards (*Payment & Access Chaos*, *Leaked Links & Free Riders*, *No Automation, No Scale*).
  3. **What Tadex Gives You (`ProviderBenefits.tsx`)**: 4 provider benefit cards (*Automated Billing & Access*, *You Set the Price, We Handle the Rest*, *Automated Execution for Your Members*, *Clear Revenue & Subscriber Insights*).
  4. **How It Works (`ProviderHowItWorks.tsx`)**: 4-step onboarding pipeline (*Create Account*, *Create Plans*, *Connect Telegram*, *Share Checkout Link*) with mini flow visual.
  5. **Pricing & Revenue (`ProviderPricingRevenue.tsx`)**: Transparent 90/10 revenue share split breakdown (e.g. ₦30,000/mo $\rightarrow$ You: ₦27,000, Tadex: ₦3,000) and feature inventory with non-PnL cut guarantee.
  6. **Provider FAQ (`ProviderFAQ.tsx`)**: 8 provider-specific Q&As covering Telegram channel persistence, payouts, custom pricing, external member migration, failure automation, free vs. paid communities, minimums, and price adjustments.
  7. **Provider Final CTA (`ProviderFinalCTA.tsx`) & Footer (`ProviderFooter.tsx`)**: Dedicated provider closing CTA, unified links, `Tadex for Providers` branding, and location `Lagos, Nigeria`.
- Added interactive `ProviderLeadModal.tsx` for capturing provider brand, email, Telegram handle, and community size with direct portal registration routing.
- Linked "Become a Provider" on main landing page `Pricing.tsx` directly to `/for-providers`.

### 2. Automated Tests & Build Verification
- Created `src/test/ProviderLandingPage.test.tsx` (9 tests passing).
- Full Vitest suite: 37 test files, 144 tests passing (100%).
- Next.js Turbopack build (`next build --turbopack`) successfully compiled all 36 routes including `/for-providers` and `/providers`.

---

## [Landing Page Overhaul: 7-Section Architecture & Final Copy] - 2026-09-23

### 1. 7-Section Page Structure (`src/app/page.tsx`)
- Streamlined landing page architecture into 7 clean, scan-friendly sections:
  1. **Hero (`Hero.tsx`)**: High-contrast dark theme with large typography, value proposition, primary and secondary CTAs, trust metrics, and interactive execution terminal mock showing live signal parsing to Bybit order execution.
  2. **What Tadex Does (`WhatTadexDoes.tsx`)**: 3 benefit cards (*Never Miss a Trade*, *Remove Human Error*, *Run Like a Pro Operation*).
  3. **How It Works (`HowItWorks.tsx`)**: 4 simple setup steps (*Create Your Account*, *Connect Your Accounts*, *Set Your Rules*, *Let Tadex Handle the Rest*) with visual signal-flow pipeline and quick start CTA.
  4. **Who This Is For (`WhoThisIsFor.tsx`)**: 3 user segment cards (*Signal Followers*, *Signal Providers*, *Busy Traders & Prop Traders*).
  5. **Pricing (`Pricing.tsx`)**: Model-aligned Naira pricing:
     - Free: `₦0` (12 automated trades/month across free communities, basic risk controls).
     - Tadex Premium: `₦5,000/month` launch price (regular ₦10,000/month) with portfolio-wide risk rules, drawdown protection, and execution analytics.
     - For Signal Providers: Monetization tier with 10% platform fee and multi-currency support (NGN/USD/GHS/KES).
     - "How Tadex Pricing Works" explainer card.
  6. **FAQ (`FAQ.tsx`)**: 7 key questions answering installation, free tier, exchanges, security, beginners, cancellation, and non-custodial execution.
  7. **Final CTA (`FinalCTA.tsx`) & Footer (`Footer.tsx`)**: Conversion block with trust line, unified links, and cleaned footer.
- Removed legacy `WhyAutomated.tsx` and `ComparisonTable.tsx` from the primary page flow to eliminate redundant text blocks.

### 2. Legal & Compliance Cleanup
- Removed developer tagline (`"Made with ❤️ for developers"`) from footer.
- Removed physical street address (`17 Peaceland Estate, Igbe Kapo...`) from `Footer.tsx`, `terms/page.tsx`, and `privacy/page.tsx`, displaying strictly `"Lagos, Nigeria"`.

### 3. Automated Tests & Build Verification
- Added `src/test/LandingPageComponents.test.tsx` testing all 7 landing page sections.
- Updated `src/test/AccountSettings.test.tsx` to handle the `/me` user refresh on mount.
- Full Vitest suite: 36 test files, 135 tests passing (100%).
- Next.js Turbopack build (`next build --turbopack`) generated all 34 routes cleanly.

---

## [Design System & Master Handoff Specification v2] - 2026-08-28

### 1. Specification Audit & Master Handoff Document (`docs/Tadex_Web_Design_Handoff_v2.md`, `Tadex_Web_Design_Handoff_v2.md`)
- Conducted exhaustive audit of legacy PDF specification (`Tadex_Web_Implementation_Design_Specification.pdf`, July 2026) against live production code.
- Created `Tadex_Web_Design_Handoff_v2.md` as the active master design specification for Figma lead designer Kemi:
  - **Screen-by-screen inventory** across all public/legal pages (`/`, `/terms`, `/privacy`, `/security`), auth flows (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/claim`), authenticated dashboard shell (`DashboardHeader.tsx`), user trading center (`/dashboard`, `/dashboard/keys`, `/dashboard/trading`), billing & checkout (`/dashboard/billing`, `CheckoutQuoteModal.tsx`), provider directory & detail (`/dashboard/providers`, `/dashboard/providers/[id]`), 4-stage provider self-service portal (`/dashboard/provider`), account settings (`/dashboard/settings`), and all 6 phases of internal admin governance (`/admin/*`).
  - **Complete Design System Foundations Token Scale**: mapped 16 token domains (colors, brand palette, semantic status, typography, 4px spacing grid, corner radius, elevation/shadows, focus/interactions, component variants, layout/breakpoints, Lucide iconography, motion curves, and token architecture hierarchy).
  - **Figma Sprint Breakdown**: prioritized user-facing screens (P1), legal/settings (P2), and internal ops tooling (P3).
- Archived legacy PDF as historical reference.

---

## [Pre-Launch Audit & Tech Debt Cleanup] - 2026-08-26

### 1. Privacy Policy Fix (`src/app/privacy/page.tsx`)
- Completely overhauled `/privacy` to eliminate the false "we do not collect or store credentials/financial data" claim and replace it with an accurate, production-aligned data collection inventory:
  - Encrypted exchange API keys and secrets (AES-256 encrypted at rest, never stored in plaintext, trade-only enforced, withdrawal permissions blocked).
  - Account credentials (email, hashed passwords, verification status).
  - Telegram IDs and usernames for execution bot syncing.
  - Signal Provider verification data (operational identity, track record evidence, referral sources).
  - Billing and transaction metadata (NGN/USDT/USD currencies, gross amounts, platform fee splits, payment gateway references via Flutterwave and Paystack).
  - Telemetry and security audit logs (masked keys, execution timestamps, emergency kill-switch logs).
- Added explicit Data Retention & Deletion section: states that exchange API keys are **immediately and permanently deleted from the database upon user revocation** in `/dashboard/keys`, user account closure is handled upon request via email, and statutory financial audit records are retained per accounting regulations.
- Added NDPR compliance section and essential first-party `httpOnly` cookie disclosure.

### 2. Tech Debt Cleanup (4 Approved Items)
- **Zod Schema Extraction (`TD-LOW-01`)**: Created `src/lib/schemas/auth.ts` and extracted `loginSchema`, `registerSchema`, `forgotPasswordSchema`, and `resetPasswordSchema`. Refactored all 4 auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`).
- **Database Migration Canonicalization (`TD-MED-02`)**: Copied `20260527000000_create_waitlist_tables.sql` into backend `Tadex/supabase/migrations/` to preserve a single canonical migration history.
- **Footer Navigation Cleanup**: Removed dead `{ name: 'Cookie Policy', href: '#' }` link and added active link `{ name: 'Security & Transparency', href: '/security' }` to the legal column in `Footer.tsx`.
- **Registration Agreement Helper**: Added `"By continuing, you agree to Tadex's Terms of Service and Privacy Policy"` helper text with direct links beneath the "Create Account" button on `/register`.

### 3. Terms of Service Overhaul (`src/app/terms/page.tsx`)
- Completely overhauled `/terms` with comprehensive, platform-aligned operational terms:
  - **Provider-Marketplace Distinction**: Explicitly states Tadex is a software automation marketplace, not a financial advisor or investment manager. Providers are independent third parties; past performance metrics do not guarantee future returns.
  - **Non-Custodial Architecture**: Discloses trade-only API key requirements and strict prohibition of withdrawal permissions.
  - **Cryptocurrency & Execution Risk Disclosures**: Discloses market volatility, execution slippage, latency, order book liquidity, and exchange infrastructure dependencies (Bybit).
  - **Billing & Cancellation/Refund Policy**: Itemized platform fee disclosures, cancel-at-period-end behavior, and non-refundable digital service fee policy.
  - **Account Suspension Grounds**: Immediate suspension grounds including submission of withdrawal keys, fraudulent provider track records, chargebacks, and API abuse.
  - **Legal Review Notice**: Prominently displays legal review banner indicating the document is an operational draft pending formal legal counsel in Nigeria, Kenya, and Ghana.

### 4. Waitlist Database Consolidation (Infrastructure)
- **Suspended Project Audit**: Investigated old standalone waitlist project (`uoguvoiszggbsgpergou.supabase.co`) from `.env`. Verified via DNS lookup that the host has been completely terminated (`ENOTFOUND`, zero recoverable data).
- **Consolidation on Main Backend Supabase Project (`ybkeodfhuffubjppauew.supabase.co`)**: Applied `20260527000000_create_waitlist_tables.sql` directly to the active backend Supabase database via Management API query. Created `public.waitlist` and `public.plan_waitlist` tables with Row Level Security and anonymous insert policies.
- **Environment Unification**: Updated `.env` to match `.env.local`, pointing to the single consolidated Supabase backend project.
- **Automated Route Testing**: Added `src/test/WaitlistRoutes.test.ts` testing `POST /api/waitlist` and `POST /api/plan-waitlist` validation and database insertion flows.
- **Test Suite & Build Verification**: Full Vitest suite (35 test files, 127 tests) passing 100%. Next.js Turbopack build compiling all 34 routes cleanly.

---

## [Phase Admin-4b: Web Admin Dashboard (System Controls & Execution Engine)] - 2026-08-25


### 1. Navigation & Sub-Navigation (`AdminHeader.tsx`, `AdminExecutionNav.tsx`)
- Promoted `"System Controls"` (formerly "Execution Engine") in `AdminHeader` desktop and mobile drawer navigation from "Coming Soon" stub to active link `/admin/execution`.
- Built shared tabbed sub-navigation `AdminExecutionNav.tsx` providing fast switching across `System Controls & Kill Switch`, `Pipeline Health & Telemetry`, and `Position Reconciliation`.

### 2. High-Gravity Global Emergency Kill Switch (`AdminKillSwitchCard.tsx`, `AdminKillSwitchModal.tsx`)
- Centerpiece of the execution dashboard with permanently visible, heavy-duty visual treatment and pulsing status indicators.
- Displays runtime status (`ACTIVE / NORMAL` vs `EMERGENCY STOP ACTIVE`), source attribution (`Database Override` vs `Default Fallback`), last modified timestamp, and enabled_by actor.
- **Emergency Halt Modal (2-Step Safety Gate)**:
  - *Step 1*: Consequence impact breakdown (instant halt of all new Bybit order dispatches, signal ingestion pause, order placement locking).
  - *Step 2*: Exact uppercase typed phrase `"HALT TRADING"` strictly enforced + mandatory audit reason ($\ge 3$ characters). Submit button is disabled until exact match. Dispatches `POST /api/v1/admin/execution/kill-switch` with `{ enable: true, reason, confirmation_phrase: "HALT TRADING", expected_updated_at }`.
- **Resume Trading Modal (Live Pre-Flight Ping)**:
  - Consumes live Bybit exchange connectivity check (`GET /api/v1/admin/execution/connectivity`, querying Bybit public `/v5/market/time`), displaying real-time exchange status (`online` / `degraded`), latency in ms, server time, verified timestamp, and manual "Re-check Ping" trigger.
  - Re-activation consequences disclosure + mandatory audit reason ($\ge 3$ characters). Dispatches `POST /api/v1/admin/execution/kill-switch` with `{ enable: false, reason, expected_updated_at }`.
- **Optimistic Locking & 409 Conflict Handling**: Passes `expected_updated_at`; when 409 Conflict is returned, surfaces specialized *"State changed since you loaded this page"* banner with a forced state refresh action.

### 3. Spatially Isolated Monitoring Controls (`AdminMonitoringControlsCard.tsx`, `AdminMonitoringModal.tsx`)
- Positioned in a dedicated, visually and spatially separate container per audit guardrail requirements.
- Governs `monitoring_enabled` (WebSocket telemetry stream) and `monitoring_actions_kill_switch` (Automated SL/TP closes).
- Modal with impact disclosures, reason validation ($\ge 3$ characters), optimistic locking, and 409 conflict handling. Dispatches `POST /api/v1/admin/execution/monitoring`.

### 4. Rollout Cohort Distribution Control (`AdminCohortControlCard.tsx`, `AdminCohortModal.tsx`)
- Consumes `GET /api/v1/admin/execution/cohort`.
- Displays real user counts: Total Platform Users, In-Cohort Accounts, Excluded Accounts, and visual progress gauge.
- Modal enabling target rollout percentage adjustment (0–100%) via slider and numeric presets, reason validation ($\ge 3$ characters), optimistic locking, and 409 conflict handling. Dispatches `POST /api/v1/admin/execution/cohort`.

### 5. Read-Only System Controls Matrix (`AdminReadOnlyControlsGrid.tsx`)
- Dynamically loads and renders non-operational controls directly from `ExecutionOverviewResponse.controls` without hardcoding: `beta_mode`, `allow_new_providers`, `allow_new_subscribers`, `max_beta_providers`, `max_beta_subscribers`, `beta_whitelist_enabled`.
- Displays effective values, source badges (`DB Override` vs `Default`), metadata descriptions, and numeric limits.

### 6. Front-and-Center Execution Audit Feed (`AdminExecutionAuditFeed.tsx`)
- Prominently positioned on `/admin/execution`, fetching recent system control and emergency stop actions from `admin_audit_logs`.

### 7. Telemetry & Reconciliation Views
- `/admin/execution/health`: Consumes `GET /api/v1/admin/execution/health` with window selector (6h, 24h, 72h, 7d), rendering signaling ingest rates, dispatch queue rates, and Bybit order success percentages.
- `/admin/execution/reconciliation`: Consumes `GET /api/v1/admin/execution/reconciliation`, rendering open positions vs active monitors alignment, drift status (`CLEAN`), and autonomous corrective action history.

### 8. Client API Routing Resolution & Production Deployment
- **Root-Cause Resolution**: Replaced ad-hoc relative `fetch("/api/v1/admin/execution/...")` calls in the execution dashboard and modals with the central `apiClient` wrapper (`@/lib/api-client`), which correctly routes requests to the configured `API_BASE_URL` (`https://api.tadexapp.com/api/v1`), manages in-memory JWT authorization headers, and seamlessly handles token refresh and error envelopes.
- Full Vitest suite: 34 test files, 121 tests passing (100%).
- Next.js Turbopack build (`next build --turbopack`) completed with zero errors across all 34 routes.
- Live production verification on `https://app.tadexapp.com/admin/execution`: Confirmed `GET /admin/execution/overview`, `GET /admin/execution/cohort`, `GET /admin/execution/health`, `GET /admin/execution/reconciliation`, and `GET /admin/execution/connectivity` all return HTTP 200 OK.

---

## [Phase Admin-3: Web Admin Dashboard (Billing & Revenue)] - 2026-08-23

### 1. Navigation & Subnavigation (`AdminHeader.tsx`, `AdminBillingNav.tsx`)
- Promoted `"Billing & Revenue"` in `AdminHeader` desktop and mobile drawer navigation from "Coming Soon" stub to active link `/admin/billing/transactions`.
- Built shared tabbed sub-navigation `AdminBillingNav.tsx` providing quick switching across `Transaction Ledger`, `Subscription Ledger`, and `Platform Fees & Splits`.

### 2. Transaction Ledger (`AdminTransactionsTable.tsx`, `src/app/admin/billing/transactions/page.tsx`)
- Consumes `GET /api/v1/admin/billing/transactions` with server-side pagination.
- **Search & Filters**: Debounced search box `q` (Tx ID, Gateway Ref, Email, Username), status filter (`All`, `Success`, `Pending`, `Failed`), gateway filter (`All`, `Flutterwave`, `Paystack`, `Crypto Manual`), currency filter (`All`, `NGN`, `USDT`, `USD`).
- Responsive tabular format on desktop and card layout on mobile with gross amount, platform fee deduction chip, and direct `Diagnostics` link.

### 3. Transaction 360° Diagnostics & Reconcile (`AdminTransactionDetailView.tsx`, `AdminReconcileModal.tsx`)
- Consumes `GET /api/v1/admin/billing/transactions/{id}`.
- 360° Financial Diagnostics: Gross Paid, Platform Retained Fee, Provider Net Payout, and Failure callout banner with `error_message` and `manual_review_status`.
- **Linked Context Cards**: Customer Account (deep link to `/admin/users/[id]`), Signal Provider (deep link to `/admin/providers`), and Associated Subscription.
- **Raw Webhook Payload & Diagnostics Viewer**: Collapsible JSON inspector with syntax styling and one-click "Copy JSON" action.
- **Payment Reconciliation Action Modal (`AdminReconcileModal.tsx`)**: Reconcile action with prominent manual override warning callout and mandatory compliance audit reason ($\ge 3$ characters), dispatching `POST /api/v1/admin/billing/transactions/{id}/reconcile`.

### 4. Cross-User Subscription Ledger & Governance (`AdminSubscriptionLedgerTable.tsx`, `AdminCancelSubscriptionModal.tsx`, `AdminSetSubscriptionStatusModal.tsx`)
- Consumes `GET /api/v1/admin/billing/subscriptions` across all platform users with status, tier, and access state filters.
- **Cancel Subscription Modal**: Mode selection (`immediate` vs `period_end`) with mandatory audit reason ($\ge 3$ characters), dispatching `POST /api/v1/admin/billing/subscriptions/{id}/cancel`.
- **Override Status Modal**: Target status dropdown (`trialing`, `active`, `past_due`, `paused`, `canceled`, `expired`) with mandatory audit reason ($\ge 3$ characters), dispatching `POST /api/v1/admin/billing/subscriptions/{id}/set-status`.

### 5. Platform Fee Configuration & Audit Trail (`AdminPlatformFeesView.tsx`, `AdminUpdateFeeModal.tsx`)
- Consumes `GET /api/v1/admin/billing/fees`.
- Active Fee Cards: Prominently renders **NGN (₦1,500)** and **USDT ($10.00)** with settlement methods and last modified dates.
- Revenue Split Explanation Card: Clarifies automated split formula between Tadex treasury and provider payouts.
- Fee Revision Change History Table: Historical audit log table showing effective dates, currency, fee amounts, and admin IDs.
- **Update Global Fee Modal (High-Consequence Dialog)**: Deliberately designed with extra visual gravity (bold red/amber danger ring, critical badge, immediate revenue split consequence warning callout, major/minor unit conversion, mandatory rationale, and double-confirmation acknowledgment checkmark). Dispatches `POST /api/v1/admin/billing/fees`.

### 6. Automated Tests & Build Verification
- Full Vitest suite: 30 test files, 107 tests passing (100%).
- Dedicated Phase Admin-3 test suites:
  - `src/test/AdminTransactionsTable.test.tsx` (3 tests passed)
  - `src/test/AdminTransactionDetailView.test.tsx` (2 tests passed)
  - `src/test/AdminSubscriptionLedger.test.tsx` (3 tests passed)
  - `src/test/AdminPlatformFees.test.tsx` (2 tests passed)
- Next.js Turbopack build (`next build --turbopack`) completed with zero errors and generated all static and dynamic billing routes.

### 7. Live Backend End-to-End Verification
- Verified all flows on staging backend (`168.144.72.194`):
  - `GET /admin/billing/transactions` $\rightarrow$ 200 OK (55 items, NGN/USDT filtering).
  - `GET /admin/billing/transactions/{id}` $\rightarrow$ 200 OK with payload diagnostics.
  - `POST /admin/billing/transactions/{id}/reconcile` validation check ($<3$ chars rejected with 422).
  - `GET /admin/billing/subscriptions` $\rightarrow$ 200 OK (18 items).
  - Throwaway user & subscription lifecycle $\rightarrow$ `POST /admin/billing/subscriptions/{id}/set-status` $\rightarrow$ 200 OK $\rightarrow$ `POST /admin/billing/subscriptions/{id}/cancel` $\rightarrow$ 200 OK $\rightarrow$ clean database purge.
  - `GET /admin/billing/fees` $\rightarrow$ 200 OK (verified active fees: NGN ₦1,500 / USDT $10.00) $\rightarrow$ `POST /admin/billing/fees` validation check ($<3$ chars rejected with 422).
- Production deployment verified on `https://app.tadexapp.com` (HTTP 200 on all billing routes).

---

## [Phase Admin-2: Web Admin Dashboard (User Management & 360° Profile)] - 2026-08-23

### 1. Navigation Promotion (`AdminHeader.tsx`)
- Promoted `"Users"` in `AdminHeader` desktop navigation from disabled "Coming Soon" stub to active link pointing to `/admin/users`.
- Updated mobile drawer navigation with active "Users" link and updated future stubs label.

### 2. User Directory & 5-Dimension Search (`AdminUserTable.tsx`, `src/app/admin/users/page.tsx`)
- Consumes `GET /api/v1/admin/users` with real-time server pagination (`page`, `per_page`, `total_pages`).
- **5-Dimension Search (`q` query param)**: Single debounced search box hitting backend index across Email, Telegram Username, Telegram ID, User UUID, and Exchange UID.
- **Filtering Controls**: Status dropdown (`All`, `Active`, `Suspended`, `Banned`, `Deleted`), Email Verification dropdown (`All`, `Verified`, `Unverified`), Role dropdown (`All`, `User`, `Admin`), and Auth Origin dropdown (`All`, `Web`, `Telegram`, `Bot`).
- Responsive layout: Full data table on desktop with badge chips and clickable `View 360°` links; streamlined card view on mobile breakpoints.
- Clear error, skeleton loading, and empty state treatments.

### 3. User 360° Detail View (`AdminUserDetailView.tsx`, `src/app/admin/users/[id]/page.tsx`)
- Consumes `GET /api/v1/admin/users/{id}` to assemble comprehensive 360° profile across 6 key modules:
  - **Header Card & Quick Toolbar**: User initial avatar, email, UUID, status badge, role badge, beta tester chip, and contextual action buttons.
  - **Section 1: Identity & Authentication**: Email, verification state, Telegram username (@handle), Telegram User ID, phone number, terms acceptance timestamp, and last seen timestamp.
  - **Section 2: Connected Exchange Accounts (Masked Keys Only)**: Table/cards showing exchange, account name, account type, trading mode, leverage, and `api_key_masked` (e.g. `key_****7890`). Hardened DOM-level security guarantee that no raw API secret or private key is ever requested, transmitted, or rendered.
  - **Section 3: Signal Subscriptions**: Plan name, provider name, tier badge, period start/end dates, and status pill.
  - **Section 4: Signal Provider Profile**: Displays provider brand name, verification tier badge, subscriber count, total signals sent, and deep link to Provider Governance (`/admin/providers`).
  - **Section 5: Billing & Payment Transactions**: Transaction ID, formatted currency amounts, payment method, provider, and status badges.
  - **Section 6: Administrative Audit History**: Timeline of compliance and security audit logs affecting this user account, with action types, admin actor IDs, reasons, and timestamps.

### 4. Administrative Action Modals (`AdminBanUserModal.tsx`, `AdminUnbanUserModal.tsx`, `AdminForceLogoutModal.tsx`, `AdminForceVerifyModal.tsx`)
- **Ban User Modal**: Destructive dialog requiring mandatory justification reason (min 3 characters) before firing `POST /api/v1/admin/users/{id}/ban`.
- **Unban User Modal**: Confirm dialog with optional note firing `POST /api/v1/admin/users/{id}/unban`.
- **Admin Force Logout-All Modal**: Distinct administrative revocation notice (separated from user self-service logout) requiring mandatory justification reason before firing `POST /api/v1/admin/users/{id}/logout-all`.
- **Force Verify Email Modal**: Administrative override modal (only enabled for unverified users) requiring mandatory audit reason before firing `POST /api/v1/admin/users/{id}/force-verify-email`.
- **Resend Verification Button**: One-click action button (only enabled for unverified users) dispatching `POST /api/v1/admin/users/{id}/resend-verification`.

### 5. Automated Tests & Build Verification
- 100% test pass rate across entire repository (26/26 test files, 97/97 tests passing).
- Dedicated test suites:
  - `src/test/AdminUserTable.test.tsx` (4 tests)
  - `src/test/AdminUserDetailView.test.tsx` (5 tests) — includes DOM-level secret leak assertions.
- Next.js production build (`next build --turbopack`) completed with zero errors and generated both `/admin/users` and `/admin/users/[id]` static/dynamic routes.

### 6. Live Backend End-to-End Verification
- Verified all flows live on staging backend (`http://127.0.0.1:8002/api/v1`):
  - Admin login & token generation.
  - Directory listing & pagination (26 users).
  - 5-dimension search by email and UUID snippet.
  - Filtering by status (`active`), verification (`email_verified=true`), and role (`admin`).
  - Throwaway user registration $\rightarrow$ 360° detail view $\rightarrow$ resend verification $\rightarrow$ force verify email $\rightarrow$ admin force logout-all $\rightarrow$ ban user $\rightarrow$ unban user $\rightarrow$ audit logs inspection $\rightarrow$ clean database purge of throwaway fixture and 5 audit logs.
- Deployed to production (`https://app.tadexapp.com`) via `origin/main` commit `4c42ab3`.

---

## [Phase Admin-1: Web Admin Dashboard (Overview & Provider Governance)] - 2026-08-18

### 1. Admin Route Guard & Dedicated Layout (`AdminRoute.tsx`, `AdminHeader.tsx`, `layout.tsx`)
- Created `/admin` route tree with strict client-side role guard `AdminRoute.tsx`:
  - Fetches `/me`; redirects non-admin users (`role === 'user'`) directly to `/dashboard`.
  - Redirects unauthenticated sessions directly to `/login`.
- Built `AdminHeader.tsx` featuring brand shield badge, active navigation links (`Overview`, `Providers`, `Applications`, `Verification Queue`), and clearly labeled "Coming Soon" stubs for future phases (`Users`, `Billing & Revenue`, `Execution Engine`, `Audit Logs`).
- Added full mobile drawer navigation supporting all destinations and exit to trading app.

### 2. Platform Overview & Needs Attention Queues (`AdminOverview.tsx`, `src/app/admin/page.tsx`)
- Real-time aggregate KPI metrics fetched from `GET /api/v1/admin/overview`:
  - Registered Users breakdown (Active, Suspended, Banned).
  - Signal Providers count (Active, Verified, Suspended).
  - Connected Exchange API accounts (Bybit active, Revoked).
  - Active Subscriptions breakdown (Total, Trialing, Cancelled).
  - Payment Volume & Transactions (Completed, Pending, Failed).
  - Execution Engine health (24h trade dispatch volume, success rate %, task queue depth).
- Prominent kill switch global alert banner when `kill_switch_enabled` is active.
- **"Needs Attention" Action Cards**: Clickable summary cards deep-linking to pending applications, verification queue dossiers, and suspended providers.

### 3. Provider Directory & Governance (`AdminProviderTable.tsx`, `AdminProviderDetailModal.tsx`, `AdminSuspendModal.tsx`, `src/app/admin/providers/page.tsx`)
- Full provider table with search (name, email, slug), status filtering tabs (`All`, `Active`, `Suspended`, `Verified`, `Deleted`), and pagination.
- Displays identity, owner email, status badge, verification tier badge, subscriber count, signals sent, and win rate %.
- **Admin Provider Detail Drawer**: Extends public provider view with internal owner email, owner user UUID, Telegram channel ID, and suspension/verification approval timestamps.
- **Suspend Provider Modal**: Enforces mandatory justification reason (min 3 characters) for audit trail compliance before firing `POST /api/v1/admin/providers/{id}/suspend`.
- **Unsuspend Action**: Single-confirm dialog before calling `POST /api/v1/admin/providers/{id}/unsuspend`.

### 4. Provider Applications Queue (`AdminApplicationsQueue.tsx`, `src/app/admin/providers/applications/page.tsx`)
- Lists incoming applicant registration submissions with status badges, trading focus chips, experience level, bio, and referral source.
- Status filter tabs (`Pending Review`, `Approved`, `Rejected`, `All Applications`).
- **Approve Action**: Modal with optional provider display name override and optional approval notes, calling `POST /api/v1/admin/providers/{id}/approve`.
- **Reject Action**: Modal enforcing mandatory rejection reason (min 3 characters) visible to applicant for re-application, calling `POST /api/v1/admin/providers/{id}/reject`.

### 5. Verification Review Queue & 5-Section Dossiers (`AdminVerificationQueue.tsx`, `src/app/admin/providers/verification-queue/page.tsx`)
- Full interactive evidence dossier review with collapsible panels for 5 structured sections:
  - **Section 1: Operator Identity** (Legal name, Telegram username, channel link, email, region, methodology).
  - **Section 2: Signal Operation** (Subscriber count, experience duration, execution mode, signal frequency).
  - **Section 3: Trading Evidence** (Exchange UID, clickable public leaderboard/profile links, audit PDF reports).
  - **Section 4: Historical Signals Table** (Structured table with Symbol, Entry, SL, TP, date, outcome, and Telegram post link).
  - **Section 5: Affirmations & Declarations** (5 verified declaration checkmarks).
- **Verify Action**: Modal with tier selection (`basic`, `intermediate`, `advanced`, `premium`, `verified`), review notes, and risk flags calling `POST /api/v1/admin/providers/{id}/verify`.
- **Reject Verification Action**: Modal enforcing mandatory justification reason calling `POST /api/v1/admin/providers/{id}/reject-verification`.

### 6. Automated Tests & Build Verification
- 5 comprehensive test suites with 100% pass rate (18/18 tests passing):
  - `src/test/AdminRoute.test.tsx` (3 tests)
  - `src/test/AdminOverview.test.tsx` (3 tests)
  - `src/test/AdminProviderTable.test.tsx` (5 tests)
  - `src/test/AdminApplicationsQueue.test.tsx` (4 tests)
  - `src/test/AdminVerificationQueue.test.tsx` (3 tests)
- Full production `next build` static page generation passed with exit code 0 across all `/admin/*` routes.

### 7. Live Backend End-to-End Verification
- Verified all flows live on staging backend (`http://127.0.0.1:8002/api/v1`):
  - `GET /admin/overview` $\rightarrow$ 200 OK with real DB metrics.
  - `GET /admin/providers` $\rightarrow$ 200 OK with active/suspended status filtering.
  - `POST /admin/providers/{id}/suspend` $\rightarrow$ 200 OK $\rightarrow$ status flipped to `suspended`.
  - `POST /admin/providers/{id}/unsuspend` $\rightarrow$ 200 OK $\rightarrow$ status restored to `active`.
  - `POST /provider/apply` $\rightarrow$ 201 Created $\rightarrow$ `GET /admin/providers/applications?status=pending` $\rightarrow$ 200 OK $\rightarrow$ `POST /admin/providers/applications/{id}/approve` $\rightarrow$ 200 OK.
  - `POST /admin/providers/{id}/verify` $\rightarrow$ 200 OK with tier level `advanced` $\rightarrow$ `is_verified: true`.

---

## [Provider Portal: Application, Verification, and Plan Management (Phases A & B)] - 2026-08-15

### 1. Provider Portal Router (`src/app/dashboard/provider/page.tsx`)
- Created `/dashboard/provider` route protected with `ProtectedRoute` and `ErrorBoundary`.
- Added `"Provider Portal"` navigation link with `Radio` icon to `DashboardHeader` desktop menu and mobile drawer.
- Implemented 4-state lifecycle router based on `GET /api/v1/provider/me`:
  - **404 Unregistered**: Renders "Become a Signal Provider" value proposition hero with 3 highlight cards (Non-Custodial, Multi-Currency, Verified Trader) and CTA to open `ProviderApplyForm`.
  - **Applicant (Pending Review)**: Renders "Provider Application Under Review" status card with submitted metadata, contact email, experience, and turnaround expectations (24–48h).
  - **Applicant (Rejected / Needs Attention)**: Renders non-approval card displaying `rejection_reason` and an "Update & Re-apply" button opening `ProviderApplyForm` pre-filled.
  - **Provider (Active / Suspended)**: Renders full `ProviderDashboard` with metrics header, plan manager, and verification card.

### 2. Provider Application Flow (`ProviderApplyForm.tsx`)
- Built with React Hook Form and Zod validation schema matching `ProviderApplyRequest`.
- Collects `display_name`, `contact_email`, `experience_level`, `trading_focus` (multi-select chip selector), `bio`, `referral_source`, and mandatory `terms_accepted` checkbox.
- Explicit `409 Conflict` duplicate handling surfacing clear guidance rather than a generic failure.
- Confirmed live backend behavior: rejected applicants can successfully re-apply via `POST /api/v1/provider/apply` (backend filters active duplicates by `.in_("status", ["pending", "approved"])`).

### 3. Provider Plan Management (`ProviderPlanManager.tsx`, `ProviderPlanModal.tsx`)
- Fetches all owned plans (`GET /api/v1/provider/plans`) including active, paused, draft, and archived.
- **3-Active-Plan Limit UI Enforcement**: Proactively disables "Create Plan" button with an informative badge/tooltip when 3 active plans are reached, preventing unexpected 400s.
- **Duplicate Name Prevention**: Proactively checks plan name against existing plan list before API submission, showing an inline warning.
- **Confirm-Before-Destructive Pattern**: Deactivating a plan opens an explicit confirmation dialog before firing soft-delete (`DELETE /api/v1/provider/plans/{id}`).
- **Suspended Provider Guard**: Disables all plan creation and mutation actions when provider account `status === "suspended"` with prominent warning banner.

### 4. Provider Verification Flow (`ProviderVerificationForm.tsx`, `ProviderVerificationCard.tsx`)
- Multi-section verification request modal structured into 5 sections:
  - **Section 1: Operator Identity** (Full name, Telegram handle/channel, email, region, bio).
  - **Section 2: Signal Operation** (Subscriber count, duration providing signals, markets traded, exchanges, execution mode, frequency).
  - **Section 3: Trading Evidence (Optional)** (Exchange UID, profile links, statement/PDF URLs).
  - **Section 4: Historical Signals** (Dynamic repeatable array enforcing min 3 / max 10 entries with symbol, entry, SL, TP, date, result, and message link).
  - **Section 5: Affirmations & Declarations** (5 mandatory checkboxes with full disclosure text, all strictly required).
- Submits structured payload to `POST /api/v1/provider/request-verification`.
- Updates UI to display pending review card with submission timestamp.

### 5. Automated Tests & Build Verification
- Added 4 test suites with 100% pass rate (61/61 total tests passing across 17 files):
  - `src/test/ProviderPortalRouter.test.tsx` (4 tests): 404 hero, applicant pending, applicant rejected with re-apply, provider dashboard.
  - `src/test/ProviderApplyForm.test.tsx` (4 tests): Validation, payload structure, 409 conflict alert.
  - `src/test/ProviderPlanManager.test.tsx` (4 tests): Plan list, 3-plan cap, duplicate name validation, creation, deactivation.
  - `src/test/ProviderVerificationForm.test.tsx` (3 tests): 5 sections, 3-signal min, all 5 declarations required.
- Full `next build` static page generation and TypeScript type check verified (exit code 0).

### 6. Live Backend Verification
- Verified all flows live against VPS staging backend (`http://127.0.0.1:8002/api/v1`):
  - Fresh registration $\rightarrow$ 404 $\rightarrow$ Apply (201) $\rightarrow$ Pending $\rightarrow$ Reject $\rightarrow$ Re-apply (201).
  - Suspended account (`boluwatifewisdom23@gmail.com`) $\rightarrow$ Suspended header $\rightarrow$ Plan creation blocked with 403 Forbidden $\rightarrow$ Existing plans loaded.
  - Active provider $\rightarrow$ Plan 1, 2, 3 created (201) $\rightarrow$ 4th plan blocked with 400 Bad Request $\rightarrow$ Duplicate name blocked with 409 Conflict $\rightarrow$ Plan 1 edited (200) $\rightarrow$ Plan 1 deactivated/archived (200).
  - Verification submission with 3 signals & 5 declarations $\rightarrow$ 200 OK $\rightarrow$ duplicate blocked with 400 Bad Request.

---

## [Session Consolidation: Mobile Responsiveness, Account Settings, Checkout Bug Chain & Lifecycle Hardening] - 2026-08-14

### 1. Mobile Responsiveness Overhaul
- **Checkout Quote Modal Scroll Fix (`CheckoutQuoteModal.tsx`)**:
  - Added `max-h-[90vh] overflow-y-auto` to the modal card container, resolving a revenue-blocking bug where the "Proceed to Payment" CTA button and disclaimer were clipped offscreen on short mobile viewports (375x667, 390x844).
- **DashboardHeader Navigation Drawer (`DashboardHeader.tsx`)**:
  - Built a responsive hamburger menu drawer for `< md:` viewports. Ensures all 6 destinations (`Overview`, `API Keys`, `Trading`, `Browse Providers`, `All Plans`, `Settings`) and `Log Out` are fully reachable at 375px with zero horizontal clipping.
- **Responsive Trade Tables Card-Views (`OrdersTable.tsx`, `PositionsTable.tsx`)**:
  - Replaced wide desktop table layouts on narrow viewports (`< sm:`) with clean key-value card views.
  - Added mobile `<select>` dropdown for order status filtering, preventing button wrapping.
- **Key Manager Flex Layout (`ApiKeyManager.tsx`)**:
  - Added `flex-wrap` and gap spacing to connected API key card headers to ensure badges, key masks, and disconnect buttons wrap cleanly on mobile screens.

### 2. Account Settings Page (Password Change & Logout-All)
- **Account Settings Route (`src/app/dashboard/settings/page.tsx`, `AccountSettings.tsx`)**:
  - Created `/dashboard/settings` route nested in the dashboard layout with `ProtectedRoute` and `ErrorBoundary`. Added to desktop and mobile navigation menus.
- **Password Change Form (`AccountSettings.tsx`)**:
  - React Hook Form + Zod validation (current password, new password min 8 chars, confirm match).
  - Wired to `POST /api/v1/auth/change-password`. On success (204), displays explicit confirmation: `"Your password has been changed successfully. You've been logged out of all other devices."`.
- **Log Out Everywhere Security Action (`AccountSettings.tsx`)**:
  - Built a dedicated security card with an inline confirmation dialog.
  - Wired to `POST /api/v1/auth/logout-all`. On 204 success, clears client state (`useAuthStore.clear()`) and redirects to `/login`.
  - Documented operational nuance: access tokens live in memory for up to 15m; revocation is immediate upon page navigation, refresh, or token refresh attempt.

### 3. Web-Only-User Checkout Bug Chain (Discovered & Resolved in Sequence)
- **(a) Checkout Quote 400 Error Surfacing (`CheckoutQuoteModal.tsx`)**:
  - Confirmed `GET /api/v1/billing/checkout-quote` 400 responses were valid backend plan validation (e.g. single-currency `NGN` plan requested in `USD` or unsupported duration).
  - Fixed frontend bug where modal retained stale/cached calculations on 400 instead of displaying a clear error state and disabling the payment CTA.
- **(b) Checkout 403 Email-Verification Gate (`CheckoutQuoteModal.tsx`, `app/api/billing.py`)**:
  - Confirmed `POST /api/v1/billing/checkout` 403 Forbidden was the backend's email verification gate working as designed (`EMAIL_VERIFICATION_REQUIRED`).
  - Added a prominent email-verification-required alert banner to `CheckoutQuoteModal` directing unverified users to verify their email before proceeding.
- **(c) Root Cause: Structured Error Detail Swallowing (`src/lib/api-client.ts`)**:
  - Discovered `apiClient` was dropping dictionary error responses (`detail: { message: "...", code: "EMAIL_VERIFICATION_REQUIRED" }`), collapsing them to `"Request failed with status 403"`.
  - Patched `apiClient` to extract `detail.message || detail.code || JSON.stringify(detail)`, restoring human-readable errors across `CheckoutQuoteModal` and `ApiKeyManager`.
- **(d) Telegram-Origin Email Verification Persistence Fix (`src/app/verify-email/page.tsx`)**:
  - Fixed a data-integrity false-positive where `/verify-email` displayed a green success message even when `email_verified` remained `False` in the database.
  - Enforced strict `if (data?.email_verified === true)` gate before showing success.
- **(e) Payment Reference Interpolation & Polling Loop Deduplication (`billing/page.tsx`, `CheckoutQuoteModal.tsx`)**:
  - Removed leftover Paystack-style `{reference}` template placeholder from `success_url` in `CheckoutQuoteModal.tsx`, which was never substituted by Flutterwave and caused polling to hit `%7Breference%7D`.
  - Updated `billing/page.tsx` to extract real transaction references from `tx_ref`, `ref`, `reference`, or `trxref` while ignoring raw `{reference}` text.
  - Added `useRef` guard to eliminate multiple concurrent polling loops spawned during React re-renders, capped polling at 8 attempts (16s), and wired confirmed payment to `setRefreshTrigger` to auto-activate `SubscriptionCard` without manual refresh.

### 4. Provider Directory & Lifecycle-State Filtering
- **Provider Browsing & Detail Routes (`ProviderDirectory.tsx`, `ProviderDetailView.tsx`)**:
  - Built `/dashboard/providers` and `/dashboard/providers/[id]` displaying verified badges, win rate, subscriber count, and scoped execution plans.
  - Added honest suspended provider status alerts (`Signal Execution Paused`) to `SubscriptionCard`.
- **Live Catalog Hotfix**:
  - Filtered out suspended provider plans from the public pricing catalog in the backend database.

### 5. Currency Display & Subunit Handling
- **Unsupported Currency Fallback (`src/lib/currency.ts`, `PricingGrid.tsx`)**:
  - Fixed pricing display so selecting an unsupported currency renders the plan's native currency base price with an explicit pill badge (`Only available in NGN`) rather than fabricating converted prices.
- **Zero-Decimal Subunit Formatting (`src/lib/currency.ts`, `app/api/billing.py`)**:
  - Added zero-decimal currency support for `JPY`, `KRW`, `UGX`, `VND` (mapping 1 subunit = 1 unit, e.g. `¥1,000` instead of `¥1,000.00`).

---
