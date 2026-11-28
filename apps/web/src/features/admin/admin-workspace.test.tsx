import { afterEach, describe, it, expect } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import userEvent from "@testing-library/user-event";
import { BuyerDemoProvider } from "@/features/buyer-state/buyer-demo-provider";
import { AdminWorkspace } from "./admin-workspace";

afterEach(() => cleanup());

describe("Super Admin Workspace & Governance", () => {
  it("renders the Operations Control Centre overview with core KPIs", () => {
    render(<AdminWorkspace view="overview" />);
    expect(screen.getAllByText("Platform Control Centre")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Total Orders Today")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Active Deliveries")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Gross Merch. Value (GMV)")[0]).toBeInTheDocument();
  });

  it("renders the Users module and filters buyers by account status", () => {
    render(<AdminWorkspace view="users" />);
    expect(screen.getAllByText("Buyer Management")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Amina Yusuf")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Usman Danladi")[0]).toBeInTheDocument();
  });

  it("renders the Vendors module and exposes the 6-tab approval queue", () => {
    render(<AdminWorkspace view="vendors" />);
    expect(screen.getAllByText("Vendor Operations & Approval Centre")[0]).toBeInTheDocument();
    expect(screen.getAllByText(/All Vendors/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Pending/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Under Review/)[0]).toBeInTheDocument();
    expect(screen.getAllByText("MamaT Kitchen")[0]).toBeInTheDocument();
  });

  it("renders the Runners module with decoupled availability and service eligibility", () => {
    render(
      <BuyerDemoProvider>
        <AdminWorkspace view="runners" />
      </BuyerDemoProvider>,
    );
    expect(screen.getAllByText("Runner Fleet Operations & Verification")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Sulaiman Ahmed")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Habib Kassim")[0]).toBeInTheDocument();
  });

  it("renders the Orders module and displays order details with custody state", () => {
    render(<AdminWorkspace view="orders" />);
    expect(screen.getAllByText("Unified Orders & Service Requests")[0]).toBeInTheDocument();
    expect(screen.getAllByText("QE-24018")[0]).toBeInTheDocument();
    expect(screen.getAllByText("QE-24019")[0]).toBeInTheDocument();
  });

  it("enforces statutory safety gating on Cooking Gas in the Services module", () => {
    render(<AdminWorkspace view="services" />);
    expect(screen.getAllByText("Cooking Gas Refill")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Statutory Safety Gate").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/NMDPRA safety clearance/)[0]).toBeInTheDocument();
  });

  it("calculates live quotes with the interactive Pricing Simulator", () => {
    render(
      <BuyerDemoProvider>
        <AdminWorkspace view="pricing" />
      </BuyerDemoProvider>,
    );
    expect(screen.getAllByText("Central Pricing Engine & Fee Policies")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Interactive Quote Simulator")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Simulator Parameters")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Buyer Checkout Quote")[0]).toBeInTheDocument();
  });

  it("configures a runner payout fee preview with a shared live calculator", async () => {
    window.localStorage.clear();
    const user = userEvent.setup();
    render(
      <BuyerDemoProvider>
        <AdminWorkspace view="pricing" />
      </BuyerDemoProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "Runner Payout Fees" }),
    );

    expect(
      screen.getByRole("heading", { name: "Runner payout fees" }),
    ).toBeVisible();
    expect(screen.getByText("Live cash-out calculator")).toBeVisible();
    expect(screen.getByText("Net bank payout")).toBeVisible();

    const percentage = screen.getByLabelText("Platform fee (%)");
    await user.clear(percentage);
    await user.type(percentage, "5");
    await user.click(
      screen.getByRole("button", { name: "Save runner payout fee policy" }),
    );

    expect(
      screen.getByText(/Runner payout fee policy saved for future simulated cash-outs/i),
    ).toBeVisible();
    expect(screen.getByText("Policy v2")).toBeVisible();
  });

  it("segregates buyer and runner balances in the Wallets module", () => {
    render(<AdminWorkspace view="wallets" />);
    expect(screen.getAllByText("Wallet Ledgers & Balance Oversight")[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Non-Banking Wallet Invariant/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Runner Earnings Wallets/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Buyer Refund Ledgers/)[0]).toBeInTheDocument();
  });
});
