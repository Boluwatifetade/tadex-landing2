import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TradingPage from "@/app/dashboard/trading/page";
import * as apiClientModule from "@/lib/api-client";

describe("Live Trading Page (/dashboard/trading) - Freshness & Source-of-Truth", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockKeys = [
    {
      id: "key_trade_1",
      exchange: "bybit",
      api_key_masked: "...4411",
      is_testnet: false,
      status: "active",
      created_at: "2026-08-01T00:00:00Z",
    },
  ];

  it("Case 1: keys success + positions success + orders success -> fresh", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") return mockKeys;
      if (path.includes("/trading/positions")) return [];
      if (path.includes("/trading/orders")) return [];
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByRole("heading", { name: "Trading" })).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Bybit" })).toBeInTheDocument();
    expect(screen.queryByText("Test mode")).not.toBeInTheDocument();
    expect(screen.getByText(/...4411/)).toBeInTheDocument();

    expect(await screen.findByText(/Checked just now|Checked/i)).toBeInTheDocument();
    expect(screen.queryByText("Some trading data couldn’t be refreshed.")).not.toBeInTheDocument();
  });

  it("Case 2: keys error + positions success + orders success -> fresh (THE CORE FIX)", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") throw new Error("Key management service unreachable");
      if (path.includes("/trading/positions")) return [];
      if (path.includes("/trading/orders")) return [];
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByRole("heading", { name: "Trading" })).toBeInTheDocument();
    // Key failure is reflected in the exchange connection card
    expect(await screen.findByText("Couldn’t check your exchange account")).toBeInTheDocument();

    // But execution state freshness remains fresh because exchange feeds succeeded!
    expect(await screen.findByText(/Checked just now|Checked/i)).toBeInTheDocument();
    expect(screen.queryByText("Some trading data couldn’t be refreshed.")).not.toBeInTheDocument();
  });

  it("Case 3: keys success + positions error + orders success -> error", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") return mockKeys;
      if (path.includes("/trading/positions")) throw new Error("Positions Gateway Error");
      if (path.includes("/trading/orders")) return [];
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText("Some trading data couldn’t be refreshed.")).toBeInTheDocument();
    expect(screen.queryByText(/Checked just now/i)).not.toBeInTheDocument();
  });

  it("Case 4: keys success + positions success + orders error -> error", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") return mockKeys;
      if (path.includes("/trading/positions")) return [];
      if (path.includes("/trading/orders")) throw new Error("Orders Gateway Error");
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText("Some trading data couldn’t be refreshed.")).toBeInTheDocument();
    expect(screen.queryByText(/Checked just now/i)).not.toBeInTheDocument();
  });

  it("Case 5: keys error + positions error + orders success -> error", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") throw new Error("Key service down");
      if (path.includes("/trading/positions")) throw new Error("Positions error");
      if (path.includes("/trading/orders")) return [];
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText("Some trading data couldn’t be refreshed.")).toBeInTheDocument();
    expect(await screen.findByText("Couldn’t check your exchange account")).toBeInTheDocument();
    expect(screen.queryByText(/Checked just now/i)).not.toBeInTheDocument();
  });

  it("Case 6: keys error + positions success + orders error -> error", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") throw new Error("Key service down");
      if (path.includes("/trading/positions")) return [];
      if (path.includes("/trading/orders")) throw new Error("Orders error");
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText("Some trading data couldn’t be refreshed.")).toBeInTheDocument();
    expect(await screen.findByText("Couldn’t check your exchange account")).toBeInTheDocument();
    expect(screen.queryByText(/Checked just now/i)).not.toBeInTheDocument();
  });

  it("Case 7: lastCheckedAt updates only upon successful completion", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") return mockKeys;
      if (path.includes("/trading/positions")) throw new Error("Failed");
      if (path.includes("/trading/orders")) return [];
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText("Some trading data couldn’t be refreshed.")).toBeInTheDocument();
    expect(screen.queryByText(/Checked just now/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Checked \d+s ago/i)).not.toBeInTheDocument();
  });

  it("Case 8: polling initiation alone never sets fresh", async () => {
    let resolvePositions: (val: unknown) => void;
    let resolveOrders: (val: unknown) => void;

    vi.spyOn(apiClientModule, "apiClient").mockImplementation((path) => {
      if (path === "/keys") return Promise.resolve(mockKeys);
      if (path.includes("/trading/positions")) {
        return new Promise((resolve) => {
          resolvePositions = resolve;
        });
      }
      if (path.includes("/trading/orders")) {
        return new Promise((resolve) => {
          resolveOrders = resolve;
        });
      }
      return Promise.resolve([]);
    });

    render(<TradingPage />);

    // Freshness must indicate syncing, never fresh
    expect(await screen.findByText("Waiting for account data")).toBeInTheDocument();
    expect(screen.queryByText(/Checked just now/i)).not.toBeInTheDocument();

    // Now resolve feeds
    resolvePositions!([]);
    resolveOrders!([]);

    expect(await screen.findByText(/Checked just now|Checked/i)).toBeInTheDocument();
  });

  it("Case 9: manual refresh follows same semantics", async () => {
    let callCount = 0;
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      callCount++;
      if (path === "/keys") return mockKeys;
      if (path.includes("/trading/positions")) return [];
      if (path.includes("/trading/orders")) return [];
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText(/Checked just now|Checked/i)).toBeInTheDocument();
    const initialCalls = callCount;

    const refreshBtn = screen.getByRole("button", { name: /refresh trading data/i });
    fireEvent.click(refreshBtn);

    await waitFor(() => {
      expect(callCount).toBeGreaterThan(initialCalls);
    });
    expect(await screen.findByText(/Checked just now|Checked/i)).toBeInTheDocument();
  });

  it("keeps the selected order filter during a workspace refresh", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => path === "/keys" ? mockKeys : []);
    render(<TradingPage />);
    await screen.findByText(/Checked just now/i);
    const filter = screen.getByRole("combobox", { name: "Filter orders by status" });
    fireEvent.change(filter, { target: { value: "filled" } });
    fireEvent.click(screen.getByRole("button", { name: "Refresh trading data" }));
    await screen.findByText(/Checked just now/i);
    expect(screen.getByRole("combobox", { name: "Filter orders by status" })).toHaveValue("filled");
  });

  it("labels a Bybit test account", async () => {
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) =>
      path === "/keys" ? [{ ...mockKeys[0], is_testnet: true }] : []
    );
    render(<TradingPage />);
    expect(await screen.findByText("Test mode")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Bybit" })).toBeInTheDocument();
  });

  it("Case 10: visibility-aware polling preserved", async () => {
    let keysFetchCount = 0;
    vi.spyOn(apiClientModule, "apiClient").mockImplementation(async (path) => {
      if (path === "/keys") {
        keysFetchCount++;
        return mockKeys;
      }
      return [];
    });

    render(<TradingPage />);

    expect(await screen.findByText(/Checked just now|Checked/i)).toBeInTheDocument();
    const countBeforeVisibility = keysFetchCount;

    // Simulate tab becoming visible
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      writable: true,
      configurable: true,
    });
    fireEvent(document, new Event("visibilitychange"));

    await waitFor(() => {
      expect(keysFetchCount).toBeGreaterThan(countBeforeVisibility);
    });
  });
});
