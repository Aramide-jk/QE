export type PackageTiming = "asap" | "scheduled";
export type RunnerAssignment = "automatic" | "chosen" | "open";
export type TipChoice = "none" | "200" | "500" | "1000" | "custom";

export interface PackageRunnerOption {
  id: string;
  name: string;
  detail: string;
  eligible: boolean;
  available: boolean;
}

export const PACKAGE_RUNNERS = [
  {
    id: "sulaiman",
    name: "Sulaiman A.",
    detail: "Bike · 4.8",
    eligible: true,
    available: true,
  },
  {
    id: "habib",
    name: "Habib K.",
    detail: "Bicycle · 4.7",
    eligible: true,
    available: true,
  },
  {
    id: "daniel",
    name: "Daniel O.",
    detail: "Bike · currently busy",
    eligible: true,
    available: false,
  },
] as const satisfies readonly PackageRunnerOption[];

export interface PackageRequestValues {
  packageType: string;
  description: string;
  sizeWeight: string;
  photoName: string;
  fragile: boolean;
  pickup: string;
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  dropoff: string;
  pickupLandmark: string;
  dropoffLandmark: string;
  instructions: string;
  timing: PackageTiming;
  scheduleDate: string;
  scheduleTime: string;
  assignment: RunnerAssignment;
  preferredRunner: string;
  urgent: boolean;
  tipChoice: TipChoice;
  customTip: string;
  safetyAccepted: boolean;
}

export const DELIVERY_FEE_MINOR = 120_000;
export const PLATFORM_FEE_MINOR = 15_000;

const PRIORITY_FEE_BY_SIZE_MINOR: Record<string, number> = {
  "Small · up to 2 kg": 30_000,
  "Medium · 2–5 kg": 50_000,
  "Large · 5–10 kg": 75_000,
};

export function calculatePriorityFeeMinor(sizeWeight: string) {
  return PRIORITY_FEE_BY_SIZE_MINOR[sizeWeight] ?? 50_000;
}

export function calculatePackageFees(
  values: Pick<
    PackageRequestValues,
    "urgent" | "tipChoice" | "customTip" | "sizeWeight"
  >,
) {
  const customNaira = Number(values.customTip);
  const tipMinor =
    values.tipChoice === "custom"
      ? Number.isFinite(customNaira) && customNaira > 0
        ? Math.round(customNaira * 100)
        : 0
      : values.tipChoice === "none"
        ? 0
        : Number(values.tipChoice) * 100;
  const priorityFeeMinor = values.urgent
    ? calculatePriorityFeeMinor(values.sizeWeight)
    : 0;
  return {
    deliveryFeeMinor: DELIVERY_FEE_MINOR,
    platformFeeMinor: PLATFORM_FEE_MINOR,
    priorityFeeMinor,
    tipMinor,
    totalMinor:
      DELIVERY_FEE_MINOR + PLATFORM_FEE_MINOR + priorityFeeMinor + tipMinor,
  };
}

const validPhone = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
};

export function todayLagosDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${value.year}-${value.month}-${value.day}`;
}

function scheduledInstant(values: PackageRequestValues) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(values.scheduleDate);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(values.scheduleTime);
  if (!dateMatch || !timeMatch) return null;
  const [, yearValue, monthValue, dayValue] = dateMatch;
  const [, hourValue, minuteValue] = timeMatch;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const hour = Number(hourValue);
  const minute = Number(minuteValue);
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59
  ) {
    return null;
  }
  const instant = new Date(
    `${values.scheduleDate}T${values.scheduleTime}:00+01:00`,
  );
  return Number.isNaN(instant.getTime()) ? null : instant;
}

export function validatePackageRequest(
  values: PackageRequestValues,
  now = new Date(),
) {
  if (
    !values.packageType ||
    !values.description.trim() ||
    !values.sizeWeight ||
    !values.pickup.trim() ||
    !values.senderName.trim() ||
    !values.recipientName.trim() ||
    !values.dropoff.trim()
  ) {
    return "Complete all required package, contact and route details.";
  }
  if (!validPhone(values.senderPhone) || !validPhone(values.recipientPhone)) {
    return "Enter valid sender and recipient phone numbers.";
  }
  if (
    values.timing === "scheduled" &&
    (!values.scheduleDate || !values.scheduleTime)
  ) {
    return "Choose both a date and time for the scheduled pickup.";
  }
  if (values.timing === "scheduled") {
    const instant = scheduledInstant(values);
    if (!instant || instant.getTime() <= now.getTime()) {
      return "Choose a valid future pickup date and time in WAT.";
    }
  }
  if (values.assignment === "chosen") {
    const runner = PACKAGE_RUNNERS.find(
      (option) => option.id === values.preferredRunner,
    );
    if (!runner?.eligible || !runner.available) {
      return "Choose an eligible available runner, or use another matching option.";
    }
  }
  if (
    values.tipChoice === "custom" &&
    calculatePackageFees(values).tipMinor <= 0
  ) {
    return "Enter a valid custom tip amount.";
  }
  if (!values.safetyAccepted) {
    return "Confirm the prohibited-item and package safety requirements.";
  }
  return null;
}

export function packageSnapshotOptions(values: PackageRequestValues) {
  return [
    `Type: ${values.packageType}`,
    `Size / weight: ${values.sizeWeight}`,
    `Fragile: ${values.fragile ? "Yes" : "No"}`,
    values.photoName ? `Photo: ${values.photoName}` : "",
    `Pickup: ${values.pickup}`,
    `Sender: ${values.senderName} · ${values.senderPhone}`,
    `Recipient: ${values.recipientName} · ${values.recipientPhone}`,
    values.pickupLandmark ? `Pickup landmark: ${values.pickupLandmark}` : "",
    values.dropoffLandmark
      ? `Drop-off landmark: ${values.dropoffLandmark}`
      : "",
  ].filter(Boolean);
}
