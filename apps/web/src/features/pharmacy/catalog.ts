export const pharmacyCategories = [
  "Permitted OTC medicines",
  "Personal care",
  "First aid",
  "Wellness",
] as const;

export type PharmacyCategory = (typeof pharmacyCategories)[number];

export interface PharmacyProduct {
  id: string;
  name: string;
  description: string;
  category: PharmacyCategory;
  image: string;
  priceMinor: number;
  available: boolean;
  regulated: boolean;
  deliveryEligible: boolean;
}

export interface Pharmacy {
  id: string;
  slug: string;
  name: string;
  image: string;
  location: string;
  distance: string;
  rating: number;
  status: "Open" | "Closed";
  hours: string;
  verified: true;
  assignedRunnerEligible: boolean;
  description: string;
  products: PharmacyProduct[];
}

const sharedProducts: PharmacyProduct[] = [
  {
    id: "paracetamol-500",
    name: "Paracetamol 500 mg",
    description:
      "Permitted OTC pain relief, 10 tablet pack. Use only as directed.",
    category: "Permitted OTC medicines",
    image: "/images/pharmacy/paracetamol.svg",
    priceMinor: 80000,
    available: true,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "oral-rehydration",
    name: "Oral rehydration salts",
    description: "WHO-formula electrolyte sachets, pack of five.",
    category: "Permitted OTC medicines",
    image: "/images/pharmacy/oral-rehydration.svg",
    priceMinor: 125000,
    available: true,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "prescription-example",
    name: "Prescription medicine",
    description:
      "Shown for future pharmacist verification. Ordering is not enabled.",
    category: "Permitted OTC medicines",
    image: "/images/pharmacy/prescription.svg",
    priceMinor: 0,
    available: false,
    regulated: true,
    deliveryEligible: false,
  },
  {
    id: "gentle-body-wash",
    name: "Gentle body wash",
    description: "Fragrance-light daily cleanser, 400 ml.",
    category: "Personal care",
    image: "/images/pharmacy/body-wash.svg",
    priceMinor: 345000,
    available: true,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "sanitary-pads",
    name: "Sanitary pads",
    description: "Soft, individually wrapped pads, pack of ten.",
    category: "Personal care",
    image: "/images/pharmacy/personal-care.svg",
    priceMinor: 190000,
    available: true,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "first-aid-kit",
    name: "Compact first aid kit",
    description:
      "Dressings, wipes, tape and disposable gloves in a small pouch.",
    category: "First aid",
    image: "/images/pharmacy/first-aid.svg",
    priceMinor: 720000,
    available: true,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "digital-thermometer",
    name: "Digital thermometer",
    description: "Easy-read personal thermometer with protective case.",
    category: "First aid",
    image: "/images/pharmacy/thermometer.svg",
    priceMinor: 480000,
    available: false,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "vitamin-c",
    name: "Vitamin C tablets",
    description: "30 chewable tablets for everyday wellness support.",
    category: "Wellness",
    image: "/images/pharmacy/vitamin-c.svg",
    priceMinor: 385000,
    available: true,
    regulated: false,
    deliveryEligible: true,
  },
  {
    id: "sleep-mask",
    name: "Soft sleep mask",
    description: "Light-blocking adjustable mask for rest and travel.",
    category: "Wellness",
    image: "/images/pharmacy/wellness.svg",
    priceMinor: 260000,
    available: true,
    regulated: false,
    deliveryEligible: false,
  },
];

export const pharmacies: Pharmacy[] = [
  {
    id: "wellcare",
    slug: "wellcare-campus-pharmacy",
    name: "WellCare Campus Pharmacy",
    image: "/images/pharmacy/wellcare-store.svg",
    location: "North Gate",
    distance: "0.7 km away",
    rating: 4.8,
    status: "Open",
    hours: "Open until 9:00 PM",
    verified: true,
    assignedRunnerEligible: true,
    description:
      "Everyday health, personal care and first aid from a verified campus pharmacy.",
    products: sharedProducts,
  },
  {
    id: "green-cross",
    slug: "green-cross-health",
    name: "Green Cross Health",
    image: "/images/pharmacy/green-cross-store.svg",
    location: "Samaru Market",
    distance: "1.4 km away",
    rating: 4.6,
    status: "Open",
    hours: "Open until 7:30 PM",
    verified: true,
    assignedRunnerEligible: false,
    description:
      "A verified neighbourhood pharmacy for wellness and personal care essentials.",
    products: sharedProducts.map((product, index) => ({
      ...product,
      id: `green-${product.id}`,
      available: index !== 1 && !product.regulated,
    })),
  },
  {
    id: "unity",
    slug: "unity-care-pharmacy",
    name: "Unity Care Pharmacy",
    image: "/images/pharmacy/unity-store.svg",
    location: "Main Campus",
    distance: "2.1 km away",
    rating: 4.7,
    status: "Closed",
    hours: "Opens tomorrow at 8:00 AM",
    verified: true,
    assignedRunnerEligible: true,
    description:
      "First aid and everyday wellness products from a verified pharmacy team.",
    products: sharedProducts.slice(3).map((product) => ({
      ...product,
      id: `unity-${product.id}`,
    })),
  },
];

export const findPharmacy = (slug: string) =>
  pharmacies.find((pharmacy) => pharmacy.slug === slug);
