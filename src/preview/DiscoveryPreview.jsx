import React, { useEffect, useState } from 'react';
import { AppStateContext } from '../store/AppStateContext';
import { createDefaultFilters, getFilteredListings } from '../lib/filterEngine';
import { Navbar } from '../components/layout/Navbar';
import { BottomNav } from '../components/layout/BottomNav';
import { SiteHomePage } from '../pages/SiteHomePage';
import { AboutPage } from '../pages/AboutPage';
import { HomePage } from '../pages/rooms/HomePage';
import { SearchPage } from '../pages/rooms/SearchPage';
import { ResultsPage } from '../pages/rooms/ResultsPage';
import { FilterPage } from '../pages/rooms/FilterPage';
import { Modals } from '../components/layout/Modals';
import { FeedbackOverlays } from '../features/notifications/components/FeedbackOverlays';
import { createFreshListWizard, createFreshMessWizard } from '../store/AppStateContext';
import {
  member,
  roomData,
  mealData,
  threads,
  alerts,
  preferences,
  reviews,
  visits,
} from './fixtures';
import { localChanges } from './localActions';
import { ListingDetailPage } from '../pages/rooms/ListingDetailPage';
import { MessPage } from '../pages/mess/MessPage';
import { ListRoomPage } from '../pages/rooms/ListRoomPage';
import { ListMessPage } from '../pages/mess/ListMessPage';
import { MapPage } from '../pages/rooms/MapPage';
import { WishlistPage } from '../pages/rooms/WishlistPage';
import { InboxPage } from '../pages/inbox/InboxPage';
import { NotificationsPage } from '../pages/notifications/NotificationsPage';
import { ProfilePage } from '../pages/account/ProfilePage';
import { AuthPage } from '../pages/auth/AuthPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { popularAreas } from './listings';
import './preview.css';

const pages = {
  detail: ['/detail', ListingDetailPage],
  mess: ['/mess', MessPage],
  'list-room': ['/list-room', ListRoomPage],
  'list-mess': ['/list-mess', ListMessPage],
  map: ['/map', MapPage],
  wishlist: ['/wishlist', WishlistPage],
  messages: ['/inbox', InboxPage],
  chat: ['/inbox', InboxPage],
  notifications: ['/notifications', NotificationsPage],
  profile: ['/profile', ProfilePage],
  auth: ['/auth', AuthPage],
  404: ['/404', NotFoundPage],
  landing: ['/', SiteHomePage],
  about: ['/about', AboutPage],
  home: ['/rooms', HomePage],
  results: ['/results', ResultsPage],
  search: ['/search', SearchPage],
  filter: ['/filter', FilterPage],
};
const currentPage = () =>
  Object.keys(pages).find((key) => pages[key][0] === location.pathname) || '404';
const empty = new URLSearchParams(location.search).get('empty') === '1';
const params = new URLSearchParams(location.search);
const noop = () => {};

// Mount production screens with local data only. No live provider, storage,
// API calls or mutations. The production controls read this in-memory context.
export default function DiscoveryPreview() {
  const [activeScreen, setScreen] = useState(currentPage);
  const [homeCategory, setHomeCategory] = useState('All');
  const [resultsCategory, setResultsCategory] = useState('All');
  const [searchQuery, setQuery] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [filters, setFilters] = useState(createDefaultFilters);
  const [draftFilters, setDraftFilters] = useState(createDefaultFilters);
  const [savedIds, setSaved] = useState(
    () => new Set(empty ? [] : roomData.slice(1, 5).map((item) => item.id)),
  );
  const [hoverPeek, setHoverPeek] = useState(null);
  const [inventory, setInventory] = useState(empty ? [] : roomData);
  const [meals, setMeals] = useState(empty ? [] : mealData);
  const [city, setCity] = useState('Satara');
  const [activeModal, setActiveModal] = useState(null);
  const [detailId, setDetailId] = useState(roomData[1].id);
  const [detailSlide, setDetailSlide] = useState(0);
  const [ratingModal, setRatingModal] = useState(null);
  const [reportModal, setReportModal] = useState(null);
  const [messDetailModal, setMessDetailModal] = useState(null);
  const [messDietFilter, setMessDietFilter] = useState('All');
  const [messSearchDraft, setMessSearchDraft] = useState('');
  const [visitDate, setVisitDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [visitTime, setVisitTime] = useState('11:00 AM');
  const [visitFollowupModal, setVisitFollowupModal] = useState(null);
  const [mapLayerMode, setMapLayerMode] = useState('BOTH');
  const [mapDietType, setMapDietType] = useState('ALL');
  const [mapSelectedId, setMapSelectedId] = useState('');
  const [mapSelectedKind, setMapSelectedKind] = useState('ROOM');
  const [profileTab, setProfileTab] = useState(params.get('tab') || 'visits');
  const [inboxTab, setInboxTab] = useState('all');
  const [notifTab, setNotifTab] = useState('all');
  const [notifications, setNotifications] = useState(empty ? [] : alerts);
  const [activeChatId, setActiveChatId] = useState('chat-0');
  const [conversations, setConversations] = useState(empty ? [] : threads);
  const [scheduledVisits, setScheduledVisits] = useState(empty ? [] : visits);
  const [notifPreferences, setNotifPreferences] = useState(preferences);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [authMode, setAuthMode] = useState(params.get('auth') || 'signin');
  const [user, setUser] = useState(
    params.has('guest') || location.pathname === '/auth' ? null : member,
  );
  const [listWizard, setListWizard] = useState(createFreshListWizard);
  const [messWizard, setMessWizard] = useState(createFreshMessWizard);
  const [message, setMessage] = useState('');

  useEffect(() => {
    document.title = 'Visual preview · Sample data | ' + document.title;
    const back = () => {
      resetDialogs();
      setScreen(currentPage());
    };
    window.addEventListener('popstate', back);
    return () => {
      window.removeEventListener('popstate', back);
      document.title = document.title.replace('Visual preview · Sample data | ', '');
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2200);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    const apply =
      (setter) =>
      ({ detail }) =>
        setter((items) =>
          items
            .map((item) => (item.id === detail.id ? { ...item, ...detail } : item))
            .filter((item) => !item.removed),
        );
    const room = apply(setInventory);
    const meal = apply(setMeals);
    localChanges.addEventListener('room', room);
    localChanges.addEventListener('meal', meal);
    return () => {
      localChanges.removeEventListener('room', room);
      localChanges.removeEventListener('meal', meal);
    };
  }, []);

  function resetDialogs() {
    setActiveModal(null);
    setRatingModal(null);
    setReportModal(null);
    setMessDetailModal(null);
    setVisitFollowupModal(null);
    setHoverPeek(null);
  }

  function openDetail(id) {
    setDetailId(id);
    setDetailSlide(0);
    navigateTo('detail');
  }
  function openChat(id) {
    setActiveChatId(id);
    setConversations((items) => items.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    navigateTo('chat');
  }

  function updateVisit(id, status) {
    const patch = (v) => (v.id === id ? { ...v, status, apiStatus: status.toUpperCase() } : v);
    setScheduledVisits((items) => items.map(patch));
    setConversations((items) =>
      items.map((c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.visitCard ? { ...m, visitCard: patch(m.visitCard) } : m,
        ),
      })),
    );
  }

  function unavailable() {
    setHoverPeek(null);
    setMessage('This action is unavailable in the visual preview.');
  }

  function navigateTo(screen) {
    if (!Object.hasOwn(pages, screen)) return unavailable();
    resetDialogs();
    if (screen === 'filter') setDraftFilters(filters);
    history.pushState({ preview: true }, '', pages[screen][0] + location.search);
    setScreen(screen);
    window.scrollTo(0, 0);
  }

  function executeSearch(query, preset) {
    setQuery(query.trim());
    setSearchDraft(query.trim());
    setResultsCategory(preset?.category || 'All');
    if (preset)
      setFilters({
        ...createDefaultFilters(),
        maxBudget: preset.maxBudget ?? 16000,
        verifiedOnly: Boolean(preset.verifiedOnly),
      });
    navigateTo('results');
  }

  const listings =
    activeScreen === 'home' && homeCategory !== 'All'
      ? inventory.filter((item) => item.category === homeCategory)
      : inventory;
  const searchResults = getFilteredListings(
    inventory,
    searchQuery,
    resultsCategory,
    filters,
    sortBy.replace('_', '-'),
  );
  const newest = (a, b) => age(a) - age(b);
  function age(item) {
    return item.addedLabel === 'Today'
      ? 0
      : item.addedLabel === 'Yesterday'
        ? 1
        : parseInt(item.addedLabel, 10);
  }
  if (sortBy === 'newest') searchResults.sort(newest);

  const detailData = inventory.find((item) => item.id === detailId);
  const messes = meals.filter(
    (m) =>
      (messDietFilter === 'All' || messDietFilter === m.diet) &&
      [m.name, m.locality, m.city]
        .join(' ')
        .toLowerCase()
        .includes(messSearchDraft.trim().toLowerCase()),
  );
  const value = {
    activeScreen,
    navigateTo,
    navigateBack: () => (history.state?.preview ? history.back() : navigateTo('home')),

    supportedCities: [{ name: 'Satara', isActive: true }],
    popularAreas: empty ? [] : popularAreas,
    listings,
    myListingIds: [roomData[4].id],

    homeCategory,
    setHomeCategory,
    homeFeedData: {
      exploreNearYou: listings,
      popularListings: [...listings].sort((a, b) => b.rating - a.rating).slice(0, 4),
      recentlyAdded: [...listings].sort(newest).slice(0, 4),
    },
    filters,
    setFilters,
    draftFilters,
    setDraftFilters,
    sortBy,
    setSortBy,
    searchQuery,
    searchDraft,
    setSearchDraft,
    resultsCategory,
    setResultsCategory,
    executeSearch,
    searchResults,
    searchTotalCount: searchResults.length,
    recentSearches: [],
    runRoomSearch: noop, // derived above from the same form state
    savedIds,
    toggleSave: (id) =>
      setSaved((previous) => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    hoverPeek,
    setHoverPeek,
    city,
    setCity,
    activeModal,
    setActiveModal,
    detailId,
    setDetailId,
    detailSlide,
    setDetailSlide,
    ratingModal,
    setRatingModal,
    reportModal,
    setReportModal,
    messDetailModal,
    setMessDetailModal,
    messDietFilter,
    setMessDietFilter,
    messSearchDraft,
    setMessSearchDraft,
    visitDate,
    setVisitDate,
    visitTime,
    setVisitTime,
    visitFollowupModal,
    setVisitFollowupModal,
    mapLayerMode,
    setMapLayerMode,
    mapDietType,
    setMapDietType,
    mapPins: inventory,
    mapMessPins: messes,
    mapCameraKey: 0,
    mapSelectedId,
    setMapSelectedId,
    mapSelectedKind,
    setMapSelectedKind,
    refreshViewportMap: noop,
    profileTab,
    setProfileTab,
    inboxTab,
    setInboxTab,
    notifTab,
    setNotifTab,
    notifications,
    setNotifications,
    activeChatId,
    setActiveChatId,
    conversations,
    setConversations,
    scheduledVisits,
    setScheduledVisits,
    notifPreferences,
    setNotifPreferences,
    editTarget,
    setEditTarget,
    deleteTarget,
    setDeleteTarget,
    authMode,
    setAuthMode,
    user,
    setUser,
    listWizard,
    setListWizard,
    messWizard,
    setMessWizard,
    messes,
    openDetail,
    openChat,
    showToast: setMessage,
    toastMsg: message,
    toastVisible: Boolean(message),
    unreadNotifCount: notifications.filter((n) => n.unread).length,
    unreadInboxCount: conversations.reduce((n, c) => n + c.unread, 0),
    detailData,
    detailReviews: reviews,
    detailMovingInCost: detailData && {
      firstMonthRent: detailData.price,
      securityDeposit: detailData.deposit,
      estimatedTotalUpfront: detailData.price + detailData.deposit,
    },
    myListings: inventory.filter((item) => item.owner.id === user?.id),
    myMessListings: user ? meals.filter((meal) => meal.id === mealData[0].id) : [],
    openRating: (listingId, targetType = 'ROOM') =>
      setRatingModal({ listingId, targetType, stars: 0, tags: [], note: '' }),
    openReport: (targetType, targetId, targetTitle) =>
      setReportModal({ targetType, targetId, targetTitle, reason: 'INCORRECT_INFO', details: '' }),
    submitRating: () => {
      if (ratingModal.stars) {
        setRatingModal(null);
        setMessage('Preview only · No rating sent');
      }
    },
    submitReport: () => {
      setReportModal(null);
      setMessage('Preview only · No report sent');
    },
    openVisitModal: () => setActiveModal('visit'),
    confirmBookVisit: ({ listingId, date, time }) => {
      setScheduledVisits((prev) => [
        {
          id: crypto.randomUUID(),
          listingId,
          visitorUserId: user?.id,
          date,
          time,
          title: detailData.title,
          locality: detailData.locality,
          apiStatus: 'PENDING',
          status: 'Pending',
        },
        ...prev,
      ]);
      setActiveModal(null);
      setMessage('Preview visit added to your profile');
    },
    respondToVisit: (id, action) =>
      updateVisit(id, action === 'ACCEPT' ? 'Accepted' : 'Rescheduled'),
    cancelVisitAction: (id) => updateVisit(id, 'Cancelled'),
    submitVisitOutcome: ({ visitId, joined }) => {
      setScheduledVisits((prev) =>
        prev.map((v) =>
          v.id === visitId ? { ...v, outcome: joined ? 'JOINED' : 'NOT_JOINED' } : v,
        ),
      );
      setVisitFollowupModal(null);
    },
    refreshMesses: noop,
    refreshHomeFeed: noop,
    refreshAuthenticatedData: noop,
    stompConnected: true,
    openChatForListing: (id) => {
      const existing = conversations.find((c) => c.listingId === id);
      if (existing) return openChat(existing.id);
      const chat = {
        id: 'chat-' + id,
        listingId: id,
        ownerName: detailData.owner.name,
        propertyTitle: detailData.title,
        locality: detailData.locality,
        unread: 0,
        messages: [],
      };
      setConversations((prev) => [chat, ...prev]);
      openChat(chat.id);
    },
    sendChatMessage: (id, text) =>
      setConversations((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, messages: [...c.messages, { sender: 'user', text, time: 'Now' }] }
            : c,
        ),
      ),
    publishRoomListing: () =>
      setListWizard((prev) => ({ ...prev, publishedListingId: 'preview-only' })),
    publishMessListing: () => {
      if (!messWizard.ownerConfirmed) return setMessage('Please confirm you are the Mess Owner');
      if (!messWizard.name.trim()) return setMessage('Please enter the mess name');
      if (!messWizard.photos.length) return setMessage('Add at least 1 meal photo to post');
      setMessWizard((prev) => ({ ...prev, publishedMessId: 'preview-only' }));
    },
    openAuth: (mode) => {
      setAuthMode(mode);
      navigateTo('auth');
    },
    requireAuth: () => {
      if (user) return true;
      navigateTo('auth');
      return false;
    },
    runWithLoader: (fn) => fn(),
    completeAuth: ({ user }, message, options) => {
      setUser(user);
      if (!options?.stayOnAuth) navigateTo('home');
    },
    updateLocalUser: (fields) => setUser((prev) => ({ ...prev, ...fields })),
    logoutUser: () => {
      setUser(null);
      navigateTo('auth');
    },
    handleLocalSessionClear: () => setUser(null),
  };
  const Page = pages[activeScreen][1];
  return (
    <AppStateContext.Provider value={value}>
      <div
        className="discovery-preview"
        onLoadCapture={(event) => {
          if (event.target.tagName === 'IMG') event.target.dataset.ready = 'true';
        }}
      >
        <Navbar />
        <main>
          <Page />
        </main>
        <BottomNav />
        <Modals />
        <FeedbackOverlays />
      </div>
    </AppStateContext.Provider>
  );
}
