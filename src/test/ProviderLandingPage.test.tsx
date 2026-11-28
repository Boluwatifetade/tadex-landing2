import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ProviderHero from "@/components/providers/ProviderHero";
import ProviderProblem from "@/components/providers/ProviderProblem";
import ProviderBenefits from "@/components/providers/ProviderBenefits";
import ProviderHowItWorks from "@/components/providers/ProviderHowItWorks";
import ProviderPricingRevenue from "@/components/providers/ProviderPricingRevenue";
import ProviderFAQ from "@/components/providers/ProviderFAQ";
import ProviderFinalCTA from "@/components/providers/ProviderFinalCTA";
import ProviderFooter from "@/components/providers/ProviderFooter";
import ProviderTaglineReveal from "@/components/providers/ProviderTaglineReveal";
import ForProvidersPage from "@/app/for-providers/page";

describe("Tadex for Signal Providers Landing Page", () => {
  it("renders ProviderHero with headline, subhead, CTA, and dashboard mock metrics", () => {
    render(<ProviderHero />);

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Turn Your Signal Group Into a Real Business",
    });
    expect(heading).toBeInTheDocument();
    expect(heading.className).toContain("hero-heading-gradient");
    expect(heading.className).toContain("max-w-[680px]");

    expect(
      screen.getByText(/Apply to offer automated signal execution to your Telegram members/i)
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Become a Provider/i })).toBeInTheDocument();
    expect(screen.getByText("Talk to our team")).toBeInTheDocument();
    expect(
      screen.getByText("Beta provider applications are open")
    ).toBeInTheDocument();
    expect(screen.queryByText(/Used by signal providers across/i)).not.toBeInTheDocument();

    // Dashboard Mock assertions
    expect(screen.getByText("Active Plans")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Monthly Revenue")).toBeInTheDocument();
    expect(screen.getByText("₦1,250,000")).toBeInTheDocument();
    expect(screen.getAllByText("@AlphaSignals VIP").length).toBeGreaterThan(0);

    // Interaction
    expect(screen.getByRole("link", { name: /Become a Provider/i })).toHaveAttribute("href", "/dashboard/provider");
  });

  it("renders mandatory B11 ProviderTaglineReveal section with word-by-word spans", () => {
    render(<ProviderTaglineReveal />);

    expect(screen.getAllByText("every", { selector: "span" })).toHaveLength(2);
    expect(screen.getByText("Telegram.")).toBeInTheDocument();
    expect(screen.getByText("exchanges.")).toBeInTheDocument();
  });

  it("renders ProviderProblem with 3 manual pain point cards", () => {
    render(<ProviderProblem />);

    expect(screen.getByText("Running a VIP Group Manually Is a Full-Time Job")).toBeInTheDocument();
    expect(
      screen.getByText("If you’re managing payments, access, and support by hand, you’re leaving money and time on the table.")
    ).toBeInTheDocument();

    expect(screen.getByText("Payment & Access Chaos")).toBeInTheDocument();
    expect(screen.getByText("Leaked Links & Free Riders")).toBeInTheDocument();
    expect(screen.getByText("No Automation, No Scale")).toBeInTheDocument();
  });

  it("renders ProviderBenefits with 4 benefit cards", () => {
    render(<ProviderBenefits />);

    expect(screen.getByText("What You Get as a Tadex Provider")).toBeInTheDocument();
    expect(screen.getByText("Automated Billing & Access")).toBeInTheDocument();
    expect(screen.getByText("You Set the Price, We Handle the Rest")).toBeInTheDocument();
    expect(screen.getByText("Automated Execution for Your Members")).toBeInTheDocument();
    expect(screen.getByText("Clear Revenue & Subscriber Insights")).toBeInTheDocument();
  });

  it("renders ProviderHowItWorks with 4 numbered steps and mini-flow", () => {
    render(<ProviderHowItWorks />);

    expect(
      screen.getByText("From Telegram Group to Automated Business in 4 Steps")
    ).toBeInTheDocument();
    expect(
      screen.getByText("No code. No complex setup. Just connect, configure, and grow.")
    ).toBeInTheDocument();

    expect(screen.getByText("Create Your Provider Account")).toBeInTheDocument();
    expect(screen.getByText("Create Your Plans")).toBeInTheDocument();
    expect(screen.getByText("Connect Your Telegram Channel")).toBeInTheDocument();
    expect(screen.getByText("Share Your Tadex Link With Members")).toBeInTheDocument();

    // Mini flow
    expect(screen.getByText("1. Telegram VIP Channel")).toBeInTheDocument();
    expect(screen.getByText("2. Tadex Billing & Signal Engine")).toBeInTheDocument();
  });

  it("renders ProviderPricingRevenue with interactive calculator, dynamic 100k/150k pricing, and price freedom notice", () => {
    render(<ProviderPricingRevenue />);

    expect(screen.getByText("Simple, Transparent Revenue Share")).toBeInTheDocument();
    expect(screen.getByText("How You Earn")).toBeInTheDocument();
    expect(screen.getByText("Interactive Revenue Calculator")).toBeInTheDocument();
    expect(screen.getByText("What You Get for That Fee")).toBeInTheDocument();

    // Default state: ₦30,000/mo × 100 VIPs -> ₦2,700,000/mo (₦27,000/sub) and ₦300,000/mo fee (₦3,000/sub)
    expect(screen.getByText("₦2,700,000")).toBeInTheDocument();
    expect(screen.getByText("₦300,000")).toBeInTheDocument();
    expect(screen.getByText(/₦27,000 per subscriber\/mo/i)).toBeInTheDocument();
    expect(screen.getByText(/₦3,000 per subscriber\/mo/i)).toBeInTheDocument();

    // Price freedom notice
    expect(
      screen.getByText(/100% Price Freedom — We Never Fix Your Price:/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Tadex never caps or dictates your subscription price/i)
    ).toBeInTheDocument();

    // Click ₦150k preset -> 100 members × ₦150,000 * 90% = ₦13,500,000/mo
    fireEvent.click(screen.getByRole("button", { name: "₦150k" }));
    expect(screen.getByText("₦13,500,000")).toBeInTheDocument();
    expect(screen.getByText(/₦135,000 per subscriber\/mo/i)).toBeInTheDocument();

    // Click 250 VIPs preset -> 250 members × ₦135,000 = ₦33,750,000/mo
    fireEvent.click(screen.getByRole("button", { name: "250 VIPs" }));
    expect(screen.getByText("₦33,750,000")).toBeInTheDocument();

    expect(
      screen.getByText(/Tadex does not take a cut of your members’ trading PnL/i)
    ).toBeInTheDocument();
  });

  it("renders ProviderFAQ with 8 questions, JSON-LD schema, and toggles answers", () => {
    const { container } = render(<ProviderFAQ />);

    expect(screen.getByText("Frequently Asked Questions (Providers)")).toBeInTheDocument();
    expect(screen.getByText("Do I need to stop using Telegram?")).toBeInTheDocument();
    expect(screen.getByText("How do I get paid?")).toBeInTheDocument();
    expect(screen.getByText("Can I set my own prices?")).toBeInTheDocument();
    expect(screen.getByText("What if I already have members paying me directly?")).toBeInTheDocument();
    expect(screen.getByText("What happens if a member’s payment fails or expires?")).toBeInTheDocument();
    expect(screen.getByText("Can I offer both free and paid communities?")).toBeInTheDocument();
    expect(screen.getByText("Is there a minimum number of members to become a provider?")).toBeInTheDocument();
    expect(screen.getByText("Can I change my prices later?")).toBeInTheDocument();

    // JSON-LD FAQPage schema check (A7)
    const ldJson = container.querySelector('script[type="application/ld+json"]');
    expect(ldJson).not.toBeNull();
    expect(ldJson?.textContent).toContain("FAQPage");

    // Toggle Q2
    const q2 = screen.getByText("How do I get paid?");
    fireEvent.click(q2);
    expect(screen.getByText(/Members pay through Tadex checkout/i)).toBeInTheDocument();
  });

  it("renders ProviderFinalCTA with headline and trust line", () => {
    render(<ProviderFinalCTA />);

    expect(screen.getByText("Ready to Professionalize Your Signal Business?")).toBeInTheDocument();
    expect(screen.getByText("Provider beta")).toBeInTheDocument();
    expect(screen.getByText("Revenue dashboard")).toBeInTheDocument();
    expect(screen.getByText("Multi-currency support")).toBeInTheDocument();
  });

  it("renders ProviderFooter with Tadex for Providers, location Lagos, Nigeria, and zero dead links", () => {
    const { container } = render(<ProviderFooter />);

    expect(screen.getByText("Tadex for Providers")).toBeInTheDocument();
    expect(
      screen.getByText("Automate signal execution for your Telegram community.")
    ).toBeInTheDocument();
    expect(screen.getByText("Location: Lagos, Nigeria")).toBeInTheDocument();
    expect(screen.queryByText(/Made with ❤️ for developers/i)).not.toBeInTheDocument();

    const deadLinks = container.querySelectorAll('a[href="#"]');
    expect(deadLinks.length).toBe(0);
  });

  it("renders ForProvidersPage with skip-to-content link and floating provider navigation", () => {
    render(<ForProvidersPage />);

    expect(screen.getByText("Skip to content")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /Provider navigation/i })).toBeInTheDocument();
    expect(screen.getByText("For Providers")).toBeInTheDocument();
  });
});
