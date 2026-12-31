import { PLACE_SUGGESTIONS_QUERY, REVERSE_GEOCODE_QUERY } from '../graphql/geoQueries';
import type { PlaceSuggestion, ResolvedAddress } from '../types/geo';
import { graphqlRequest } from './graphqlClient';

export interface GeoPoint {
  lat: number;
  lng: number;
}

// India geographic bounds guardrails (matches backend validation)
export const INDIA_LAT_MIN = 6.0;
export const INDIA_LAT_MAX = 38.0;
export const INDIA_LNG_MIN = 68.0;
export const INDIA_LNG_MAX = 98.0;

// Neutral India overview camera fallback (never used as a default search city)
export const INDIA_OVERVIEW_CENTER: [number, number] = [78.9629, 20.5937];

export const INDIA_MAP_BOUNDS: [[number, number], [number, number]] = [
  [INDIA_LNG_MIN, INDIA_LAT_MIN],
  [INDIA_LNG_MAX, INDIA_LAT_MAX],
];

export const FALLBACK_OSM_RASTER_STYLE = {
  version: 8 as const,
  sources: {
    osm: {
      type: 'raster' as const,
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster' as const,
      source: 'osm',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function isWithinIndiaBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= INDIA_LAT_MIN &&
    lat <= INDIA_LAT_MAX &&
    lng >= INDIA_LNG_MIN &&
    lng <= INDIA_LNG_MAX
  );
}

/**
 * Computes Haversine distance in kilometers between two WGS84 coordinates.
 */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface FetchPlaceSuggestionsArgs {
  query: string;
  nearLat?: number | null;
  nearLng?: number | null;
  limit?: number;
  signal?: AbortSignal;
}

/**
 * Backend-proxied Geoapify + local active-area hybrid autocomplete via GraphQL.
 * Never calls Geoapify, Nominatim, or Photon directly from the browser.
 */
export async function fetchPlaceSuggestions({
  query,
  nearLat = null,
  nearLng = null,
  limit = 6,
  signal,
}: FetchPlaceSuggestionsArgs): Promise<PlaceSuggestion[]> {
  const clean = query.trim().slice(0, 120);
  if (clean.length < 3) return [];

  const clampedLimit = Math.min(15, Math.max(1, Math.floor(Number(limit) || 6)));

  const data = await graphqlRequest<
    { placeSuggestions: PlaceSuggestion[] },
    { query: string; nearLat?: number | null; nearLng?: number | null; limit: number }
  >(
    PLACE_SUGGESTIONS_QUERY,
    {
      query: clean,
      nearLat: typeof nearLat === 'number' && Number.isFinite(nearLat) ? nearLat : null,
      nearLng: typeof nearLng === 'number' && Number.isFinite(nearLng) ? nearLng : null,
      limit: clampedLimit,
    },
    { signal }
  );

  if (!Array.isArray(data?.placeSuggestions)) return [];
  return data.placeSuggestions.filter((item) =>
    isWithinIndiaBounds(Number(item.lat), Number(item.lng))
  );
}

/**
 * Backend-proxied reverse geocoding via GraphQL.
 * Never calls Geoapify or Nominatim directly from the browser.
 */
export async function reverseGeocode(
  lat: number,
  lng: number,
  signal?: AbortSignal
): Promise<ResolvedAddress> {
  if (!isWithinIndiaBounds(lat, lng)) {
    throw new Error('Selected coordinates are outside India bounds.');
  }

  const data = await graphqlRequest<
    { reverseGeocode: ResolvedAddress },
    { lat: number; lng: number }
  >(REVERSE_GEOCODE_QUERY, { lat, lng }, { signal });

  return data.reverseGeocode;
}
