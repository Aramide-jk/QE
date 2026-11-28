import { describe, expect, it } from "vitest";
import { deriveOrderLifecycle } from "@/features/account/order-lifecycle";
import { initialBuyerDemoState } from "@/lib/buyer/fixtures";
import { buyerDemoReducer } from "@/lib/buyer/reducer";
import type { DemoOrder } from "@/lib/buyer/types";
import {
  calculatePackageFees,
  packageSnapshotOptions,
  validatePackageRequest,
  type PackageRequestValues,
} from "./package-request";

const validValues: PackageRequestValues = {
  packageType: "Documents",
  description: "Sealed study notes",
  sizeWeight: "Small · up to 2 kg",
  photoName: "notes.jpg",
  fragile: true,
  pickup: "Suleiman Hall, ABU Samaru",
  senderName: "Amina Yusuf",
  senderPhone: "+234 803 123 4567",
  recipientName: "Tunde Bello",
  recipientPhone: "0803 555 0199",
  dropoff: "Faculty of Science, Main Campus",
  pickupLandmark: "Near the main gate",
  dropoffLandmark: "Beside Science Library",
  instructions: "Call the recipient at the faculty gate",
  timing: "asap",
  scheduleDate: "",
  scheduleTime: "",
  assignment: "automatic",
  preferredRunner: "",
  urgent: false,
  tipChoice: "none",
  customTip: "",
  safetyAccepted: true,
};

describe("package request rules", () => {
  it("calculates platform-defined fees, priority and every tip mode", () => {
    expect(calculatePackageFees(validValues)).toEqual({
      deliveryFeeMinor: 120_000,
      platformFeeMinor: 15_000,
      priorityFeeMinor: 0,
      tipMinor: 0,
      totalMinor: 135_000,
    });
    expect(
      calculatePackageFees({
        urgent: true,
        tipChoice: "500",
        customTip: "",
        sizeWeight: "Small · up to 2 kg",
      }),
    ).toMatchObject({
      priorityFeeMinor: 30_000,
      tipMinor: 50_000,
      totalMinor: 215_000,
    });
    expect(
      calculatePackageFees({
        urgent: true,
        tipChoice: "none",
        customTip: "",
        sizeWeight: "Large · 5–10 kg",
      }),
    ).toMatchObject({ priorityFeeMinor: 75_000, totalMinor: 210_000 });
    expect(
      calculatePackageFees({
        urgent: false,
        tipChoice: "custom",
        customTip: "725.50",
        sizeWeight: "Medium · 2–5 kg",
      }),
    ).toMatchObject({ tipMinor: 72_550, totalMinor: 207_550 });
  });

  it("validates contacts, conditional scheduling, chosen runners, tips and safety", () => {
    expect(validatePackageRequest(validValues)).toBeNull();
    expect(
      validatePackageRequest({ ...validValues, recipientPhone: "123" }),
    ).toMatch(/valid sender and recipient phone/i);
    expect(
      validatePackageRequest({
        ...validValues,
        timing: "scheduled",
        scheduleDate: "2026-11-02",
      }),
    ).toMatch(/both a date and time/i);
    expect(
      validatePackageRequest({
        ...validValues,
        assignment: "chosen",
      }),
    ).toMatch(/choose an eligible available runner/i);
    expect(
      validatePackageRequest({
        ...validValues,
        tipChoice: "custom",
        customTip: "0",
      }),
    ).toMatch(/valid custom tip/i);
    expect(
      validatePackageRequest({ ...validValues, safetyAccepted: false }),
    ).toMatch(/prohibited-item and package safety/i);
  });

  it("requires scheduled pickups to be a future WAT instant", () => {
    const now = new Date("2026-10-29T10:30:00.000Z"); // 11:30 WAT

    expect(
      validatePackageRequest(
        {
          ...validValues,
          timing: "scheduled",
          scheduleDate: "2026-10-28",
          scheduleTime: "18:00",
        },
        now,
      ),
    ).toMatch(/future pickup date and time in WAT/i);
    expect(
      validatePackageRequest(
        {
          ...validValues,
          timing: "scheduled",
          scheduleDate: "2026-10-29",
          scheduleTime: "11:00",
        },
        now,
      ),
    ).toMatch(/future pickup date and time in WAT/i);
    expect(
      validatePackageRequest(
        {
          ...validValues,
          timing: "scheduled",
          scheduleDate: "2026-10-29",
          scheduleTime: "12:00",
        },
        now,
      ),
    ).toBeNull();
  });

  it("accepts only known, eligible and available runners for direct selection", () => {
    const chosen = { ...validValues, assignment: "chosen" as const };

    expect(
      validatePackageRequest({ ...chosen, preferredRunner: "unknown" }),
    ).toMatch(/eligible available runner/i);
    expect(
      validatePackageRequest({ ...chosen, preferredRunner: "daniel" }),
    ).toMatch(/eligible available runner/i);
    expect(
      validatePackageRequest({ ...chosen, preferredRunner: "sulaiman" }),
    ).toBeNull();
  });

  it("retains the reviewed package, route and contact details in the snapshot", () => {
    expect(packageSnapshotOptions(validValues)).toEqual(
      expect.arrayContaining([
        "Type: Documents",
        "Size / weight: Small · up to 2 kg",
        "Fragile: Yes",
        "Photo: notes.jpg",
        "Pickup: Suleiman Hall, ABU Samaru",
        "Sender: Amina Yusuf · +234 803 123 4567",
        "Recipient: Tunde Bello · 0803 555 0199",
        "Pickup landmark: Near the main gate",
        "Drop-off landmark: Beside Science Library",
      ]),
    );
  });
});

describe("package tracking contract", () => {
  it("shows runner acceptance before payment, then pickup, transit and verified handover", () => {
    const order: DemoOrder = {
      id: "QE-PACKAGE",
      service: "package",
      title: "Documents delivery",
      placedAt: "2026-10-29T10:00:00.000Z",
      status: "active",
      stage: "On the way",
      nextStep: "Heading to the recipient",
      totalMinor: 135_000,
      lifecycleStage: "pickup_delivery",
      fulfillment: "delivery",
    };
    const steps = deriveOrderLifecycle(order);
    const labels = steps.map((step) => step.label);

    expect(labels.indexOf("Runner accepted")).toBeLessThan(
      labels.indexOf("Final fee & payment"),
    );
    expect(labels).toEqual(
      expect.arrayContaining([
        "Package pickup",
        "In transit",
        "Recipient handover",
      ]),
    );
    expect(
      steps.find((step) => step.label === "Recipient handover")?.description,
    ).toMatch(/PIN or approved proof/i);
  });
});

describe("package payment transition", () => {
  it("does not charge or advance a package before a runner is accepted", () => {
    const unassignedPackage: DemoOrder = {
      id: "QE-PAY-UNASSIGNED",
      service: "package",
      title: "Unassigned package request",
      placedAt: "2026-10-29T10:00:00.000Z",
      status: "active",
      stage: "Payment required",
      nextStep: "Wait for runner acceptance",
      totalMinor: 135_000,
      lifecycleStage: "payment_required",
      paymentStatus: "required",
      fulfillment: "delivery",
    };
    const state = {
      ...initialBuyerDemoState,
      orders: [unassignedPackage],
      walletActivities: [],
    };

    const result = buyerDemoReducer(state, {
      type: "PAY_ORDER",
      orderId: unassignedPackage.id,
      occurredAt: "2026-10-29T10:05:00.000Z",
    });

    expect(result).toBe(state);
    expect(result.orders).toEqual([unassignedPackage]);
    expect(result.walletActivities).toEqual([]);
  });

  it("makes an accepted package ready for pickup while preserving its runner", () => {
    const runner = initialBuyerDemoState.orders.find(
      (order) => order.service === "package",
    )?.runner;
    expect(runner).toBeDefined();
    const packageOrder: DemoOrder = {
      id: "QE-PAY-PACKAGE",
      service: "package",
      title: "Package request",
      placedAt: "2026-10-29T10:00:00.000Z",
      status: "active",
      stage: "Payment required",
      nextStep: "Pay before collection",
      totalMinor: 135_000,
      lifecycleStage: "payment_required",
      paymentStatus: "required",
      fulfillment: "delivery",
      runner,
    };
    const foodOrder: DemoOrder = {
      ...packageOrder,
      id: "QE-PAY-FOOD",
      service: "food",
      title: "Food order",
    };
    const state = {
      ...initialBuyerDemoState,
      orders: [packageOrder, foodOrder],
      walletActivities: [],
    };

    const packageResult = buyerDemoReducer(state, {
      type: "PAY_ORDER",
      orderId: packageOrder.id,
      occurredAt: "2026-10-29T10:05:00.000Z",
    });
    const paidPackage = packageResult.orders.find(
      (order) => order.id === packageOrder.id,
    );
    expect(paidPackage).toMatchObject({
      paymentStatus: "confirmed",
      lifecycleStage: "ready_for_pickup",
      runner,
    });

    const genericResult = buyerDemoReducer(state, {
      type: "PAY_ORDER",
      orderId: foodOrder.id,
      occurredAt: "2026-10-29T10:05:00.000Z",
    });
    expect(
      genericResult.orders.find((order) => order.id === foodOrder.id),
    ).toMatchObject({
      paymentStatus: "confirmed",
      lifecycleStage: "preparing",
    });
  });
});
