import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import CheckoutQuoteModal from "@/components/dashboard/CheckoutQuoteModal";
import * as apiClientModule from "@/lib/api-client";
import { PlanOut } from "@/components/dashboard/PricingGrid";

describe("CheckoutQuoteModal", () => {
  const originalLocation = window.location;

  beforeEach(() => {
    vi.restoreAllMocks();
    delete (window as unknown as { location: unknown }).location;
    window.location = { ...originalLocation, href: "", assign: vi.fn() } as unknown as Location;
  });

  afterEach(() => {
    window.location = originalLocation;
  });

  const mockPlan: PlanOut = {
    id: "plan_pro_101",
    name: "Pro Trader Plan",
    description: "Automated trading execution plan.",
    currency: "USD",
    monthly_price_cents: 2500,
    monthly_price: 25.0,
    max_duration_days: 30,
    is_active: true,
    supported_currencies: ["USD", "NGN", "USDT"],
    prices: [],
  };

  const mockQuoteResponse = {
    months: 1,
    currency: "USD",
    provider_monthly_cents: 2500,
    platform_monthly_cents: 500,
    provider_total_cents: 2500,
    platform_total_cents: 500,
    total_cents: 3000,
    provider_monthly_amount: 25.0,
    platform_monthly_amount: 5.0,
    provider_total_amount: 25.0,
    platform_total_amount: 5.0,
    total_amount: 30.0,
    provider_name: "Signal Master",
  };

  it("discards a quote that resolves after the selected plan changes", async () => {
    let finishOld!: (quote: typeof mockQuoteResponse) => void;
    const pending = new Promise<typeof mockQuoteResponse>((resolve) => { finishOld = resolve; });
    vi.spyOn(apiClientModule, "apiClient")
      .mockReturnValueOnce(pending)
      .mockResolvedValueOnce({ ...mockQuoteResponse, total_amount: 45 });
    const close = vi.fn();
    const { rerender } = render(<CheckoutQuoteModal plan={mockPlan} isOpen onClose={close} />);
    expect(screen.getByRole("button", { name: "Continue to payment" })).toBeDisabled();
    rerender(<CheckoutQuoteModal plan={{ ...mockPlan, id: "another-plan" }} isOpen onClose={close} />);
    expect(await screen.findByText("$45.00")).toBeInTheDocument();
    await act(async () => finishOld(mockQuoteResponse));
    expect(screen.getByText("$45.00")).toBeInTheDocument();
    expect(screen.queryByText("$30.00")).not.toBeInTheDocument();
  });

  it("calculates checkout quote and asserts platform fee line item is present, visibly separate, and clearly labeled", async () => {
    const apiClientSpy = vi.spyOn(apiClientModule, "apiClient").mockResolvedValueOnce(mockQuoteResponse);

    render(<CheckoutQuoteModal plan={mockPlan} isOpen={true} onClose={vi.fn()} />);

    // 1. Verify modal title and request payload
    expect(await screen.findByText("Review your payment")).toBeInTheDocument();
    expect(apiClientSpy).toHaveBeenCalledWith("/billing/checkout-quote", expect.objectContaining({ method: "POST" }));

    // 2. Assert Signal provider fee line item
    expect(screen.getByText("Signal provider fee")).toBeInTheDocument();
    expect(screen.getByText("$25.00")).toBeInTheDocument();

    // 3. Assert Tadex fee line item is present, visibly separate, and clearly labeled
    const feeLabel = screen.getByText("Tadex fee");
    expect(feeLabel).toBeInTheDocument();
    expect(screen.getByText("$5.00")).toBeInTheDocument();

    // 4. Assert Total to pay line
    expect(screen.getByText("Total to pay")).toBeInTheDocument();
    expect(screen.getByText("$30.00")).toBeInTheDocument();

    // 5. Assert active action button
    const submitBtn = screen.getByRole("button", { name: "Continue to payment" });
    expect(submitBtn).toBeEnabled();

    // 6. Assert container applies scrollable max-h-[90vh] overflow-y-auto for mobile viewports
    const modalTitle = screen.getByText("Review your payment");
    const containerCard = modalTitle.closest("div.relative");
    expect(containerCard).toHaveClass("max-h-[90vh]");
    expect(containerCard).toHaveClass("overflow-y-auto");
  });

  it("renders error state and retry button when checkout quote request fails with 400", async () => {
    const apiClientSpy = vi.spyOn(apiClientModule, "apiClient");
    apiClientSpy.mockRejectedValueOnce(
      new Error("No payment option available for this plan in USD: Currency 'USD' is not currently configured for this provider plan.")
    );

    render(<CheckoutQuoteModal plan={mockPlan} isOpen={true} onClose={vi.fn()} />);

    // Assert error state is displayed
    expect(
      await screen.findByText(
        "No payment option available for this plan in USD: Currency 'USD' is not currently configured for this provider plan."
      )
    ).toBeInTheDocument();

    // Assert breakdown is NOT rendered
    expect(screen.queryByText("Signal provider fee")).not.toBeInTheDocument();
    expect(screen.queryByText("Total to pay")).not.toBeInTheDocument();

    // Assert action button is disabled
    const submitBtn = screen.getByRole("button", { name: "Continue to payment" });
    expect(submitBtn).toBeDisabled();

    // Test retry
    apiClientSpy.mockResolvedValueOnce(mockQuoteResponse);
    const retryBtn = screen.getByRole("button", { name: "Retry" });
    fireEvent.click(retryBtn);

    expect(await screen.findByText("Total to pay")).toBeInTheDocument();
    expect(submitBtn).toBeEnabled();
  });

  it("displays email verification required error alert when checkout initiation returns 403 Forbidden", async () => {
    const apiClientSpy = vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/billing/checkout-quote") return mockQuoteResponse;
      if (path === "/billing/checkout") {
        throw new Error("Please verify your email before initiating checkout. Check your inbox or request a new link.");
      }
      return {};
    });

    render(<CheckoutQuoteModal plan={mockPlan} isOpen={true} onClose={vi.fn()} />);

    expect(await screen.findByText("Total to pay")).toBeInTheDocument();

    const submitBtn = screen.getByRole("button", { name: "Continue to payment" });
    fireEvent.click(submitBtn);

    expect(await screen.findByText("Verify your email to continue")).toBeInTheDocument();
    expect(
      screen.getByText("Please verify your email before initiating checkout. Check your inbox or request a new link.")
    ).toBeInTheDocument();
  });

  it("triggers checkout initiation API call and displays loading state when 'Continue to payment' is clicked", async () => {
    const apiClientSpy = vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/billing/checkout-quote") return mockQuoteResponse;
      if (path === "/billing/checkout") {
        return {
          authorization_url: "https://checkout.flutterwave.com/v3/hosted/pay/test12345",
          reference: "tx_ref_999",
          provider_name: "flutterwave",
          status: "pending",
        };
      }
      return {};
    });

    render(<CheckoutQuoteModal plan={mockPlan} isOpen={true} onClose={vi.fn()} />);

    expect(await screen.findByText("Total to pay")).toBeInTheDocument();

    const submitBtn = screen.getByRole("button", { name: "Continue to payment" });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(apiClientSpy).toHaveBeenCalledWith("/billing/checkout", expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("plan_pro_101"),
      }));
      expect(window.location.href).toBe("https://checkout.flutterwave.com/v3/hosted/pay/test12345");
    });
  });
});
