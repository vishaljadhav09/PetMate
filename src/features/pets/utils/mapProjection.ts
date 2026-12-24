const KM_PER_DEGREE_LAT = 110.57;
const KM_PER_DEGREE_LNG_AT_EQUATOR = 111.32;

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapOffset {
  /** -1 (west edge of the search radius) to 1 (east edge). */
  x: number;
  /** -1 (north edge of the search radius) to 1 (south edge). */
  y: number;
}

/**
 * Places a point on the search-radius circle around `origin`: the centre is the origin and the
 * circle's edge is `radiusKm` away. Points beyond the radius are pulled onto the edge.
 */
export function projectToRadius(origin: LatLng, point: LatLng, radiusKm: number): MapOffset {
  const eastKm =
    (point.lng - origin.lng) *
    KM_PER_DEGREE_LNG_AT_EQUATOR *
    Math.cos((origin.lat * Math.PI) / 180);
  const northKm = (point.lat - origin.lat) * KM_PER_DEGREE_LAT;
  const x = eastKm / radiusKm;
  const y = -northKm / radiusKm;
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}
