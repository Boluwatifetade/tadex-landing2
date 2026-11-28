import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Hero from "@/components/Hero";
import TaglineReveal from "@/components/TaglineReveal";
import WhatTadexDoes from "@/components/WhatTadexDoes";
import HowItWorks from "@/components/HowItWorks";
import WhoThisIsFor from "@/components/WhoThisIsFor";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import Home from "@/app/page";

describe("Landing Page Revamp (ai-design-skills)", () => {
  it("links to the demo and switches between submitted and skipped orders", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Automate Telegram signals on Bybit");
    expect(screen.getByRole("link", { name: "Start free" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "#product-demo");
    expect(screen.getByRole("region", { name: "From signal to order" })).toHaveAttribute("id", "product-demo");
    expect(screen.getByText("Market buy submitted to Bybit")).toBeInTheDocument();
    const skipped = screen.getByRole("button", { name: "Order skipped" });
    fireEvent.click(skipped);
    expect(skipped).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("No order sent to Bybit")).toBeInTheDocument();
  });

  it("renders mandatory B11 TaglineReveal section with word-by-word spans", () => {
    render(<TaglineReveal />);

    expect(screen.getByText("signal", { selector: "span" })).toBeInTheDocument();
    expect(screen.queryByText("milliseconds.")).not.toBeInTheDocument();
    expect(screen.getByText("next.")).toBeInTheDocument();
  });

  it("renders WhatTadexDoes with 3 benefit cards and Bybit-disciplined claims", () => {
    render(<WhatTadexDoes />);

    expect(screen.getByText("What You Get With Tadex")).toBeInTheDocument();
    expect(screen.getByText("Automate signal intake")).toBeInTheDocument();
    expect(screen.getByText("Apply your trading rules")).toBeInTheDocument();
    expect(screen.getByText("Review execution history")).toBeInTheDocument();
    expect(screen.getByText("Disciplined Execution")).toBeInTheDocument();
    expect(screen.queryByText(/Multi Exchange/i)).not.toBeInTheDocument();
  });

  it("renders HowItWorks with 3 setup steps and CTA", () => {
    render(<HowItWorks />);

    expect(screen.getByText("How Tadex works")).toBeInTheDocument();
    expect(screen.getByText("Connect Bybit and Telegram")).toBeInTheDocument();
    expect(screen.getByText("Set Your Rules")).toBeInTheDocument();
    expect(screen.getByText("Review execution")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View pricing/i })).toBeInTheDocument();
  });

  it("renders WhoThisIsFor with 3 user profiles, no prop firm claims, and no banned filler words", () => {
    render(<WhoThisIsFor />);

    expect(screen.getByText("Built for Traders, Not Engineers")).toBeInTheDocument();
    expect(screen.getByText("Signal Followers")).toBeInTheDocument();
    expect(screen.getByText("Signal Providers")).toBeInTheDocument();
    expect(screen.getByText("Busy & Multi-Account Traders")).toBeInTheDocument();
    expect(screen.queryByText(/prop firm/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/effortless/i)).not.toBeInTheDocument();
  });

  it("renders Pricing in Naira with 2 trader plans, direct register CTAs, and truthful security strip", () => {
    render(<Pricing />);

    expect(screen.getByText("Simple, Transparent Pricing")).toBeInTheDocument();

    // Free tier
    expect(screen.getByText("₦0")).toBeInTheDocument();
    expect(screen.getAllByText(/12 automated trades/i).length).toBeGreaterThan(0);

    // Tadex Premium
    expect(screen.getByText("₦5,000")).toBeInTheDocument();
    expect(screen.queryByText("Most Popular")).not.toBeInTheDocument();

    // Must NOT contain Card 3 (moved to ProviderBridgeBanner)
    expect(screen.queryByText(/Turn Your Signals Into a Business/i)).not.toBeInTheDocument();

    // Must NOT contain fabricated uptime
    expect(screen.queryByText(/99\.9% uptime/i)).not.toBeInTheDocument();

    // Truthful security line
    expect(
      screen.getByText(/Fernet symmetric encryption at rest for API credentials/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Trade-only API permissions required/i)
    ).toBeInTheDocument();

    // Explainer
    expect(screen.getByText("How Tadex Pricing Works")).toBeInTheDocument();

    expect(screen.getByText("Planned Premium features")).toBeInTheDocument();
    for (const link of screen.getAllByRole("link", { name: "Start free" })) {
      expect(link).toHaveAttribute("href", "/register");
    }
  });

  it("renders FAQ with 7 questions, JSON-LD schema, and toggles answers", () => {
    const { container } = render(<FAQ />);

    expect(screen.getByText("Frequently Asked Questions")).toBeInTheDocument();
    expect(screen.getByText("Do I need to install anything?")).toBeInTheDocument();
    expect(screen.getByText("Is it really free to start?")).toBeInTheDocument();
    expect(screen.getByText("Which exchanges work with Tadex?")).toBeInTheDocument();
    expect(screen.getByText("Where are my funds and how are my API keys protected?")).toBeInTheDocument();
    expect(screen.getByText("I’m new to trading. Is this suitable for beginners?")).toBeInTheDocument();
    expect(screen.getByText("Can I cancel anytime?")).toBeInTheDocument();
    expect(screen.getByText("Does Tadex give trading advice or signals?")).toBeInTheDocument();

    // JSON-LD FAQPage schema check (A7)
    const ldJson = container.querySelector('script[type="application/ld+json"]');
    expect(ldJson).not.toBeNull();
    expect(ldJson?.textContent).toContain("FAQPage");

    // Toggle 2nd question
    const q2Btn = screen.getByText("Is it really free to start?");
    fireEvent.click(q2Btn);
    expect(screen.getByText(/up to 12 automated trades per month/i)).toBeInTheDocument();

    // Toggle 3rd question (Bybit live status)
    const q3Btn = screen.getByText("Which exchanges work with Tadex?");
    fireEvent.click(q3Btn);
    expect(screen.getByText(/Tadex is currently live and verified for Bybit/i)).toBeInTheDocument();
  });

  it("renders FinalCTA with truthful headline, register CTA, and non-custodial trust line", () => {
    render(<FinalCTA />);

    expect(
      screen.getByText("Ready to Stop Copying Trades Manually?")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start free" })
    ).toBeInTheDocument();
    expect(screen.getByText("Non-custodial (trade-only API)")).toBeInTheDocument();
    expect(screen.getByText("Fernet encrypted credentials")).toBeInTheDocument();

    // Must NOT contain fabricated claims
    expect(screen.queryByText(/thousands of traders/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/99\.9% uptime/i)).not.toBeInTheDocument();
  });

  it("renders Footer with required links, location Lagos, Nigeria, no dead # links, and no developer tagline", () => {
    const { container } = render(<Footer />);

    expect(
      screen.getByText("Automate trading signals and webhook workflows without manual work.")
    ).toBeInTheDocument();
    expect(screen.getByText(/Lagos, Nigeria/i)).toBeInTheDocument();
    expect(screen.getByText(/© 2026 Voreza Technologies\. All rights reserved\./i)).toBeInTheDocument();
    expect(screen.queryByText("All systems operational")).not.toBeInTheDocument();

    // Assert no dead href="#" links in footer (B9)
    const deadLinks = container.querySelectorAll('a[href="#"]');
    expect(deadLinks.length).toBe(0);

    // Assert developer tagline is removed
    expect(screen.queryByText(/Made with ❤️ for developers/i)).not.toBeInTheDocument();
  });

  it("renders Home page with skip-to-content link, floating navigation, and provider bridge banner", () => {
    render(<Home />);

    expect(screen.getByText("Skip to content")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /Primary navigation/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /Are you a Signal Provider\?/i })).toBeInTheDocument();
  });
});
