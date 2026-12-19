import { graphqlRequest } from '../../../lib/graphqlClient';
import type {
  AreaSummary,
  CreateRoomInput,
  HomeFeedPayload,
  MapRoomPin,
  MovingInCostEstimate,
  PropertyCategory,
  RoomDetailPayload,
  RoomListing,
  RoomSearchInput,
  RoomSearchResult,
  UpdateRoomInput,
  WishlistToggleResult,
} from '../types';

const SLIM_ROOM_CARD_FIELDS = `
  id title category roomType postedByRole city locality nearCollege
  pricingMode totalMonthlyRent perHeadRent monthlyRent
  maxOccupancy availableOccupancy preferredFor furnishing
  amenities distanceKm verified avgRating reviewCount status isSaved
  approxLat approxLng
  owner { id name phoneVerified }
  photos { id imageUrl label uploadedBy isCover displayOrder }
  createdAt
`;

const FULL_ROOM_DETAIL_FIELDS = `
  id title category roomType postedByRole city locality nearCollege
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

export async function fetchHomeFeed(
  city: string,
  category: PropertyCategory = 'ALL'
): Promise<HomeFeedPayload> {
  const data = await graphqlRequest<
    { homeFeed: HomeFeedPayload },
    { city: string; category: PropertyCategory }
  >(
    `query HomeFeed($city: String!, $category: PropertyCategory) {
      homeFeed(city: $city, category: $category) {
        city
        within3KmCount
        totalActiveCount
        exploreNearYou { ${SLIM_ROOM_CARD_FIELDS} }
        popularListings { ${SLIM_ROOM_CARD_FIELDS} }
        recentlyAdded { ${SLIM_ROOM_CARD_FIELDS} }
      }
    }`,
    { city, category }
  );
  return data.homeFeed;
}

export async function fetchPopularAreas(city: string): Promise<AreaSummary[]> {
  const data = await graphqlRequest<{ popularAreas: AreaSummary[] }, { city: string }>(
    `query PopularAreas($city: String!) {
      popularAreas(city: $city) { name subtitle activeListingCount }
    }`,
    { city }
  );
  return data.popularAreas;
}

export async function fetchRecentSearches(): Promise<string[]> {
  const data = await graphqlRequest<{ recentSearches: string[] }>(
    `query RecentSearches { recentSearches }`
  );
  return data.recentSearches;
}

export async function searchRooms(input: RoomSearchInput): Promise<RoomSearchResult> {
  const data = await graphqlRequest<{ searchRooms: RoomSearchResult }, { input: RoomSearchInput }>(
    `query SearchRooms($input: RoomSearchInput!) {
      searchRooms(input: $input) {
        totalCount
        hasMore
        items { ${SLIM_ROOM_CARD_FIELDS} }
      }
    }`,
    { input }
  );
  return data.searchRooms;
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
  return data.roomDetail;
}

export async function fetchMovingInCostEstimate(listingId: string): Promise<MovingInCostEstimate> {
  const data = await graphqlRequest<
    { movingInCostEstimate: MovingInCostEstimate },
    { listingId: string }
  >(
    `query MovingInCost($listingId: ID!) {
      movingInCostEstimate(listingId: $listingId) {
        firstMonthRent securityDeposit brokerageCharge maintenanceCharge otherCharges estimatedTotalUpfront disclaimer
      }
    }`,
    { listingId }
  );
  return data.movingInCostEstimate;
}

export async function fetchMapRooms(
  city: string,
  radiusKm = 3.0,
  filters?: RoomSearchInput | null
): Promise<MapRoomPin[]> {
  const data = await graphqlRequest<
    { mapRooms: MapRoomPin[] },
    { city: string; radiusKm: number; filters?: RoomSearchInput | null }
  >(
    `query MapRooms($city: String!, $radiusKm: Float, $filters: RoomSearchInput) {
      mapRooms(city: $city, radiusKm: $radiusKm, filters: $filters) {
        id title roomType locality pricingMode totalMonthlyRent perHeadRent monthlyRent
        maxOccupancy availableOccupancy distanceKm approxLat approxLng coverPhotoUrl
      }
    }`,
    { city, radiusKm, filters: filters ?? null }
  );
  return data.mapRooms;
}

export async function fetchMyListings(): Promise<RoomListing[]> {
  const data = await graphqlRequest<{ myListings: RoomListing[] }>(
    `query MyListings { myListings { ${FULL_ROOM_DETAIL_FIELDS} } }`
  );
  return data.myListings;
}

export async function fetchMyWishlist(): Promise<RoomListing[]> {
  const data = await graphqlRequest<{ myWishlist: RoomListing[] }>(
    `query MyWishlist { myWishlist { ${SLIM_ROOM_CARD_FIELDS} } }`
  );
  return data.myWishlist;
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
