export const PLACE_SUGGESTIONS_QUERY = /* GraphQL */ `
  query PlaceSuggestions($query: String!, $nearLat: Float, $nearLng: Float, $limit: Int = 6) {
    placeSuggestions(query: $query, nearLat: $nearLat, nearLng: $nearLng, limit: $limit) {
      placeId
      title
      subtitle
      locality
      city
      district
      state
      lat
      lng
      source
      resultType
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
      district
      state
      lat
      lng
    }
  }
`;

export const HOME_FEED_QUERY = /* GraphQL */ `
  query HomeFeed(
    $city: String
    $district: String
    $userLat: Float
    $userLng: Float
    $radiusKm: Float
    $category: PropertyCategory = ALL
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
      exploreNearYou {
        id
        title
        category
        roomType
        postedByRole
        city
        locality
        district
        nearCollege
        pricingMode
        totalMonthlyRent
        perHeadRent
        monthlyRent
        maxOccupancy
        availableOccupancy
        preferredFor
        furnishing
        amenities
        distanceKm
        verified
        avgRating
        reviewCount
        status
        isSaved
        approxLat
        approxLng
        owner {
          id
          name
          phoneVerified
        }
        photos {
          id
          imageUrl
          label
          uploadedBy
          isCover
          displayOrder
        }
        createdAt
      }
      popularListings {
        id
        title
        category
        roomType
        postedByRole
        city
        locality
        district
        nearCollege
        pricingMode
        totalMonthlyRent
        perHeadRent
        monthlyRent
        maxOccupancy
        availableOccupancy
        preferredFor
        furnishing
        amenities
        distanceKm
        verified
        avgRating
        reviewCount
        status
        isSaved
        approxLat
        approxLng
        owner {
          id
          name
          phoneVerified
        }
        photos {
          id
          imageUrl
          label
          uploadedBy
          isCover
          displayOrder
        }
        createdAt
      }
      recentlyAdded {
        id
        title
        category
        roomType
        postedByRole
        city
        locality
        district
        nearCollege
        pricingMode
        totalMonthlyRent
        perHeadRent
        monthlyRent
        maxOccupancy
        availableOccupancy
        preferredFor
        furnishing
        amenities
        distanceKm
        verified
        avgRating
        reviewCount
        status
        isSaved
        approxLat
        approxLng
        owner {
          id
          name
          phoneVerified
        }
        photos {
          id
          imageUrl
          label
          uploadedBy
          isCover
          displayOrder
        }
        createdAt
      }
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
    $maxLat: Float!
    $minLng: Float!
    $maxLng: Float!
    $dietType: DietType = ALL
  ) {
    mapMesses(
      minLat: $minLat
      maxLat: $maxLat
      minLng: $minLng
      maxLng: $maxLng
      dietType: $dietType
    ) {
      id
      name
      city
      locality
      dietType
      dailyRate
      monthlyTiffinRate
      avgRating
      reviewCount
      distanceKm
      approxLat
      approxLng
      coverPhotoUrl
    }
  }
`;

export const SEARCH_MESSES_QUERY = /* GraphQL */ `
  query SearchMesses(
    $city: String
    $district: String
    $query: String
    $dietType: DietType = ALL
    $searchLat: Float
    $searchLng: Float
    $radiusKm: Float
  ) {
    searchMesses(
      city: $city
      district: $district
      query: $query
      dietType: $dietType
      searchLat: $searchLat
      searchLng: $searchLng
      radiusKm: $radiusKm
    ) {
      id
      name
      city
      locality
      postedByRole
      dietType
      timings
      dailyRate
      monthlyTiffinRate
      mealPlans
      menuHighlight
      subscriptionDetails
      contactPhone
      approxLat
      approxLng
      avgRating
      reviewCount
      photos {
        id
        imageUrl
        label
        uploadedBy
        displayOrder
      }
      createdAt
    }
  }
`;
