export type ServiceTone =
  "orange" | "green" | "blue" | "purple" | "red" | "slate";
export interface ServiceSummary {
  id:
    "food" | "grocery" | "package" | "errand" | "gas" | "laundry" | "pharmacy";
  name: string;
  description: string;
  tone: ServiceTone;
  availability: "available" | "compliance-gated" | "later";
}
export interface VendorSummary {
  id: string;
  name: string;
  category: string;
  image: string;
  rating: number;
  status: "Open" | "Closed";
  eta: string;
  deliveryFromMinor: number;
}
export interface RunnerSummary {
  id: string;
  name: string;
  area: string;
  distance: string;
  rating: number;
  image: string;
  transport: "Bike" | "Bicycle";
  verificationLabel: string;
}
export interface ActivitySummary {
  id: string;
  title: string;
  provider: string;
  status: "Delivered" | "On the way" | "Preparing";
  time: string;
  image: string;
}
export interface HomeData {
  user: {
    firstName: string;
    campus: string;
    avatar: string;
    greeting: "Good morning" | "Good afternoon" | "Good evening";
  };
  services: ServiceSummary[];
  vendors: VendorSummary[];
  runners: RunnerSummary[];
  activities: ActivitySummary[];
  activeRequest: { title: string; detail: string } | null;
}
