import { Star } from 'lucide-react';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createDefaultFilters } from '../lib/filterEngine';
import * as authApi from '../features/auth/api/authApi';
import * as roomApi from '../features/rooms/api/roomApi';
import * as messApi from '../features/mess/api/messApi';
import * as visitApi from '../features/visits/api/visitApi';
import * as inboxApi from '../features/inbox/api/inboxApi';
import * as notificationApi from '../features/notifications/api/notificationApi';
import * as reviewReportApi from '../features/reviews/api/reviewReportApi';
import { ApiError, setRateLimitedHandler, setUnauthenticatedHandler } from '../lib/graphqlClient';
import { fetchPlaceSuggestions, isWithinIndiaBounds, reverseGeocode } from '../lib/geo';
import { stompManager } from '../lib/stompClient';
import {
  clearAuthSession,
  generateUuid,
  getAccessToken,
  getStoredUser,
  persistAuthSession,
  persistStoredUser,
  subscribeAuthSync,
} from '../lib/tokenStorage';
import {
  buildGpsActiveLocation,
  distanceKm,
  locationStore,
  readCachedLocation,
  requestBrowserCoords,
  resolveGpsActiveLocation,
  saveCachedLocation,
  suggestionToActiveLocation,
} from './locationStore';
import {
  buildRoomFilterInput,
  mapCategoryToApi,
  mapConversationToUi,
  mapDietToApi,
  mapMapMessPinToUi,
  mapMapPinToUi,
  mapMessageToUi,
  mapMessToUi,
  mapNotificationToUi,
  mapRoomToUi,
  mapRoomTypeToApi,
  mapPreferredForToApi,
  mapFurnishingToApi,
  mapSortToApi,
  mapUserToUi,
  mapVisitToUi,
} from '../lib/mappers';

const api = {
  ...authApi,
  ...roomApi,
  ...messApi,
  ...visitApi,
  ...inboxApi,
  ...notificationApi,
  ...reviewReportApi,
};

export const AppStateContext = createContext(null);

const PATH_TO_SCREEN = {
  '/': 'landing',
  '/about': 'about',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/rooms': 'home',
  '/home': 'home',
  '/mess': 'mess',
  '/search': 'search',
  '/results': 'results',
  '/filter': 'filter',
  '/detail': 'detail',
  '/map': 'map',
  '/list-room': 'list-room',
  '/list-mess': 'list-mess',
  '/wishlist': 'wishlist',
  '/inbox': 'messages',
  '/messages': 'messages',
  '/chat': 'chat',
  '/notifications': 'notifications',
  '/alerts': 'notifications',
  '/profile': 'profile',
  '/auth': 'auth',
  '/login': 'auth',
  '/signin': 'auth',
};

const SCREEN_TO_PATH = {
  landing: '/',
  about: '/about',
  privacy: '/privacy',
  terms: '/terms',
  home: '/rooms',
  mess: '/mess',
  search: '/search',
  results: '/results',
  filter: '/filter',
  detail: '/detail',
  map: '/map',
  'list-room': '/list-room',
  'list-mess': '/list-mess',
  wishlist: '/wishlist',
  messages: '/inbox',
  chat: '/chat',
  notifications: '/notifications',
  profile: '/profile',
  auth: '/auth',
  '404': '/404',
};

function parseRouteFromLocation(pathname, search = '') {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search || '');
  const queryId = (params.get('id') || '').trim();
  const queryChatId = (params.get('chat') || '').trim();
  const queryText = (params.get('q') || '').trim();

  if (/^\/detail\/([^/]+)$/i.test(clean)) {
    const id = decodeURIComponent(clean.slice('/detail/'.length));
    return { screen: 'detail', detailId: id, chatId: '', query: '' };
  }
  if (/^\/(?:inbox|chat)\/([^/]+)$/i.test(clean)) {
    const id = decodeURIComponent(clean.replace(/^\/(?:inbox|chat)\//i, ''));
    return { screen: 'chat', detailId: '', chatId: id, query: '' };
  }

  const screen = PATH_TO_SCREEN[clean.toLowerCase()] || '404';
  return {
    screen,
    detailId: screen === 'detail' ? queryId : '',
    chatId: screen === 'chat' || screen === 'messages' ? queryChatId : '',
    query: screen === 'results' || screen === 'search' ? queryText : '',
  };
}

function buildUrlForScreen(screen, opts = {}) {
  const basePath = SCREEN_TO_PATH[screen];
  if (!basePath) return null;
  if (screen === 'detail' && opts.detailId) {
    return `${basePath}?id=${encodeURIComponent(opts.detailId)}`;
  }
  if ((screen === 'chat' || screen === 'messages') && opts.chatId) {
    return `${basePath}?chat=${encodeURIComponent(opts.chatId)}`;
  }
  if (screen === 'results' && opts.query) {
    return `${basePath}?q=${encodeURIComponent(opts.query)}`;
  }
  return basePath;
}

function getTomorrowIsoDate() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function createFreshListWizard(loc = null) {
  return {
    step: 1,
    isOwner: null,
    billFileName: '',
    electricityBillToken: null,
    billVerificationStatus: null,
    billPrivacyNote: '',
    photos: [],
    category: 'Rooms',
    city: loc?.city || '',
    locality: loc?.locality || '',
    district: loc?.district || loc?.city || '',
    nearCollege: '',
    landmarksText: '',
    title: '',
    pricingMode: 'PER_HEAD',
    price: 4800,
    totalMonthlyRent: 9600,
    securityDeposit: 0,
    brokerageCharge: 0,
    maintenanceCharge: 0,
    otherCharges: 0,
    maxOccupancy: 1,
    vacancy: 1,
    roomType: '1 RK',
    gender: 'Any',
    furnishing: 'Semi-Furnished',
    amenities: ['Wi-Fi', '24x7 Water'],
    houseRulesText: '',
    exactAddress: '',
    availableFrom: new Date().toISOString().slice(0, 10),
    minRentalMonths: '',
    approxLat: typeof loc?.lat === 'number' && Number.isFinite(loc.lat) ? loc.lat : null,
    approxLng: typeof loc?.lng === 'number' && Number.isFinite(loc.lng) ? loc.lng : null,
    idempotencyKey: generateUuid(),
    publishedListingId: null,
  };
}

export function createFreshAuthDraft() {
  return {
    fullName: '',
    phone: '',
    email: '',
    password: '',
    acceptedTerms: false,
    acceptedPrivacy: false,
  };
}

export function createFreshMessWizard(loc = null) {
  return {
    name: '',
    city: loc?.city || '',
    locality: loc?.locality || '',
    diet: 'Veg',
    timings: '12:00 PM - 3:00 PM · 7:30 PM - 10:00 PM',
    dailyRate: 85,
    tiffinRate: 2600,
    mealPlans: 'Lunch + Dinner monthly tiffin available',
    menuHighlight: '',
    subscriptionDetails: '',
    contactPhone: '',
    ownerConfirmed: false,
    approxLat: typeof loc?.lat === 'number' && Number.isFinite(loc.lat) ? loc.lat : null,
    approxLng: typeof loc?.lng === 'number' && Number.isFinite(loc.lng) ? loc.lng : null,
    photos: [],
    idempotencyKey: generateUuid(),
    publishedMessId: null,
  };
}

export function AppStateProvider({ children }) {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseRouteFromLocation(window.location.pathname, window.location.search)
      : { screen: 'landing', detailId: '', chatId: '', query: '' };

  const [activeScreen, setActiveScreen] = useState(initialRoute.screen);
  const historyRef = useRef([]);
  const [activeLocation, setActiveLocationState] = useState(() => readCachedLocation());
  const [locationStatus, setLocationStatus] = useState(() =>
    readCachedLocation() ? 'READY' : 'INITIALIZING'
  );
  const city = activeLocation?.city || activeLocation?.label || '';
  const locationLabel = activeLocation?.label || '';
  const [supportedCities, setSupportedCities] = useState([]);
  const [popularAreas, setPopularAreas] = useState([]);
  const [homeCategory, setHomeCategory] = useState('All');

  // Home & Discovery State
  const [homeFeedData, setHomeFeedData] = useState(() => {
    const cached = readCachedLocation();
    return {
      city: cached?.city || cached?.label || null,
      within3KmCount: 0,
      totalActiveCount: 0,
      exploreNearYou: [],
      popularListings: [],
      recentlyAdded: [],
    };
  });
  const [listings, setListings] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchTotalCount, setSearchTotalCount] = useState(0);
  const [searchHasMore, setSearchHasMore] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [myListings, setMyListings] = useState([]);
  const [myListingIds, setMyListingIds] = useState([]);
  const [myMessListings, setMyMessListings] = useState([]);

  // Mess State
  const [messes, setMesses] = useState([]);
  const [messDietFilter, setMessDietFilter] = useState('All');
  const [messSearchDraft, setMessSearchDraft] = useState('');
  const [messSearchQuery, setMessSearchQuery] = useState('');
  const [messDetailModal, setMessDetailModal] = useState(null);
  const [messWizard, setMessWizard] = useState(() => createFreshMessWizard(readCachedLocation()));

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(initialRoute.query || '');
  const [searchDraft, setSearchDraft] = useState(initialRoute.query || '');
  const [searchCoords, setSearchCoords] = useState(null);
  const [searchScope, setSearchScope] = useState(() => {
    if (initialRoute.query) return 'FREE_TEXT';
    const cached = readCachedLocation();
    return cached?.scope === 'DISTRICT' ? 'DISTRICT' : 'LOCALITY';
  });
  const [searchDistrict, setSearchDistrict] = useState(() => {
    if (initialRoute.query) return null;
    const cached = readCachedLocation();
    return cached?.district || cached?.city || null;
  });
  const [recentSearches, setRecentSearches] = useState([]);
  const [resultsCategory, setResultsCategory] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');
  const [filters, setFilters] = useState(createDefaultFilters);
  const [draftFilters, setDraftFilters] = useState(createDefaultFilters);

  // Detail & Map State
  const [detailId, setDetailId] = useState(initialRoute.detailId || '');
  const [detailData, setDetailData] = useState(null);
  const [detailMovingInCost, setDetailMovingInCost] = useState(null);
  const [detailReviews, setDetailReviews] = useState(null);
  const [detailSlide, setDetailSlide] = useState(0);
  const [mapLayerMode, setMapLayerMode] = useState('BOTH');
  const [mapDietType, setMapDietType] = useState('ALL');
  const [mapPins, setMapPins] = useState([]);
  const [mapMessPins, setMapMessPins] = useState([]);
  const [mapViewportBounds, setMapViewportBounds] = useState(null);
  const [mapCameraKey, setMapCameraKey] = useState(0);
  const [mapSelectedId, setMapSelectedId] = useState('');
  const [mapSelectedKind, setMapSelectedKind] = useState('ROOM');

  // Modals & Overlays State
  const [hoverPeek, setHoverPeek] = useState(null);
  const [ratingModal, setRatingModal] = useState(null);
  const [reportModal, setReportModal] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // null | 'city' | 'visit' | 'edit-profile' | 'delete-account' | 'notif-prefs' | 'edit-room' | 'edit-mess' | 'confirm-delete'
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [visitFollowupModal, setVisitFollowupModal] = useState(null);
  const [visitDate, setVisitDate] = useState(getTomorrowIsoDate);
  const [visitTime, setVisitTime] = useState('11:00 AM');
  const [listWizard, setListWizard] = useState(() => createFreshListWizard(readCachedLocation()));

  // Inbox, Visits & Notifications State
  const [inboxTab, setInboxTab] = useState('all');
  const [notifTab, setNotifTab] = useState('all');
  const [profileTab, setProfileTab] = useState('visits');
  const [activeChatId, setActiveChatId] = useState(initialRoute.chatId || '');
  const [stompConnected, setStompConnected] = useState(false);

  const [scheduledVisits, setScheduledVisits] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notifPreferences, setNotifPreferences] = useState({
    inquiryAlertsEnabled: true,
    listingChangeAlertsEnabled: true,
    newListingAlertsEnabled: false,
  });

  // UI Feedback & Auth State
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [pushPayload, setPushPayload] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(() => initialRoute.screen !== '404');
  const [loadProgress, setLoadProgress] = useState(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionProgress, setActionProgress] = useState(null);
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  // In-memory only so opening /privacy or /terms never erases typed sign-up fields
  // without ever persisting passwords to localStorage/sessionStorage.
  const [authDraft, setAuthDraft] = useState(createFreshAuthDraft);
  const [user, setUser] = useState(() => {
    const stored = getStoredUser();
    return stored ? mapUserToUi(stored) : null;
  });

  const activeScreenRef = useRef(activeScreen);
  activeScreenRef.current = activeScreen;
  const activeChatIdRef = useRef(activeChatId);
  activeChatIdRef.current = activeChatId;
  const conversationsRef = useRef(conversations);
  conversationsRef.current = conversations;
  const userRef = useRef(user);
  userRef.current = user;
  const cityRef = useRef(city);
  cityRef.current = city;
  const activeLocationRef = useRef(activeLocation);
  activeLocationRef.current = activeLocation;
  const searchCoordsRef = useRef(searchCoords);
  searchCoordsRef.current = searchCoords;
  const searchScopeRef = useRef(searchScope);
  searchScopeRef.current = searchScope;
  const searchDistrictRef = useRef(searchDistrict);
  searchDistrictRef.current = searchDistrict;
  const mapLayerModeRef = useRef(mapLayerMode);
  mapLayerModeRef.current = mapLayerMode;
  const mapDietTypeRef = useRef(mapDietType);
  mapDietTypeRef.current = mapDietType;
  const mapViewportBoundsRef = useRef(mapViewportBounds);
  mapViewportBoundsRef.current = mapViewportBounds;
  const messSearchQueryRef = useRef(messSearchQuery);
  messSearchQueryRef.current = messSearchQuery;
  const messDietFilterRef = useRef(messDietFilter);
  messDietFilterRef.current = messDietFilter;
  const homeCategoryRef = useRef(homeCategory);
  homeCategoryRef.current = homeCategory;
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const resultsCategoryRef = useRef(resultsCategory);
  resultsCategoryRef.current = resultsCategory;
  const sortByRef = useRef(sortBy);
  sortByRef.current = sortBy;
  const searchQueryRef = useRef(searchQuery);
  searchQueryRef.current = searchQuery;
  const listWizardRef = useRef(listWizard);
  listWizardRef.current = listWizard;
  const messWizardRef = useRef(messWizard);
  messWizardRef.current = messWizard;
  const ratingModalRef = useRef(ratingModal);
  ratingModalRef.current = ratingModal;
  const reportModalRef = useRef(reportModal);
  reportModalRef.current = reportModal;
  const detailDataRef = useRef(detailData);
  detailDataRef.current = detailData;
  const listingsRef = useRef(listings);
  listingsRef.current = listings;
  const myListingsRef = useRef(myListings);
  myListingsRef.current = myListings;
  const searchResultsRef = useRef(searchResults);
  searchResultsRef.current = searchResults;
  const wishlistItemsRef = useRef(wishlistItems);
  wishlistItemsRef.current = wishlistItems;
  const savedIdsRef = useRef(savedIds);
  savedIdsRef.current = savedIds;

  // Async loading, hydration, and error states (centralized)
  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(typeof window !== 'undefined' && getAccessToken())
  );
  const [homeLoading, setHomeLoading] = useState(true);
  const [homeHasLoaded, setHomeHasLoaded] = useState(false);
  const [homeError, setHomeError] = useState(null);
  const [areasLoading, setAreasLoading] = useState(true);
  const [areasHasLoaded, setAreasHasLoaded] = useState(false);
  const [areasError, setAreasError] = useState(null);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [citiesHasLoaded, setCitiesHasLoaded] = useState(false);
  const [citiesError, setCitiesError] = useState(null);
  const [messLoading, setMessLoading] = useState(true);
  const [messHasLoaded, setMessHasLoaded] = useState(false);
  const [messError, setMessError] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchLoadingMore, setSearchLoadingMore] = useState(false);
  const [searchHasLoaded, setSearchHasLoaded] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [detailReviewsLoading, setDetailReviewsLoading] = useState(false);
  const [detailReviewsError, setDetailReviewsError] = useState(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [mapHasLoaded, setMapHasLoaded] = useState(false);
  const [mapError, setMapError] = useState(null);
  const [authDataLoading, setAuthDataLoading] = useState(() =>
    Boolean(typeof window !== 'undefined' && getAccessToken())
  );
  const [authDataHasLoaded, setAuthDataHasLoaded] = useState(false);
  const [wishlistError, setWishlistError] = useState(null);
  const [myListingsError, setMyListingsError] = useState(null);
  const [visitsError, setVisitsError] = useState(null);
  const [inboxError, setInboxError] = useState(null);
  const [notificationsError, setNotificationsError] = useState(null);
  const [chatMessagesLoadingId, setChatMessagesLoadingId] = useState('');
  const [chatMessagesError, setChatMessagesError] = useState(null);

  const toastTimerRef = useRef(null);
  const pushTimerRef = useRef(null);
  const homeReqIdRef = useRef(0);
  const areasReqIdRef = useRef(0);
  const citiesReqIdRef = useRef(0);
  const messReqIdRef = useRef(0);
  const searchReqIdRef = useRef(0);
  const detailReqIdRef = useRef(0);
  const mapReqIdRef = useRef(0);
  const authDataReqIdRef = useRef(0);
  const chatReqIdRef = useRef(0);
  const searchAbortRef = useRef(null);
  const mapAbortRef = useRef(null);
  const detailIdRef = useRef(detailId);
  detailIdRef.current = detailId;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      searchAbortRef.current?.abort();
      mapAbortRef.current?.abort();
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2800);
  }, []);

  const triggerPushNotification = useCallback((payload) => {
    setPushPayload(payload);
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(() => {
      setPushPayload(null);
    }, 5500);
  }, []);

  const dismissPush = useCallback(() => {
    setPushPayload(null);
  }, []);

  const applyActiveLocation = useCallback((nextLoc, { bumpCamera = true } = {}) => {
    setActiveLocationState(nextLoc);
    if (nextLoc) {
      saveCachedLocation(nextLoc);
      locationStore.setActiveLocation(nextLoc, 'READY');
      setLocationStatus('READY');
      if (bumpCamera) setMapCameraKey((k) => k + 1);
    } else {
      locationStore.setActiveLocation(null, 'NEEDS_LOCATION');
      setLocationStatus('NEEDS_LOCATION');
    }
  }, []);

  const setCity = useCallback(
    async (nextCity) => {
      const clean = String(nextCity || '').trim();
      if (!clean) return;
      const existing = activeLocationRef.current;
      try {
        const matches = await fetchPlaceSuggestions({
          query: clean,
          nearLat: existing?.lat ?? null,
          nearLng: existing?.lng ?? null,
          limit: 1,
        });
        if (matches[0]) {
          const nextLoc = suggestionToActiveLocation(matches[0]);
          applyActiveLocation({
            ...nextLoc,
            district: nextLoc.district || clean,
          });
          return;
        }
      } catch {
        // Ignore if suggestions fail; fall back cleanly below
      }
      if (existing && Number.isFinite(existing.lat) && Number.isFinite(existing.lng)) {
        applyActiveLocation({
          ...existing,
          label: clean,
          locality: null,
          city: clean,
          district: clean,
          mode: 'SEARCHED',
          scope: 'DISTRICT',
          updatedAt: Date.now(),
        });
      }
    },
    [applyActiveLocation]
  );

  const selectPlaceSuggestion = useCallback(
    (suggestion, { bumpCamera = true } = {}) => {
      if (!suggestion || !isWithinIndiaBounds(Number(suggestion.lat), Number(suggestion.lng))) {
        return null;
      }
      const nextLoc = suggestionToActiveLocation(suggestion);
      applyActiveLocation(nextLoc, { bumpCamera });
      return nextLoc;
    },
    [applyActiveLocation]
  );

  const detectCurrentLocation = useCallback(async () => {
    const loc = await resolveGpsActiveLocation();
    applyActiveLocation(loc, { bumpCamera: true });
    return loc;
  }, [applyActiveLocation]);

  const runWithLoader = useCallback(async (taskFn, minMs = 350) => {
    setActionProgress(0.25);
    setIsActionLoading(true);
    try {
      const [result] = await Promise.all([
        Promise.resolve().then(() => (taskFn ? taskFn() : null)),
        new Promise((resolve) => setTimeout(resolve, minMs)),
      ]);
      setActionProgress(1);
      return result;
    } finally {
      setActionProgress(1);
      setIsActionLoading(false);
    }
  }, []);

  const navigateTo = useCallback((screen, opts = {}) => {
    if (!opts.replace && activeScreenRef.current !== screen) {
      const nextHist = [...historyRef.current, activeScreenRef.current];
      historyRef.current = nextHist.length > 14 ? nextHist.slice(nextHist.length - 14) : nextHist;
    }
    if (screen === 'filter') {
      const curFilters = filtersRef.current;
      setDraftFilters({
        ...curFilters,
        roomTypes: [...curFilters.roomTypes],
        furnishing: [...curFilters.furnishing],
        amenities: [...curFilters.amenities],
      });
    }
    if (screen === 'search') {
      setSearchDraft(searchQueryRef.current);
    }
    if (screen === 'list-room') {
      const curWizard = listWizardRef.current;
      if (curWizard.publishedListingId) {
        setListWizard(createFreshListWizard(activeLocationRef.current));
      } else if (curWizard.approxLat == null && activeLocationRef.current) {
        setListWizard((prev) => ({
          ...prev,
          city: prev.city || activeLocationRef.current.city || '',
          locality: prev.locality || activeLocationRef.current.locality || '',
          district:
            prev.district ||
            activeLocationRef.current.district ||
            activeLocationRef.current.city ||
            '',
          approxLat: activeLocationRef.current.lat,
          approxLng: activeLocationRef.current.lng,
        }));
      }
    }
    if (screen === 'list-mess') {
      const curMessWizard = messWizardRef.current;
      if (curMessWizard.publishedMessId) {
        setMessWizard(createFreshMessWizard(activeLocationRef.current));
      } else if (curMessWizard.approxLat == null && activeLocationRef.current) {
        setMessWizard((prev) => ({
          ...prev,
          city: prev.city || activeLocationRef.current.city || '',
          locality: prev.locality || activeLocationRef.current.locality || '',
          approxLat: activeLocationRef.current.lat,
          approxLng: activeLocationRef.current.lng,
        }));
      }
    }
    setActiveScreen(screen);
    if (typeof window !== 'undefined') {
      const nextUrl = buildUrlForScreen(screen, opts);
      const curUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl && curUrl !== nextUrl) {
        if (opts.replace) {
          window.history.replaceState({}, '', nextUrl);
        } else {
          window.history.pushState({}, '', nextUrl);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateBack = useCallback(() => {
    const stack = historyRef.current;
    const target = stack.length > 0 ? stack.pop() || 'home' : 'home';
    setActiveScreen(target);
    if (typeof window !== 'undefined') {
      const nextUrl =
        target === 'detail' && detailIdRef.current
          ? buildUrlForScreen('detail', { detailId: detailIdRef.current })
          : target === 'chat' && activeChatIdRef.current
            ? buildUrlForScreen('chat', { chatId: activeChatIdRef.current })
            : SCREEN_TO_PATH[target] || '/rooms';
      const curUrl = `${window.location.pathname}${window.location.search}`;
      if (curUrl !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openAuth = useCallback((mode = 'signin') => {
    setAuthMode(mode);
    if (activeScreenRef.current !== 'auth') {
      const nextHist = [...historyRef.current, activeScreenRef.current];
      historyRef.current = nextHist.length > 14 ? nextHist.slice(nextHist.length - 14) : nextHist;
    }
    setActiveScreen('auth');
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/auth') {
        window.history.pushState({}, '', '/auth');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const requireAuth = useCallback(
    (actionLabel) => {
      if (userRef.current && getAccessToken()) {
        if (!userRef.current.emailVerified) {
          showToast('Please verify your email address to continue.');
          openAuth('verify-email');
          return false;
        }
        return true;
      }
      showToast(actionLabel ? `Please sign in to ${actionLabel}` : 'Please sign in to continue');
      openAuth('signin');
      return false;
    },
    [openAuth, showToast]
  );

  // ============================================================================
  // Data Refresh Helpers (Phase 3, 4, 5, 6)
  // ============================================================================

  const refreshHomeFeed = useCallback(async (targetLocOrCity, targetCategory) => {
    const reqId = ++homeReqIdRef.current;
    const locObj =
      targetLocOrCity && typeof targetLocOrCity === 'object'
        ? targetLocOrCity
        : activeLocationRef.current;
    const resolvedDistrict =
      locObj?.district?.trim() ||
      locObj?.city?.trim() ||
      (typeof targetLocOrCity === 'string' && targetLocOrCity.trim()
        ? targetLocOrCity.trim()
        : null);
    const cityStr = resolvedDistrict
      ? null
      : typeof targetLocOrCity === 'string' && targetLocOrCity.trim()
        ? targetLocOrCity.trim()
        : locObj?.city || null;
    const userLat = locObj && typeof locObj.lat === 'number' ? locObj.lat : null;
    const userLng = locObj && typeof locObj.lng === 'number' ? locObj.lng : null;

    if (!resolvedDistrict && !cityStr && (userLat == null || userLng == null)) {
      setHomeLoading(false);
      setHomeHasLoaded(true);
      setHomeError(null);
      setHomeFeedData({
        city: null,
        within3KmCount: 0,
        totalActiveCount: 0,
        exploreNearYou: [],
        popularListings: [],
        recentlyAdded: [],
      });
      setListings([]);
      return;
    }

    setHomeLoading(true);
    setHomeError(null);
    try {
      const feed = await api.fetchHomeFeed({
        city: cityStr,
        district: resolvedDistrict,
        userLat,
        userLng,
        radiusKm: null,
        category: mapCategoryToApi(targetCategory ?? 'All'),
      });
      if (reqId !== homeReqIdRef.current) return;
      const explore = (feed.exploreNearYou || []).map((r) => mapRoomToUi(r, 'card'));
      const popular = (feed.popularListings || []).map((r) => mapRoomToUi(r, 'card'));
      const recent = (feed.recentlyAdded || []).map((r) => mapRoomToUi(r, 'card'));

      setHomeFeedData({
        city: feed.city ?? resolvedDistrict ?? cityStr ?? locObj?.label ?? null,
        within3KmCount: feed.within3KmCount,
        totalActiveCount: feed.totalActiveCount,
        exploreNearYou: explore,
        popularListings: popular,
        recentlyAdded: recent,
      });

      const mergedMap = new Map();
      [...explore, ...popular, ...recent].forEach((item) => {
        if (!mergedMap.has(item.id)) mergedMap.set(item.id, item);
      });
      const merged = Array.from(mergedMap.values());
      setListings(merged);
      setHomeHasLoaded(true);

      // Sync savedIds from feed items if authenticated
      if (getAccessToken()) {
        setSavedIds((prev) => {
          const next = new Set(prev);
          merged.forEach((item) => {
            if (item.isSaved) next.add(item.id);
            else next.delete(item.id);
          });
          return next;
        });
      }
    } catch (err) {
      if (reqId !== homeReqIdRef.current) return;
      setHomeError(err instanceof Error ? err.message : 'Could not load rooms for your area.');
      setHomeHasLoaded(true);
    } finally {
      if (reqId === homeReqIdRef.current) {
        setHomeLoading(false);
      }
    }
  }, []);

  const refreshSupportedCities = useCallback(async () => {
    const reqId = ++citiesReqIdRef.current;
    setCitiesLoading(true);
    setCitiesError(null);
    try {
      const cities = await api.fetchSupportedCities();
      if (reqId !== citiesReqIdRef.current) return;
      if (Array.isArray(cities) && cities.length > 0) {
        setSupportedCities(cities);
      }
      setCitiesHasLoaded(true);
    } catch (err) {
      if (reqId !== citiesReqIdRef.current) return;
      setCitiesError(err instanceof Error ? err.message : 'Could not load supported cities.');
      setCitiesHasLoaded(true);
    } finally {
      if (reqId === citiesReqIdRef.current) {
        setCitiesLoading(false);
      }
    }
  }, []);

  const refreshPopularAreas = useCallback(async (targetLocOrDistrict) => {
    const locObj =
      targetLocOrDistrict && typeof targetLocOrDistrict === 'object'
        ? targetLocOrDistrict
        : activeLocationRef.current;
    const resolvedDistrict =
      (typeof targetLocOrDistrict === 'string' && targetLocOrDistrict.trim()) ||
      locObj?.district?.trim() ||
      locObj?.city?.trim() ||
      '';
    if (!resolvedDistrict) {
      setPopularAreas([]);
      setAreasLoading(false);
      setAreasHasLoaded(true);
      setAreasError(null);
      return;
    }
    const reqId = ++areasReqIdRef.current;
    setAreasLoading(true);
    setAreasError(null);
    try {
      const areas = await api.fetchPopularAreas({
        district: resolvedDistrict,
        city: locObj?.city || null,
      });
      if (reqId !== areasReqIdRef.current) return;
      if (Array.isArray(areas)) setPopularAreas(areas);
      setAreasHasLoaded(true);
    } catch (err) {
      if (reqId !== areasReqIdRef.current) return;
      setAreasError(err instanceof Error ? err.message : 'Could not load popular areas.');
      setAreasHasLoaded(true);
    } finally {
      if (reqId === areasReqIdRef.current) {
        setAreasLoading(false);
      }
    }
  }, []);

  const refreshMesses = useCallback(async (targetLocOrCity, queryText, dietLabel, coordOpts = null) => {
    const reqId = ++messReqIdRef.current;
    const cleanQuery = (queryText || '').trim();
    const locObj =
      targetLocOrCity && typeof targetLocOrCity === 'object'
        ? targetLocOrCity
        : activeLocationRef.current;

    const explicitScope = coordOpts?.scope ?? null;
    const hasExplicitCoords =
      typeof coordOpts?.lat === 'number' && typeof coordOpts?.lng === 'number';

    const searchLat = hasExplicitCoords ? coordOpts.lat : locObj?.lat ?? null;
    const searchLng = hasExplicitCoords ? coordOpts.lng : locObj?.lng ?? null;
    const hasCoords = typeof searchLat === 'number' && typeof searchLng === 'number';
    const effectiveScope =
      cleanQuery && !hasExplicitCoords
        ? 'FREE_TEXT'
        : explicitScope || locObj?.scope || (hasCoords ? 'LOCALITY' : 'FREE_TEXT');
    const resolvedDistrict =
      coordOpts?.district ??
      locObj?.district ??
      locObj?.city ??
      (typeof targetLocOrCity === 'string' && targetLocOrCity.trim()
        ? targetLocOrCity.trim()
        : null);

    if (!cleanQuery && !resolvedDistrict && !hasCoords) {
      setMessLoading(false);
      setMessHasLoaded(true);
      setMessError(null);
      setMesses([]);
      return;
    }

    setMessLoading(true);
    setMessError(null);
    try {
      let queryParams;
      if (effectiveScope === 'FREE_TEXT') {
        queryParams = {
          query: cleanQuery,
          dietType: mapDietToApi(dietLabel || 'All'),
        };
      } else if (effectiveScope === 'LOCALITY') {
        queryParams = {
          dietType: mapDietToApi(dietLabel || 'All'),
          searchLat: hasCoords ? searchLat : null,
          searchLng: hasCoords ? searchLng : null,
          radiusKm: coordOpts?.radiusKm ?? 20,
        };
      } else {
        queryParams = {
          district: resolvedDistrict,
          dietType: mapDietToApi(dietLabel || 'All'),
          searchLat: hasCoords ? searchLat : null,
          searchLng: hasCoords ? searchLng : null,
        };
      }

      const list = await api.searchMesses(queryParams);
      if (reqId !== messReqIdRef.current) return;
      setMesses(list.map(mapMessToUi));
      setMessHasLoaded(true);
    } catch (err) {
      if (reqId !== messReqIdRef.current) return;
      setMessError(err instanceof Error ? err.message : 'Could not load mess listings.');
      setMessHasLoaded(true);
    } finally {
      if (reqId === messReqIdRef.current) {
        setMessLoading(false);
      }
    }
  }, []);

  const refreshAuthenticatedData = useCallback(async () => {
    if (!getAccessToken()) return;
    const reqId = ++authDataReqIdRef.current;
    setAuthDataLoading(true);
    setWishlistError(null);
    setMyListingsError(null);
    setVisitsError(null);
    setInboxError(null);
    setNotificationsError(null);
    try {
      const [wishlistRes, myRoomRes, myMessRes, visitsRes, convsRes, notifsRes, recentRes] =
        await Promise.allSettled([
          api.fetchMyWishlist(),
          api.fetchMyListings(),
          api.fetchMyMessListings(),
          api.fetchMyScheduledVisits(),
          api.fetchInboxConversations('ALL'),
          api.fetchNotifications('ALL'),
          api.fetchRecentSearches(),
        ]);

      if (reqId !== authDataReqIdRef.current || !getAccessToken()) return;

      if (wishlistRes.status === 'fulfilled') {
        const mapped = wishlistRes.value.map((r) => mapRoomToUi(r, 'card'));
        setWishlistItems(mapped);
        setSavedIds(new Set(mapped.map((x) => x.id)));
      } else {
        setWishlistError('Could not load saved wishlist.');
      }
      if (myRoomRes.status === 'fulfilled') {
        const mapped = myRoomRes.value.map((r) => mapRoomToUi(r, 'card'));
        setMyListings(mapped);
        setMyListingIds(mapped.map((x) => x.id));
      } else {
        setMyListingsError('Could not load your room posts.');
      }
      if (myMessRes.status === 'fulfilled') {
        setMyMessListings(myMessRes.value.map(mapMessToUi));
      } else {
        setMyListingsError((prev) => prev || 'Could not load your mess posts.');
      }
      if (visitsRes.status === 'fulfilled') {
        setScheduledVisits(visitsRes.value.map(mapVisitToUi));
      } else {
        setVisitsError('Could not load scheduled visits.');
      }
      if (convsRes.status === 'fulfilled') {
        setConversations((prev) => {
          const prevMsgsById = new Map(prev.map((c) => [c.id, c.messages || []]));
          return convsRes.value.map((c) => mapConversationToUi(c, prevMsgsById.get(c.id) || []));
        });
      } else {
        setInboxError('Could not load your conversations.');
      }
      if (notifsRes.status === 'fulfilled') {
        setNotifications(notifsRes.value.map(mapNotificationToUi));
      } else {
        setNotificationsError('Could not load notifications.');
      }
      if (recentRes.status === 'fulfilled') {
        setRecentSearches(recentRes.value);
      }
      setAuthDataHasLoaded(true);
    } finally {
      if (reqId === authDataReqIdRef.current) {
        setAuthDataLoading(false);
      }
    }
  }, []);

  const handleLocalSessionClear = useCallback(
    (reason = 'LOGOUT', broadcast = true) => {
      stompManager.disconnect();
      clearAuthSession(reason, broadcast);
      authDataReqIdRef.current += 1;
      chatReqIdRef.current += 1;
      detailReqIdRef.current += 1;
      setUser(null);
      setIsAuthLoading(false);
      setSavedIds(new Set());
      setWishlistItems([]);
      setMyListings([]);
      setMyListingIds([]);
      setMyMessListings([]);
      setScheduledVisits([]);
      setConversations([]);
      setNotifications([]);
      setNotifPreferences({
        inquiryAlertsEnabled: true,
        listingChangeAlertsEnabled: true,
        newListingAlertsEnabled: false,
      });
      setRecentSearches([]);
      setActiveChatId('');
      setDetailId((cur) => cur);
      setDetailData(null);
      setDetailMovingInCost(null);
      setDetailReviews(null);
      setHoverPeek(null);
      setRatingModal(null);
      setReportModal(null);
      setActiveModal(null);
      setEditTarget(null);
      setDeleteTarget(null);
      setVisitFollowupModal(null);
      setMessDetailModal(null);
      setListWizard(createFreshListWizard(activeLocationRef.current));
      setMessWizard(createFreshMessWizard(activeLocationRef.current));
      setAuthDraft(createFreshAuthDraft());
      setListings((prev) => prev.map((item) => (item.isSaved ? { ...item, isSaved: false } : item)));
      setAuthDataLoading(false);
      setAuthDataHasLoaded(false);
      setWishlistError(null);
      setMyListingsError(null);
      setVisitsError(null);
      setInboxError(null);
      setNotificationsError(null);
      setChatMessagesLoadingId('');
      setChatMessagesError(null);
    },
    []
  );

  // Register global UNAUTHENTICATED and RATE_LIMITED handlers
  useEffect(() => {
    setUnauthenticatedHandler(() => {
      handleLocalSessionClear('LOGOUT', true);
      showToast('Session expired. Please sign in again.');
      openAuth('signin');
    });
    setRateLimitedHandler((err) => {
      showToast(err?.message || 'Too many requests. Please wait a moment and try again.');
    });
    return () => {
      setUnauthenticatedHandler(null);
      setRateLimitedHandler(null);
    };
  }, [handleLocalSessionClear, openAuth, showToast]);

  // Cross-tab auth sync (BroadcastChannel + storage event)
  useEffect(() => {
    return subscribeAuthSync((msg) => {
      if (msg.type === 'LOGOUT' || msg.type === 'ACCOUNT_DELETED') {
        handleLocalSessionClear(msg.type, false);
        if (msg.type === 'ACCOUNT_DELETED') {
          showToast('Account deleted across sessions');
        } else {
          showToast('Signed out');
        }
        openAuth('signin');
      } else if (msg.type === 'SESSION_UPDATED') {
        const stored = getStoredUser();
        if (stored) {
          const uiUser = mapUserToUi(stored);
          setUser(uiUser);
          if (uiUser.emailVerified) {
            stompManager.connect();
            refreshAuthenticatedData();
            if (activeScreenRef.current === 'auth') {
              navigateTo('home', { replace: true });
            }
          } else {
            setAuthDataLoading(false);
          }
        }
      }
    });
  }, [handleLocalSessionClear, navigateTo, openAuth, refreshAuthenticatedData, showToast]);

  // STOMP Live Callbacks (Phases 5 & 6)
  useEffect(() => {
    stompManager.setCallbacks({
      onConnectStateChange: (connected) => setStompConnected(connected),
      onReconnect: () => {
        refreshAuthenticatedData();
        if (activeChatIdRef.current) {
          const targetChatId = activeChatIdRef.current;
          api
            .fetchConversationMessages(targetChatId, 50)
            .then((msgs) => {
              const uid = userRef.current?.id;
              const mapped = msgs.map((m) => mapMessageToUi(m, uid));
              const serverClientIds = new Set(
                mapped.map((m) => m.clientMessageId).filter(Boolean)
              );
              const serverSentBodies = new Set(
                mapped.filter((m) => m.sender === 'user').map((m) => String(m.text || '').trim())
              );
              let retryQueue = [];
              setConversations((prev) =>
                prev.map((c) => {
                  if (c.id !== targetChatId) return c;
                  const pendingFailed = (c.messages || []).filter(
                    (m) =>
                      m.deliveryStatus === 'failed' &&
                      m.clientMessageId &&
                      !serverClientIds.has(m.clientMessageId) &&
                      !serverSentBodies.has(String(m.text || '').trim())
                  );
                  retryQueue = pendingFailed;
                  const retried = pendingFailed.map((m) => ({
                    ...m,
                    time: 'Sending…',
                    deliveryStatus: 'sending',
                  }));
                  return { ...c, messages: [...mapped, ...retried] };
                })
              );
              retryQueue.forEach((m) => {
                if (!m.clientMessageId) return;
                const sent = stompManager.sendChatMessage({
                  conversationId: targetChatId,
                  body: m.text,
                  clientMessageId: m.clientMessageId,
                });
                if (!sent) {
                  setConversations((prev) =>
                    prev.map((c) =>
                      c.id !== targetChatId
                        ? c
                        : {
                            ...c,
                            messages: (c.messages || []).map((msg) =>
                              msg.clientMessageId === m.clientMessageId
                                ? { ...msg, time: 'Not sent', deliveryStatus: 'failed' }
                                : msg
                            ),
                          }
                    )
                  );
                }
              });
            })
            .catch(() => {});
        }
      },
      onAuthFailure: () => {
        handleLocalSessionClear('LOGOUT', true);
        showToast('Session expired. Please sign in again.');
        openAuth('signin');
      },
      onError: (err) => {
        showToast(err.message || 'Real-time chat error');
      },
      onMessage: (rawMsg) => {
        const uid = userRef.current?.id;
        const uiMsg = mapMessageToUi(rawMsg, uid);
        const isFocused =
          (activeScreenRef.current === 'chat' || activeScreenRef.current === 'messages') &&
          activeChatIdRef.current === rawMsg.conversationId;

        setConversations((prev) => {
          const exists = prev.some((c) => c.id === rawMsg.conversationId);
          if (!exists) {
            api
              .fetchInboxConversations('ALL')
              .then((convs) => {
                setConversations(convs.map((c) => mapConversationToUi(c, c.id === rawMsg.conversationId ? [uiMsg] : [])));
              })
              .catch(() => {});
            return prev;
          }
          const updated = prev.map((c) => {
            if (c.id !== rawMsg.conversationId) return c;
            const filteredMsgs = (c.messages || []).filter(
              (m) =>
                m.id !== uiMsg.id &&
                (!uiMsg.clientMessageId || m.clientMessageId !== uiMsg.clientMessageId)
            );
            const nextMsgs = [...filteredMsgs, uiMsg];
            return {
              ...c,
              hasVisitRequest: c.hasVisitRequest || Boolean(uiMsg.visitCard),
              visitStatus: uiMsg.visitCard ? uiMsg.visitCard.status : c.visitStatus,
              lastMessagePreview: uiMsg.text,
              lastMessageAt: rawMsg.createdAt,
              unread: isFocused ? 0 : (c.unread || 0) + (uiMsg.sender === 'user' ? 0 : 1),
              messages: nextMsgs,
            };
          });
          const target = updated.find((c) => c.id === rawMsg.conversationId);
          return target ? [target, ...updated.filter((c) => c.id !== rawMsg.conversationId)] : updated;
        });

        if (isFocused && uiMsg.sender !== 'user') {
          stompManager.sendChatRead({ conversationId: rawMsg.conversationId, upToMessageId: null });
        }

        if (uiMsg.visitCard) {
          const mappedCard = mapVisitToUi(rawMsg.visitCard);
          setScheduledVisits((prev) => {
            const exists = prev.some((v) => v.id === mappedCard.id);
            return exists
              ? prev.map((v) => (v.id === mappedCard.id ? { ...v, ...mappedCard } : v))
              : [mappedCard, ...prev];
          });
          api
            .fetchMyScheduledVisits()
            .then((v) => setScheduledVisits(v.map(mapVisitToUi)))
            .catch(() => {});
          const openId = detailIdRef.current;
          const visitListingId = rawMsg.visitCard?.listingId;
          if (openId && (!visitListingId || openId === visitListingId)) {
            api
              .fetchRoomDetail(openId)
              .then((res) => {
                const uiRoom = mapRoomToUi(res.listing, 'detail');
                setDetailData(uiRoom);
                setDetailMovingInCost(res.movingInCost);
              })
              .catch(() => {});
          }
          if (uiMsg.visitCard.apiStatus === 'COMPLETED') {
            refreshHomeFeed(activeLocationRef.current || cityRef.current, homeCategoryRef.current);
            api
              .fetchMyListings()
              .then((l) => setMyListings(l.map((r) => mapRoomToUi(r, 'card'))))
              .catch(() => {});
          }
        }
      },
      onReadReceipt: (receipt) => {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== receipt.conversationId) return c;
            return {
              ...c,
              messages: (c.messages || []).map((m) =>
                m.sender === 'user' ? { ...m, isRead: true } : m
              ),
            };
          })
        );
      },
      onNotification: (rawNotif) => {
        const uiNotif = mapNotificationToUi(rawNotif);
        setNotifications((prev) => {
          if (prev.some((n) => n.id === uiNotif.id)) return prev;
          return [uiNotif, ...prev];
        });

        if (rawNotif.type === 'VISIT_CONFIRMED' || rawNotif.type === 'VISIT_RESPONSE') {
          api
            .fetchMyScheduledVisits()
            .then((v) => setScheduledVisits(v.map(mapVisitToUi)))
            .catch(() => {});
          const openId = detailIdRef.current;
          if (openId && (!rawNotif.listingId || openId === rawNotif.listingId)) {
            api
              .fetchRoomDetail(openId)
              .then((res) => {
                setDetailData(mapRoomToUi(res.listing, 'detail'));
                setDetailMovingInCost(res.movingInCost);
              })
              .catch(() => {});
          }
          if (rawNotif.conversationId && activeChatIdRef.current === rawNotif.conversationId) {
            api
              .fetchConversationMessages(rawNotif.conversationId, 50)
              .then((msgs) => {
                const mapped = msgs.map((m) => mapMessageToUi(m, userRef.current?.id));
                setConversations((prev) =>
                  prev.map((c) =>
                    c.id === rawNotif.conversationId ? { ...c, messages: mapped } : c
                  )
                );
              })
              .catch(() => {});
          }
        }

        if (rawNotif.type === 'VISIT_FOLLOWUP' && rawNotif.visitId) {
          setVisitFollowupModal({
            visitId: rawNotif.visitId,
            listingId: rawNotif.listingId,
            title: rawNotif.title,
            body: rawNotif.body,
          });
          return;
        }

        // Suppress NEW_MESSAGE banner if user is currently viewing that conversation
        const isViewingSameChat =
          rawNotif.type === 'NEW_MESSAGE' &&
          rawNotif.conversationId &&
          activeChatIdRef.current === rawNotif.conversationId &&
          (activeScreenRef.current === 'chat' || activeScreenRef.current === 'messages');

        if (!isViewingSameChat) {
          triggerPushNotification({
            badge: rawNotif.audience === 'LISTER' ? 'Lister Alert' : 'RoomMitra Alert',
            title: rawNotif.title,
            body: rawNotif.body,
            chatId: rawNotif.conversationId,
            listingId: rawNotif.listingId,
            visitId: rawNotif.visitId,
            type: rawNotif.type,
          });
        }
      },
    });
  }, [handleLocalSessionClear, openAuth, refreshAuthenticatedData, refreshHomeFeed, showToast, triggerPushNotification]);

  // App Boot: verify `me`, load supportedCities, and run Location-First boot (Zero Default City)
  useEffect(() => {
    let cancelled = false;

    async function boot() {
      try {
        setLoadProgress(0.2);

        const cachedLoc = readCachedLocation();
        const token = getAccessToken();

        // 1. Validate stored JWT FIRST before launching authenticated user queries
        const authTask = (async () => {
          if (!token) {
            if (!cancelled) {
              setIsAuthLoading(false);
            }
            return false;
          }
          setIsAuthLoading(true);
          try {
            const me = await api.fetchMe(true);
            if (!cancelled) {
              const uiUser = mapUserToUi(me);
              setUser(uiUser);
              persistStoredUser(me);
              if (uiUser.emailVerified) {
                stompManager.connect();
              }
              return uiUser.emailVerified;
            }
            return false;
          } catch (err) {
            if (
              !cancelled &&
              err instanceof ApiError &&
              (err.errorCode === 'UNAUTHENTICATED' || err.errorCode === 'NOT_FOUND')
            ) {
              handleLocalSessionClear('LOGOUT', false);
            }
            return false;
          } finally {
            if (!cancelled) {
              setIsAuthLoading(false);
            }
          }
        })();

        const authAndPrivateDataTask = (async () => {
          const isAuthenticated = await authTask;
          if (isAuthenticated && !cancelled) {
            await refreshAuthenticatedData();
          } else if (!cancelled) {
            setAuthDataLoading(false);
          }
        })();

        const initialDetailTask =
          initialRoute.screen === 'detail' && initialRoute.detailId
            ? (async () => {
                setDetailLoading(true);
                setDetailReviewsLoading(true);
                const [detailRes, reviewsRes] = await Promise.allSettled([
                  api.fetchRoomDetail(initialRoute.detailId),
                  api.fetchRoomReviews(initialRoute.detailId),
                ]);
                if (cancelled) return;
                if (detailRes.status === 'fulfilled') {
                  const uiRoom = mapRoomToUi(detailRes.value.listing, 'detail');
                  setDetailData(uiRoom);
                  setDetailMovingInCost(detailRes.value.movingInCost);
                  setListings((prev) =>
                    prev.some((x) => x.id === uiRoom.id)
                      ? prev.map((x) => (x.id === uiRoom.id ? uiRoom : x))
                      : [uiRoom, ...prev]
                  );
                } else {
                  setDetailError('This room is unavailable or could not be loaded.');
                }
                if (reviewsRes.status === 'fulfilled') {
                  setDetailReviews(reviewsRes.value);
                } else {
                  setDetailReviewsError('Could not load reviews right now.');
                }
                setDetailLoading(false);
                setDetailReviewsLoading(false);
              })()
            : Promise.resolve();

        setLoadProgress(0.5);

        if (cachedLoc) {
          // Returning user: paint cached location immediately (zero GPS wait)
          setLocationStatus('READY');
          locationStore.setActiveLocation(cachedLoc, 'READY');
          await Promise.allSettled([
            authAndPrivateDataTask,
            initialDetailTask,
            refreshSupportedCities(),
            refreshHomeFeed(cachedLoc, 'All'),
            refreshPopularAreas(cachedLoc),
            refreshMesses(cachedLoc, null, 'All'),
          ]);

          // Silent background GPS refresh when cached mode === 'GPS' (only update if moved > 2 km)
          if (cachedLoc.mode === 'GPS' && !cancelled) {
            requestBrowserCoords(8000)
              .then(async (coords) => {
                if (cancelled) return;
                if (distanceKm(cachedLoc.lat, cachedLoc.lng, coords.lat, coords.lng) > 2) {
                  let resolved = null;
                  try {
                    resolved = await reverseGeocode(coords.lat, coords.lng);
                  } catch {
                    // ignore reverseGeocode error
                  }
                  if (cancelled) return;
                  const nextLoc = buildGpsActiveLocation(coords, resolved);
                  applyActiveLocation(nextLoc, { bumpCamera: true });
                }
              })
              .catch(() => {});
          }
        } else {
          // First visit: request GPS; if denied/unavailable/timed out, enter NEEDS_LOCATION (no default city)
          const gpsTask = (async () => {
            try {
              const gpsLoc = await resolveGpsActiveLocation();
              if (cancelled) return;
              applyActiveLocation(gpsLoc, { bumpCamera: true });
              await Promise.allSettled([
                refreshHomeFeed(gpsLoc, 'All'),
                refreshPopularAreas(gpsLoc),
                refreshMesses(gpsLoc, null, 'All'),
              ]);
            } catch {
              if (cancelled) return;
              applyActiveLocation(null, { bumpCamera: false });
              setHomeLoading(false);
              setHomeHasLoaded(true);
              setAreasLoading(false);
              setAreasHasLoaded(true);
              setMessLoading(false);
              setMessHasLoaded(true);
            }
          })();

          await Promise.allSettled([
            authAndPrivateDataTask,
            initialDetailTask,
            refreshSupportedCities(),
            gpsTask,
          ]);
        }

        setLoadProgress(0.95);
      } finally {
        if (!cancelled) {
          setIsAuthLoading(false);
          setLoadProgress(1);
          setIsInitialLoading(false);
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [
    applyActiveLocation,
    handleLocalSessionClear,
    refreshAuthenticatedData,
    refreshHomeFeed,
    refreshMesses,
    refreshPopularAreas,
    refreshSupportedCities,
  ]);

  // Refetch HomeFeed, PopularAreas & Messes when activeLocation changes (without re-fetching on category toggle)
  useEffect(() => {
    if (isInitialLoading) return;
    refreshHomeFeed(activeLocation, homeCategoryRef.current);
    refreshPopularAreas(activeLocation);
    refreshMesses(activeLocation, messSearchQueryRef.current, messDietFilterRef.current);
  }, [activeLocation]); // eslint-disable-line react-hooks/exhaustive-deps

  // Refetch HomeFeed only when category tab changes
  useEffect(() => {
    if (isInitialLoading) return;
    refreshHomeFeed(activeLocationRef.current, homeCategory);
  }, [homeCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  // Browser popstate listener (restores deep-link params & closes stale modals)
  useEffect(() => {
    const onPopState = () => {
      const nextRoute = parseRouteFromLocation(window.location.pathname, window.location.search);
      setHoverPeek(null);
      setRatingModal(null);
      setReportModal(null);
      setActiveModal(null);
      setEditTarget(null);
      setDeleteTarget(null);
      setVisitFollowupModal(null);
      setMessDetailModal(null);
      setActiveScreen(nextRoute.screen);
      if (nextRoute.screen === 'detail' && nextRoute.detailId && nextRoute.detailId !== detailIdRef.current) {
        setDetailId(nextRoute.detailId);
      }
      if ((nextRoute.screen === 'chat' || nextRoute.screen === 'messages') && nextRoute.chatId) {
        setActiveChatId(nextRoute.chatId);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // ============================================================================
  // Phase 3 — Search, Detail, Map & Wishlist Actions
  // ============================================================================

  const runRoomSearch = useCallback(
    async ({
      query = searchQueryRef.current,
      coords = searchCoordsRef.current,
      scope = searchScopeRef.current,
      district = searchDistrictRef.current,
      cat = resultsCategoryRef.current,
      activeFilters = filtersRef.current,
      sort = sortByRef.current,
      offset = 0,
    } = {}) => {
      const reqId = ++searchReqIdRef.current;
      searchAbortRef.current?.abort();
      const controller = new AbortController();
      searchAbortRef.current = controller;

      const isLoadMore = offset > 0;
      if (isLoadMore) {
        setSearchLoadingMore(true);
      } else {
        setSearchLoading(true);
      }
      setSearchError(null);
      try {
        const cleanQuery = (query || '').trim();
        const activeLoc = activeLocationRef.current;
        const effectiveScope = scope || (cleanQuery ? 'FREE_TEXT' : 'LOCALITY');
        const effectiveCoords =
          coords && typeof coords.lat === 'number' && typeof coords.lng === 'number'
            ? coords
            : effectiveScope !== 'FREE_TEXT' &&
                activeLoc &&
                typeof activeLoc.lat === 'number' &&
                typeof activeLoc.lng === 'number'
              ? { lat: activeLoc.lat, lng: activeLoc.lng, radiusKm: 20 }
              : null;

        const hasExplicitDistanceFilter =
          activeFilters.maxDistance && activeFilters.maxDistance !== 'Any';

        let resolvedDistrict = null;
        let resolvedQuery = null;
        let resolvedLat = null;
        let resolvedLng = null;
        let resolvedRadius = null;

        if (effectiveScope === 'FREE_TEXT') {
          resolvedQuery = cleanQuery || null;
        } else if (effectiveScope === 'DISTRICT') {
          resolvedDistrict = district || activeLoc?.district || activeLoc?.city || null;
          resolvedLat = effectiveCoords ? effectiveCoords.lat : null;
          resolvedLng = effectiveCoords ? effectiveCoords.lng : null;
          resolvedRadius = hasExplicitDistanceFilter ? Number(activeFilters.maxDistance) : null;
        } else {
          // LOCALITY / GPS: omit district for 20 km expanding search
          resolvedLat = effectiveCoords ? effectiveCoords.lat : null;
          resolvedLng = effectiveCoords ? effectiveCoords.lng : null;
          resolvedRadius = hasExplicitDistanceFilter
            ? Number(activeFilters.maxDistance)
            : effectiveCoords
              ? effectiveCoords.radiusKm ?? 20
              : null;
        }

        const input = {
          city: null,
          district: resolvedDistrict,
          query: resolvedQuery,
          searchLat: resolvedLat,
          searchLng: resolvedLng,
          radiusKm: resolvedRadius,
          category: mapCategoryToApi(cat),
          ...buildRoomFilterInput(activeFilters),
          sortBy: mapSortToApi(sort),
          limit: 20,
          offset,
        };

        const res = await api.searchRooms(input, controller.signal);
        if (reqId !== searchReqIdRef.current || controller.signal.aborted) return;
        const mapped = res.items.map((r) => mapRoomToUi(r, 'card'));
        setSearchTotalCount(res.totalCount);
        setSearchHasMore(res.hasMore);
        if (offset === 0) {
          setSearchResults(mapped);
        } else {
          setSearchResults((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            return [...prev, ...mapped.filter((m) => !seen.has(m.id))];
          });
        }
        setSearchHasLoaded(true);
        if (getAccessToken() && resolvedQuery) {
          api
            .fetchRecentSearches()
            .then((recent) => {
              if (getAccessToken()) setRecentSearches(recent);
            })
            .catch(() => {});
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (reqId !== searchReqIdRef.current) return;
        const msg = err instanceof Error ? err.message : 'Could not load rooms';
        setSearchError(msg);
        setSearchHasLoaded(true);
        showToast(msg);
      } finally {
        if (reqId === searchReqIdRef.current) {
          setSearchLoading(false);
          setSearchLoadingMore(false);
        }
      }
    },
    [showToast]
  );

  const executeSearch = useCallback(
    (rawQuery, presets = null) => {
      const clean = (rawQuery || '').trim();
      const activeLoc = activeLocationRef.current;
      const nextCat = (presets && presets.category) || 'All';
      setResultsCategory(nextCat);
      const nextFilters = presets
        ? {
            ...createDefaultFilters(),
            maxBudget: presets.maxBudget || 16000,
            verifiedOnly: Boolean(presets.verifiedOnly),
          }
        : filtersRef.current;
      if (presets) setFilters(nextFilters);

      if (clean) {
        setSearchQuery(clean);
        setSearchDraft(clean);
        setSearchCoords(null);
        setSearchScope('FREE_TEXT');
        setSearchDistrict(null);
        navigateTo('results', { query: clean });
        runRoomSearch({
          query: clean,
          coords: null,
          scope: 'FREE_TEXT',
          district: null,
          cat: nextCat,
          activeFilters: nextFilters,
          sort: sortByRef.current,
          offset: 0,
        });
        return;
      }

      if (activeLoc && activeLoc.scope === 'DISTRICT') {
        const dist = activeLoc.district || activeLoc.city || activeLoc.label || null;
        const coords = { lat: activeLoc.lat, lng: activeLoc.lng };
        setSearchQuery(dist || '');
        setSearchDraft(dist || '');
        setSearchCoords(coords);
        setSearchScope('DISTRICT');
        setSearchDistrict(dist);
        navigateTo('results');
        runRoomSearch({
          query: '',
          coords,
          scope: 'DISTRICT',
          district: dist,
          cat: nextCat,
          activeFilters: nextFilters,
          sort: sortByRef.current,
          offset: 0,
        });
        return;
      }

      const dist = activeLoc?.district || activeLoc?.city || null;
      const coords =
        activeLoc && typeof activeLoc.lat === 'number' && typeof activeLoc.lng === 'number'
          ? { lat: activeLoc.lat, lng: activeLoc.lng, radiusKm: 20 }
          : null;
      const scope = coords ? 'LOCALITY' : 'FREE_TEXT';
      setSearchQuery('');
      setSearchDraft('');
      setSearchCoords(coords);
      setSearchScope(scope);
      setSearchDistrict(dist);
      navigateTo('results');
      runRoomSearch({
        query: '',
        coords,
        scope,
        district: dist,
        cat: nextCat,
        activeFilters: nextFilters,
        sort: sortByRef.current,
        offset: 0,
      });
    },
    [navigateTo, runRoomSearch]
  );

  const executePlaceSearch = useCallback(
    (suggestion, presets = null) => {
      if (!suggestion) return;
      const loc = selectPlaceSuggestion(suggestion, { bumpCamera: true });
      const isDistrict = suggestion.resultType === 'DISTRICT';
      const resolvedDistrict =
        suggestion.district?.trim() ||
        suggestion.city?.trim() ||
        loc?.district ||
        (isDistrict ? suggestion.title.trim() : null);
      const nextScope = isDistrict ? 'DISTRICT' : 'LOCALITY';
      const label = suggestion.title || loc?.label || '';
      const coords = isDistrict
        ? { lat: suggestion.lat, lng: suggestion.lng }
        : { lat: suggestion.lat, lng: suggestion.lng, radiusKm: 20 };
      setSearchQuery(label);
      setSearchDraft(label);
      setSearchCoords(coords);
      setSearchScope(nextScope);
      setSearchDistrict(resolvedDistrict);
      const nextCat = (presets && presets.category) || 'All';
      setResultsCategory(nextCat);
      const nextFilters = presets
        ? {
            ...createDefaultFilters(),
            maxBudget: presets.maxBudget || 16000,
            verifiedOnly: Boolean(presets.verifiedOnly),
          }
        : filtersRef.current;
      if (presets) setFilters(nextFilters);
      navigateTo('results');
      runRoomSearch({
        query: '',
        coords,
        scope: nextScope,
        district: resolvedDistrict,
        cat: nextCat,
        activeFilters: nextFilters,
        sort: sortByRef.current,
        offset: 0,
      });
    },
    [navigateTo, runRoomSearch, selectPlaceSuggestion]
  );

  const expandSearchToDistrict = useCallback(
    (districtName) => {
      const dist = String(districtName || searchDistrictRef.current || '').trim();
      if (!dist) return;
      const activeLoc = activeLocationRef.current;
      const coords = searchCoordsRef.current
        ? { lat: searchCoordsRef.current.lat, lng: searchCoordsRef.current.lng }
        : activeLoc
          ? { lat: activeLoc.lat, lng: activeLoc.lng }
          : null;
      setSearchScope('DISTRICT');
      setSearchDistrict(dist);
      setSearchQuery(dist);
      setSearchDraft(dist);
      setSearchCoords(coords);
      runRoomSearch({
        query: '',
        coords,
        scope: 'DISTRICT',
        district: dist,
        cat: resultsCategoryRef.current,
        activeFilters: filtersRef.current,
        sort: sortByRef.current,
        offset: 0,
      });
    },
    [runRoomSearch]
  );

  const openDetail = useCallback(
    async (id) => {
      if (!id || id === 'preview-card') return;
      const reqId = ++detailReqIdRef.current;
      const isDifferentRoom = detailIdRef.current !== id;
      setDetailId(id);
      setDetailSlide(0);
      setHoverPeek(null);
      if (isDifferentRoom) {
        setDetailData(null);
        setDetailMovingInCost(null);
        setDetailReviews(null);
      }
      setDetailLoading(true);
      setDetailError(null);
      setDetailReviewsLoading(true);
      setDetailReviewsError(null);
      navigateTo('detail', { detailId: id });
      try {
        const [detailRes, reviewsRes] = await Promise.allSettled([
          api.fetchRoomDetail(id),
          api.fetchRoomReviews(id),
        ]);
        if (reqId !== detailReqIdRef.current) return;
        if (detailRes.status === 'fulfilled') {
          const uiRoom = mapRoomToUi(detailRes.value.listing, 'detail');
          setDetailData(uiRoom);
          setDetailMovingInCost(detailRes.value.movingInCost);
          setListings((prev) =>
            prev.some((x) => x.id === uiRoom.id)
              ? prev.map((x) => (x.id === uiRoom.id ? uiRoom : x))
              : [uiRoom, ...prev]
          );
        } else {
          setDetailError('This room is unavailable or could not be loaded.');
          showToast('Room is unavailable');
        }
        if (reviewsRes.status === 'fulfilled') {
          setDetailReviews(reviewsRes.value);
        } else {
          setDetailReviewsError('Could not load reviews right now.');
        }
      } catch {
        if (reqId !== detailReqIdRef.current) return;
        setDetailError('Failed to load room details. Please try again.');
        showToast('Failed to load room details');
      } finally {
        if (reqId === detailReqIdRef.current) {
          setDetailLoading(false);
          setDetailReviewsLoading(false);
        }
      }
    },
    [navigateTo, showToast]
  );

  const refreshViewportMap = useCallback(
    async (
      bounds = mapViewportBoundsRef.current,
      layerMode = mapLayerModeRef.current,
      dietType = mapDietTypeRef.current
    ) => {
      if (!bounds) return;
      const reqId = ++mapReqIdRef.current;
      mapAbortRef.current?.abort();
      const controller = new AbortController();
      mapAbortRef.current = controller;

      setMapViewportBounds(bounds);
      setMapLoading(true);
      setMapError(null);
      try {
        const wantRooms = layerMode === 'ROOMS' || layerMode === 'BOTH';
        const wantMesses = layerMode === 'MESSES' || layerMode === 'BOTH';
        const roomFilterInput = buildRoomFilterInput(filtersRef.current);
        const hasAnyFilter =
          roomFilterInput.maxMonthlyRent != null ||
          roomFilterInput.maxSecurityDeposit != null ||
          roomFilterInput.maxBrokerage != null ||
          roomFilterInput.roomTypes != null ||
          roomFilterInput.preferredFor != null ||
          roomFilterInput.furnishing != null ||
          roomFilterInput.amenities != null ||
          roomFilterInput.verifiedOnly != null;

        const [roomsRes, messesRes] = await Promise.allSettled([
          wantRooms
            ? api.fetchMapRooms({
                city: cityRef.current || null,
                district: activeLocationRef.current?.district || null,
                bounds,
                filters: hasAnyFilter ? roomFilterInput : null,
                signal: controller.signal,
              })
            : Promise.resolve([]),
          wantMesses
            ? api.fetchMapMesses(bounds, dietType || 'ALL', controller.signal)
            : Promise.resolve([]),
        ]);

        if (reqId !== mapReqIdRef.current || controller.signal.aborted) return;

        const nextRooms =
          roomsRes.status === 'fulfilled' ? roomsRes.value.map(mapMapPinToUi) : [];
        const nextMesses =
          messesRes.status === 'fulfilled' ? messesRes.value.map(mapMapMessPinToUi) : [];

        if (roomsRes.status === 'rejected' && messesRes.status === 'rejected') {
          const allAborted =
            roomsRes.reason?.name === 'AbortError' && messesRes.reason?.name === 'AbortError';
          if (!allAborted) {
            setMapError('Could not load map listings for this area.');
          }
        }

        if (wantRooms) setMapPins(nextRooms);
        else setMapPins([]);

        if (wantMesses) setMapMessPins(nextMesses);
        else setMapMessPins([]);

        setMapHasLoaded(true);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (reqId !== mapReqIdRef.current) return;
        setMapError(err instanceof Error ? err.message : 'Could not load map listings.');
        setMapHasLoaded(true);
      } finally {
        if (reqId === mapReqIdRef.current) {
          setMapLoading(false);
        }
      }
    },
    []
  );

  const toggleSave = useCallback(
    async (id) => {
      if (!id || id === 'preview-card') return;
      if (!requireAuth('save rooms to your Wishlist')) return;

      const wasSaved = savedIdsRef.current.has(id);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(id);
        else next.add(id);
        return next;
      });

      try {
        const res = await api.toggleWishlist(id);
        if (!getAccessToken()) return;
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (res.isSaved) next.add(id);
          else next.delete(id);
          return next;
        });
        showToast(res.isSaved ? 'Saved to Wishlist' : 'Removed from Wishlist');
        api
          .fetchMyWishlist()
          .then((w) => {
            if (getAccessToken()) {
              setWishlistItems(w.map((r) => mapRoomToUi(r, 'card')));
            }
          })
          .catch(() => {});
      } catch (err) {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(id);
          else next.delete(id);
          return next;
        });
        showToast(err instanceof Error ? err.message : 'Could not update wishlist');
      }
    },
    [requireAuth, showToast]
  );

  // ============================================================================
  // Phase 6 — Reviews & Reporting
  // ============================================================================

  const openRating = useCallback(
    (id, targetType = 'ROOM') => {
      if (!id || id === 'preview-card') return;
      if (!requireAuth('write a review')) return;
      if (targetType === 'ROOM') {
        const target =
          (detailDataRef.current && detailDataRef.current.id === id ? detailDataRef.current : null) ||
          listingsRef.current.find((x) => x.id === id) ||
          searchResultsRef.current.find((x) => x.id === id) ||
          wishlistItemsRef.current.find((x) => x.id === id) ||
          myListingsRef.current.find((x) => x.id === id);
        if (Boolean(userRef.current?.id && target?.owner?.id && userRef.current.id === target.owner.id)) {
          showToast('You cannot review your own listing');
          return;
        }
      }
      setRatingModal({ listingId: id, targetType, stars: 0, tags: [], note: '' });
    },
    [requireAuth, showToast]
  );

  const submitRating = useCallback(async () => {
    const current = ratingModalRef.current;
    if (!current) return;
    if (!current.stars) {
      showToast('Tap a star to submit your rating');
      return;
    }
    const { listingId, targetType = 'ROOM', stars, tags, note } = current;
    setRatingModal(null);

    try {
      await runWithLoader(async () => {
        await api.submitReview({
          targetType,
          targetId: listingId,
          stars,
          feedbackTags: tags,
          note: note?.trim() || undefined,
        });
        if (targetType === 'ROOM') {
          const [detailRes, reviewsRes] = await Promise.allSettled([
            api.fetchRoomDetail(listingId),
            api.fetchRoomReviews(listingId),
          ]);
          if (detailRes.status === 'fulfilled') {
            setDetailData(mapRoomToUi(detailRes.value.listing, 'detail'));
          }
          if (reviewsRes.status === 'fulfilled') {
            setDetailReviews(reviewsRes.value);
          }
          refreshHomeFeed(activeLocationRef.current || cityRef.current, homeCategoryRef.current);
        } else {
          refreshMesses(
            activeLocationRef.current || cityRef.current,
            messSearchQueryRef.current,
            messDietFilterRef.current
          );
        }
      }, 450);
      showToast(<>Rated {stars}<Star size={14} fill="currentColor" /> — Thanks for your feedback!</>);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not submit review');
    }
  }, [refreshHomeFeed, refreshMesses, runWithLoader, showToast]);

  const openReport = useCallback(
    (targetType, targetId, targetTitle = '') => {
      if (!requireAuth('report content')) return;
      setReportModal({
        targetType,
        targetId,
        targetTitle,
        reason: 'INCORRECT_INFO',
        details: '',
      });
    },
    [requireAuth]
  );

  const submitReport = useCallback(async () => {
    const current = reportModalRef.current;
    if (!current) return;
    const { targetType, targetId, reason, details } = current;
    try {
      await runWithLoader(async () => {
        await api.reportContent({
          targetType,
          targetId,
          reason,
          details: details?.trim() || undefined,
        });
      }, 400);
      setReportModal(null);
      showToast('Report submitted. Our moderation team will review it.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not submit report');
    }
  }, [runWithLoader, showToast]);

  // ============================================================================
  // Phase 5 — Visits, 12h Check-In & STOMP Chat
  // ============================================================================

  const openVisitModal = useCallback(() => {
    if (!requireAuth('schedule a visit')) return;
    setActiveModal('visit');
  }, [requireAuth]);

  const confirmBookVisit = useCallback(
    async ({ listingId, date, time, idempotencyKey }) => {
      if (!requireAuth('schedule a visit')) return;
      try {
        const res = await runWithLoader(
          () =>
            api.bookVisit({
              listingId,
              visitDate: date,
              visitTimeSlot: time,
              idempotencyKey: idempotencyKey || generateUuid(),
            }),
          450
        );
        if (res?.visit) {
          const mappedVisit = mapVisitToUi(res.visit);
          setScheduledVisits((prev) => [
            mappedVisit,
            ...prev.filter((v) => v.id !== mappedVisit.id),
          ]);
        }
        if (res?.conversationId) {
          setActiveChatId(res.conversationId);
        }
        setActiveModal(null);
        showToast('Visit request sent! Check Inbox to coordinate.');
        await refreshAuthenticatedData();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not book visit');
      }
    },
    [refreshAuthenticatedData, requireAuth, runWithLoader, showToast]
  );

  const openChat = useCallback(
    async (cid, opts = {}) => {
      if (!cid || !requireAuth('open your Inbox')) return;
      const reqId = ++chatReqIdRef.current;
      setActiveChatId(cid);
      setChatMessagesLoadingId(cid);
      setChatMessagesError(null);
      setConversations((prev) => prev.map((c) => (c.id === cid ? { ...c, unread: 0 } : c)));
      if (!opts.stayOnMessages) {
        navigateTo('chat', { chatId: cid });
      }
      try {
        const msgs = await api.fetchConversationMessages(cid, 50);
        if (reqId !== chatReqIdRef.current || !getAccessToken()) return;
        const mapped = msgs.map((m) => mapMessageToUi(m, userRef.current?.id));
        setConversations((prev) =>
          prev.map((c) => (c.id === cid ? { ...c, unread: 0, messages: mapped } : c))
        );
        stompManager.sendChatRead({ conversationId: cid, upToMessageId: null });
      } catch (err) {
        if (reqId !== chatReqIdRef.current) return;
        setChatMessagesError(err instanceof Error ? err.message : 'Could not load messages.');
      } finally {
        if (reqId === chatReqIdRef.current) {
          setChatMessagesLoadingId('');
        }
      }
    },
    [navigateTo, requireAuth]
  );

  const openChatForListing = useCallback(
    async (listingId) => {
      if (!requireAuth('message the lister')) return;
      const existing = (conversationsRef.current || []).find((c) => c.listingId === listingId);
      if (existing) {
        await openChat(existing.id);
        return;
      }
      try {
        const conv = await runWithLoader(() => api.startConversation(listingId), 350);
        if (!getAccessToken()) return;
        const msgs = await api.fetchConversationMessages(conv.id, 50);
        if (!getAccessToken()) return;
        const mappedMsgs = msgs.map((m) => mapMessageToUi(m, userRef.current?.id));
        const uiConv = mapConversationToUi(conv, mappedMsgs);
        setConversations((prev) => [uiConv, ...prev.filter((c) => c.id !== uiConv.id)]);
        setActiveChatId(uiConv.id);
        navigateTo('chat', { chatId: uiConv.id });
        stompManager.sendChatRead({ conversationId: uiConv.id, upToMessageId: null });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not start conversation');
      }
    },
    [navigateTo, openChat, requireAuth, runWithLoader, showToast]
  );

  const sendChatMessage = useCallback(
    (chatId, text, retryClientMessageId = null) => {
      const clean = text.trim();
      if (!clean || !chatId) return;
      const clientMessageId = retryClientMessageId || generateUuid();
      const sent = stompManager.sendChatMessage({
        conversationId: chatId,
        body: clean,
        clientMessageId,
      });

      const optimisticMsg = {
        id: `temp-${clientMessageId}`,
        conversationId: chatId,
        senderUserId: userRef.current?.id,
        sender: 'user',
        text: clean,
        time: sent ? 'Sending…' : 'Not sent',
        isRead: false,
        clientMessageId,
        deliveryStatus: sent ? 'sending' : 'failed',
      };

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== chatId) return c;
          const existingIdx = (c.messages || []).findIndex(
            (m) => m.clientMessageId === clientMessageId
          );
          const nextMsgs =
            existingIdx >= 0
              ? (c.messages || []).map((m, idx) => (idx === existingIdx ? optimisticMsg : m))
              : [...(c.messages || []), optimisticMsg];
          return {
            ...c,
            lastMessagePreview: clean,
            lastMessageAt: new Date().toISOString(),
            messages: nextMsgs,
          };
        })
      );

      if (!sent) {
        showToast('Reconnecting chat… tap Retry to resend with the same message ID.');
      }
    },
    [showToast]
  );

  const retryChatMessage = useCallback(
    (chatId, msg) => {
      if (!chatId || !msg?.text) return;
      sendChatMessage(chatId, msg.text, msg.clientMessageId || null);
    },
    [sendChatMessage]
  );

  const respondToVisit = useCallback(
    async (visitId, action) => {
      try {
        const apiAction = action === 'accept' || action === 'ACCEPT' ? 'ACCEPT' : 'RESCHEDULE';
        const updatedVisit = await runWithLoader(() => api.respondToVisit(visitId, apiAction), 400);
        await refreshAuthenticatedData();
        if (detailIdRef.current && (!updatedVisit?.listingId || detailIdRef.current === updatedVisit.listingId)) {
          api
            .fetchRoomDetail(detailIdRef.current)
            .then((res) => {
              setDetailData(mapRoomToUi(res.listing, 'detail'));
              setDetailMovingInCost(res.movingInCost);
            })
            .catch(() => {});
        }
        if (activeChatIdRef.current) {
          const msgs = await api.fetchConversationMessages(activeChatIdRef.current, 50);
          const mapped = msgs.map((m) => mapMessageToUi(m, userRef.current?.id));
          setConversations((prev) =>
            prev.map((c) => (c.id === activeChatIdRef.current ? { ...c, messages: mapped } : c))
          );
        }
        showToast(apiAction === 'ACCEPT' ? 'Visit request accepted' : 'Reschedule requested');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not respond to visit');
      }
    },
    [refreshAuthenticatedData, runWithLoader, showToast]
  );

  const cancelVisitAction = useCallback(
    async (visitId) => {
      try {
        const cancelledVisit = await runWithLoader(() => api.cancelVisit(visitId), 400);
        setScheduledVisits((prev) =>
          prev.map((v) =>
            v.id === visitId ? { ...v, apiStatus: 'CANCELLED', status: 'Cancelled' } : v
          )
        );
        await refreshAuthenticatedData();
        if (detailIdRef.current && (!cancelledVisit?.listingId || detailIdRef.current === cancelledVisit.listingId)) {
          api
            .fetchRoomDetail(detailIdRef.current)
            .then((res) => {
              setDetailData(mapRoomToUi(res.listing, 'detail'));
              setDetailMovingInCost(res.movingInCost);
            })
            .catch(() => {});
        }
        if (activeChatIdRef.current) {
          const msgs = await api.fetchConversationMessages(activeChatIdRef.current, 50);
          const mapped = msgs.map((m) => mapMessageToUi(m, userRef.current?.id));
          setConversations((prev) =>
            prev.map((c) => (c.id === activeChatIdRef.current ? { ...c, messages: mapped } : c))
          );
        }
        showToast('Visit cancelled');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not cancel visit');
      }
    },
    [refreshAuthenticatedData, runWithLoader, showToast]
  );

  const submitVisitOutcome = useCallback(
    async ({ visitId, joined, markListingCompleted }) => {
      try {
        await runWithLoader(
          () => api.confirmVisitOutcome({ visitId, joined, markListingCompleted }),
          450
        );
        setVisitFollowupModal(null);
        await Promise.allSettled([
          refreshAuthenticatedData(),
          refreshHomeFeed(activeLocationRef.current || cityRef.current, homeCategory),
        ]);
        showToast(
          markListingCompleted
            ? 'Room marked Completed (0 Vacancy)'
            : joined
            ? 'Move-in confirmed & vacancy updated'
            : 'Visit marked as Not Joined'
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not update visit outcome');
      }
    },
    [homeCategory, refreshAuthenticatedData, refreshHomeFeed, runWithLoader, showToast]
  );

  // ============================================================================
  // Phase 3 & 4 — Create / Update / Delete Listings
  // ============================================================================

  const publishRoomListing = useCallback(async () => {
    if (!requireAuth('post a room')) return;
    if (!userRef.current?.phone) {
      showToast('Please add your 10-digit mobile number to your profile before posting a room.');
      setActiveModal('edit-profile');
      return;
    }
    const w = listWizardRef.current;
    const resolvedCity = (w.city || cityRef.current || '').trim();
    const resolvedLocality = (w.locality || '').trim();
    const resolvedDistrict =
      (w.district || activeLocationRef.current?.district || resolvedCity || '').trim() || null;
    const resolvedExactAddress = (w.exactAddress || '').trim();
    const latNum = Number(w.approxLat);
    const lngNum = Number(w.approxLng);

    if (!isWithinIndiaBounds(latNum, lngNum)) {
      showToast('Please pin your listing location on the map within India.');
      return;
    }
    if (!resolvedCity || !resolvedLocality) {
      showToast('Please enter both City and Locality using the map pin picker.');
      return;
    }
    if (!resolvedExactAddress) {
      showToast('Please enter the exact address.');
      return;
    }

    const parsedMaxOcc = Math.max(1, Math.floor(Number(w.maxOccupancy) || 1));
    const parsedAvailOcc = Math.max(0, Math.floor(Number(w.vacancy) ?? 0));
    if (parsedAvailOcc > parsedMaxOcc) {
      showToast('Available occupancy cannot exceed max occupancy.');
      return;
    }

    const isTotalUnit = w.pricingMode === 'TOTAL_UNIT';
    const perHeadRentNum = Number(w.price);
    const totalUnitRentNum = Number(w.totalMonthlyRent);
    if (isTotalUnit && (!Number.isFinite(totalUnitRentNum) || totalUnitRentNum <= 0)) {
      showToast('Please enter a valid total monthly unit rent.');
      return;
    }
    if (!isTotalUnit && (!Number.isFinite(perHeadRentNum) || perHeadRentNum <= 0)) {
      showToast('Please enter a valid monthly rent per person.');
      return;
    }

    const parseCommaList = (raw) =>
      String(raw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const landmarksList = Array.isArray(w.landmarks)
      ? w.landmarks
      : parseCommaList(w.landmarksText);
    const houseRulesList = Array.isArray(w.houseRules)
      ? w.houseRules
      : parseCommaList(w.houseRulesText);

    const minMonthsRaw = String(w.minRentalMonths ?? '').trim();
    const minRentalMonths =
      minMonthsRaw && Number.isFinite(Number(minMonthsRaw)) && Number(minMonthsRaw) >= 1
        ? Math.floor(Number(minMonthsRaw))
        : null;

    try {
      const created = await runWithLoader(async () => {
        const input = {
          isOwner: Boolean(w.isOwner),
          electricityBillToken: w.isOwner ? w.electricityBillToken : null,
          title: w.title.trim() || `${resolvedLocality} ${w.roomType} Stay`,
          category: mapCategoryToApi(w.category),
          roomType: mapRoomTypeToApi(w.roomType),
          city: resolvedCity,
          locality: resolvedLocality,
          district: resolvedDistrict,
          nearCollege: w.nearCollege?.trim() || null,
          pricingMode: isTotalUnit ? 'TOTAL_UNIT' : 'PER_HEAD',
          totalMonthlyRent: isTotalUnit ? Math.round(totalUnitRentNum) : null,
          monthlyRent: !isTotalUnit ? Math.round(perHeadRentNum) : null,
          securityDeposit: Math.max(0, Math.round(Number(w.securityDeposit) || 0)),
          brokerageCharge: Math.max(0, Math.round(Number(w.brokerageCharge) || 0)),
          maintenanceCharge: Math.max(0, Math.round(Number(w.maintenanceCharge) || 0)),
          otherCharges: Math.max(0, Math.round(Number(w.otherCharges) || 0)),
          maxOccupancy: parsedMaxOcc,
          availableOccupancy: parsedAvailOcc,
          preferredFor: mapPreferredForToApi(w.gender),
          furnishing: mapFurnishingToApi(w.furnishing),
          amenities: [...w.amenities],
          landmarks: landmarksList,
          houseRules: houseRulesList,
          availableFrom:
            /^\d{4}-\d{2}-\d{2}$/.test(String(w.availableFrom || ''))
              ? w.availableFrom
              : new Date().toISOString().slice(0, 10),
          minRentalMonths,
          approxLat: latNum,
          approxLng: lngNum,
          exactAddress: resolvedExactAddress,
          photos: w.photos.map((p, idx) => ({
            imageUrl: p.url,
            label: p.label || `Photo ${idx + 1}`,
            isCover: idx === 0,
          })),
          idempotencyKey: w.idempotencyKey || generateUuid(),
        };
        return api.createRoomListing(input);
      }, 500);

      setListWizard((prev) => ({ ...prev, publishedListingId: created.id }));
      await Promise.allSettled([
        refreshHomeFeed(activeLocationRef.current || resolvedCity, homeCategoryRef.current),
        refreshAuthenticatedData(),
      ]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish room');
    }
  }, [refreshAuthenticatedData, refreshHomeFeed, requireAuth, runWithLoader, showToast]);

  const publishMessListing = useCallback(async () => {
    if (!requireAuth('post a mess')) return;
    if (!userRef.current?.phone) {
      showToast('Please add your 10-digit mobile number to your profile before posting a mess.');
      setActiveModal('edit-profile');
      return;
    }
    const mw = messWizardRef.current;
    if (!mw.ownerConfirmed) {
      showToast('Please confirm you are the Mess Owner');
      return;
    }
    if (!mw.name.trim()) {
      showToast('Please enter the mess name');
      return;
    }
    const resolvedCity = (mw.city || cityRef.current || '').trim();
    const resolvedLocality = (mw.locality || '').trim();
    const latNum = Number(mw.approxLat);
    const lngNum = Number(mw.approxLng);
    if (!isWithinIndiaBounds(latNum, lngNum)) {
      showToast('Please pin your mess location on the map within India.');
      return;
    }
    if (!resolvedCity || !resolvedLocality) {
      showToast('Please select City and Locality using the map pin picker.');
      return;
    }
    if (!String(mw.timings || '').trim()) {
      showToast('Please enter mess service timings.');
      return;
    }
    const dailyRateNum = Number(mw.dailyRate);
    const tiffinRateNum = Number(mw.tiffinRate);
    if (!Number.isFinite(dailyRateNum) || dailyRateNum < 40 || dailyRateNum > 400) {
      showToast('Daily rate must be between ₹40 and ₹400.');
      return;
    }
    if (!Number.isFinite(tiffinRateNum) || tiffinRateNum < 1200 || tiffinRateNum > 8000) {
      showToast('Monthly tiffin rate must be between ₹1,200 and ₹8,000.');
      return;
    }
    if (mw.photos.length === 0) {
      showToast('Add at least 1 meal photo to post');
      return;
    }

    try {
      const created = await runWithLoader(async () => {
        const input = {
          name: mw.name.trim(),
          city: resolvedCity,
          locality: resolvedLocality,
          dietType: mapDietToApi(mw.diet),
          timings: mw.timings.trim(),
          dailyRate: Math.round(dailyRateNum),
          monthlyTiffinRate: Math.round(tiffinRateNum),
          mealPlans: mw.mealPlans?.trim() || null,
          menuHighlight: mw.menuHighlight?.trim() || null,
          subscriptionDetails: mw.subscriptionDetails?.trim() || null,
          contactPhone: mw.contactPhone?.trim() || null,
          approxLat: latNum,
          approxLng: lngNum,
          photos: mw.photos.map((p, idx) => ({
            imageUrl: p.url,
            label: p.label || `Meal ${idx + 1}`,
            isCover: idx === 0,
          })),
          idempotencyKey: mw.idempotencyKey || generateUuid(),
        };
        return api.createMessListing(input);
      }, 500);

      setMessWizard((prev) => ({ ...prev, publishedMessId: created.id }));
      await Promise.allSettled([
        refreshMesses(
          activeLocationRef.current || resolvedCity,
          messSearchQueryRef.current,
          messDietFilterRef.current
        ),
        refreshAuthenticatedData(),
      ]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish mess');
    }
  }, [refreshAuthenticatedData, refreshMesses, requireAuth, runWithLoader, showToast]);

  // ============================================================================
  // Phase 1 — Auth Session Completion & Logout
  // ============================================================================

  const clearAuthDraft = useCallback(() => {
    setAuthDraft(createFreshAuthDraft());
  }, []);

  const completeAuth = useCallback(
    async (authPayload, message, opts = {}) => {
      const { accessToken, refreshToken, user: rawUser } = authPayload;
      const uiUser = mapUserToUi(rawUser);
      persistAuthSession(accessToken, refreshToken, rawUser, true);
      setUser(uiUser);
      setAuthDraft(createFreshAuthDraft());
      setIsAuthLoading(false);
      if (uiUser.emailVerified) {
        stompManager.connect();
        await refreshAuthenticatedData();
      } else {
        setAuthDataLoading(false);
      }
      if (!opts.stayOnAuth) {
        const prevScreen = historyRef.current.pop();
        const target = prevScreen && prevScreen !== 'auth' ? prevScreen : 'home';
        setActiveScreen(target);
        if (typeof window !== 'undefined') {
          const nextUrl =
            target === 'detail' && detailIdRef.current
              ? buildUrlForScreen('detail', { detailId: detailIdRef.current })
              : target === 'chat' && activeChatIdRef.current
                ? buildUrlForScreen('chat', { chatId: activeChatIdRef.current })
                : SCREEN_TO_PATH[target] || '/rooms';
          if (nextUrl) {
            window.history.replaceState({}, '', nextUrl);
          }
        }
      }
      showToast(message || `Welcome to RoomMitra, ${uiUser.name}!`);
    },
    [refreshAuthenticatedData, showToast]
  );

  const updateLocalUser = useCallback((rawUser) => {
    const uiUser = mapUserToUi(rawUser);
    setUser(uiUser);
    persistStoredUser(rawUser);
  }, []);

  const completeEmailVerification = useCallback(async () => {
    const stored = getStoredUser() || userRef.current;
    if (stored) {
      const updated = { ...stored, emailVerified: true };
      const uiUser = mapUserToUi(updated);
      setUser(uiUser);
      persistStoredUser(updated);
    }
    stompManager.connect();
    await refreshAuthenticatedData();
  }, [refreshAuthenticatedData]);

  const logoutUser = useCallback(async () => {
    await runWithLoader(() => api.logoutSession().catch(() => true), 350);
    handleLocalSessionClear('LOGOUT', true);
    showToast('Logged out successfully');
    navigateTo('home', { replace: true });
  }, [handleLocalSessionClear, navigateTo, runWithLoader, showToast]);

  const unreadInboxCount = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unread || 0), 0),
    [conversations]
  );
  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      activeScreen,
      activeLocation,
      locationStatus,
      locationLabel,
      selectPlaceSuggestion,
      detectCurrentLocation,
      city,
      setCity,
      supportedCities,
      popularAreas,
      homeCategory,
      setHomeCategory,
      homeFeedData,
      listings,
      searchResults,
      searchTotalCount,
      searchHasMore,
      wishlistItems,
      savedIds,
      myListings,
      myListingIds,
      myMessListings,
      messes,
      messDietFilter,
      setMessDietFilter,
      messSearchDraft,
      setMessSearchDraft,
      messSearchQuery,
      setMessSearchQuery,
      messDetailModal,
      setMessDetailModal,
      messWizard,
      setMessWizard,
      searchQuery,
      searchDraft,
      setSearchDraft,
      searchScope,
      searchDistrict,
      expandSearchToDistrict,
      recentSearches,
      setRecentSearches,
      resultsCategory,
      setResultsCategory,
      sortBy,
      setSortBy,
      filters,
      setFilters,
      draftFilters,
      setDraftFilters,
      detailId,
      detailData,
      detailMovingInCost,
      detailReviews,
      detailSlide,
      setDetailSlide,
      mapLayerMode,
      setMapLayerMode,
      mapDietType,
      setMapDietType,
      mapPins,
      mapMessPins,
      mapViewportBounds,
      mapCameraKey,
      mapSelectedId,
      setMapSelectedId,
      mapSelectedKind,
      setMapSelectedKind,
      hoverPeek,
      setHoverPeek,
      ratingModal,
      setRatingModal,
      reportModal,
      setReportModal,
      activeModal,
      setActiveModal,
      editTarget,
      setEditTarget,
      deleteTarget,
      setDeleteTarget,
      visitFollowupModal,
      setVisitFollowupModal,
      visitDate,
      setVisitDate,
      visitTime,
      setVisitTime,
      listWizard,
      setListWizard,
      inboxTab,
      setInboxTab,
      notifTab,
      setNotifTab,
      profileTab,
      setProfileTab,
      activeChatId,
      setActiveChatId,
      stompConnected,
      scheduledVisits,
      conversations,
      notifications,
      setNotifications,
      notifPreferences,
      setNotifPreferences,
      unreadInboxCount,
      unreadNotifCount,
      toastMsg,
      toastVisible,
      pushPayload,
      isInitialLoading,
      loadProgress,
      isActionLoading,
      actionProgress,
      runWithLoader,
      isAuthLoading,
      homeLoading,
      homeHasLoaded,
      homeError,
      areasLoading,
      areasHasLoaded,
      areasError,
      citiesLoading,
      citiesHasLoaded,
      citiesError,
      messLoading,
      messHasLoaded,
      messError,
      searchLoading,
      searchLoadingMore,
      searchHasLoaded,
      searchError,
      detailLoading,
      detailError,
      detailReviewsLoading,
      detailReviewsError,
      mapLoading,
      mapHasLoaded,
      mapError,
      authDataLoading,
      authDataHasLoaded,
      wishlistError,
      myListingsError,
      visitsError,
      inboxError,
      notificationsError,
      chatMessagesLoadingId,
      chatMessagesError,
      user,
      authMode,
      setAuthMode,
      authDraft,
      setAuthDraft,
      clearAuthDraft,
      openAuth,
      requireAuth,
      completeAuth,
      completeEmailVerification,
      updateLocalUser,
      logoutUser,
      handleLocalSessionClear,
      showToast,
      dismissPush,
      navigateTo,
      navigateBack,
      refreshHomeFeed,
      refreshSupportedCities,
      refreshPopularAreas,
      refreshMesses,
      refreshViewportMap,
      refreshAuthenticatedData,
      runRoomSearch,
      executeSearch,
      executePlaceSearch,
      openDetail,
      toggleSave,
      openRating,
      submitRating,
      openReport,
      submitReport,
      openVisitModal,
      confirmBookVisit,
      openChat,
      openChatForListing,
      sendChatMessage,
      retryChatMessage,
      respondToVisit,
      cancelVisitAction,
      submitVisitOutcome,
      publishRoomListing,
      publishMessListing,
    }),
    [
      activeChatId,
      activeLocation,
      activeModal,
      activeScreen,
      actionProgress,
      areasError,
      areasHasLoaded,
      areasLoading,
      authDataHasLoaded,
      authDataLoading,
      authDraft,
      authMode,
      cancelVisitAction,
      chatMessagesError,
      chatMessagesLoadingId,
      citiesError,
      citiesHasLoaded,
      citiesLoading,
      city,
      clearAuthDraft,
      completeAuth,
      completeEmailVerification,
      confirmBookVisit,
      conversations,
      deleteTarget,
      detailData,
      detailError,
      detailId,
      detailLoading,
      detailMovingInCost,
      detailReviews,
      detailReviewsError,
      detailReviewsLoading,
      detailSlide,
      detectCurrentLocation,
      dismissPush,
      draftFilters,
      editTarget,
      executePlaceSearch,
      executeSearch,
      expandSearchToDistrict,
      filters,
      handleLocalSessionClear,
      homeCategory,
      homeError,
      homeFeedData,
      homeHasLoaded,
      homeLoading,
      hoverPeek,
      inboxError,
      inboxTab,
      isActionLoading,
      isAuthLoading,
      isInitialLoading,
      listWizard,
      listings,
      loadProgress,
      locationLabel,
      locationStatus,
      logoutUser,
      mapCameraKey,
      mapDietType,
      mapError,
      mapHasLoaded,
      mapLayerMode,
      mapLoading,
      mapMessPins,
      mapPins,
      mapSelectedId,
      mapSelectedKind,
      mapViewportBounds,
      messDetailModal,
      messDietFilter,
      messError,
      messHasLoaded,
      messLoading,
      messSearchDraft,
      messSearchQuery,
      messWizard,
      messes,
      myListingIds,
      myListings,
      myListingsError,
      myMessListings,
      navigateBack,
      navigateTo,
      notifPreferences,
      notifTab,
      notifications,
      notificationsError,
      openAuth,
      openChat,
      openChatForListing,
      openDetail,
      openRating,
      openReport,
      openVisitModal,
      popularAreas,
      profileTab,
      publishMessListing,
      publishRoomListing,
      pushPayload,
      ratingModal,
      recentSearches,
      refreshAuthenticatedData,
      refreshHomeFeed,
      refreshMesses,
      refreshPopularAreas,
      refreshSupportedCities,
      refreshViewportMap,
      reportModal,
      requireAuth,
      respondToVisit,
      resultsCategory,
      retryChatMessage,
      runRoomSearch,
      runWithLoader,
      savedIds,
      scheduledVisits,
      searchDistrict,
      searchDraft,
      searchError,
      searchHasLoaded,
      searchHasMore,
      searchLoading,
      searchLoadingMore,
      searchQuery,
      searchResults,
      searchScope,
      searchTotalCount,
      selectPlaceSuggestion,
      sendChatMessage,
      setCity,
      showToast,
      sortBy,
      stompConnected,
      submitRating,
      submitReport,
      submitVisitOutcome,
      supportedCities,
      toastMsg,
      toastVisible,
      toggleSave,
      unreadInboxCount,
      unreadNotifCount,
      updateLocalUser,
      user,
      visitDate,
      visitFollowupModal,
      visitTime,
      visitsError,
      wishlistError,
      wishlistItems,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
