const EARTH_RADIUS_KM = 6371;

interface Point {
  lat?: number;
  lng?: number;
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Straight-line (haversine) distance in km, to one decimal. `undefined` when either point has no
 * coordinates.
 */
export function distanceBetweenKm(from?: Point, to?: Point): number | undefined {
  if (from?.lat === undefined || from.lng === undefined) return undefined;
  if (to?.lat === undefined || to.lng === undefined) return undefined;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return Number((2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))).toFixed(1));
}
