import {
  ArrowRight,
  BedDouble,
  Building2,
  DoorOpen,
  Heart,
  Home,
  Map,
  MapPin,
  Search,
  Star,
  Users,
  Utensils,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { AddressAutocomplete } from '../components/geo/AddressAutocomplete';
import { LocationPromptCard } from '../components/geo/LocationPromptCard';
import { SiteFooter } from '../components/layout/SiteFooter';
import { BrandSelect } from '../components/ui/BrandSelect';
import { RoomPhotoVisual } from '../components/ui/RoomVisual';
import { ErrorState, Skeleton, SkeletonCard, SkeletonImage } from '../components/ui/skeleton';
import {
  formatINR,
  formatRoomLocationLine,
  formatVacancyShort,
  getListingPhotos,
} from '../lib/formatters';
import { useAppState } from '../store/AppStateContext';
import '../theme/site.css';

const QUICK_CATEGORIES = [
  { id: 'rooms', label: 'Rooms', icon: BedDouble, preset: { category: 'Rooms' } },
  { id: 'flats', label: 'Flats', icon: Building2, preset: { category: 'Flat' } },
  { id: 'pg', label: 'PG', icon: Home, preset: { category: 'PG' } },
  { id: 'hostels', label: 'Hostels', icon: DoorOpen, preset: { category: 'Hostel' } },
  { id: 'shared', label: 'Shared accommodation', icon: Users, query: 'Sharing' },
];

const ROOM_TYPES = [
  { value: 'All', label: 'All types' },
  { value: 'Rooms', label: 'Rooms' },
  { value: 'Flat', label: 'Flats' },
  { value: 'PG', label: 'PG' },
  { value: 'Hostel', label: 'Hostels' },
];

const ROOM_BUDGETS = [
  { value: 16000, label: 'Any budget' },
  { value: 4000, label: 'Up to ₹4,000' },
  { value: 6000, label: 'Up to ₹6,000' },
  { value: 8000, label: 'Up to ₹8,000' },
  { value: 12000, label: 'Up to ₹12,000' },
  { value: 15000, label: 'Up to ₹15,000' },
];

const MESS_DIETS = [
  { value: 'All', label: 'All preferences' },
  { value: 'Veg', label: 'Veg' },
  { value: 'Non-Veg', label: 'Non-Veg' },
  { value: 'Veg & Non-Veg', label: 'Veg & Non-Veg' },
];

const DIFFERENCE_ITEMS = [
  {
    num: '01',
    title: 'Transparent pricing',
    desc: 'Rent, security deposit and brokerage shown separately.',
  },
  {
    num: '02',
    title: 'Clear contact information',
    desc: 'Understand what contact details have been verified.',
  },
  {
    num: '03',
    title: 'Location discovery',
    desc: 'Explore properties around preferred localities.',
  },
  {
    num: '04',
    title: 'Community insights',
    desc: 'Access available reviews and useful local information.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Search',
    desc: 'Filter rooms, flats, PGs or messes by city, locality and preferences.',
  },
  {
    num: '02',
    title: 'Compare',
    desc: 'Review rent, deposit, brokerage, photos and nearby options side by side.',
  },
  {
    num: '03',
    title: 'Contact',
    desc: 'Message property listers or mess operators directly inside RoomMitra.',
  },
  {
    num: '04',
    title: 'Visit',
    desc: 'See the place and neighbourhood in person before you decide.',
  },
];

function DietIndicator({ diet }) {
  const normalized = String(diet || '').toLowerCase();
  const isPureVeg = normalized === 'veg';
  const isNonVeg = normalized === 'non-veg';
  const toneClass = isPureVeg ? 'is-veg' : isNonVeg ? 'is-nonveg' : 'is-mixed';

  return (
    <span className={`rm-hp-diet ${toneClass}`}>
      <span className="rm-hp-diet-dot" aria-hidden="true" />
      {diet || 'Veg & Non-Veg'}
    </span>
  );
}

function HeroEmptyVisual({ city, onOpenMap }) {
  return (
    <button type="button" className="rm-hp-hero-fallback" onClick={onOpenMap}>
      <svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="rm-hp-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#dce4e0" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="480" height="360" fill="#f3f6f4" />
        <rect width="480" height="360" fill="url(#rm-hp-grid)" />
        <path
          d="M 48 258 H 148 Q 172 258 172 234 V 164 Q 172 140 196 140 H 316 Q 340 140 340 116 V 64"
          fill="none"
          stroke="#0f513c"
          strokeWidth="2"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        <path
          d="M 122 52 V 196 Q 122 220 146 220 H 294 Q 318 220 318 244 V 306"
          fill="none"
          stroke="#0f3d2e"
          strokeWidth="1.5"
          strokeOpacity="0.22"
          strokeLinecap="round"
        />
        <circle cx="240" cy="140" r="8" fill="#0f513c" />
        <circle cx="240" cy="140" r="3.2" fill="#ffffff" />
        <circle cx="172" cy="220" r="5" fill="#b45332" />
      </svg>
      <div className="rm-hp-hero-fallback-meta">
        <span>{city ? `Explore neighbourhoods in ${city}` : 'Explore nearby neighbourhoods on map'}</span>
        <ArrowRight size={15} />
      </div>
    </button>
  );
}

export function SiteHomePage() {
  const {
    activeLocation,
    locationStatus,
    locationLabel,
    selectPlaceSuggestion,
    detectCurrentLocation,
    city,
    listings,
    homeFeedData,
    messes,
    savedIds,
    homeLoading,
    homeHasLoaded,
    homeError,
    messLoading,
    messHasLoaded,
    messError,
    setActiveModal,
    setMessSearchDraft,
    setMessSearchQuery,
    setMessDietFilter,
    setMessDetailModal,
    refreshHomeFeed,
    refreshMesses,
    navigateTo,
    executeSearch,
    executePlaceSearch,
    openDetail,
    toggleSave,
    showToast,
  } = useAppState();

  const [searchMode, setSearchMode] = useState('rooms'); // 'rooms' | 'mess'
  const [roomQuery, setRoomQuery] = useState('');
  const [roomPlace, setRoomPlace] = useState(null);
  const [roomCategory, setRoomCategory] = useState('All');
  const [roomBudget, setRoomBudget] = useState(16000);
  const [messQuery, setMessQuery] = useState('');
  const [messPlace, setMessPlace] = useState(null);
  const [messDiet, setMessDiet] = useState('All');

  const displayArea = locationLabel || city || '';
  const needsLocationGate = locationStatus === 'NEEDS_LOCATION' && !activeLocation;

  const recentRooms = useMemo(() => {
    const source =
      homeFeedData?.recentlyAdded && homeFeedData.recentlyAdded.length > 0
        ? homeFeedData.recentlyAdded
        : listings;
    return (source || []).slice(0, 6);
  }, [homeFeedData, listings]);

  const heroRoom = useMemo(() => {
    const pool = [
      ...(homeFeedData?.popularListings || []),
      ...(homeFeedData?.exploreNearYou || []),
      ...(listings || []),
    ];
    return pool.find((item) => getListingPhotos(item).length > 0) || pool[0] || null;
  }, [homeFeedData, listings]);

  const featuredMess = messes?.[0] || null;
  const secondaryMesses = useMemo(() => (messes || []).slice(1, 5), [messes]);

  const isRoomsInitialLoading = Boolean(
    locationStatus === 'INITIALIZING' || (homeLoading && !homeHasLoaded && recentRooms.length === 0)
  );
  const isHeroLoading = Boolean(
    locationStatus === 'INITIALIZING' || (homeLoading && !homeHasLoaded && !heroRoom)
  );
  const isMessInitialLoading = Boolean(
    locationStatus === 'INITIALIZING' ||
      (messLoading && !messHasLoaded && (messes || []).length === 0)
  );

  const handleRoomSubmit = (e) => {
    e.preventDefault();
    const presets = {
      category: roomCategory,
      maxBudget: Number(roomBudget) || 16000,
    };
    if (roomPlace && roomPlace.title === roomQuery.trim()) {
      executePlaceSearch(roomPlace, presets);
    } else {
      executeSearch(roomQuery, presets);
    }
  };

  const handleMessSubmit = (e) => {
    e.preventDefault();
    const clean = messQuery.trim();
    if (messPlace && messPlace.title === clean) {
      selectPlaceSuggestion(messPlace);
      setMessSearchDraft('');
      setMessSearchQuery?.('');
      setMessDietFilter(messDiet);
      const isDistrict = messPlace.resultType === 'DISTRICT';
      refreshMesses(null, '', messDiet, {
        scope: isDistrict ? 'DISTRICT' : 'LOCALITY',
        district: messPlace.district || messPlace.city || (isDistrict ? messPlace.title : null),
        lat: messPlace.lat,
        lng: messPlace.lng,
        radiusKm: isDistrict ? null : 20,
      });
    } else {
      setMessSearchDraft(clean);
      setMessSearchQuery?.(clean);
      setMessDietFilter(messDiet);
      refreshMesses(activeLocation, clean, messDiet);
    }
    navigateTo('mess');
  };

  const handleQuickCategory = (cat) => {
    if (cat.query) {
      executeSearch(cat.query);
    } else {
      executeSearch('', cat.preset);
    }
  };

  return (
    <div className="rm-site rm-hp">
      {/* SECTION 2 — HERO / SEARCH EXPERIENCE */}
      <section className="rm-hp-hero">
        <div className="market-width rm-hp-hero-grid">
          <div className="rm-hp-hero-left">
            <p className="rm-hp-eyebrow">
              {displayArea
                ? `Accommodation & mess in ${displayArea}`
                : 'Location-first rooms & monthly mess discovery'}
            </p>
            <h1>Find your place. Feel at home.</h1>
            <p className="rm-hp-lead">
              Discover rooms, flats and monthly mess services near your location.
            </p>

            {/* Dual-mode Search Interface */}
            <div className={`rm-hp-search-card${searchMode === 'mess' ? ' is-mess' : ''}`}>
              <div className="rm-hp-search-tabs" role="tablist" aria-label="Search type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'rooms'}
                  className={searchMode === 'rooms' ? 'is-active' : ''}
                  onClick={() => setSearchMode('rooms')}
                >
                  Rooms
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'mess'}
                  className={searchMode === 'mess' ? 'is-active is-mess' : ''}
                  onClick={() => setSearchMode('mess')}
                >
                  Mess
                </button>
              </div>

              {searchMode === 'rooms' ? (
                <form className="rm-hp-search-form" onSubmit={handleRoomSubmit}>
                  <div className="rm-hp-search-row">
                    <button
                      type="button"
                      className="rm-hp-city-btn"
                      onClick={() => setActiveModal('city')}
                      title="Change location"
                    >
                      <MapPin size={16} aria-hidden="true" />
                      <span>{displayArea || 'Set location'}</span>
                    </button>
                    <AddressAutocomplete
                      tone="rooms"
                      showIcon={false}
                      value={roomQuery}
                      onValueChange={(next) => {
                        setRoomQuery(next);
                        setRoomPlace(null);
                      }}
                      nearLat={activeLocation?.lat ?? null}
                      nearLng={activeLocation?.lng ?? null}
                      placeholder="Area, college, or city (e.g. Pimpri-Chinchwad, Wakad)…"
                      ariaLabel="Search rooms by area, college or city"
                      onSelect={(place) => {
                        setRoomPlace(place);
                        selectPlaceSuggestion(place);
                      }}
                      onFreeTextSubmit={(raw) =>
                        executeSearch(raw, {
                          category: roomCategory,
                          maxBudget: Number(roomBudget) || 16000,
                        })
                      }
                      onUseCurrentLocation={() => {
                        detectCurrentLocation().catch(() =>
                          showToast('Location permission denied — type an area to search')
                        );
                      }}
                      inputClassName="rm-hp-search-input w-full pr-8"
                    />
                  </div>

                  <div className="rm-hp-search-controls">
                    <BrandSelect
                      ariaLabel="Accommodation type"
                      value={roomCategory}
                      options={ROOM_TYPES}
                      onChange={setRoomCategory}
                      tone="rooms"
                    />

                    <BrandSelect
                      ariaLabel="Maximum monthly budget"
                      value={roomBudget}
                      options={ROOM_BUDGETS}
                      onChange={(val) => setRoomBudget(Number(val))}
                      tone="rooms"
                    />

                    <button type="submit" className="rm-hp-search-submit">
                      <Search size={16} aria-hidden="true" />
                      <span>Search</span>
                    </button>
                  </div>
                </form>
              ) : (
                <form className="rm-hp-search-form" onSubmit={handleMessSubmit}>
                  <div className="rm-hp-search-row">
                    <button
                      type="button"
                      className="rm-hp-city-btn"
                      onClick={() => setActiveModal('city')}
                      title="Change location"
                    >
                      <MapPin size={16} aria-hidden="true" />
                      <span>{displayArea || 'Set location'}</span>
                    </button>
                    <AddressAutocomplete
                      tone="mess"
                      showIcon={false}
                      value={messQuery}
                      onValueChange={(next) => {
                        setMessQuery(next);
                        setMessPlace(null);
                      }}
                      nearLat={activeLocation?.lat ?? null}
                      nearLng={activeLocation?.lng ?? null}
                      placeholder="Area, mess name or city (e.g. Wakad, Kothrud)…"
                      ariaLabel="Search mess by area, locality or city"
                      onSelect={(place) => {
                        setMessPlace(place);
                        selectPlaceSuggestion(place);
                      }}
                      onFreeTextSubmit={(raw) => {
                        const clean = raw.trim();
                        setMessSearchDraft(clean);
                        setMessSearchQuery?.(clean);
                        setMessDietFilter(messDiet);
                        refreshMesses(activeLocation, clean, messDiet);
                        navigateTo('mess');
                      }}
                      onUseCurrentLocation={() => {
                        detectCurrentLocation().catch(() =>
                          showToast('Location permission denied — type an area to search')
                        );
                      }}
                      inputClassName="rm-hp-search-input w-full pr-8"
                    />
                  </div>

                  <div className="rm-hp-search-controls is-mess">
                    <BrandSelect
                      ariaLabel="Food preference"
                      value={messDiet}
                      options={MESS_DIETS}
                      onChange={setMessDiet}
                      tone="mess"
                    />

                    <button type="submit" className="rm-hp-search-submit is-mess">
                      <Search size={16} aria-hidden="true" />
                      <span>Search mess</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="rm-hp-hero-links">
              <button type="button" onClick={() => navigateTo('home')}>
                Browse all rooms
                <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => navigateTo('map')}>
                <Map size={14} aria-hidden="true" />
                Explore on map
              </button>
            </div>
          </div>

          <div className="rm-hp-hero-right">
            {isHeroLoading ? (
              <div className="rm-hp-hero-frame" aria-busy="true">
                <SkeletonImage aspectRatio="4/3" radius={10} />
                <div className="rm-hp-hero-caption">
                  <Skeleton width="58%" height={14} radius={4} />
                  <Skeleton width="20%" height={14} radius={4} />
                </div>
              </div>
            ) : heroRoom ? (
              <figure className="rm-hp-hero-frame">
                <button
                  type="button"
                  className="rm-hp-hero-photo-btn"
                  onClick={() => openDetail(heroRoom.id)}
                >
                  <div className="rm-hp-hero-photo">
                    <RoomPhotoVisual photo={getListingPhotos(heroRoom)[0]} />
                  </div>
                </button>
                <figcaption className="rm-hp-hero-caption">
                  <button
                    type="button"
                    className="rm-hp-hero-caption-title"
                    onClick={() => openDetail(heroRoom.id)}
                  >
                    {heroRoom.title}
                    {(heroRoom.locality || heroRoom.city || displayArea) && (
                      <span>
                        {' '}
                        · {[heroRoom.locality, heroRoom.city || displayArea].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </button>
                  <span className="rm-hp-hero-caption-price">
                    {formatINR(heroRoom.price)}/mo
                  </span>
                </figcaption>
              </figure>
            ) : (
              <HeroEmptyVisual city={city} onOpenMap={() => navigateTo('map')} />
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3 — QUICK DISCOVERY */}
      <nav className="rm-hp-categories" aria-label="Accommodation categories">
        <div className="market-width rm-hp-categories-inner">
          <span className="rm-hp-categories-label">Browse by type</span>
          <div className="rm-hp-category-list no-scrollbar">
            {QUICK_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="rm-hp-category-chip"
                  onClick={() => handleQuickCategory(cat)}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="rm-hp-categories-map"
            onClick={() => navigateTo('map')}
          >
            <Map size={15} aria-hidden="true" />
            <span>Map view</span>
          </button>
        </div>
      </nav>

      {/* SECTION 4 — RECENTLY ADDED PROPERTIES */}
      <section className="rm-hp-section">
        <div className="market-width">
          <div className="rm-hp-section-head">
            <div>
              <h2>Recently added places</h2>
              <p>Explore the latest accommodation options.</p>
            </div>
            <button
              type="button"
              className="rm-hp-section-link"
              onClick={() => navigateTo('home')}
            >
              See all rooms
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          {needsLocationGate ? (
            <LocationPromptCard
              compact
              variant="rooms"
              onSelectPlace={(place) => selectPlaceSuggestion(place)}
              onDetectGps={detectCurrentLocation}
              onError={(msg) => showToast(msg)}
            />
          ) : isRoomsInitialLoading ? (
            <div className="rm-hp-prop-grid" aria-busy="true">
              {[0, 1, 2].map((idx) => (
                <SkeletonCard key={idx} variant="room-compact" />
              ))}
            </div>
          ) : homeError && recentRooms.length === 0 ? (
            <ErrorState
              title="Could not load recent places"
              message={homeError}
              onRetry={() => refreshHomeFeed(activeLocation || city, 'All')}
            />
          ) : recentRooms.length === 0 ? (
            <div className="rm-hp-empty">
              <h3>No listings available near {displayArea || 'this area'} yet</h3>
              <p>
                Check nearby areas on search or share a vacant room, flat or PG bed to help others
                moving here.
              </p>
              <div className="rm-hp-empty-actions">
                <button
                  type="button"
                  className="rm-btn-primary"
                  onClick={() => navigateTo('list-room')}
                >
                  List your property
                </button>
                <button
                  type="button"
                  className="rm-btn-secondary"
                  onClick={() => navigateTo('search')}
                >
                  Search other cities
                </button>
              </div>
            </div>
          ) : (
            <div className="rm-hp-prop-grid">
              {recentRooms.map((item) => {
                const photos = getListingPhotos(item);
                const saved = savedIds.has(item.id);
                const brokerageValue = Number(item.brokerageCharge || 0);
                const depositValue = Number(item.deposit || 0);
                const hasVacancy = Number(item.vacancy) > 0;

                return (
                  <article key={item.id} className="rm-hp-prop-card">
                    <div className="rm-hp-prop-media">
                      <button
                        type="button"
                        className="rm-hp-prop-media-btn"
                        onClick={() => openDetail(item.id)}
                        aria-label={`View ${item.title}`}
                      >
                        <RoomPhotoVisual photo={photos[0]} />
                      </button>
                      <button
                        type="button"
                        className="rm-hp-prop-save"
                        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                        aria-pressed={saved}
                        onClick={() => toggleSave(item.id)}
                      >
                        <Heart
                          size={17}
                          fill={saved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="rm-hp-prop-body">
                      <div className="rm-hp-prop-meta-top">
                        <span>
                          {item.category} · {item.roomType}
                        </span>
                        <span className={`rm-hp-prop-avail${hasVacancy ? '' : ' is-full'}`}>
                          {hasVacancy ? formatVacancyShort(item.vacancy) : 'Unavailable'}
                        </span>
                      </div>

                      <h3 className="rm-hp-prop-title">
                        <button type="button" onClick={() => openDetail(item.id)}>
                          {item.title}
                        </button>
                      </h3>

                      <p className="rm-hp-prop-loc">
                        <MapPin size={13} aria-hidden="true" />
                        <span>
                          {formatRoomLocationLine(item.locality, item.city || city, item.district)}
                        </span>
                      </p>

                      <div className="rm-hp-prop-price">
                        <strong>{formatINR(item.price)}</strong>
                        <span>
                          / month
                          {item.pricingMode === 'TOTAL_UNIT' ? ' · total unit' : ''}
                        </span>
                      </div>

                      <div className="rm-hp-prop-costs">
                        <span>Deposit {formatINR(depositValue)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {brokerageValue > 0
                            ? `Brokerage ${formatINR(brokerageValue)}`
                            : '₹0 brokerage'}
                        </span>
                      </div>

                      <div className="rm-hp-prop-specs">
                        {item.gender && <span>{item.gender}</span>}
                        {item.furnishing && <span>{item.furnishing}</span>}
                        {item.distance != null && <span>{item.distance} km</span>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5 — MESS DISCOVERY (Distinct warm food-discovery layout) */}
      <section className="rm-hp-section rm-hp-mess-section">
        <div className="market-width">
          <div className="rm-hp-section-head">
            <div>
              <h2>Good food, closer to home.</h2>
              <p>Discover monthly mess services around your locality.</p>
            </div>
            <button
              type="button"
              className="rm-hp-section-link is-mess"
              onClick={() => navigateTo('mess')}
            >
              Explore all mess
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          {needsLocationGate ? (
            <LocationPromptCard
              compact
              variant="mess"
              onSelectPlace={(place) => selectPlaceSuggestion(place)}
              onDetectGps={detectCurrentLocation}
              onError={(msg) => showToast(msg)}
            />
          ) : isMessInitialLoading ? (
            <div className="rm-hp-mess-skeleton" aria-busy="true">
              <div className="rm-hp-mess-feature-skel">
                <SkeletonImage aspectRatio="16/10" radius={10} />
                <div className="space-y-3 py-2">
                  <Skeleton width={96} height={14} radius={4} />
                  <Skeleton width="68%" height={24} radius={6} />
                  <Skeleton width="46%" height={14} radius={4} />
                  <Skeleton width="90%" height={14} radius={4} />
                  <Skeleton width="52%" height={20} radius={5} />
                </div>
              </div>
            </div>
          ) : messError && (messes || []).length === 0 ? (
            <ErrorState
              title="Could not load mess services"
              message={messError}
              onRetry={() => refreshMesses(activeLocation || city, '', 'All')}
            />
          ) : !featuredMess ? (
            <div className="rm-hp-empty is-mess">
              <h3>No mess services listed near {displayArea || 'this area'} yet</h3>
              <p>
                Know a reliable local mess or run a monthly tiffin service? Share timings and meal
                rates for people living nearby.
              </p>
              <div className="rm-hp-empty-actions">
                <button
                  type="button"
                  className="rm-hp-btn-mess"
                  onClick={() => navigateTo('list-mess')}
                >
                  <Utensils size={15} aria-hidden="true" />
                  List your mess
                </button>
              </div>
            </div>
          ) : (
            <div className="rm-hp-mess-layout">
              {/* Featured horizontal mess spotlight */}
              <article className="rm-hp-mess-feature">
                <button
                  type="button"
                  className="rm-hp-mess-feature-media"
                  onClick={() => setMessDetailModal({ messId: featuredMess.id, photoIndex: 0 })}
                  aria-label={`View ${featuredMess.name}`}
                >
                  <RoomPhotoVisual
                    photo={
                      featuredMess.photos?.[0] || {
                        label: featuredMess.name,
                        kind: 'thali',
                      }
                    }
                  />
                </button>

                <div className="rm-hp-mess-feature-body">
                  <div className="rm-hp-mess-meta-row">
                    <DietIndicator diet={featuredMess.diet} />
                    {featuredMess.rating > 0 && featuredMess.reviews > 0 && (
                      <span className="rm-hp-mess-rating">
                        <Star size={13} fill="currentColor" aria-hidden="true" />
                        {featuredMess.rating} ({featuredMess.reviews})
                      </span>
                    )}
                  </div>

                  <h3>
                    <button
                      type="button"
                      onClick={() =>
                        setMessDetailModal({ messId: featuredMess.id, photoIndex: 0 })
                      }
                    >
                      {featuredMess.name}
                    </button>
                  </h3>

                  <p className="rm-hp-mess-loc">
                    <MapPin size={13} aria-hidden="true" />
                    <span>
                      {featuredMess.locality}, {featuredMess.city || city}
                    </span>
                  </p>

                  {(featuredMess.menuHighlight || featuredMess.mealPlans) && (
                    <p className="rm-hp-mess-desc">
                      {featuredMess.menuHighlight || featuredMess.mealPlans}
                    </p>
                  )}

                  {featuredMess.timings && (
                    <p className="rm-hp-mess-timing">{featuredMess.timings}</p>
                  )}

                  <div className="rm-hp-mess-rates">
                    <div>
                      <span className="rm-hp-mess-rate-label">Monthly tiffin</span>
                      <strong>{formatINR(featuredMess.tiffinRate)}/mo</strong>
                    </div>
                    <div>
                      <span className="rm-hp-mess-rate-label">Single meal</span>
                      <strong>{formatINR(featuredMess.dailyRate)}/meal</strong>
                    </div>
                  </div>
                </div>
              </article>

              {/* Secondary horizontal mess strips */}
              {secondaryMesses.length > 0 && (
                <div className="rm-hp-mess-strips">
                  {secondaryMesses.map((mess) => (
                    <button
                      key={mess.id}
                      type="button"
                      className="rm-hp-mess-strip"
                      onClick={() => setMessDetailModal({ messId: mess.id, photoIndex: 0 })}
                    >
                      <div className="rm-hp-mess-strip-thumb">
                        <RoomPhotoVisual
                          photo={
                            mess.photos?.[0] || {
                              label: mess.name,
                              kind: 'thali',
                            }
                          }
                        />
                      </div>
                      <div className="rm-hp-mess-strip-info">
                        <div className="rm-hp-mess-meta-row">
                          <DietIndicator diet={mess.diet} />
                          {mess.rating > 0 && mess.reviews > 0 && (
                            <span className="rm-hp-mess-rating">
                              <Star size={12} fill="currentColor" aria-hidden="true" />
                              {mess.rating}
                            </span>
                          )}
                        </div>
                        <strong>{mess.name}</strong>
                        <span className="rm-hp-mess-strip-loc">
                          {mess.locality}, {mess.city || city}
                        </span>
                        {(mess.menuHighlight || mess.mealPlans) && (
                          <p>{mess.menuHighlight || mess.mealPlans}</p>
                        )}
                        <div className="rm-hp-mess-strip-price">
                          <b>{formatINR(mess.tiffinRate)}/mo</b>
                          <span>{formatINR(mess.dailyRate)}/meal</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6 — ROOMMITRA DIFFERENCE */}
      <section className="rm-hp-section">
        <div className="market-width">
          <div className="rm-hp-section-head">
            <div>
              <h2>Built for clarity before you commit.</h2>
              <p>Practical information to help you evaluate options before visiting.</p>
            </div>
          </div>

          <div className="rm-hp-diff-grid">
            {DIFFERENCE_ITEMS.map((item) => (
              <div key={item.num} className="rm-hp-diff-item">
                <span className="rm-hp-diff-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 — HOW IT WORKS */}
      <section className="rm-hp-section rm-hp-how-section">
        <div className="market-width">
          <div className="rm-hp-section-head">
            <div>
              <h2>How it works</h2>
              <p>A straightforward path from discovery to visiting in person.</p>
            </div>
          </div>

          <ol className="rm-hp-how-grid">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <li key={step.num} className="rm-hp-how-step">
                <div className="rm-hp-how-head">
                  <span className="rm-hp-how-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                    <ArrowRight size={15} className="rm-hp-how-arrow" aria-hidden="true" />
                  )}
                </div>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SECTION 8 — PROVIDER CTA */}
      <section className="rm-hp-provider">
        <div className="market-width rm-hp-provider-inner">
          <div>
            <h2>Have a place to share?</h2>
            <p>Connect with people looking for accommodation and monthly food services.</p>
          </div>
          <div className="rm-hp-provider-actions">
            <button
              type="button"
              className="rm-hp-provider-primary"
              onClick={() => navigateTo('list-room')}
            >
              List your property
            </button>
            <button
              type="button"
              className="rm-hp-provider-secondary"
              onClick={() => navigateTo('list-mess')}
            >
              List your mess
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 9 — FOOTER */}
      <SiteFooter />
    </div>
  );
}
