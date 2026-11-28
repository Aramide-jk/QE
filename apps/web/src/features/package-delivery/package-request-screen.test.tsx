import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialBuyerDemoState } from "@/lib/buyer/fixtures";
import { PackageRequestScreen } from "./package-request-screen";

const harness = vi.hoisted(() => ({
  createOrder: vi.fn(() => "QE-PACKAGE"),
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: harness.push }),
}));

vi.mock("@/components/layout/buyer-page", () => ({
  BuyerPage: ({
    title,
    description,
    children,
  }: {
    title: string;
    description?: string;
    children: React.ReactNode;
  }) => (
    <main>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </main>
  ),
}));

vi.mock("@/features/buyer-state/buyer-demo-provider", () => ({
  useBuyerDemo: () => ({
    state: initialBuyerDemoState,
    createOrder: harness.createOrder,
  }),
}));

beforeEach(() => {
  harness.createOrder.mockClear();
  harness.push.mockClear();
});

afterEach(cleanup);

async function completeRequiredDetails(
  user: ReturnType<typeof userEvent.setup>,
) {
  fireEvent.change(
    screen.getByRole("textbox", { name: "Package description" }),
    { target: { value: "Sealed study notes" } },
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Recipient name" }), {
    target: { value: "Tunde Bello" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Recipient phone" }), {
    target: { value: "08035550199" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Drop-off location" }), {
    target: { value: "Faculty of Science, Main Campus" },
  });
  await user.click(
    screen.getByRole("checkbox", {
      name: /package is sealed, accurately described/i,
    }),
  );
}

describe("PackageRequestScreen", () => {
  it("reveals conditional scheduling, matching and tip fields with fee disclosures", async () => {
    const user = userEvent.setup();
    render(<PackageRequestScreen />);

    expect(screen.getByText(/Platform-calculated fees/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/technical demo|frontend preview/i),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Estimated at ₦300/i)).toHaveTextContent(
      /final charge is confirmed before payment/i,
    );

    await user.click(
      screen.getByRole("radio", { name: /Schedule for later/i }),
    );
    expect(screen.getByLabelText("Pickup date")).toBeInTheDocument();
    expect(screen.getByLabelText("Pickup time")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /Choose my runner/i }));
    const runner = screen.getByLabelText(/Requested runner/);
    expect(runner).toBeRequired();
    expect(
      within(runner).getByRole("option", { name: /Daniel O/i }),
    ).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Custom" }));
    expect(screen.getByLabelText(/Custom tip amount/)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Custom tip amount/), "750");
    expect(
      within(screen.getByRole("complementary")).getByText("Runner tip")
        .nextElementSibling,
    ).toHaveTextContent("₦750");
  });

  it("uses saved locations and validates before entering review", async () => {
    const user = userEvent.setup();
    render(<PackageRequestScreen />);

    await user.selectOptions(
      screen.getByLabelText("Use saved drop-off location"),
      "place-department",
    );
    expect(screen.getByLabelText("Drop-off location")).toHaveValue(
      "Faculty of Science, Main Campus",
    );
    expect(screen.getAllByLabelText("Landmark (optional)")[1]).toHaveValue(
      "Beside Science Library",
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "Package description" }),
      { target: { value: "Sealed study notes" } },
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Recipient name" }), {
      target: { value: "Tunde Bello" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Recipient phone" }), {
      target: { value: "08035550199" },
    });
    await user.click(screen.getByRole("button", { name: "Review request" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /prohibited-item and package safety/i,
    );
    expect(harness.createOrder).not.toHaveBeenCalled();
  });

  it("reviews every detail, preserves edits, and submits exactly one deferred-payment request", async () => {
    const user = userEvent.setup();
    render(<PackageRequestScreen />);
    await completeRequiredDetails(user);

    fireEvent.change(screen.getAllByLabelText("Landmark (optional)")[0], {
      target: { value: "North gate kiosk" },
    });
    fireEvent.change(screen.getAllByLabelText("Landmark (optional)")[1], {
      target: { value: "Science Library" },
    });
    fireEvent.change(
      screen.getByRole("textbox", { name: "Delivery instructions (optional)" }),
      { target: { value: "Call the recipient at the faculty gate" } },
    );
    await user.upload(
      screen.getByLabelText(/Add a package photo/i),
      new File(["photo"], "sealed-package.jpg", { type: "image/jpeg" }),
    );
    await user.click(screen.getByRole("checkbox", { name: /Fragile item/i }));
    await user.click(
      screen.getByRole("checkbox", { name: /Request priority handling/i }),
    );
    await user.click(screen.getByRole("button", { name: "₦500" }));
    await user.selectOptions(
      screen.getByLabelText(/Preferred runner \(optional\)/),
      "sulaiman",
    );

    await user.click(screen.getByRole("button", { name: "Review request" }));
    expect(
      screen.getByRole("heading", { name: "Review request" }),
    ).toBeInTheDocument();
    expect(screen.getByText("sealed-package.jpg")).toBeInTheDocument();
    expect(screen.getByText(/North gate kiosk/)).toBeInTheDocument();
    expect(screen.getByText(/Science Library/)).toBeInTheDocument();
    expect(
      screen.getByText(/Automatic matching · preferred Sulaiman A\./),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Priority handling").nextElementSibling,
    ).toHaveTextContent("₦300");
    expect(harness.createOrder).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Back to edit" }));
    expect(
      screen.getByRole("textbox", { name: "Package description" }),
    ).toHaveValue("Sealed study notes");
    await user.click(screen.getByRole("button", { name: "Review request" }));
    await user.dblClick(
      screen.getByRole("button", { name: "Submit package request" }),
    );

    expect(harness.createOrder).toHaveBeenCalledTimes(1);
    expect(harness.createOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        service: "package",
        recordPaymentActivity: false,
        deliveryAddress: "Faculty of Science, Main Campus",
        deliveryInstructions: "Call the recipient at the faculty gate",
        runnerPreference: "Automatic matching · preferred Sulaiman A.",
        urgent: true,
        deliveryFeeMinor: 120_000,
        serviceFeeMinor: 15_000,
        urgencyFeeMinor: 30_000,
        tipMinor: 50_000,
        totalMinor: 215_000,
        items: [
          expect.objectContaining({
            name: "Sealed study notes",
            options: expect.arrayContaining([
              "Type: Documents",
              "Size / weight: Small · up to 2 kg",
              "Fragile: Yes",
              "Photo: sealed-package.jpg",
              "Pickup: Suleiman Hall, ABU Samaru",
              "Sender: Amina Yusuf · +234 800 000 0000",
              "Recipient: Tunde Bello · 08035550199",
              "Pickup landmark: North gate kiosk",
              "Drop-off landmark: Science Library",
            ]),
          }),
        ],
      }),
    );
    expect(harness.push).toHaveBeenCalledWith("/orders/QE-PACKAGE");
  });

  it("previews the selected local photo, retains its filename for review, and releases the object URL", async () => {
    const user = userEvent.setup();
    const createObjectURL = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:package-preview");
    const revokeObjectURL = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => undefined);
    const view = render(<PackageRequestScreen />);
    await completeRequiredDetails(user);

    await user.upload(
      screen.getByLabelText(/Add a package photo/i),
      new File(["photo"], "handover-photo.jpg", { type: "image/jpeg" }),
    );
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(screen.getByAltText("Selected package preview")).toHaveAttribute(
      "src",
      "blob:package-preview",
    );

    await user.click(screen.getByRole("button", { name: "Review request" }));
    expect(screen.getByText("handover-photo.jpg")).toBeInTheDocument();
    expect(screen.getByAltText("Selected package preview")).toHaveAttribute(
      "src",
      "blob:package-preview",
    );

    view.unmount();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:package-preview");
    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
  });
});
