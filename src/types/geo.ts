export type SuggestionSource = 'LOCAL_AREA' | 'GEOAPIFY';
export type PlaceResultType =
  | 'DISTRICT'
  | 'CITY'
  | 'LOCALITY'
  | 'SUBURB'
  | 'AMENITY'
  | string;

export interface PlaceSuggestion {
  placeId: string;
  title: string; // e.g. "Pimpri-Chinchwad" or "Wakad"
  subtitle: string; // e.g. "Pune, Maharashtra"
  locality: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  lat: number;
  lng: number;
  source: SuggestionSource; // LOCAL_AREA prioritized at top; GEOAPIFY below
  resultType: PlaceResultType | null;
  activeListingCount: number | null;
}

export interface ResolvedAddress {
  formattedAddress: string;
  locality: string | null;
  city: string | null;
  district: string | null;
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
  name: string;
  city: string;
  locality: string;
  dietType: 'VEG' | 'NON_VEG' | 'VEG_AND_NON_VEG' | string;
  dailyRate: number | null;
  monthlyTiffinRate: number | null;
  avgRating: number | null;
  reviewCount: number | null;
  distanceKm: number | null;
  approxLat: number;
  approxLng: number;
  coverPhotoUrl: string | null;
}
