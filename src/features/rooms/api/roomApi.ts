import { MAP_ROOMS_VIEWPORT_QUERY } from '../../../graphql/geoQueries';
import { ApiError, graphqlRequest } from '../../../lib/graphqlClient';
import { isSchemaArgError } from '../../../lib/validation';
import type { MapViewportBounds } from '../../../types/geo';
import type {
  AreaSummary,
  CreateRoomInput,
  HomeFeedPayload,
  MapRoomPin,
  PropertyCategory,
  RoomDetailPayload,
  RoomListing,
  RoomSearchInput,
  RoomSearchResult,
  UpdateRoomInput,
  WishlistToggleResult,
} from '../types';

const SLIM_ROOM_CARD_FIELDS = `
  id title category roomType postedByRole city locality district nearCollege
  pricingMode totalMonthlyRent perHeadRent monthlyRent
  maxOccupancy availableOccupancy preferredFor furnishing
  amenities distanceKm verified avgRating reviewCount status isSaved
  approxLat approxLng
  owner { id name phoneVerified }
  photos { id imageUrl label uploadedBy isCover displayOrder }
  createdAt
`;

const FULL_ROOM_DETAIL_FIELDS = `
  id title category roomType postedByRole city locality district nearCollege
  pricingMode totalMonthlyRent perHeadRent monthlyRent
  securityDeposit brokerageCharge maintenanceCharge otherCharges
  maxOccupancy availableOccupancy preferredFor furnishing
  amenities landmarks houseRules availableFrom minRentalMonths
  approxLat approxLng exactAddress distanceKm
  verified verificationNote avgRating reviewCount status isSaved
  owner { id name responseTimeLabel phoneVerified contactPhone }
  photos { id imageUrl label uploadedBy isCover displayOrder }
  createdAt updatedAt
`;

export interface FetchHomeFeedParams {
  city?: string | null;
  district?: string | null;
  userLat?: number | null;
  userLng?: number | null;
  radiusKm?: number | null;
  category?: PropertyCategory;
}

export async function fetchHomeFeed(
  cityOrParams?: string | FetchHomeFeedParams | null,
  categoryArg: PropertyCategory = 'ALL'
): Promise<HomeFeedPayload> {
  const params: FetchHomeFeedParams =
    typeof cityOrParams === 'object' && cityOrParams !== null
      ? cityOrParams
      : { city: cityOrParams ?? null, category: categoryArg };

  const city = params.city ?? null;
  const district = params.district ?? null;
  const userLat =
    typeof params.userLat === 'number' && Number.isFinite(params.userLat) ? params.userLat : null;
  const userLng =
    typeof params.userLng === 'number' && Number.isFinite(params.userLng) ? params.userLng : null;
  const radiusKm =
    typeof params.radiusKm === 'number' && Number.isFinite(params.radiusKm)
      ? params.radiusKm
      : null;
  const category = params.category ?? 'ALL';

  try {
    const data = await graphqlRequest<
      { homeFeed: HomeFeedPayload },
      {
        city?: string | null;
        district?: string | null;
        userLat?: number | null;
        userLng?: number | null;
        radiusKm?: number | null;
        category: PropertyCategory;
      }
    >(
      `query HomeFeed(
        $city: String
        $district: String
        $userLat: Float
        $userLng: Float
        $radiusKm: Float
        $category: PropertyCategory
      ) {
        homeFeed(
          city: $city
          district: $district
          userLat: $userLat
          userLng: $userLng
          radiusKm: $radiusKm
          category: $category
        ) {
          city
          within3KmCount
          totalActiveCount
          exploreNearYou { ${SLIM_ROOM_CARD_FIELDS} }
          popularListings { ${SLIM_ROOM_CARD_FIELDS} }
          recentlyAdded { ${SLIM_ROOM_CARD_FIELDS} }
        }
      }`,
      { city, district, userLat, userLng, radiusKm, category }
    );
  if (!data?.homeFeed) {
    throw new ApiError('Home feed returned empty data.', 'INTERNAL_ERROR');
  }
  return data.homeFeed;
} catch (err) {
    if (isSchemaArgError(err) && (city || district)) {
      const fallbackCity = city || district || '';
      const legacy = await graphqlRequest<
        { homeFeed: HomeFeedPayload },
        { city: string; category: PropertyCategory }
      >(
        `query HomeFeedLegacy($city: String!, $category: PropertyCategory) {
          homeFeed(city: $city, category: $category) {
            city
            within3KmCount
            totalActiveCount
            exploreNearYou { ${SLIM_ROOM_CARD_FIELDS} }
            popularListings { ${SLIM_ROOM_CARD_FIELDS} }
            recentlyAdded { ${SLIM_ROOM_CARD_FIELDS} }
          }
        }`,
        { city: fallbackCity, category }
      );
    const feed = legacy.homeFeed;
    if (!feed) throw new ApiError('Home feed returned empty data.', 'INTERNAL_ERROR');
    return feed;
    }
    throw err;
  }
}

export interface FetchPopularAreasParams {
  city?: string | null;
  district?: string | null;
}

export async function fetchPopularAreas(
  cityOrParams?: string | FetchPopularAreasParams | null
): Promise<AreaSummary[]> {
  const params: FetchPopularAreasParams =
    typeof cityOrParams === 'object' && cityOrParams !== null
      ? cityOrParams
      : { city: cityOrParams ?? null };
  const city = params.city ?? null;
  const district = params.district ?? null;

  try {
    const data = await graphqlRequest<
      { popularAreas: AreaSummary[] },
      { city?: string | null; district?: string | null }
    >(
      `query PopularAreas($city: String, $district: String) {
        popularAreas(city: $city, district: $district) { name subtitle activeListingCount }
      }`,
      { city, district }
    );
    return data.popularAreas;
  } catch (err) {
    if (isSchemaArgError(err) && (city || district)) {
      const fallbackCity = city || district || '';
      const legacy = await graphqlRequest<{ popularAreas: AreaSummary[] }, { city: string }>(
        `query PopularAreasLegacy($city: String!) {
          popularAreas(city: $city) { name subtitle activeListingCount }
        }`,
        { city: fallbackCity }
      );
      return legacy.popularAreas;
    }
    throw err;
  }
}

export async function fetchRecentSearches(): Promise<string[]> {
  const data = await graphqlRequest<{ recentSearches: string[] }>(
    `query RecentSearches { recentSearches }`
  );
  return Array.isArray(data?.recentSearches) ? data.recentSearches : [];
}

export async function searchRooms(
  input: RoomSearchInput,
  signal?: AbortSignal
): Promise<RoomSearchResult> {
  try {
    const data = await graphqlRequest<{ searchRooms: RoomSearchResult }, { input: RoomSearchInput }>(
      `query SearchRooms($input: RoomSearchInput!) {
        searchRooms(input: $input) {
          totalCount
          hasMore
          items { ${SLIM_ROOM_CARD_FIELDS} }
        }
      }`,
      { input },
      { signal }
    );
    const res = data?.searchRooms;
    if (!res) throw new ApiError('Search response missing.', 'INTERNAL_ERROR');
    return {
      totalCount: Number(res.totalCount || 0),
      hasMore: Boolean(res.hasMore),
      items: Array.isArray(res.items) ? res.items : [],
    };
  } catch (err) {
    if (
      isSchemaArgError(err) &&
      (input.city || input.district || input.query) &&
      (input.searchLat != null || input.searchLng != null || input.radiusKm != null)
    ) {
      const { searchLat: _lat, searchLng: _lng, radiusKm: _rad, ...legacyInput } = input;
      const retry = await graphqlRequest<
        { searchRooms: RoomSearchResult },
        { input: RoomSearchInput }
      >(
        `query SearchRooms($input: RoomSearchInput!) {
          searchRooms(input: $input) {
            totalCount
            hasMore
            items { ${SLIM_ROOM_CARD_FIELDS} }
          }
        }`,
        { input: legacyInput },
        { signal }
      );
      const res = retry?.searchRooms;
      if (!res) throw new ApiError('Search response missing.', 'INTERNAL_ERROR');
      return {
        totalCount: Number(res.totalCount || 0),
        hasMore: Boolean(res.hasMore),
        items: Array.isArray(res.items) ? res.items : [],
      };
    }
    throw err;
  }
}

export async function fetchRoomDetail(id: string): Promise<RoomDetailPayload> {
  const data = await graphqlRequest<{ roomDetail: RoomDetailPayload }, { id: string }>(
    `query RoomDetail($id: ID!) {
      roomDetail(id: $id) {
        listing { ${FULL_ROOM_DETAIL_FIELDS} }
        movingInCost {
          firstMonthRent
          securityDeposit
          brokerageCharge
          maintenanceCharge
          otherCharges
          estimatedTotalUpfront
          disclaimer
        }
      }
    }`,
    { id }
  );
  if (!data?.roomDetail?.listing) {
    throw new ApiError('Room listing not found.', 'NOT_FOUND');
  }
  return data.roomDetail;
}

export interface FetchMapRoomsParams {
  city?: string | null;
  district?: string | null;
  radiusKm?: number | null;
  bounds?: MapViewportBounds | null;
  filters?: RoomSearchInput | null;
  signal?: AbortSignal;
}

export async function fetchMapRooms(
  cityOrParams?: string | FetchMapRoomsParams | null,
  radiusKmArg = 20.0,
  filtersArg?: RoomSearchInput | null
): Promise<MapRoomPin[]> {
  const params: FetchMapRoomsParams =
    typeof cityOrParams === 'object' && cityOrParams !== null
      ? cityOrParams
      : { city: cityOrParams ?? null, radiusKm: radiusKmArg, filters: filtersArg ?? null };

  const bounds = params.bounds ?? null;
  const filters = params.filters ?? null;
  const city = params.city ?? null;
  const district = params.district ?? null;
  const radiusKm = params.radiusKm ?? 20.0;
  const signal = params.signal;

  if (bounds) {
    try {
      const data = await graphqlRequest<
        { mapRooms: MapRoomPin[] },
        {
          minLat: number;
          maxLat: number;
          minLng: number;
          maxLng: number;
          filters?: RoomSearchInput | null;
        }
      >(
        MAP_ROOMS_VIEWPORT_QUERY,
        {
          minLat: bounds.minLat,
          maxLat: bounds.maxLat,
          minLng: bounds.minLng,
          maxLng: bounds.maxLng,
          filters,
        },
        { signal }
      );
      return Array.isArray(data?.mapRooms) ? data.mapRooms : [];
    } catch (err) {
      if (!isSchemaArgError(err) || (!city && !district)) throw err;
    }
  }

  if (!city && !district) return [];

  const data = await graphqlRequest<
    { mapRooms: MapRoomPin[] },
    { city?: string | null; district?: string | null; radiusKm: number; filters?: RoomSearchInput | null }
  >(
    `query MapRooms($city: String, $district: String, $radiusKm: Float, $filters: RoomSearchInput) {
      mapRooms(city: $city, district: $district, radiusKm: $radiusKm, filters: $filters) {
        id title roomType locality pricingMode totalMonthlyRent perHeadRent monthlyRent
        maxOccupancy availableOccupancy distanceKm approxLat approxLng coverPhotoUrl
      }
    }`,
    { city, district, radiusKm, filters },
    { signal }
  );
  return Array.isArray(data?.mapRooms) ? data.mapRooms : [];
}

export async function fetchMyListings(): Promise<RoomListing[]> {
  const data = await graphqlRequest<{ myListings: RoomListing[] }>(
    `query MyListings { myListings { ${FULL_ROOM_DETAIL_FIELDS} } }`
  );
  return Array.isArray(data?.myListings) ? data.myListings : [];
}

export async function fetchMyWishlist(): Promise<RoomListing[]> {
  const data = await graphqlRequest<{ myWishlist: RoomListing[] }>(
    `query MyWishlist { myWishlist { ${SLIM_ROOM_CARD_FIELDS} } }`
  );
  return Array.isArray(data?.myWishlist) ? data.myWishlist : [];
}

export async function createRoomListing(input: CreateRoomInput): Promise<RoomListing> {
  const data = await graphqlRequest<
    { createRoomListing: RoomListing },
    { input: CreateRoomInput }
  >(
    `mutation CreateRoomListing($input: CreateRoomInput!) {
      createRoomListing(input: $input) { ${FULL_ROOM_DETAIL_FIELDS} }
    }`,
    { input }
  );
  return data.createRoomListing;
}

export async function updateRoomListing(
  id: string,
  input: UpdateRoomInput
): Promise<RoomListing> {
  const data = await graphqlRequest<
    { updateRoomListing: RoomListing },
    { id: string; input: UpdateRoomInput }
  >(
    `mutation UpdateRoomListing($id: ID!, $input: UpdateRoomInput!) {
      updateRoomListing(id: $id, input: $input) { ${FULL_ROOM_DETAIL_FIELDS} }
    }`,
    { id, input }
  );
  return data.updateRoomListing;
}

export async function updateRoomOccupancy(
  id: string,
  availableOccupancy: number,
  maxOccupancy?: number | null
): Promise<RoomListing> {
  const data = await graphqlRequest<
    { updateRoomOccupancy: RoomListing },
    { id: string; availableOccupancy: number; maxOccupancy?: number | null }
  >(
    `mutation UpdateRoomOccupancy($id: ID!, $availableOccupancy: Int!, $maxOccupancy: Int) {
      updateRoomOccupancy(id: $id, availableOccupancy: $availableOccupancy, maxOccupancy: $maxOccupancy) {
        ${FULL_ROOM_DETAIL_FIELDS}
      }
    }`,
    { id, availableOccupancy, maxOccupancy: maxOccupancy ?? null }
  );
  return data.updateRoomOccupancy;
}

export async function markRoomUnavailable(id: string): Promise<RoomListing> {
  const data = await graphqlRequest<{ markRoomUnavailable: RoomListing }, { id: string }>(
    `mutation MarkRoomUnavailable($id: ID!) {
      markRoomUnavailable(id: $id) { id availableOccupancy status updatedAt }
    }`,
    { id }
  );
  return data.markRoomUnavailable;
}

export async function deleteRoomListing(id: string): Promise<boolean> {
  const data = await graphqlRequest<{ deleteRoomListing: boolean }, { id: string }>(
    `mutation DeleteRoomListing($id: ID!) { deleteRoomListing(id: $id) }`,
    { id }
  );
  return data.deleteRoomListing;
}

export async function clearRecentSearches(): Promise<boolean> {
  const data = await graphqlRequest<{ clearRecentSearches: boolean }>(
    `mutation ClearRecentSearches { clearRecentSearches }`
  );
  return data.clearRecentSearches;
}

export async function toggleWishlist(listingId: string): Promise<WishlistToggleResult> {
  const data = await graphqlRequest<
    { toggleWishlist: WishlistToggleResult },
    { listingId: string }
  >(
    `mutation ToggleWishlist($listingId: ID!) {
      toggleWishlist(listingId: $listingId) { listingId isSaved totalSavedCount }
    }`,
    { listingId }
  );
  return data.toggleWishlist;
}
