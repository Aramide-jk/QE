import { NextResponse } from "next/server";

import { ABU_LANDMARKS } from "@/lib/location/abu-landmarks";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


const CATEGORY_BY_AREA: Record<string, string> = {
  Hostels: "hostel",
  Faculties: "faculty",
  Gates: "gate",
  "Admin & Services": "admin",
  Commercial: "commercial",
  "Health & Sports": "sports",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const normalizedCode = code.toLowerCase();
  const zone = normalizedCode.includes("kongo") ? "Kongo" : "Samaru";

  return NextResponse.json(
    ABU_LANDMARKS.filter((landmark) => landmark.zone === zone).map(
      (landmark) => ({
        id: landmark.id,
        name: landmark.name,
        category: CATEGORY_BY_AREA[landmark.area] ?? "commercial",
        location: {
          type: "Point",
          coordinates: [landmark.coordinates.lng, landmark.coordinates.lat],
        },
      }),
    ),
    { headers: NO_STORE_HEADERS },
  );
}
