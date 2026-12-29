export type SuggestionSource = 'LOCAL_AREA' | 'GEOAPIFY';

export interface PlaceSuggestion {
  placeId: string;
  title: string; // e.g. "Pimpri-Chinchwad" or "Wakad"
  subtitle: string; // e.g. "Pune, Maharashtra"
  locality: string | null;
  city: string | null;
  state: string | null;
  lat: number;
  lng: number;
  source: SuggestionSource; // LOCAL_AREA prioritized at top; GEOAPIFY below
  activeListingCount: number | null;
}

export interface ResolvedAddress {
  formattedAddress: string;
  locality: string | null;
  city: string | null;
  state: string | null;
  lat: number;
  lng: number;
}

export interface MapViewportBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface MapMessPin {
  id: string;
  title: string;
  locality: string;
  city: string;
  monthlyPrice: number | null;
  mealTypes: string[];
  distanceKm: number | null;
  approxLat: number;
  approxLng: number;
  coverPhotoUrl: string;
  verified: boolean;
}
