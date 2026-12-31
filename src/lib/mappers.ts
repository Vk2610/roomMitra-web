import type { User } from '../features/auth/types';
import type { Conversation, Message } from '../features/inbox/types';
import type { DietType, MessListing } from '../features/mess/types';
import type { Notification } from '../features/notifications/types';
import type {
  FurnishingType,
  ListerRole,
  MapRoomPin,
  PreferredFor,
  PropertyCategory,
  RoomListing,
  RoomSortBy,
  RoomType,
} from '../features/rooms/types';
import type { VisitRequest } from '../features/visits/types';
import type { MapMessPin } from '../types/geo';
import { getCloudinaryUrl } from './cloudinary';

export function buildInitials(name: string | null | undefined): string {
  const raw = String(name || '').trim();
  if (!raw) return 'RM';
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function mapCategoryToUi(cat: string): string {
  switch (cat) {
    case 'FLAT':
      return 'Flat';
    case 'PG':
      return 'PG';
    case 'HOSTEL':
      return 'Hostel';
    case 'ROOMS':
    default:
      return 'Rooms';
  }
}

export function mapCategoryToApi(cat: string): PropertyCategory {
  switch ((cat || '').toLowerCase()) {
    case 'flat':
    case 'flats':
      return 'FLAT';
    case 'pg':
      return 'PG';
    case 'hostel':
      return 'HOSTEL';
    case 'rooms':
    case 'room':
      return 'ROOMS';
    default:
      return 'ALL';
  }
}

export function mapRoomTypeToUi(rt: RoomType | string): string {
  switch (rt) {
    case 'ONE_RK':
      return '1 RK';
    case 'SINGLE_ROOM':
      return 'Single Room';
    case 'ONE_BHK':
      return '1 BHK';
    case 'TWO_BHK':
      return '2 BHK';
    case 'SINGLE_PG':
      return 'Single PG';
    case 'DOUBLE_SHARING':
      return 'Double Sharing';
    case 'TRIPLE_SHARING':
      return 'Triple Sharing';
    case 'HOSTEL_BED':
      return 'Hostel Bed';
    default:
      return String(rt || '1 RK');
  }
}

export function mapRoomTypeToFilterLabel(rt: RoomType | string): string {
  switch (rt) {
    case 'ONE_RK':
    case 'SINGLE_ROOM':
      return 'Room / 1 RK';
    case 'ONE_BHK':
      return '1 BHK Flat';
    case 'TWO_BHK':
      return '2 BHK Flat';
    case 'SINGLE_PG':
      return 'Single PG';
    case 'DOUBLE_SHARING':
      return 'Double Sharing';
    case 'TRIPLE_SHARING':
      return 'Triple Sharing';
    case 'HOSTEL_BED':
      return 'Hostel Bed';
    default:
      return 'Room / 1 RK';
  }
}

export function mapRoomTypeToApi(label: string): RoomType {
  switch (label) {
    case '1 RK':
    case 'Room / 1 RK':
      return 'ONE_RK';
    case 'Single Room':
      return 'SINGLE_ROOM';
    case '1 BHK':
    case '1 BHK Flat':
      return 'ONE_BHK';
    case '2 BHK':
    case '2 BHK Flat':
      return 'TWO_BHK';
    case 'Single PG':
      return 'SINGLE_PG';
    case 'Double Sharing':
      return 'DOUBLE_SHARING';
    case 'Triple Sharing':
      return 'TRIPLE_SHARING';
    case 'Hostel Bed':
      return 'HOSTEL_BED';
    default:
      return 'ONE_RK';
  }
}

export function mapPreferredForToUi(pf?: PreferredFor | string): string {
  switch (pf) {
    case 'BOYS':
      return 'Boys';
    case 'GIRLS':
      return 'Girls';
    case 'CO_LIVING':
      return 'Co-Living';
    case 'FAMILY':
      return 'Family';
    case 'ANY':
    default:
      return 'Any';
  }
}

export function mapPreferredForToApi(label: string): PreferredFor {
  switch ((label || '').toLowerCase()) {
    case 'boys':
      return 'BOYS';
    case 'girls':
      return 'GIRLS';
    case 'co-living':
    case 'coliving':
      return 'CO_LIVING';
    case 'family':
      return 'FAMILY';
    default:
      return 'ANY';
  }
}

export function mapFurnishingToUi(f?: FurnishingType | string): string {
  switch (f) {
    case 'FULLY_FURNISHED':
      return 'Fully Furnished';
    case 'SEMI_FURNISHED':
      return 'Semi-Furnished';
    case 'UNFURNISHED':
    default:
      return 'Unfurnished';
  }
}

export function mapFurnishingToApi(label: string): FurnishingType {
  switch ((label || '').toLowerCase()) {
    case 'fully furnished':
      return 'FULLY_FURNISHED';
    case 'semi-furnished':
      return 'SEMI_FURNISHED';
    default:
      return 'UNFURNISHED';
  }
}

export function mapDietToUi(diet: DietType | string): string {
  switch (diet) {
    case 'VEG':
      return 'Veg';
    case 'NON_VEG':
      return 'Non-Veg';
    case 'VEG_AND_NON_VEG':
      return 'Veg & Non-Veg';
    default:
      return 'All';
  }
}

export function mapDietToApi(label: string): DietType {
  switch (label) {
    case 'Veg':
      return 'VEG';
    case 'Non-Veg':
      return 'NON_VEG';
    case 'Veg & Non-Veg':
      return 'VEG_AND_NON_VEG';
    default:
      return 'ALL';
  }
}

export function mapSortToApi(sort: string): RoomSortBy {
  switch (sort) {
    case 'price_asc':
    case 'PRICE_ASC':
      return 'PRICE_ASC';
    case 'price_desc':
    case 'PRICE_DESC':
      return 'PRICE_DESC';
    case 'rating':
    case 'TOP_RATED':
      return 'TOP_RATED';
    case 'newest':
    case 'NEWEST':
      return 'NEWEST';
    default:
      return 'RELEVANCE';
  }
}

export function formatRelativeTime(iso?: string | null): string {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export interface RoomFilterStateLike {
  maxBudget?: number;
  maxDeposit?: number;
  zeroBrokerage?: boolean;
  roomTypes?: string[];
  preferredFor?: string;
  gender?: string;
  furnishing?: string[];
  maxDistance?: number | string;
  amenities?: string[];
  verifiedOnly?: boolean;
}

export function buildRoomFilterInput(filters: RoomFilterStateLike) {
  const hasExplicitDistance =
    filters.maxDistance != null && filters.maxDistance !== 'Any' && Number.isFinite(Number(filters.maxDistance));
  const maxBudgetNum = Number(filters.maxBudget);
  const maxDepositNum = Number(filters.maxDeposit);

  return {
    maxMonthlyRent:
      Number.isFinite(maxBudgetNum) && maxBudgetNum < 16000 ? maxBudgetNum : null,
    maxSecurityDeposit:
      Number.isFinite(maxDepositNum) && maxDepositNum < 50000 ? maxDepositNum : null,
    maxBrokerage: filters.zeroBrokerage ? 0 : null,
    roomTypes:
      Array.isArray(filters.roomTypes) && filters.roomTypes.length > 0
        ? filters.roomTypes.map(mapRoomTypeToApi)
        : null,
    preferredFor:
      filters.preferredFor && filters.preferredFor !== 'Any'
        ? mapPreferredForToApi(filters.preferredFor)
        : filters.gender && filters.gender !== 'Any'
          ? mapPreferredForToApi(filters.gender)
          : null,
    furnishing:
      Array.isArray(filters.furnishing) && filters.furnishing.length === 1
        ? mapFurnishingToApi(filters.furnishing[0])
        : null,
    maxDistanceKm: hasExplicitDistance ? Number(filters.maxDistance) : null,
    amenities:
      Array.isArray(filters.amenities) && filters.amenities.length > 0
        ? filters.amenities
        : null,
    verifiedOnly: filters.verifiedOnly ? true : null,
    availableOnly: true,
  };
}

export interface UiUser extends User {
  initials: string;
  verified: boolean;
  avatarUrl: string;
}

export function mapUserToUi(u: User): UiUser {
  const isEmailVerified = Boolean(u.emailVerified);
  return {
    ...u,
    emailVerified: isEmailVerified,
    initials: buildInitials(u.name),
    verified: isEmailVerified,
    avatarUrl: getCloudinaryUrl(u.profilePictureUrl, 'avatar'),
  };
}

export interface UiListingPhoto {
  id: string;
  label: string;
  url: string;
  detailUrl: string;
  uploadedBy: string;
  isCover: boolean;
  displayOrder: number;
}

export interface UiRoomListing {
  id: string;
  title: string;
  category: string;
  apiCategory: Exclude<PropertyCategory, 'ALL'>;
  roomType: string;
  apiRoomType: RoomType;
  filterType: string;
  city: string;
  locality: string;
  district: string | null;
  nearCollege: string;
  pricingMode: 'PER_HEAD' | 'TOTAL_UNIT';
  totalMonthlyRent: number;
  perHeadRent: number;
  price: number;
  deposit: number;
  brokerageCharge: number;
  maintenanceCharge: number;
  otherCharges: number;
  maxOccupancy: number;
  vacancy: number;
  gender: string;
  furnishing: string;
  distance: number | null;
  verified: boolean;
  verificationNote?: string | null;
  postedByRole: ListerRole;
  ownerBadge: string;
  rating: number;
  reviews: number;
  status: string;
  amenities: string[];
  availableFrom: string;
  minRentalMonths?: number | null;
  landmarks: string[];
  houseRules: string[];
  exactAddress?: string | null;
  approxLat: number | null;
  approxLng: number | null;
  pinKind?: 'ROOM';
  owner: {
    id: string | null;
    name: string;
    responseTime: string;
    verified: boolean;
    contactPhone?: string | null;
  };
  tone: string;
  isSaved: boolean;
  addedLabel: string;
  photos: UiListingPhoto[];
  createdAt?: string;
}

export function mapRoomToUi(
  r: RoomListing,
  photoVariant: 'card' | 'detail' = 'card'
): UiRoomListing {
  const photos: UiListingPhoto[] = (r.photos || []).map((p, idx) => ({
    id: p.id || `rp-${idx}`,
    label: p.label || `Photo ${idx + 1}`,
    url: getCloudinaryUrl(p.imageUrl, photoVariant),
    detailUrl: getCloudinaryUrl(p.imageUrl, 'detail'),
    uploadedBy: p.uploadedBy === 'TENANT' ? 'Tenant' : 'Owner',
    isCover: Boolean(p.isCover),
    displayOrder: p.displayOrder ?? idx,
  }));

  const lat =
    typeof r.approxLat === 'number' && Number.isFinite(r.approxLat) ? r.approxLat : null;
  const lng =
    typeof r.approxLng === 'number' && Number.isFinite(r.approxLng) ? r.approxLng : null;
  const availableOcc = Number.isFinite(Number(r.availableOccupancy))
    ? Number(r.availableOccupancy)
    : 0;
  const distKm =
    r.distanceKm != null && Number.isFinite(Number(r.distanceKm))
      ? Number(Number(r.distanceKm).toFixed(1))
      : null;

  return {
    id: r.id,
    title: r.title,
    category: mapCategoryToUi(r.category),
    apiCategory: r.category,
    roomType: mapRoomTypeToUi(r.roomType),
    apiRoomType: r.roomType,
    filterType: mapRoomTypeToFilterLabel(r.roomType),
    city: r.city,
    locality: r.locality,
    district: r.district ?? null,
    nearCollege: r.nearCollege || '',
    pricingMode: r.pricingMode || 'PER_HEAD',
    totalMonthlyRent: r.totalMonthlyRent ?? r.monthlyRent,
    perHeadRent: r.perHeadRent ?? r.monthlyRent,
    price: r.monthlyRent,
    deposit: r.securityDeposit ?? 0,
    brokerageCharge: r.brokerageCharge ?? 0,
    maintenanceCharge: r.maintenanceCharge ?? 0,
    otherCharges: r.otherCharges ?? 0,
    maxOccupancy: r.maxOccupancy ?? Math.max(1, availableOcc),
    vacancy: availableOcc,
    gender: mapPreferredForToUi(r.preferredFor),
    furnishing: mapFurnishingToUi(r.furnishing),
    distance: distKm,
    verified: Boolean(r.verified),
    verificationNote: r.verificationNote,
    postedByRole: r.postedByRole,
    ownerBadge: r.postedByRole === 'TENANT' ? 'Tenant' : 'Owner',
    rating: Number(r.avgRating || 0),
    reviews: r.reviewCount ?? 0,
    status: r.status || 'AVAILABLE',
    amenities: r.amenities || [],
    availableFrom: r.availableFrom || 'Immediate',
    minRentalMonths: r.minRentalMonths,
    landmarks: r.landmarks || [],
    houseRules: r.houseRules || [],
    exactAddress: r.exactAddress,
    approxLat: lat,
    approxLng: lng,
    pinKind: 'ROOM',
    owner: {
      id: r.owner?.id ?? null,
      name: r.owner?.name || 'RoomMitra Host',
      responseTime: r.owner?.responseTimeLabel || '',
      verified: Boolean(r.owner?.phoneVerified),
      contactPhone: r.owner?.contactPhone,
    },
    tone: 'bg-gray-200',
    isSaved: Boolean(r.isSaved),
    addedLabel: formatRelativeTime(r.createdAt),
    photos,
    createdAt: r.createdAt,
  };
}

export function mapMapPinToUi(pin: MapRoomPin): UiRoomListing {
  const lat =
    typeof pin.approxLat === 'number' && Number.isFinite(pin.approxLat) ? pin.approxLat : null;
  const lng =
    typeof pin.approxLng === 'number' && Number.isFinite(pin.approxLng) ? pin.approxLng : null;
  const distKm =
    pin.distanceKm != null && Number.isFinite(Number(pin.distanceKm))
      ? Number(Number(pin.distanceKm).toFixed(1))
      : null;

  return {
    id: pin.id,
    title: pin.title,
    category: 'Rooms',
    apiCategory: 'ROOMS',
    roomType: mapRoomTypeToUi(pin.roomType),
    apiRoomType: pin.roomType,
    filterType: mapRoomTypeToFilterLabel(pin.roomType),
    city: '',
    locality: pin.locality,
    district: null,
    nearCollege: '',
    pricingMode: pin.pricingMode,
    totalMonthlyRent: pin.totalMonthlyRent,
    perHeadRent: pin.perHeadRent,
    price: pin.monthlyRent,
    deposit: 0,
    brokerageCharge: 0,
    maintenanceCharge: 0,
    otherCharges: 0,
    maxOccupancy: pin.maxOccupancy,
    vacancy: pin.availableOccupancy,
    gender: 'Any',
    furnishing: 'Semi-Furnished',
    distance: distKm,
    verified: false,
    postedByRole: 'OWNER',
    ownerBadge: 'Owner',
    rating: 0,
    reviews: 0,
    status: 'AVAILABLE',
    amenities: [],
    availableFrom: 'Immediate',
    landmarks: [],
    houseRules: [],
    approxLat: lat,
    approxLng: lng,
    pinKind: 'ROOM',
    owner: { id: null, name: '', responseTime: '', verified: false },
    tone: 'bg-gray-200',
    isSaved: false,
    addedLabel: '',
    photos: pin.coverPhotoUrl
      ? [
          {
            id: `${pin.id}-cover`,
            label: pin.title,
            url: getCloudinaryUrl(pin.coverPhotoUrl, 'card'),
            detailUrl: getCloudinaryUrl(pin.coverPhotoUrl, 'detail'),
            uploadedBy: 'Owner',
            isCover: true,
            displayOrder: 0,
          },
        ]
      : [],
  };
}

export interface UiMapMessPin {
  id: string;
  pinKind: 'MESS';
  name: string;
  title: string;
  locality: string;
  city: string;
  dietType: string;
  diet: string;
  dailyRate: number | null;
  monthlyTiffinRate: number | null;
  price: number | null;
  rating: number;
  reviewCount: number;
  distance: number | null;
  approxLat: number | null;
  approxLng: number | null;
  photos: UiListingPhoto[];
}

export function mapMapMessPinToUi(pin: MapMessPin): UiMapMessPin {
  const coverUrl = pin.coverPhotoUrl ? getCloudinaryUrl(pin.coverPhotoUrl, 'card') : '';
  const distKm =
    pin.distanceKm != null && Number.isFinite(Number(pin.distanceKm))
      ? Number(Number(pin.distanceKm).toFixed(1))
      : null;
  const lat =
    typeof pin.approxLat === 'number' && Number.isFinite(pin.approxLat) ? pin.approxLat : null;
  const lng =
    typeof pin.approxLng === 'number' && Number.isFinite(pin.approxLng) ? pin.approxLng : null;
  return {
    id: pin.id,
    pinKind: 'MESS',
    name: pin.name,
    title: pin.name,
    locality: pin.locality,
    city: pin.city,
    dietType: pin.dietType,
    diet: mapDietToUi(pin.dietType),
    dailyRate: pin.dailyRate ?? null,
    monthlyTiffinRate: pin.monthlyTiffinRate ?? null,
    price: pin.monthlyTiffinRate ?? pin.dailyRate ?? null,
    rating: Number(pin.avgRating || 0),
    reviewCount: pin.reviewCount ?? 0,
    distance: distKm,
    approxLat: lat,
    approxLng: lng,
    photos: coverUrl
      ? [
          {
            id: `${pin.id}-mess-cover`,
            label: pin.name,
            url: coverUrl,
            detailUrl: getCloudinaryUrl(pin.coverPhotoUrl, 'detail'),
            uploadedBy: 'Mess Owner',
            isCover: true,
            displayOrder: 0,
          },
        ]
      : [],
  };
}

export interface UiMessListing {
  id: string;
  name: string;
  city: string;
  locality: string;
  postedBy: string;
  postedByRole: 'MESS_OWNER';
  diet: string;
  dietType: Exclude<DietType, 'ALL'>;
  timings: string;
  dailyRate: number;
  tiffinRate: number;
  mealPlans?: string | null;
  menuHighlight: string;
  subscriptionDetails?: string | null;
  contactPhone?: string | null;
  approxLat?: number | null;
  approxLng?: number | null;
  rating: number;
  reviews: number;
  addedLabel: string;
  photos: UiListingPhoto[];
}

export function mapMessToUi(m: MessListing): UiMessListing {
  return {
    id: m.id,
    name: m.name,
    city: m.city,
    locality: m.locality,
    postedBy: 'Mess Owner',
    postedByRole: m.postedByRole,
    diet: mapDietToUi(m.dietType),
    dietType: m.dietType,
    timings: m.timings,
    dailyRate: m.dailyRate,
    tiffinRate: m.monthlyTiffinRate,
    mealPlans: m.mealPlans,
    menuHighlight: m.menuHighlight,
    subscriptionDetails: m.subscriptionDetails,
    contactPhone: m.contactPhone,
    approxLat: m.approxLat ?? null,
    approxLng: m.approxLng ?? null,
    rating: Number(m.avgRating || 0),
    reviews: m.reviewCount ?? 0,
    addedLabel: formatRelativeTime(m.createdAt),
    photos: (m.photos || []).map((p, idx) => ({
      id: p.id || `mp-${idx}`,
      label: p.label || `Meal ${idx + 1}`,
      url: getCloudinaryUrl(p.imageUrl, 'card'),
      detailUrl: getCloudinaryUrl(p.imageUrl, 'detail'),
      uploadedBy: 'Mess Owner',
      isCover: idx === 0,
      displayOrder: p.displayOrder ?? idx,
    })),
  };
}

export interface UiVisitRequest {
  id: string;
  listingId: string;
  title: string;
  locality: string;
  visitorUserId: string;
  visitorName: string;
  listerUserId: string;
  date: string;
  time: string;
  status: string;
  apiStatus: VisitRequest['status'];
  outcome: VisitRequest['outcome'];
  contactPhone?: string | null;
}

export function formatVisitStatusUi(status: VisitRequest['status']): string {
  switch (status) {
    case 'ACCEPTED':
      return 'Accepted';
    case 'CONFIRMED':
      return 'Confirmed';
    case 'RESCHEDULE_REQUESTED':
      return 'Reschedule Requested';
    case 'CANCELLED':
      return 'Cancelled';
    case 'COMPLETED':
      return 'Completed';
    case 'PENDING':
    default:
      return 'Pending';
  }
}

export function mapVisitToUi(v: VisitRequest): UiVisitRequest {
  return {
    id: v.id,
    listingId: v.listingId,
    title: v.propertyTitle,
    locality: v.locality,
    visitorUserId: v.visitorUserId,
    visitorName: v.visitorName,
    listerUserId: v.listerUserId,
    date: v.visitDate,
    time: v.visitTimeSlot,
    status: formatVisitStatusUi(v.status),
    apiStatus: v.status,
    outcome: v.outcome,
    contactPhone: v.contactPhone,
  };
}

export interface UiChatMessage {
  id: string;
  conversationId: string;
  senderUserId?: string | null;
  sender: 'user' | 'owner' | 'system';
  text: string;
  time: string;
  isRead: boolean;
  clientMessageId?: string | null;
  deliveryStatus?: 'sending' | 'failed' | 'sent';
  visitCard?: {
    id: string;
    role: 'incoming' | 'outgoing';
    visitorName: string;
    visitorUserId: string;
    listerUserId: string;
    propertyTitle: string;
    locality: string;
    date: string;
    time: string;
    status: string;
    apiStatus: VisitRequest['status'];
    outcome: VisitRequest['outcome'];
    contactPhone?: string | null;
  };
}

export function mapMessageToUi(m: Message, currentUserId?: string | null): UiChatMessage {
  const isSystem = m.senderType === 'SYSTEM';
  const isSelf = !isSystem && currentUserId && m.senderUserId === currentUserId;
  const vc = m.visitCard;

  return {
    id: m.id,
    conversationId: m.conversationId,
    senderUserId: m.senderUserId,
    sender: isSystem ? 'system' : isSelf ? 'user' : 'owner',
    text: m.body,
    time: formatRelativeTime(m.createdAt),
    isRead: m.isRead,
    clientMessageId: m.clientMessageId,
    visitCard: vc
      ? {
          id: vc.id,
          role: currentUserId && vc.listerUserId === currentUserId ? 'incoming' : 'outgoing',
          visitorName: vc.visitorName,
          visitorUserId: vc.visitorUserId,
          listerUserId: vc.listerUserId,
          propertyTitle: vc.propertyTitle,
          locality: vc.locality,
          date: vc.visitDate,
          time: vc.visitTimeSlot,
          status: formatVisitStatusUi(vc.status),
          apiStatus: vc.status,
          outcome: vc.outcome,
          contactPhone: vc.contactPhone,
        }
      : undefined,
  };
}

export interface UiConversation {
  id: string;
  listingId: string;
  ownerName: string;
  propertyTitle: string;
  locality: string;
  hasVisitRequest: boolean;
  visitStatus: string | null;
  unread: number;
  lastMessagePreview?: string | null;
  lastMessageAt: string;
  messages: UiChatMessage[];
}

export function mapConversationToUi(
  c: Conversation,
  existingMessages: UiChatMessage[] = []
): UiConversation {
  return {
    id: c.id,
    listingId: c.listingId,
    ownerName: c.counterpartName,
    propertyTitle: c.propertyTitle,
    locality: c.locality,
    hasVisitRequest: c.hasVisitRequest,
    visitStatus: c.visitStatus ? formatVisitStatusUi(c.visitStatus) : null,
    unread: c.unreadCount,
    lastMessagePreview: c.lastMessagePreview,
    lastMessageAt: c.lastMessageAt,
    messages: existingMessages,
  };
}

export interface UiNotification {
  id: string;
  audience: 'tenant' | 'lister';
  type: Notification['type'];
  title: string;
  body: string;
  time: string;
  unread: boolean;
  listingId?: string | null;
  chatId?: string | null;
  visitId?: string | null;
  createdAt: string;
}

export function mapNotificationToUi(n: Notification): UiNotification {
  return {
    id: n.id,
    audience: n.audience === 'LISTER' ? 'lister' : 'tenant',
    type: n.type,
    title: n.title,
    body: n.body,
    time: formatRelativeTime(n.createdAt),
    unread: !n.isRead,
    listingId: n.listingId,
    chatId: n.conversationId,
    visitId: n.visitId,
    createdAt: n.createdAt,
  };
}
