import { CampusLandmark, CampusZone, Coordinates, RoutePreviewData } from './types';

export const SAMARU_CAMPUS_BOUNDS = {
  minLat: 11.1400,
  maxLat: 11.1680,
  minLng: 7.6320,
  maxLng: 7.6680,
  center: { lat: 11.1525, lng: 7.6500 },
};

export const KONGO_CAMPUS_BOUNDS = {
  minLat: 11.0750,
  maxLat: 11.0950,
  minLng: 7.7080,
  maxLng: 7.7320,
  center: { lat: 11.0850, lng: 7.7200 },
};

export const ABU_LANDMARKS: CampusLandmark[] = [
  // Samaru - Gates
  {
    id: 'samaru-main-gate',
    name: 'Samaru Main Gate',
    zone: 'Samaru',
    area: 'Gates',
    coordinates: { lat: 11.1420, lng: 7.6480 },
    aliases: ['main gate', 'first gate', 'front gate', 'sokoto road gate'],
    popular: true,
  },
  {
    id: 'samaru-north-gate',
    name: 'Samaru North Gate',
    zone: 'Samaru',
    area: 'Gates',
    coordinates: { lat: 11.1650, lng: 7.6510 },
    aliases: ['north gate', 'hayin doka gate', 'back gate'],
    popular: true,
  },
  {
    id: 'samaru-dam-gate',
    name: 'ABU Dam / South Gate',
    zone: 'Samaru',
    area: 'Gates',
    coordinates: { lat: 11.1450, lng: 7.6360 },
    aliases: ['dam gate', 'water gate', 'south gate'],
    popular: false,
  },

  // Samaru - Hostels
  {
    id: 'suleiman-hall',
    name: 'Suleiman Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1510, lng: 7.6450 },
    aliases: ['suleiman', 'sulaiman', 'male hostel a'],
    popular: true,
  },
  {
    id: 'danfodio-hall',
    name: 'Danfodio Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1530, lng: 7.6465 },
    aliases: ['danfodio', 'fodio', 'postgraduate hostel'],
    popular: true,
  },
  {
    id: 'amina-hall',
    name: 'Queen Amina Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1495, lng: 7.6490 },
    aliases: ['amina', 'queen amina', 'female hostel'],
    popular: true,
  },
  {
    id: 'ribadu-hall',
    name: 'Ribadu Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1480, lng: 7.6475 },
    aliases: ['ribadu', 'female hostel ribadu'],
    popular: true,
  },
  {
    id: 'icsa-ramat-hall',
    name: 'ICSA / Ramat Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1560, lng: 7.6470 },
    aliases: ['icsa', 'ramat', 'icsa hall', 'ramat hall'],
    popular: true,
  },
  {
    id: 'alexander-hall',
    name: 'Alexander Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1470, lng: 7.6520 },
    aliases: ['alexander', 'alex hall'],
    popular: false,
  },
  {
    id: 'dangote-hostel',
    name: 'Aliko Dangote Hall',
    zone: 'Samaru',
    area: 'Hostels',
    coordinates: { lat: 11.1590, lng: 7.6495 },
    aliases: ['dangote', 'new male hostel', 'phase 2 hostel'],
    popular: true,
  },

  // Samaru - Faculties & Academics
  {
    id: 'kashim-ibrahim-library',
    name: 'Kashim Ibrahim Library (KIL)',
    zone: 'Samaru',
    area: 'Faculties',
    coordinates: { lat: 11.1535, lng: 7.6525 },
    aliases: ['kil', 'main library', 'central library', 'kashim ibrahim'],
    popular: true,
  },
  {
    id: 'faculty-engineering',
    name: 'Faculty of Engineering',
    zone: 'Samaru',
    area: 'Faculties',
    coordinates: { lat: 11.1550, lng: 7.6550 },
    aliases: ['engineering', 'mech', 'civil', 'elect', 'chemical engineering'],
    popular: true,
  },
  {
    id: 'faculty-science',
    name: 'Faculty of Science',
    zone: 'Samaru',
    area: 'Faculties',
    coordinates: { lat: 11.1520, lng: 7.6540 },
    aliases: ['science', 'maths', 'physics', 'chemistry', 'biology', 'slis'],
    popular: true,
  },
  {
    id: 'faculty-environmental-design',
    name: 'Faculty of Environmental Design',
    zone: 'Samaru',
    area: 'Faculties',
    coordinates: { lat: 11.1575, lng: 7.6520 },
    aliases: ['fed', 'architecture', 'building', 'urban planning', 'fine arts'],
    popular: false,
  },
  {
    id: 'faculty-agriculture',
    name: 'Faculty of Agriculture (IAR)',
    zone: 'Samaru',
    area: 'Faculties',
    coordinates: { lat: 11.1610, lng: 7.6440 },
    aliases: ['agric', 'agriculture', 'iar', 'institute for agricultural research'],
    popular: false,
  },
  {
    id: 'faculty-arts',
    name: 'Faculty of Arts',
    zone: 'Samaru',
    area: 'Faculties',
    coordinates: { lat: 11.1500, lng: 7.6515 },
    aliases: ['arts', 'english', 'history', 'french', 'theatre arts'],
    popular: false,
  },
  {
    id: 'senate-building',
    name: 'Senate Building / Vice Chancellor Complex',
    zone: 'Samaru',
    area: 'Admin & Services',
    coordinates: { lat: 11.1505, lng: 7.6505 },
    aliases: ['senate', 'vc office', 'admin building', 'registry'],
    popular: true,
  },
  {
    id: 'ict-center',
    name: 'ABU ICT Centre / CBT Labs',
    zone: 'Samaru',
    area: 'Admin & Services',
    coordinates: { lat: 11.1545, lng: 7.6510 },
    aliases: ['ict', 'cbt', 'computer centre', 'portal office'],
    popular: true,
  },

  // Samaru - Commercial & Food & Health
  {
    id: 'samaru-market-sub-annex',
    name: 'Community Market & Sub Annex',
    zone: 'Samaru',
    area: 'Commercial',
    coordinates: { lat: 11.1465, lng: 7.6495 },
    aliases: ['sub', 'sub annex', 'samaru market', 'shopping complex', 'food court', 'mackd center'],
    popular: true,
  },
  {
    id: 'sports-complex',
    name: 'ABU Sports Complex / Gymnasium',
    zone: 'Samaru',
    area: 'Health & Sports',
    coordinates: { lat: 11.1565, lng: 7.6410 },
    aliases: ['gym', 'stadium', 'sports complex', 'football pitch'],
    popular: false,
  },
  {
    id: 'university-health-services',
    name: 'University Health Services (Sick Bay)',
    zone: 'Samaru',
    area: 'Health & Sports',
    coordinates: { lat: 11.1490, lng: 7.6435 },
    aliases: ['sick bay', 'clinic', 'hospital', 'health centre'],
    popular: true,
  },
  {
    id: 'abu-gas-depot-samaru',
    name: 'ABU Energy & Cooking Gas Refill Station (Samaru)',
    zone: 'Samaru',
    area: 'Commercial',
    coordinates: { lat: 11.1435, lng: 7.6470 },
    aliases: ['gas depot', 'cooking gas station', 'samaru gas refill', 'cylinder depot'],
    popular: true,
  },

  // Kongo Campus Landmarks
  {
    id: 'kongo-main-gate',
    name: 'Kongo Main Gate',
    zone: 'Kongo',
    area: 'Gates',
    coordinates: { lat: 11.0810, lng: 7.7180 },
    aliases: ['kongo gate', 'tudun wada gate', 'kongo entrance'],
    popular: true,
  },
  {
    id: 'kongo-faculty-law',
    name: 'Faculty of Law (Kongo)',
    zone: 'Kongo',
    area: 'Faculties',
    coordinates: { lat: 11.0860, lng: 7.7210 },
    aliases: ['law faculty', 'moot court', 'law library'],
    popular: true,
  },
  {
    id: 'kongo-faculty-admin',
    name: 'Faculty of Administration (Kongo)',
    zone: 'Kongo',
    area: 'Faculties',
    coordinates: { lat: 11.0875, lng: 7.7230 },
    aliases: ['admin faculty', 'accounting', 'business admin', 'public admin'],
    popular: true,
  },
  {
    id: 'kongo-student-hostels',
    name: 'Kongo Campus Hostels',
    zone: 'Kongo',
    area: 'Hostels',
    coordinates: { lat: 11.0840, lng: 7.7240 },
    aliases: ['kongo hostel', 'ali akilu hall', 'kongo female hall'],
    popular: true,
  },
  {
    id: 'kongo-gas-depot',
    name: 'Zaria Gas Depot (Kongo / Tudun Wada Axis)',
    zone: 'Kongo',
    area: 'Commercial',
    coordinates: { lat: 11.0800, lng: 7.7150 },
    aliases: ['kongo gas', 'tudun wada gas refill', 'gas station kongo'],
    popular: true,
  },
];

/**
 * Filter landmarks matching a query string across names and aliases.
 */
export function searchLandmarks(query: string, zone?: CampusZone): CampusLandmark[] {
  const clean = query.trim().toLowerCase();
  return ABU_LANDMARKS.filter((item) => {
    if (zone && zone !== 'Off-Campus' && item.zone !== zone) {
      return false;
    }
    if (!clean) return true;
    if (item.name.toLowerCase().includes(clean)) return true;
    if (item.area.toLowerCase().includes(clean)) return true;
    return item.aliases.some((alias) => alias.toLowerCase().includes(clean));
  });
}

/**
 * Get landmark by identifier
 */
export function getLandmarkById(id: string): CampusLandmark | undefined {
  return ABU_LANDMARKS.find((lm) => lm.id === id);
}

/**
 * Haversine formula to compute great-circle distance between two coordinates in meters.
 */
export function calculateDistanceMeters(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371e3; // Earth radius in meters
  const lat1 = (coord1.lat * Math.PI) / 180;
  const lat2 = (coord2.lat * Math.PI) / 180;
  const deltaLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const deltaLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Format meters into human-readable string (e.g. "450 m" or "1.8 km")
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.max(50, Math.round(meters / 10) * 10)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Estimate runner transit time in minutes based on average campus walking/cycling speed.
 * Average campus transit speed ~ 15 km/h (250m / minute) + 3 minute pickup/handoff buffer.
 */
export function estimateDeliveryMinutes(distanceMeters: number): number {
  const transitMinutes = Math.ceil(distanceMeters / 250);
  return Math.max(5, transitMinutes + 3);
}

/**
 * Determine nearest registered campus landmark for a coordinate.
 */
export function getNearestLandmark(coords: Coordinates): CampusLandmark {
  let nearest = ABU_LANDMARKS[0];
  let minDistance = Infinity;

  for (const lm of ABU_LANDMARKS) {
    const dist = calculateDistanceMeters(coords, lm.coordinates);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = lm;
    }
  }

  return nearest;
}

/**
 * Check if coordinates are within campus zones.
 */
export function detectCampusZone(coords: Coordinates): CampusZone {
  const distSamaru = calculateDistanceMeters(coords, SAMARU_CAMPUS_BOUNDS.center);
  if (distSamaru <= 2800) {
    return 'Samaru';
  }
  const distKongo = calculateDistanceMeters(coords, KONGO_CAMPUS_BOUNDS.center);
  if (distKongo <= 2200) {
    return 'Kongo';
  }
  return 'Off-Campus';
}

/**
 * Generate simulated waypoint polyline between two coordinates mimicking campus road paths.
 */
export function generateRoutePolyline(origin: Coordinates, destination: Coordinates): Coordinates[] {
  // Generate a realistic 4-point corridor path
  const midLat1 = origin.lat + (destination.lat - origin.lat) * 0.35 + (destination.lng - origin.lng) * 0.08;
  const midLng1 = origin.lng + (destination.lng - origin.lng) * 0.35 - (destination.lat - origin.lat) * 0.08;

  const midLat2 = origin.lat + (destination.lat - origin.lat) * 0.70 - (destination.lng - origin.lng) * 0.05;
  const midLng2 = origin.lng + (destination.lng - origin.lng) * 0.70 + (destination.lat - origin.lat) * 0.05;

  return [
    origin,
    { lat: Number(midLat1.toFixed(5)), lng: Number(midLng1.toFixed(5)) },
    { lat: Number(midLat2.toFixed(5)), lng: Number(midLng2.toFixed(5)) },
    destination,
  ];
}

/**
 * Build a complete RoutePreviewData object from pickup and destination coordinates.
 */
export function buildRoutePreview(
  origin: Coordinates,
  destination: Coordinates,
  originLabel?: string,
  destinationLabel?: string
): RoutePreviewData {
  const distanceMeters = calculateDistanceMeters(origin, destination);
  const estimatedMinutes = estimateDeliveryMinutes(distanceMeters);
  const polyline = generateRoutePolyline(origin, destination);

  return {
    origin,
    destination,
    originLabel,
    destinationLabel,
    distanceMeters,
    estimatedMinutes,
    polyline,
  };
}
