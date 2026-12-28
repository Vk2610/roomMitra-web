import { Star } from 'lucide-react';
import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { createDefaultFilters } from '../lib/filterEngine';
import * as authApi from '../features/auth/api/authApi';
import * as roomApi from '../features/rooms/api/roomApi';
import * as messApi from '../features/mess/api/messApi';
import * as visitApi from '../features/visits/api/visitApi';
import * as inboxApi from '../features/inbox/api/inboxApi';
import * as notificationApi from '../features/notifications/api/notificationApi';
import * as reviewReportApi from '../features/reviews/api/reviewReportApi';
import { ApiError, setUnauthenticatedHandler } from '../lib/graphqlClient';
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
  mapCategoryToApi,
  mapConversationToUi,
  mapDietToApi,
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

const ACTIVE_CITY_KEY = 'roommitra_active_city';

const PATH_TO_SCREEN = {
  '/': 'landing',
  '/about': 'about',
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
  chat: '/inbox',
  notifications: '/notifications',
  profile: '/profile',
  auth: '/auth',
  '404': '/404',
};

function resolveScreenFromPath(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  return PATH_TO_SCREEN[clean.toLowerCase()] || '404';
}

function getDefaultCity() {
  try {
    return window.localStorage.getItem(ACTIVE_CITY_KEY) || 'Satara';
  } catch {
    return 'Satara';
  }
}

function getTomorrowIsoDate() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function createFreshListWizard() {
  return {
    step: 1,
    isOwner: null,
    billFileName: '',
    electricityBillToken: null,
    billVerificationStatus: null,
    billPrivacyNote: '',
    photos: [],
    category: 'Rooms',
    locality: 'Sadar Bazar',
    nearCollege: '',
    title: '',
    pricingMode: 'PER_HEAD',
    price: 4800,
    totalMonthlyRent: 9600,
    securityDeposit: 9600,
    brokerageCharge: 0,
    maintenanceCharge: 0,
    otherCharges: 0,
    maxOccupancy: 2,
    vacancy: 2,
    roomType: '1 RK',
    gender: 'Boys',
    furnishing: 'Semi-Furnished',
    amenities: ['Wi-Fi', '24x7 Water'],
    exactAddress: '',
    availableFrom: new Date().toISOString().slice(0, 10),
    minRentalMonths: 6,
    approxLat: 17.6805,
    approxLng: 74.0183,
    idempotencyKey: generateUuid(),
    publishedListingId: null,
  };
}

export function createFreshMessWizard() {
  return {
    name: '',
    locality: 'Sadar Bazar',
    diet: 'Veg',
    timings: '12:00 PM - 3:00 PM · 7:30 PM - 10:00 PM',
    dailyRate: 85,
    tiffinRate: 2600,
    mealPlans: 'Lunch + Dinner monthly tiffin available',
    menuHighlight: '',
    subscriptionDetails: '',
    contactPhone: '',
    ownerConfirmed: false,
    photos: [],
    idempotencyKey: generateUuid(),
    publishedMessId: null,
  };
}

export function AppStateProvider({ children }) {
  const [activeScreen, setActiveScreen] = useState(() =>
    typeof window !== 'undefined' ? resolveScreenFromPath(window.location.pathname) : 'landing'
  );
  const [history, setHistory] = useState([]);
  const [city, setCityState] = useState(getDefaultCity);
  const [supportedCities, setSupportedCities] = useState([]);
  const [popularAreas, setPopularAreas] = useState([]);
  const [homeCategory, setHomeCategory] = useState('All');

  // Home & Discovery State
  const [homeFeedData, setHomeFeedData] = useState({
    city: getDefaultCity(),
    within3KmCount: 0,
    totalActiveCount: 0,
    exploreNearYou: [],
    popularListings: [],
    recentlyAdded: [],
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
  const [messDetailModal, setMessDetailModal] = useState(null);
  const [messWizard, setMessWizard] = useState(createFreshMessWizard);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [resultsCategory, setResultsCategory] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');
  const [filters, setFilters] = useState(createDefaultFilters);
  const [draftFilters, setDraftFilters] = useState(createDefaultFilters);

  // Detail & Map State
  const [detailId, setDetailId] = useState('');
  const [detailData, setDetailData] = useState(null);
  const [detailMovingInCost, setDetailMovingInCost] = useState(null);
  const [detailReviews, setDetailReviews] = useState(null);
  const [detailSlide, setDetailSlide] = useState(0);
  const [mapRadius, setMapRadius] = useState(3);
  const [mapPins, setMapPins] = useState([]);
  const [mapSelectedId, setMapSelectedId] = useState('');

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
  const [listWizard, setListWizard] = useState(createFreshListWizard);

  // Inbox, Visits & Notifications State
  const [inboxTab, setInboxTab] = useState('all');
  const [notifTab, setNotifTab] = useState('all');
  const [profileTab, setProfileTab] = useState('visits');
  const [activeChatId, setActiveChatId] = useState('');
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
  const [isInitialLoading, setIsInitialLoading] = useState(() => {
    if (typeof window === 'undefined') return true;
    return resolveScreenFromPath(window.location.pathname) !== '404';
  });
  const [loadProgress, setLoadProgress] = useState(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionProgress, setActionProgress] = useState(null);
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [user, setUser] = useState(() => {
    const stored = getStoredUser();
    return stored ? mapUserToUi(stored) : null;
  });

  const activeScreenRef = useRef(activeScreen);
  activeScreenRef.current = activeScreen;
  const activeChatIdRef = useRef(activeChatId);
  activeChatIdRef.current = activeChatId;
  const userRef = useRef(user);
  userRef.current = user;
  const cityRef = useRef(city);
  cityRef.current = city;

  // Async loading, hydration, and error states (centralized)
  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(typeof window !== 'undefined' && getAccessToken())
  );
  const [authHydrated, setAuthHydrated] = useState(
    () => !(typeof window !== 'undefined' && getAccessToken())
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
  const detailIdRef = useRef(detailId);
  detailIdRef.current = detailId;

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

  const setCity = useCallback((nextCity) => {
    const clean = (nextCity || 'Satara').trim() || 'Satara';
    setCityState(clean);
    try {
      window.localStorage.setItem(ACTIVE_CITY_KEY, clean);
    } catch {
      // ignore
    }
  }, []);

  const skipInitialLoader = useCallback(() => {
    setLoadProgress(1);
    setIsInitialLoading(false);
  }, []);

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

  const navigateTo = useCallback(
    (screen, opts = {}) => {
      if (!opts.replace) {
        setHistory((prev) => {
          if (activeScreenRef.current === screen) return prev;
          const next = [...prev, activeScreenRef.current];
          return next.length > 14 ? next.slice(next.length - 14) : next;
        });
      }
      if (screen === 'filter') {
        setDraftFilters({
          ...filters,
          roomTypes: [...filters.roomTypes],
          furnishing: [...filters.furnishing],
          amenities: [...filters.amenities],
        });
      }
      if (screen === 'search') {
        setSearchDraft(searchQuery);
      }
      if (screen === 'list-room' && listWizard.publishedListingId) {
        setListWizard(createFreshListWizard());
      }
      if (screen === 'list-mess' && messWizard.publishedMessId) {
        setMessWizard(createFreshMessWizard());
      }
      setActiveScreen(screen);
      if (typeof window !== 'undefined' && SCREEN_TO_PATH[screen]) {
        const nextPath = SCREEN_TO_PATH[screen];
        if (window.location.pathname !== nextPath) {
          if (opts.replace) {
            window.history.replaceState({}, '', nextPath);
          } else {
            window.history.pushState({}, '', nextPath);
          }
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [filters, searchQuery, listWizard.publishedListingId, messWizard.publishedMessId]
  );

  const navigateBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setActiveScreen('home');
        if (typeof window !== 'undefined' && window.location.pathname !== '/rooms') {
          window.history.pushState({}, '', '/rooms');
        }
        return [];
      }
      const copy = [...prev];
      const last = copy.pop() || 'home';
      setActiveScreen(last);
      if (typeof window !== 'undefined' && SCREEN_TO_PATH[last]) {
        window.history.pushState({}, '', SCREEN_TO_PATH[last]);
      }
      return copy;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuth = useCallback(
    (mode = 'signin') => {
      setAuthMode(mode);
      setHistory((prev) => {
        if (activeScreenRef.current === 'auth') return prev;
        return [...prev, activeScreenRef.current].slice(-14);
      });
      setActiveScreen('auth');
      if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
        window.history.pushState({}, '', '/auth');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const requireAuth = useCallback(
    (actionLabel) => {
      if (userRef.current && getAccessToken()) return true;
      showToast(actionLabel ? `Please sign in to ${actionLabel}` : 'Please sign in to continue');
      openAuth('signin');
      return false;
    },
    [openAuth, showToast]
  );

  // ============================================================================
  // Data Refresh Helpers (Phase 3, 4, 5, 6)
  // ============================================================================

  const refreshHomeFeed = useCallback(async (targetCity, targetCategory) => {
    const reqId = ++homeReqIdRef.current;
    setHomeLoading(true);
    setHomeError(null);
    try {
      const feed = await api.fetchHomeFeed(
        targetCity || cityRef.current,
        mapCategoryToApi(targetCategory ?? 'All')
      );
      if (reqId !== homeReqIdRef.current) return;
      const explore = (feed.exploreNearYou || []).map((r) => mapRoomToUi(r, 'card'));
      const popular = (feed.popularListings || []).map((r) => mapRoomToUi(r, 'card'));
      const recent = (feed.recentlyAdded || []).map((r) => mapRoomToUi(r, 'card'));

      setHomeFeedData({
        city: feed.city,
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
      setHomeError(err instanceof Error ? err.message : 'Could not load rooms for this city.');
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

  const refreshPopularAreas = useCallback(async (targetCity) => {
    const reqId = ++areasReqIdRef.current;
    setAreasLoading(true);
    setAreasError(null);
    try {
      const areas = await api.fetchPopularAreas(targetCity || cityRef.current);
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

  const refreshMesses = useCallback(async (targetCity, queryText, dietLabel) => {
    const reqId = ++messReqIdRef.current;
    setMessLoading(true);
    setMessError(null);
    try {
      const list = await api.searchMesses({
        city: queryText ? null : (targetCity || cityRef.current),
        query: queryText || null,
        dietType: mapDietToApi(dietLabel || 'All'),
      });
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

      if (reqId !== authDataReqIdRef.current) return;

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
      setUser(null);
      setIsAuthLoading(false);
      setAuthHydrated(true);
      setSavedIds(new Set());
      setWishlistItems([]);
      setMyListings([]);
      setMyListingIds([]);
      setMyMessListings([]);
      setScheduledVisits([]);
      setConversations([]);
      setNotifications([]);
      setRecentSearches([]);
      setActiveChatId('');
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

  // Register global UNAUTHENTICATED handler
  useEffect(() => {
    setUnauthenticatedHandler(() => {
      handleLocalSessionClear('LOGOUT', true);
      showToast('Session expired. Please sign in again.');
      openAuth('signin');
    });
    return () => setUnauthenticatedHandler(null);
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
          setUser(mapUserToUi(stored));
          stompManager.connect();
          refreshAuthenticatedData();
        }
      }
    });
  }, [handleLocalSessionClear, openAuth, refreshAuthenticatedData, showToast]);

  // STOMP Live Callbacks (Phases 5 & 6)
  useEffect(() => {
    stompManager.setCallbacks({
      onConnectStateChange: (connected) => setStompConnected(connected),
      onReconnect: () => {
        refreshAuthenticatedData();
        if (activeChatIdRef.current) {
          api
            .fetchConversationMessages(activeChatIdRef.current, 50)
            .then((msgs) => {
              const uid = userRef.current?.id;
              const mapped = msgs.map((m) => mapMessageToUi(m, uid));
              setConversations((prev) =>
                prev.map((c) => (c.id === activeChatIdRef.current ? { ...c, messages: mapped } : c))
              );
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
          api.fetchMyScheduledVisits().then((v) => setScheduledVisits(v.map(mapVisitToUi))).catch(() => {});
          if (['ACCEPTED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(uiMsg.visitCard.apiStatus)) {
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
          }
          if (uiMsg.visitCard.apiStatus === 'COMPLETED') {
            refreshHomeFeed(cityRef.current, 'All');
            api.fetchMyListings().then((l) => setMyListings(l.map((r) => mapRoomToUi(r, 'card')))).catch(() => {});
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

  // App Boot: verify `me` (with skipUnauthenticatedHandler: true), load supportedCities, GPS fallback, public feed
  useEffect(() => {
    let cancelled = false;

    async function boot() {
      try {
        setLoadProgress(0.2);

        // 1. Validate stored JWT on boot if present
        const token = getAccessToken();
        if (token) {
          setIsAuthLoading(true);
          try {
            const me = await api.fetchMe(true);
            if (!cancelled) {
              const uiUser = mapUserToUi(me);
              setUser(uiUser);
              persistStoredUser(me);
              stompManager.connect();
            }
          } catch (err) {
            if (!cancelled && err instanceof ApiError && (err.errorCode === 'UNAUTHENTICATED' || err.errorCode === 'NOT_FOUND')) {
              handleLocalSessionClear('LOGOUT', false);
            }
          } finally {
            if (!cancelled) {
              setIsAuthLoading(false);
              setAuthHydrated(true);
            }
          }
        } else if (!cancelled) {
          setIsAuthLoading(false);
          setAuthHydrated(true);
        }

        setLoadProgress(0.5);

        // 2. Fetch supportedCities + public HomeFeed + Messes + Popular Areas
        await Promise.allSettled([
          refreshSupportedCities(),
          refreshHomeFeed(cityRef.current, 'All'),
          refreshPopularAreas(cityRef.current),
          refreshMesses(cityRef.current, null, 'All'),
          refreshAuthenticatedData(),
        ]);

        setLoadProgress(0.95);
      } finally {
        if (!cancelled) {
          setIsAuthLoading(false);
          setAuthHydrated(true);
          setLoadProgress(1);
          setIsInitialLoading(false);
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [handleLocalSessionClear, refreshAuthenticatedData, refreshHomeFeed, refreshMesses, refreshPopularAreas, refreshSupportedCities]);

  // Refetch HomeFeed & PopularAreas when city or homeCategory changes
  useEffect(() => {
    if (isInitialLoading) return;
    refreshHomeFeed(city, homeCategory);
    refreshPopularAreas(city);
    refreshMesses(city, messSearchDraft, messDietFilter);
  }, [city, homeCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  // Browser popstate listener
  useEffect(() => {
    const onPopState = () => {
      setActiveScreen(resolveScreenFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // ============================================================================
  // Phase 3 — Search, Detail, Map & Wishlist Actions
  // ============================================================================

  const runRoomSearch = useCallback(
    async ({ query = searchQuery, cat = resultsCategory, activeFilters = filters, sort = sortBy, offset = 0 } = {}) => {
      const reqId = ++searchReqIdRef.current;
      const isLoadMore = offset > 0;
      if (isLoadMore) {
        setSearchLoadingMore(true);
      } else {
        setSearchLoading(true);
      }
      setSearchError(null);
      try {
        const cleanQuery = (query || '').trim();
        const input = {
          city: cleanQuery ? null : cityRef.current,
          query: cleanQuery || null,
          category: mapCategoryToApi(cat),
          maxMonthlyRent: activeFilters.maxBudget < 16000 ? activeFilters.maxBudget : null,
          maxSecurityDeposit: activeFilters.maxDeposit < 50000 ? activeFilters.maxDeposit : null,
          maxBrokerage: activeFilters.zeroBrokerage ? 0 : null,
          roomTypes:
            activeFilters.roomTypes && activeFilters.roomTypes.length > 0
              ? activeFilters.roomTypes.map(mapRoomTypeToApi)
              : null,
          preferredFor:
            activeFilters.gender && activeFilters.gender !== 'Any'
              ? mapPreferredForToApi(activeFilters.gender)
              : null,
          furnishing:
            activeFilters.furnishing && activeFilters.furnishing.length === 1
              ? mapFurnishingToApi(activeFilters.furnishing[0])
              : null,
          maxDistanceKm: activeFilters.maxDistance < 10 ? activeFilters.maxDistance : null,
          amenities:
            activeFilters.amenities && activeFilters.amenities.length > 0
              ? activeFilters.amenities
              : null,
          verifiedOnly: activeFilters.verifiedOnly ? true : null,
          availableOnly: true,
          sortBy: mapSortToApi(sort),
          limit: 20,
          offset,
        };

        const res = await api.searchRooms(input);
        if (reqId !== searchReqIdRef.current) return;
        const mapped = res.items.map((r) => mapRoomToUi(r, 'card'));
        setSearchTotalCount(res.totalCount);
        setSearchHasMore(res.hasMore);
        if (offset === 0) {
          setSearchResults(mapped);
        } else {
          setSearchResults((prev) => [...prev, ...mapped]);
        }
        setSearchHasLoaded(true);
        if (getAccessToken() && cleanQuery) {
          api.fetchRecentSearches().then(setRecentSearches).catch(() => {});
        }
      } catch (err) {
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
    [filters, resultsCategory, searchQuery, showToast, sortBy]
  );

  const executeSearch = useCallback(
    (rawQuery, presets = null) => {
      const clean = (rawQuery || '').trim();
      setSearchQuery(clean);
      setSearchDraft(clean);
      const nextCat = (presets && presets.category) || 'All';
      setResultsCategory(nextCat);
      const nextFilters = presets
        ? {
            ...createDefaultFilters(),
            maxBudget: presets.maxBudget || 16000,
            verifiedOnly: Boolean(presets.verifiedOnly),
          }
        : filters;
      if (presets) setFilters(nextFilters);
      navigateTo('results');
      runRoomSearch({ query: clean, cat: nextCat, activeFilters: nextFilters, sort: sortBy, offset: 0 });
    },
    [filters, navigateTo, runRoomSearch, sortBy]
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
      navigateTo('detail');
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

  const refreshMapPins = useCallback(
    async (radiusKm = mapRadius) => {
      const reqId = ++mapReqIdRef.current;
      setMapLoading(true);
      setMapError(null);
      try {
        const pins = await api.fetchMapRooms(cityRef.current, radiusKm, null);
        if (reqId !== mapReqIdRef.current) return;
        const mapped = pins.map(mapMapPinToUi);
        setMapPins(mapped);
        setMapHasLoaded(true);
        if (mapped.length > 0) {
          setMapSelectedId((prev) => (mapped.some((m) => m.id === prev) ? prev : mapped[0].id));
        }
      } catch (err) {
        if (reqId !== mapReqIdRef.current) return;
        setMapError(err instanceof Error ? err.message : 'Could not load nearby map listings.');
        setMapHasLoaded(true);
      } finally {
        if (reqId === mapReqIdRef.current) {
          setMapLoading(false);
        }
      }
    },
    [mapRadius]
  );

  const toggleSave = useCallback(
    async (id) => {
      if (!id || id === 'preview-card') return;
      if (!requireAuth('save rooms to your Wishlist')) return;

      const wasSaved = savedIds.has(id);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(id);
        else next.add(id);
        return next;
      });

      try {
        const res = await api.toggleWishlist(id);
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (res.isSaved) next.add(id);
          else next.delete(id);
          return next;
        });
        showToast(res.isSaved ? 'Saved to Wishlist' : 'Removed from Wishlist');
        api.fetchMyWishlist().then((w) => setWishlistItems(w.map((r) => mapRoomToUi(r, 'card')))).catch(() => {});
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
    [requireAuth, savedIds, showToast]
  );

  // ============================================================================
  // Phase 6 — Reviews & Reporting
  // ============================================================================

  const openRating = useCallback(
    (id, targetType = 'ROOM') => {
      if (!id || id === 'preview-card') return;
      if (!requireAuth('write a review')) return;
      setRatingModal({ listingId: id, targetType, stars: 0, tags: [], note: '' });
    },
    [requireAuth]
  );

  const submitRating = useCallback(async () => {
    if (!ratingModal) return;
    if (!ratingModal.stars) {
      showToast('Tap a star to submit your rating');
      return;
    }
    const { listingId, targetType = 'ROOM', stars, tags, note } = ratingModal;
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
          refreshHomeFeed(cityRef.current, homeCategory);
        } else {
          refreshMesses(cityRef.current, messSearchDraft, messDietFilter);
        }
      }, 450);
      showToast(<>Rated {stars}<Star size={14} fill="currentColor" /> — Thanks for your feedback!</>);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not submit review');
    }
  }, [homeCategory, messDietFilter, messSearchDraft, ratingModal, refreshHomeFeed, refreshMesses, runWithLoader, showToast]);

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
    if (!reportModal) return;
    const { targetType, targetId, reason, details } = reportModal;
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
  }, [reportModal, runWithLoader, showToast]);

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
        setActiveModal(null);
        showToast('Visit request sent! Check Inbox to coordinate.');
        await refreshAuthenticatedData();
        if (res.conversationId) {
          setActiveChatId(res.conversationId);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not book visit');
      }
    },
    [refreshAuthenticatedData, requireAuth, runWithLoader, showToast]
  );

  const openChat = useCallback(
    async (cid) => {
      if (!requireAuth('open your Inbox')) return;
      const reqId = ++chatReqIdRef.current;
      setActiveChatId(cid);
      setChatMessagesLoadingId(cid);
      setChatMessagesError(null);
      setConversations((prev) => prev.map((c) => (c.id === cid ? { ...c, unread: 0 } : c)));
      navigateTo('chat');
      try {
        const msgs = await api.fetchConversationMessages(cid, 50);
        if (reqId !== chatReqIdRef.current) return;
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
      try {
        const conv = await runWithLoader(() => api.startConversation(listingId), 350);
        const msgs = await api.fetchConversationMessages(conv.id, 50);
        const mappedMsgs = msgs.map((m) => mapMessageToUi(m, userRef.current?.id));
        const uiConv = mapConversationToUi(conv, mappedMsgs);
        setConversations((prev) => [uiConv, ...prev.filter((c) => c.id !== uiConv.id)]);
        setActiveChatId(uiConv.id);
        navigateTo('chat');
        stompManager.sendChatRead({ conversationId: uiConv.id, upToMessageId: null });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not start conversation');
      }
    },
    [navigateTo, requireAuth, runWithLoader, showToast]
  );

  const sendChatMessage = useCallback(
    (chatId, text) => {
      const clean = text.trim();
      if (!clean || !chatId) return;
      const clientMessageId = generateUuid();
      const optimisticMsg = {
        id: `temp-${clientMessageId}`,
        conversationId: chatId,
        senderUserId: userRef.current?.id,
        sender: 'user',
        text: clean,
        time: 'Sending…',
        isRead: false,
        clientMessageId,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                lastMessagePreview: clean,
                lastMessageAt: new Date().toISOString(),
                messages: [...(c.messages || []), optimisticMsg],
              }
            : c
        )
      );
      const sent = stompManager.sendChatMessage({
        conversationId: chatId,
        body: clean,
        clientMessageId,
      });
      if (!sent) {
        showToast('Reconnecting chat… please retry in a moment.');
      }
    },
    [showToast]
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
          refreshHomeFeed(cityRef.current, homeCategory),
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
    const w = listWizard;
    try {
      const created = await runWithLoader(async () => {
        const input = {
          isOwner: Boolean(w.isOwner),
          electricityBillToken: w.isOwner ? w.electricityBillToken : null,
          title: w.title.trim() || `${w.locality} ${w.roomType} Stay`,
          category: mapCategoryToApi(w.category),
          roomType: mapRoomTypeToApi(w.roomType),
          city: cityRef.current,
          locality: w.locality,
          nearCollege: w.nearCollege?.trim() || null,
          pricingMode: w.pricingMode || 'PER_HEAD',
          totalMonthlyRent:
            w.pricingMode === 'TOTAL_UNIT' ? Number(w.totalMonthlyRent) || 9600 : null,
          monthlyRent: w.pricingMode === 'PER_HEAD' ? Number(w.price) || 4800 : null,
          securityDeposit: Number(w.securityDeposit) || 0,
          brokerageCharge: Number(w.brokerageCharge) || 0,
          maintenanceCharge: Number(w.maintenanceCharge) || 0,
          otherCharges: Number(w.otherCharges) || 0,
          maxOccupancy: Number(w.maxOccupancy) || Number(w.vacancy) || 1,
          availableOccupancy: Number(w.vacancy) || 1,
          preferredFor: mapPreferredForToApi(w.gender),
          furnishing: mapFurnishingToApi(w.furnishing),
          amenities: [...w.amenities],
          landmarks: [`Near ${w.locality}`],
          houseRules: ['Zero brokerage direct listing'],
          availableFrom: w.availableFrom || new Date().toISOString().slice(0, 10),
          minRentalMonths: Number(w.minRentalMonths) || 6,
          approxLat: Number(w.approxLat) || 17.6805,
          approxLng: Number(w.approxLng) || 74.0183,
          exactAddress: w.exactAddress.trim() || `${w.locality}, ${cityRef.current}`,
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
        refreshHomeFeed(cityRef.current, homeCategory),
        refreshAuthenticatedData(),
      ]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish room');
    }
  }, [homeCategory, listWizard, refreshAuthenticatedData, refreshHomeFeed, requireAuth, runWithLoader, showToast]);

  const publishMessListing = useCallback(async () => {
    if (!requireAuth('post a mess')) return;
    const mw = messWizard;
    if (!mw.ownerConfirmed) {
      showToast('Please confirm you are the Mess Owner');
      return;
    }
    if (!mw.name.trim()) {
      showToast('Please enter the mess name');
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
          city: cityRef.current,
          locality: mw.locality,
          dietType: mapDietToApi(mw.diet),
          timings: mw.timings.trim(),
          dailyRate: Number(mw.dailyRate) || 85,
          monthlyTiffinRate: Number(mw.tiffinRate) || 2600,
          mealPlans: mw.mealPlans?.trim() || null,
          menuHighlight: mw.menuHighlight.trim() || 'Fresh daily thali & monthly tiffin available',
          subscriptionDetails: mw.subscriptionDetails?.trim() || null,
          contactPhone: mw.contactPhone?.trim() || null,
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
        refreshMesses(cityRef.current, messSearchDraft, messDietFilter),
        refreshAuthenticatedData(),
      ]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish mess');
    }
  }, [messDietFilter, messSearchDraft, messWizard, refreshAuthenticatedData, refreshMesses, requireAuth, runWithLoader, showToast]);

  // ============================================================================
  // Phase 1 — Auth Session Completion & Logout
  // ============================================================================

  const completeAuth = useCallback(
    async (authPayload, message, opts = {}) => {
      const { accessToken, refreshToken, user: rawUser } = authPayload;
      const uiUser = mapUserToUi(rawUser);
      persistAuthSession(accessToken, refreshToken, rawUser, true);
      setUser(uiUser);
      setIsAuthLoading(false);
      setAuthHydrated(true);
      stompManager.connect();
      await refreshAuthenticatedData();
      if (!opts.stayOnAuth) {
        setHistory((prev) => {
          const copy = [...prev];
          const prevScreen = copy.pop();
          const target = prevScreen && prevScreen !== 'auth' ? prevScreen : 'home';
          setActiveScreen(target);
          if (typeof window !== 'undefined' && SCREEN_TO_PATH[target]) {
            window.history.replaceState({}, '', SCREEN_TO_PATH[target]);
          }
          return copy;
        });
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

  const logoutUser = useCallback(async () => {
    await runWithLoader(() => api.logoutSession().catch(() => true), 350);
    handleLocalSessionClear('LOGOUT', true);
    showToast('Logged out successfully');
    navigateTo('home', { replace: true });
  }, [handleLocalSessionClear, navigateTo, runWithLoader, showToast]);

  const unreadInboxCount = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);
  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const value = {
    activeScreen,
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
    messDetailModal,
    setMessDetailModal,
    messWizard,
    setMessWizard,
    searchQuery,
    searchDraft,
    setSearchDraft,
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
    mapRadius,
    setMapRadius,
    mapPins,
    mapSelectedId,
    setMapSelectedId,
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
    skipInitialLoader,
    runWithLoader,
    isAuthLoading,
    authHydrated,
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
    openAuth,
    requireAuth,
    completeAuth,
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
    refreshMapPins,
    refreshAuthenticatedData,
    runRoomSearch,
    executeSearch,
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
    respondToVisit,
    cancelVisitAction,
    submitVisitOutcome,
    publishRoomListing,
    publishMessListing,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
