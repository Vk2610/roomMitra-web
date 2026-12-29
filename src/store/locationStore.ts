import { useSyncExternalStore } from 'react';
import * as authApi from '../features/auth/api/authApi';
import type { CityInfo } from '../features/auth/types';
import { distanceKm, reverseGeocode } from '../lib/geo';
import type { PlaceSuggestion } from '../types/geo';

export type LocationMode = 'GPS' | 'SEARCHED';
export type LocationStatus = 'INITIALIZING' | 'READY' | 'NEEDS_LOCATION';

export interface ActiveLocation {
  label: string; // Display header text, e.g. "Pimpri-Chinchwad" or "Wakad, Pune"
  locality: string | null;
  city: string | null; // Informational only; queries prioritize lat/lng
  lat: number;
  lng: number;
  mode: LocationMode;
  updatedAt: number;
}

const STORAGE_KEY = 'roommitra_active_location_v1';

export { distanceKm };

export function readCachedLocation(): ActiveLocation | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveLocation>;
    if (
      typeof parsed.lat === 'number' &&
      Number.isFinite(parsed.lat) &&
      typeof parsed.lng === 'number' &&
      Number.isFinite(parsed.lng) &&
      typeof parsed.label === 'string' &&
      parsed.label.trim().length > 0
    ) {
      return {
        label: parsed.label.trim(),
        locality: parsed.locality ?? null,
        city: parsed.city ?? null,
        lat: parsed.lat,
        lng: parsed.lng,
        mode: parsed.mode === 'SEARCHED' ? 'SEARCHED' : 'GPS',
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedLocation(loc: ActiveLocation): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function clearCachedLocation(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function requestBrowserCoords(timeoutMs = 8000): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('GEOLOCATION_UNSUPPORTED'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 300_000 }
    );
  });
}

export async function resolveGpsActiveLocation(): Promise<ActiveLocation> {
  const coords = await requestBrowserCoords(8000);
  try {
    const resolved = await reverseGeocode(coords.lat, coords.lng);
    const label =
      resolved?.locality?.trim() ||
      resolved?.city?.trim() ||
      resolved?.formattedAddress?.trim() ||
      'Current Location';
    return {
      label,
      locality: resolved?.locality ?? null,
      city: resolved?.city ?? null,
      lat: Number.isFinite(resolved?.lat) ? resolved.lat : coords.lat,
      lng: Number.isFinite(resolved?.lng) ? resolved.lng : coords.lng,
      mode: 'GPS',
      updatedAt: Date.now(),
    };
  } catch {
    return {
      label: 'Current Location',
      locality: null,
      city: null,
      lat: coords.lat,
      lng: coords.lng,
      mode: 'GPS',
      updatedAt: Date.now(),
    };
  }
}

export function suggestionToActiveLocation(suggestion: PlaceSuggestion): ActiveLocation {
  return {
    label: suggestion.title,
    locality: suggestion.locality ?? suggestion.title ?? null,
    city: suggestion.city ?? null,
    lat: suggestion.lat,
    lng: suggestion.lng,
    mode: 'SEARCHED',
    updatedAt: Date.now(),
  };
}

export interface LocationStoreState {
  activeLocation: ActiveLocation | null;
  status: LocationStatus;
  supportedCities: CityInfo[];
}

const initialCached = readCachedLocation();

let state: LocationStoreState = {
  activeLocation: initialCached,
  status: initialCached ? 'READY' : 'INITIALIZING',
  supportedCities: [],
};

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

export const locationStore = {
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setActiveLocation(loc: ActiveLocation | null, status?: LocationStatus) {
    if (loc) {
      saveCachedLocation(loc);
    } else {
      clearCachedLocation();
    }
    state = {
      ...state,
      activeLocation: loc,
      status: status ?? (loc ? 'READY' : 'NEEDS_LOCATION'),
    };
    emit();
  },
  setStatus(status: LocationStatus) {
    state = { ...state, status };
    emit();
  },
  setSupportedCities(cities: CityInfo[]) {
    if (Array.isArray(cities) && cities.length > 0) {
      state = { ...state, supportedCities: cities };
      emit();
    }
  },
  async loadSupportedCities(): Promise<CityInfo[]> {
    const cities = await authApi.fetchSupportedCities().catch(() => null);
    if (Array.isArray(cities) && cities.length > 0) {
      locationStore.setSupportedCities(cities);
      return cities;
    }
    return state.supportedCities;
  },
  async detectGpsLocation(): Promise<ActiveLocation> {
    const loc = await resolveGpsActiveLocation();
    locationStore.setActiveLocation(loc, 'READY');
    return loc;
  },
};

export function useLocationStore(): LocationStoreState {
  return useSyncExternalStore(
    locationStore.subscribe,
    locationStore.getState,
    locationStore.getState
  );
}
