import { useSyncExternalStore } from 'react';
import * as authApi from '../features/auth/api/authApi';
import type { CityInfo } from '../features/auth/types';
import { reverseGeocodeCity } from '../lib/geo';

const ACTIVE_CITY_KEY = 'roommitra_active_city';

function getInitialCity(): string {
  try {
    return window.localStorage.getItem(ACTIVE_CITY_KEY) || 'Satara';
  } catch {
    return 'Satara';
  }
}

export interface LocationState {
  city: string;
  supportedCities: CityInfo[];
}

let state: LocationState = {
  city: getInitialCity(),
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
  setCity(nextCity: string) {
    const clean = (nextCity || 'Satara').trim() || 'Satara';
    try {
      window.localStorage.setItem(ACTIVE_CITY_KEY, clean);
    } catch {
      // ignore
    }
    state = { ...state, city: clean };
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
  detectGpsCity(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new Error('Geolocation unavailable'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const detected = await reverseGeocodeCity(
              pos.coords.latitude,
              pos.coords.longitude,
              state.supportedCities
            );
            locationStore.setCity(detected);
            resolve(detected);
          } catch {
            const fallback = state.supportedCities[0]?.name || 'Satara';
            locationStore.setCity(fallback);
            resolve(fallback);
          }
        },
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 6000 }
      );
    });
  },
};

export function useLocationStore(): LocationState {
  return useSyncExternalStore(
    locationStore.subscribe,
    locationStore.getState,
    locationStore.getState
  );
}
