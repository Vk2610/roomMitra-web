export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface SupportedCityRef {
  name: string;
  isActive?: boolean;
  note?: string | null;
}

export interface OsmPlaceSuggestion {
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  city?: string;
}

export interface SearchOsmPlacesOptions {
  city?: string;
  citiesOnly?: boolean;
  limit?: number;
  signal?: AbortSignal;
}

export interface ReverseGeocodeResult {
  city: string;
  locality: string;
}

const GEO_API_BASE = (import.meta.env.VITE_GEO_API_BASE || '').trim().replace(/\/+$/, '');

// [lng, lat] center lookup for major Indian cities (MapLibre convention)
export const CITY_CENTERS: Record<string, [number, number]> = {
  satara: [74.0183, 17.6805],
  karad: [74.1817, 17.2865],
  pune: [73.8567, 18.5204],
  mumbai: [72.8777, 19.076],
  kolhapur: [74.2433, 16.705],
  sangli: [74.5815, 16.8524],
  nashik: [73.7898, 19.9975],
  nagpur: [79.0882, 21.1458],
  bengaluru: [77.5946, 12.9716],
  bangalore: [77.5946, 12.9716],
  delhi: [77.209, 28.6139],
  solapur: [75.9064, 17.6599],
  thane: [72.9781, 19.2183],
  hyderabad: [78.4867, 17.385],
  aurangabad: [75.3433, 19.8762],
};

const INDIA_LAT_MIN = 6.0;
const INDIA_LAT_MAX = 37.5;
const INDIA_LNG_MIN = 68.0;
const INDIA_LNG_MAX = 97.5;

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

export function getCityCenter(city?: string | null): [number, number] {
  const key = String(city || 'Satara')
    .trim()
    .toLowerCase();
  if (Object.hasOwn(CITY_CENTERS, key)) {
    return CITY_CENTERS[key];
  }
  for (const [knownKey, coords] of Object.entries(CITY_CENTERS)) {
    if (key.includes(knownKey) || knownKey.includes(key)) {
      return coords;
    }
  }
  return CITY_CENTERS.satara;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function nearestKnownCity(lat: number, lng: number, supportedCities: SupportedCityRef[]): string {
  const candidates =
    supportedCities.length > 0
      ? supportedCities.map((c) => c.name)
      : ['Satara', 'Karad', 'Pune', 'Mumbai', 'Kolhapur', 'Sangli', 'Nashik'];

  let bestName = candidates[0] || 'Satara';
  let bestDist = Number.POSITIVE_INFINITY;

  for (const name of candidates) {
    const key = name.trim().toLowerCase();
    const coords = CITY_CENTERS[key];
    if (!coords) continue;
    const dist = haversineKm(lat, lng, coords[1], coords[0]);
    if (dist < bestDist) {
      bestDist = dist;
      bestName = name;
    }
  }
  return bestName;
}

function cleanCityLabel(raw: string): string {
  return raw.replace(/\s+District$/i, '').trim();
}

function matchSupportedCity(
  candidates: Array<string | undefined>,
  supportedCities: SupportedCityRef[]
): string | null {
  const cleanCandidates = candidates
    .map((c) => (typeof c === 'string' ? cleanCityLabel(c) : ''))
    .filter(Boolean);

  if (supportedCities.length > 0) {
    for (const candidate of cleanCandidates) {
      const lower = candidate.toLowerCase();
      const exact = supportedCities.find((s) => s.name.trim().toLowerCase() === lower);
      if (exact) return exact.name;
    }
    for (const candidate of cleanCandidates) {
      const lower = candidate.toLowerCase();
      const partial = supportedCities.find((s) => {
        const sLower = s.name.trim().toLowerCase();
        return lower.includes(sLower) || sLower.includes(lower);
      });
      if (partial) return partial.name;
    }
  }

  return cleanCandidates[0] || null;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    city?: string;
    town?: string;
    district?: string;
    county?: string;
    state?: string;
    locality?: string;
    suburb?: string;
    street?: string;
    osm_value?: string;
    type?: string;
  };
}

function linkSignals(externalSignal?: AbortSignal, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener('abort', onAbort);
    },
  };
}

/**
 * Reverse geocodes coordinates using backend geo proxy if configured,
 * otherwise Komoot Photon + local Haversine city fallback (never calls public nominatim.openstreetmap.org).
 */
export async function reverseGeocodeLocation(
  lat: number,
  lng: number,
  fallbackCity = 'Satara',
  supportedCities: SupportedCityRef[] = []
): Promise<ReverseGeocodeResult> {
  if (GEO_API_BASE) {
    const timing = linkSignals(undefined, 4000);
    try {
      const res = await fetch(
        `${GEO_API_BASE}/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
        { signal: timing.signal, headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data = (await res.json()) as { city?: string; locality?: string };
        const matched = data.city
          ? matchSupportedCity([data.city], supportedCities) || data.city
          : nearestKnownCity(lat, lng, supportedCities);
        return {
          city: matched || fallbackCity,
          locality: (data.locality || '').trim(),
        };
      }
    } catch {
      // Fallback to Photon
    } finally {
      timing.cleanup();
    }
  }

  const timing = linkSignals(undefined, 4500);
  try {
    const res = await fetch(
      `https://photon.komoot.io/reverse?lon=${encodeURIComponent(lng)}&lat=${encodeURIComponent(
        lat
      )}&lang=en`,
      { signal: timing.signal, headers: { Accept: 'application/json' } }
    );
    if (res.ok) {
      const json = (await res.json()) as { features?: PhotonFeature[] };
      const props = json?.features?.[0]?.properties;
      if (props) {
        const matchedCity =
          matchSupportedCity(
            [props.city, props.town, props.district, props.county, props.name],
            supportedCities
          ) || fallbackCity;
        const locality = (props.locality || props.suburb || props.name || props.street || '').trim();
        return {
          city: matchedCity,
          locality: locality && locality.toLowerCase() !== matchedCity.toLowerCase() ? locality : '',
        };
      }
    }
  } catch {
    // Fallback below when offline or timed out
  } finally {
    timing.cleanup();
  }

  return {
    city: nearestKnownCity(lat, lng, supportedCities) || fallbackCity,
    locality: '',
  };
}

export async function reverseGeocodeCity(
  lat: number,
  lng: number,
  supportedCities: SupportedCityRef[] = []
): Promise<string> {
  const result = await reverseGeocodeLocation(lat, lng, supportedCities[0]?.name || 'Satara', supportedCities);
  return result.city;
}

/**
 * Autocomplete via backend geo proxy (if configured) or Komoot Photon
 * (bounded to India; never calls public nominatim.openstreetmap.org).
 */
export async function searchOsmPlaces(
  query: string,
  options: SearchOsmPlacesOptions = {}
): Promise<OsmPlaceSuggestion[]> {
  const clean = query.trim();
  if (clean.length < 3) return [];

  const limit = options.limit ?? 5;
  const citiesOnly = Boolean(options.citiesOnly);
  const queryText = options.city && !citiesOnly ? `${clean}, ${options.city}` : clean;

  if (GEO_API_BASE) {
    const proxyTiming = linkSignals(options.signal, 3500);
    try {
      const params = new URLSearchParams({
        q: queryText,
        limit: String(limit),
        ...(citiesOnly ? { citiesOnly: 'true' } : {}),
      });
      const res = await fetch(`${GEO_API_BASE}/autocomplete?${params.toString()}`, {
        signal: proxyTiming.signal,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const items = (await res.json()) as OsmPlaceSuggestion[];
        if (Array.isArray(items)) {
          return items
            .filter((item) => isWithinIndiaBounds(Number(item.lat), Number(item.lng)))
            .slice(0, limit);
        }
      }
    } catch {
      if (options.signal?.aborted) return [];
    } finally {
      proxyTiming.cleanup();
    }
  }

  const photonTiming = linkSignals(options.signal, 3500);
  try {
    const params = new URLSearchParams({
      q: queryText,
      limit: String(Math.max(limit * 2, 8)),
      lang: 'en',
      bbox: `${INDIA_LNG_MIN},${INDIA_LAT_MIN},${INDIA_LNG_MAX},${INDIA_LAT_MAX}`,
    });

    if (options.city && !citiesOnly) {
      const [biasLng, biasLat] = getCityCenter(options.city);
      params.set('lon', String(biasLng));
      params.set('lat', String(biasLat));
    }

    const res = await fetch(`https://photon.komoot.io/api/?${params.toString()}`, {
      signal: photonTiming.signal,
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return [];
    const json = (await res.json()) as { features?: PhotonFeature[] };
    const features = Array.isArray(json?.features) ? json.features : [];
    const seen = new Set<string>();
    const out: OsmPlaceSuggestion[] = [];

    for (const f of features) {
      const coords = f.geometry?.coordinates;
      if (!coords || coords.length < 2) continue;
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!isWithinIndiaBounds(lat, lng)) continue;

      const p = f.properties || {};
      if (citiesOnly) {
        const val = (p.osm_value || p.type || '').toLowerCase();
        const isCityLike = ['city', 'town', 'administrative', 'district', 'county'].includes(val);
        if (!isCityLike && !p.city && !p.town) continue;
      }

      const primaryName = citiesOnly
        ? cleanCityLabel(p.city || p.town || p.name || '')
        : (p.name || p.locality || p.suburb || p.street || p.city || p.town || '').trim();
      if (!primaryName) continue;

      const dedupeKey = primaryName.toLowerCase();
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const cityName = cleanCityLabel(p.city || p.town || options.city || '');
      const subtitleParts = citiesOnly
        ? [p.state, 'India'].filter(Boolean)
        : [p.locality || p.suburb, cityName !== primaryName ? cityName : '', p.state].filter(Boolean);

      out.push({
        name: primaryName,
        subtitle: subtitleParts.join(', ') || 'India',
        lat,
        lng,
        city: cityName || primaryName,
      });

      if (out.length >= limit) break;
    }

    return out;
  } catch {
    return [];
  } finally {
    photonTiming.cleanup();
  }
}

export async function forwardGeocodeLocation(
  query: string,
  fallbackCity = 'Satara'
): Promise<GeoPoint> {
  const [fallbackLng, fallbackLat] = getCityCenter(fallbackCity);
  const clean = query.trim();
  if (clean.length < 3) {
    return { lat: fallbackLat, lng: fallbackLng };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const matches = await searchOsmPlaces(clean, {
      city: fallbackCity,
      limit: 1,
      signal: controller.signal,
    });
    if (matches[0] && isWithinIndiaBounds(matches[0].lat, matches[0].lng)) {
      return { lat: matches[0].lat, lng: matches[0].lng };
    }
  } catch {
    // Fallback below
  } finally {
    clearTimeout(timer);
  }

  return { lat: fallbackLat, lng: fallbackLng };
}
