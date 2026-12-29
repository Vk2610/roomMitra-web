export const PLACE_SUGGESTIONS_QUERY = /* GraphQL */ `
  query PlaceSuggestions($query: String!, $nearLat: Float, $nearLng: Float, $limit: Int = 6) {
    placeSuggestions(query: $query, nearLat: $nearLat, nearLng: $nearLng, limit: $limit) {
      placeId
      title
      subtitle
      locality
      city
      state
      lat
      lng
      source
      activeListingCount
    }
  }
`;

export const REVERSE_GEOCODE_QUERY = /* GraphQL */ `
  query ReverseGeocode($lat: Float!, $lng: Float!) {
    reverseGeocode(lat: $lat, lng: $lng) {
      formattedAddress
      locality
      city
      state
      lat
      lng
    }
  }
`;

export const MAP_ROOMS_VIEWPORT_QUERY = /* GraphQL */ `
  query MapRoomsViewport(
    $minLat: Float!
    $maxLat: Float!
    $minLng: Float!
    $maxLng: Float!
    $filters: RoomSearchInput
  ) {
    mapRooms(
      minLat: $minLat
      maxLat: $maxLat
      minLng: $minLng
      maxLng: $maxLng
      filters: $filters
    ) {
      id
      title
      roomType
      locality
      pricingMode
      totalMonthlyRent
      perHeadRent
      monthlyRent
      maxOccupancy
      availableOccupancy
      distanceKm
      approxLat
      approxLng
      coverPhotoUrl
    }
  }
`;

export const MAP_MESSES_VIEWPORT_QUERY = /* GraphQL */ `
  query MapMessesViewport(
    $minLat: Float!
    $maxLat: $maxLat
    $minLng: Float!
    $maxLng: Float!
  ) {
    mapMesses(minLat: $minLat, maxLat: $maxLat, minLng: $minLng, maxLng: $maxLng) {
      id
      title
      locality
      city
      monthlyPrice
      mealTypes
      distanceKm
      approxLat
      approxLng
      coverPhotoUrl
      verified
    }
  }
`;
