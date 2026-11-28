import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuyerDemoProvider } from "@/features/buyer-state/buyer-demo-provider";
import { RunnerWorkspace } from "./runner-workspace";

vi.mock("next/navigation", () => ({
  usePathname: () => "/runner/profile",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/api/runner.api", () => ({
  runnerApi: {
    getMyApplication: vi.fn().mockResolvedValue(null),
  },
}));

afterEach(() => cleanup());

describe("runner profile service area management", () => {
  it("opens the Service area modal and adds a new zone/location", async () => {
    window.localStorage.clear();
    const user = userEvent.setup();
    render(
      createElement(
        BuyerDemoProvider,
        null,
        createElement(RunnerWorkspace, { view: "profile" }),
      ),
    );

    const serviceAreaBtn = screen.getByRole("button", {
      name: /Service area/i,
    });
    await user.click(serviceAreaBtn);

    expect(
      screen.getByRole("heading", { name: /Service area and delivery zones/i }),
    ).toBeVisible();

    const newZoneInput = screen.getByPlaceholderText(/Danfodio Hall/i);
    await user.type(newZoneInput, "Faculty of Agriculture Complex");

    const addBtn = screen.getByRole("button", { name: /^Add$/i });
    await user.click(addBtn);

    expect(
      screen.getByText("Faculty of Agriculture Complex"),
    ).toBeVisible();

    const saveBtn = screen.getByRole("button", {
      name: /Save service area/i,
    });
    await user.click(saveBtn);

    expect(
      screen.getByText(/Service area and coverage zones updated/i),
    ).toBeVisible();

    // Reopen service area to confirm the new zone was persisted
    await user.click(serviceAreaBtn);
    expect(
      screen.getByText("Faculty of Agriculture Complex"),
    ).toBeVisible();
  });

  it("reviews a partial cash-out with the active fee policy before creating a pending payout", async () => {
    window.localStorage.clear();
    const user = userEvent.setup();
    render(
      createElement(
        BuyerDemoProvider,
        null,
        createElement(RunnerWorkspace, { view: "wallet" }),
      ),
    );

    await user.click(screen.getByRole("button", { name: "Cash out now" }));
    await user.type(
      screen.getByLabelText("Cash-out amount (NGN)"),
      "1000",
    );
    await user.click(screen.getByRole("button", { name: "Review cash-out" }));

    expect(screen.getByText("Withdrawal amount")).toBeVisible();
    expect(screen.getByText(/Platform cash-out charge \(3%\)/)).toBeVisible();
    expect(screen.getByText("Net bank payout")).toBeVisible();
    expect(screen.getByText(/QuickErrand absorbs the provider transfer cost/)).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Confirm cash-out" }));

    expect(screen.getByText("Pending")).toBeVisible();
    expect(
      screen.getByText(/gross cash-out amount is reserved/i),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Cash out now" })).toBeDisabled();
  });
});
