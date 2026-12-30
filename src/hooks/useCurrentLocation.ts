import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import { addressQueries } from '@/utils/address';
import type { AddressParts } from '@/utils/address';
import { geocodeArea } from '@/utils/geocode';

export interface Coordinates {
  lat: number;
  lng: number;
}

export type LocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'error';

/**
 * Reads the current position on demand: `request` shows the permission prompt if needed,
 * `locate` only uses a permission that was already given.
 * `status === 'denied'` lets the UI fall back to a manual city entry.
 */
export function useCurrentLocation() {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');

  const readPosition = useCallback(async (prompt: boolean): Promise<Coordinates | null> => {
    setStatus('loading');
    try {
      const permission = prompt
        ? await Location.requestForegroundPermissionsAsync()
        : await Location.getForegroundPermissionsAsync();
      if (!permission.granted) {
        setStatus('denied');
        return null;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const next = { lat: position.coords.latitude, lng: position.coords.longitude };
      setCoordinates(next);
      setStatus('granted');
      return next;
    } catch {
      setStatus('error');
      return null;
    }
  }, []);

  const request = useCallback(() => readPosition(true), [readPosition]);
  const locate = useCallback(() => readPosition(false), [readPosition]);

  /**
   * Resolves a typed address to coordinates. The device geocoder gets each query in turn (most
   * precise first); if it has no answer, the pincode or city is looked up online.
   */
  const setFromAddress = useCallback(async (address: AddressParts): Promise<Coordinates | null> => {
    setStatus('loading');
    let next: Coordinates | null = null;
    try {
      for (const query of addressQueries(address)) {
        const [match] = await Location.geocodeAsync(query);
        if (match) {
          next = { lat: match.latitude, lng: match.longitude };
          break;
        }
      }
    } catch {
      // No geocoder on this device, or Android without location permission.
    }
    next ??= await geocodeArea(address);
    if (next) setCoordinates(next);
    setStatus(next ? 'granted' : 'error');
    return next;
  }, []);

  return { coordinates, status, request, locate, setFromAddress };
}
