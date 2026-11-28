import "server-only";

export interface Coordinates {
  readonly latitude: number;
  readonly longitude: number;
}

export class CoordinatesValidationError extends Error {
  override readonly name = "CoordinatesValidationError";
}

function validateCoordinates(
  { latitude, longitude }: Coordinates,
  field: string,
): void {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new CoordinatesValidationError(
      `${field}.latitude must be between -90 and 90.`,
    );
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new CoordinatesValidationError(
      `${field}.longitude must be between -180 and 180.`,
    );
  }
}

/**
 * Returns the straight-line distance in whole metres. Routing providers may
 * later replace this estimate, but their result must remain server-authoritative.
 */
export function calculateDistanceMeters(
  from: Coordinates,
  to: Coordinates,
): number {
  validateCoordinates(from, "from");
  validateCoordinates(to, "to");

  const earthRadiusMeters = 6_371_000;
  const latitude1 = (from.latitude * Math.PI) / 180;
  const latitude2 = (to.latitude * Math.PI) / 180;
  const latitudeDelta = ((to.latitude - from.latitude) * Math.PI) / 180;
  const longitudeDelta = ((to.longitude - from.longitude) * Math.PI) / 180;

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(longitudeDelta / 2) ** 2;
  const angularDistance =
    2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));

  return Math.round(earthRadiusMeters * angularDistance);
}
