export type CampusZone = 'Samaru' | 'Kongo' | 'Off-Campus';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface CampusLandmark {
  id: string;
  name: string;
  zone: CampusZone;
  area: 'Hostels' | 'Faculties' | 'Gates' | 'Admin & Services' | 'Commercial' | 'Health & Sports';
  coordinates: Coordinates;
  aliases: string[];
  popular?: boolean;
}

export interface LocationDetails {
  address: string;
  landmark?: string;
  zone?: CampusZone;
  coordinates?: Coordinates;
  instructions?: string;
}

export interface RoutePreviewData {
  origin: Coordinates;
  destination: Coordinates;
  originLabel?: string;
  destinationLabel?: string;
  distanceMeters: number;
  estimatedMinutes: number;
  polyline: Coordinates[];
}

export type GeolocationState = 'prompt' | 'granted' | 'denied' | 'unavailable' | 'loading';

export interface RunnerAvailabilityMarker {
  id: string;
  coordinates: Coordinates;
  isAvailable: boolean;
  serviceZone: CampusZone;
}
