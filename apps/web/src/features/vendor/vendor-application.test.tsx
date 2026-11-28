import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuyerDemoProvider } from "@/features/buyer-state/buyer-demo-provider";
import { VendorApplication } from "./vendor-application";

vi.mock("next/navigation", () => ({
  usePathname: () => "/vendor/apply",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/api/campus.api", () => ({
  campusApi: {
    listCampuses: () =>
      Promise.resolve([
        { id: "campus-1", name: "Test Campus", code: "test", isActive: true },
      ]),
  },
}));

afterEach(() => cleanup());

function renderApplication() {
  return render(
    createElement(BuyerDemoProvider, null, createElement(VendorApplication)),
  );
}

describe("vendor application", () => {
  it("requires core business details before continuing", async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/business type/i);
  });

  it("uses a day and time picker for operating hours", async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.selectOptions(screen.getByLabelText("Business type"), "Bakery");
    await user.type(screen.getByLabelText("Business name"), "Campus Bakery");
    await user.type(screen.getByLabelText("Owner or contact name"), "Amina");
    await user.type(screen.getByLabelText("Phone number"), "08000000000");
    await user.type(
      screen.getByLabelText("Business email"),
      "hello@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByLabelText("Bread & Bakery"));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.click(
      screen.getByRole("button", { name: "Edit operating hours" }),
    );
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(screen.getByLabelText("Sun")).not.toBeChecked();
    await user.click(screen.getByLabelText("Sun"));
    await user.selectOptions(screen.getByLabelText("Opens at"), "8:00 AM");
    await user.click(
      screen.getByRole("button", { name: "Save operating hours" }),
    );

    expect(screen.getByText("Daily · 8:00 AM–8:00 PM")).toBeVisible();
  });

  it("limits pharmacy applications to permitted catalogue areas", async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.selectOptions(screen.getByLabelText("Service type"), "pharmacy");
    await user.selectOptions(
      screen.getByLabelText("Business type"),
      "Community pharmacy",
    );
    await user.type(screen.getByLabelText("Business name"), "WellCare");
    await user.type(screen.getByLabelText("Owner or contact name"), "Amina");
    await user.type(screen.getByLabelText("Phone number"), "08000000000");
    await user.type(
      screen.getByLabelText("Business email"),
      "hello@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      screen.getByText(/Prescription, restricted, and unclassified medicines/i),
    ).toBeVisible();
    expect(screen.getByLabelText("Permitted OTC")).toBeVisible();
    expect(screen.queryByLabelText("Quick Bites")).not.toBeInTheDocument();
  });

  it("keeps gas applications review-gated", async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.selectOptions(screen.getByLabelText("Service type"), "gas");
    await user.selectOptions(
      screen.getByLabelText("Business type"),
      "Gas station",
    );
    await user.type(screen.getByLabelText("Business name"), "SafeGas");
    await user.type(screen.getByLabelText("Owner or contact name"), "Amina");
    await user.type(screen.getByLabelText("Phone number"), "08000000000");
    await user.type(
      screen.getByLabelText("Business email"),
      "hello@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      screen.getByText(/never enables ordinary runner delivery/i),
    ).toBeVisible();
    expect(screen.getByLabelText("3 kg cylinder refill")).toBeVisible();
  });

  it("marks laundry as a later-phase interest path", async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.selectOptions(screen.getByLabelText("Service type"), "laundry");
    await user.selectOptions(
      screen.getByLabelText("Business type"),
      "Laundry provider",
    );
    await user.type(screen.getByLabelText("Business name"), "Neat Laundry");
    await user.type(screen.getByLabelText("Owner or contact name"), "Amina");
    await user.type(screen.getByLabelText("Phone number"), "08000000000");
    await user.type(
      screen.getByLabelText("Business email"),
      "hello@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByText(/not publicly active/i)).toBeVisible();
    expect(screen.getByLabelText("Wash & fold")).toBeVisible();
  });

  it("collects multiple food categories and ends as a review-pending application", async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.selectOptions(
      screen.getByLabelText("Business type"),
      "Shawarma & quick bites",
    );
    await user.type(
      screen.getByLabelText("Business name"),
      "Samaru Quick Bites",
    );
    await user.type(
      screen.getByLabelText("Owner or contact name"),
      "Amina Yusuf",
    );
    await user.type(screen.getByLabelText("Phone number"), "08000000000");
    await user.type(
      screen.getByLabelText("Business email"),
      "hello@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.click(screen.getByLabelText("Quick Bites"));
    await user.click(screen.getByLabelText("Drinks"));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.type(
      screen.getByLabelText("Pickup location"),
      "Main Gate kiosk",
    );
    await user.type(
      screen.getByLabelText("Short business description"),
      "Fresh quick bites and cold drinks.",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.click(
      screen.getByLabelText(/I can provide the required business evidence/i),
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByText("Quick Bites, Drinks")).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: /Mark application ready/i }),
    );

    expect(
      screen.getByRole("heading", { name: /Application ready for review/i }),
    ).toBeVisible();
    expect(
      screen.getByText(/application has been recorded for operations review/i),
    ).toBeVisible();
    expect(
      screen.getByText(
        /cannot receive orders or access the Vendor Dashboard until/i,
      ),
    ).toBeVisible();
  }, 30_000);
});
