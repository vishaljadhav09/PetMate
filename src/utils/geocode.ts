import { Platform } from 'react-native';
import { env } from '@/config/env';
import type { AddressParts } from './address';

export interface GeocodedPoint {
  lat: number;
  lng: number;
}

const TIMEOUT_MS = 8000;

/**
 * Looks an address up with OpenStreetMap (Nominatim), by pincode first and then by city and state.
 * Used when the device geocoder has no answer: always on web, and on Android without location
 * permission. The street line is private and is never sent.
 */
export async function geocodeArea({
  city,
  state,
  pincode,
}: AddressParts): Promise<GeocodedPoint | null> {
  const area = [city.trim(), state.trim()].filter(Boolean).join(', ');
  const searches = [
    pincode.trim() ? `postalcode=${encodeURIComponent(pincode.trim())}` : '',
    area ? `q=${encodeURIComponent(area)}` : '',
  ].filter(Boolean);

  for (const search of searches) {
    const match = await searchPlace(search);
    if (match) return match;
  }
  return null;
}

async function searchPlace(search: string): Promise<GeocodedPoint | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(
      `${env.geocoderUrl}?format=jsonv2&limit=1&countrycodes=in&${search}`,
      {
        signal: controller.signal,
        // The service asks apps to identify themselves. Browsers send a Referer on their own.
        headers: Platform.OS === 'web' ? undefined : { 'User-Agent': 'Kinly-app' },
      }
    );
    if (!response.ok) return null;
    const results: unknown = await response.json();
    return toPoint(Array.isArray(results) ? results[0] : undefined);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function toPoint(result: unknown): GeocodedPoint | null {
  if (typeof result !== 'object' || result === null) return null;
  if (!('lat' in result) || !('lon' in result)) return null;
  const lat = Number(result.lat);
  const lng = Number(result.lon);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}
