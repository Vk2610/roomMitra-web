export type PricingMode = 'PER_HEAD' | 'TOTAL_UNIT';
export type ListerRole = 'OWNER' | 'TENANT';
export type PropertyCategory = 'ALL' | 'ROOMS' | 'FLAT' | 'PG' | 'HOSTEL';
export type RoomType =
  | 'ONE_RK'
  | 'SINGLE_ROOM'
  | 'ONE_BHK'
  | 'TWO_BHK'
  | 'SINGLE_PG'
  | 'DOUBLE_SHARING'
  | 'TRIPLE_SHARING'
  | 'HOSTEL_BED';
export type PreferredFor = 'ANY' | 'BOYS' | 'GIRLS' | 'CO_LIVING' | 'FAMILY';
export type FurnishingType = 'FULLY_FURNISHED' | 'SEMI_FURNISHED' | 'UNFURNISHED';
export type ListingStatus = 'AVAILABLE' | 'BOOKED_UNAVAILABLE' | 'SUSPENDED' | 'DELETED';
export type RoomSortBy = 'RELEVANCE' | 'NEWEST' | 'PRICE_ASC' | 'PRICE_DESC' | 'TOP_RATED';

export interface OwnerSummary {
  id: string | null;
  name: string;
  responseTimeLabel?: string | null;
  phoneVerified: boolean;
  contactPhone?: string | null;
}

export interface RoomPhoto {
  id: string;
  imageUrl: string;
  label: string;
  uploadedBy?: string;
  isCover: boolean;
  displayOrder?: number;
}

export interface RoomListing {
  id: string;
  title: string;
  category: Exclude<PropertyCategory, 'ALL'>;
  roomType: RoomType;
  postedByRole: ListerRole;
  city: string;
  locality: string;
  district?: string | null;
  nearCollege?: string | null;
  pricingMode?: PricingMode;
  totalMonthlyRent?: number;
  perHeadRent?: number;
  monthlyRent: number;
  securityDeposit?: number;
  brokerageCharge?: number;
  maintenanceCharge?: number;
  otherCharges?: number;
  maxOccupancy?: number;
  availableOccupancy: number;
  preferredFor?: PreferredFor;
  furnishing?: FurnishingType;
  amenities?: string[];
  landmarks?: string[];
  houseRules?: string[];
  availableFrom?: string;
  minRentalMonths?: number | null;
  approxLat?: number;
  approxLng?: number;
  exactAddress?: string | null;
  distanceKm?: number | null;
  verified: boolean;
  verificationNote?: string | null;
  avgRating: number;
  reviewCount?: number;
  status?: ListingStatus;
  owner?: OwnerSummary;
  photos: RoomPhoto[];
  isSaved?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MovingInCostEstimate {
  firstMonthRent: number;
  securityDeposit: number;
  brokerageCharge: number;
  maintenanceCharge: number;
  otherCharges: number;
  estimatedTotalUpfront: number;
  disclaimer: string;
}

export interface RoomDetailPayload {
  listing: RoomListing;
  movingInCost: MovingInCostEstimate;
}

export interface HomeFeedPayload {
  city?: string | null;
  within3KmCount: number;
  totalActiveCount: number;
  exploreNearYou: RoomListing[];
  popularListings: RoomListing[];
  recentlyAdded: RoomListing[];
}

export interface AreaSummary {
  name: string;
  subtitle: string;
  activeListingCount: number;
}

export interface RoomSearchInput {
  city?: string | null;
  district?: string | null;
  query?: string | null;
  searchLat?: number | null;
  searchLng?: number | null;
  radiusKm?: number | null;
  category?: PropertyCategory;
  maxMonthlyRent?: number | null;
  maxSecurityDeposit?: number | null;
  maxBrokerage?: number | null;
  roomTypes?: RoomType[] | null;
  preferredFor?: PreferredFor | null;
  furnishing?: FurnishingType | null;
  maxDistanceKm?: number | null;
  amenities?: string[] | null;
  verifiedOnly?: boolean | null;
  availableOnly?: boolean | null;
  availableByDate?: string | null;
  sortBy?: RoomSortBy;
  limit?: number;
  offset?: number;
}

export interface RoomSearchResult {
  totalCount: number;
  hasMore: boolean;
  items: RoomListing[];
}

export interface MapRoomPin {
  id: string;
  title: string;
  roomType: RoomType;
  locality: string;
  pricingMode: PricingMode;
  totalMonthlyRent: number;
  perHeadRent: number;
  monthlyRent: number;
  maxOccupancy: number;
  availableOccupancy: number;
  distanceKm?: number | null;
  approxLat: number;
  approxLng: number;
  coverPhotoUrl?: string | null;
}

export interface PhotoInput {
  imageUrl: string;
  label: string;
  isCover?: boolean;
}

export interface CreateRoomInput {
  isOwner: boolean;
  electricityBillToken?: string | null;
  title: string;
  category: Exclude<PropertyCategory, 'ALL'>;
  roomType: RoomType;
  city: string;
  locality: string;
  district?: string | null;
  nearCollege?: string | null;
  pricingMode: PricingMode;
  totalMonthlyRent?: number | null;
  monthlyRent?: number | null;
  securityDeposit: number;
  brokerageCharge: number;
  maintenanceCharge: number;
  otherCharges: number;
  maxOccupancy: number;
  availableOccupancy: number;
  preferredFor: PreferredFor;
  furnishing: FurnishingType;
  amenities: string[];
  landmarks?: string[];
  houseRules?: string[];
  availableFrom: string;
  minRentalMonths?: number | null;
  approxLat: number;
  approxLng: number;
  exactAddress: string;
  photos: PhotoInput[];
  idempotencyKey: string;
}

export interface UpdateRoomInput {
  title?: string;
  pricingMode?: PricingMode;
  totalMonthlyRent?: number;
  monthlyRent?: number;
  securityDeposit?: number;
  brokerageCharge?: number;
  maintenanceCharge?: number;
  maxOccupancy?: number;
  availableOccupancy?: number;
  furnishing?: FurnishingType;
  amenities?: string[];
  availableFrom?: string;
  houseRules?: string[];
}

export interface WishlistToggleResult {
  listingId: string;
  isSaved: boolean;
  totalSavedCount: number;
}
