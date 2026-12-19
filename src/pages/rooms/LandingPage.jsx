import React, { useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR, formatVacancy } from '../../lib/formatters';
import { AnimatedLogoSlot, MiniMapThumb, RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import {
  CameraIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  HomeIcon,
  MealsIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  StarIcon,
  VerifiedIcon,
} from '../../components/ui/Icons';

export function LandingPage() {
  const {
    city,
    user,
    listings,
    popularAreas,
    messes,
    openAuth,
    navigateTo,
    executeSearch,
    openDetail,
    setMessDetailModal,
  } = useAppState();

  const [heroQuery, setHeroQuery] = useState('');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  const featuredList = listings;
  const heroItem = featuredList[heroSlideIdx % Math.max(1, featuredList.length)] || listings[0] || null;
  const heroMess = messes[0];
  const within3km = listings.filter((x) => x.distance <= 3).length;

  const categoryCards = [
    {
      title: '1 RK & Single Rooms',
      desc: 'Affordable student rooms near colleges & bus stands',
      count: listings.filter((x) => x.category === 'Rooms').length,
      icon: <HomeIcon size={20} />,
      action: () => executeSearch('', { category: 'Rooms' }),
    },
    {
      title: '1 BHK & 2 BHK Flats',
      desc: 'Spacious independent flats for friends & families',
      count: listings.filter((x) => x.category === 'Flat').length,
      icon: <HomeIcon size={20} />,
      action: () => executeSearch('', { category: 'Flat' }),
    },
    {
      title: 'Verified Boys & Girls PGs',
      desc: 'Furnished sharing & single PGs with Wi-Fi and water',
      count: listings.filter((x) => x.category === 'PG').length,
      icon: <VerifiedIcon size={20} />,
      action: () => executeSearch('', { category: 'PG' }),
    },
    {
      title: 'Daily Mess & Tiffin',
      desc: 'Veg & Non-Veg gharghuti thalis with monthly tiffin rates',
      count: messes.length,
      icon: <MealsIcon size={20} />,
      action: () => navigateTo('mess'),
    },
  ];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    executeSearch(heroQuery);
  };

  return (
    <div className="bg-white min-h-[calc(100vh-70px)] pb-28 md:pb-0">
      {/* =====================================================================
          1. ARCHITECTURAL HERO SECTION (DESIGN 2 SHADED DIAGONAL TEXTURE)
          ===================================================================== */}
      <section className="d2-header-bulge pt-6 pb-10 sm:pt-10 sm:pb-14">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Editorial Headline, Search & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-gray-300 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-gray-900 animate-pulse" />
                <span className="text-[12.5px] sm:text-[13px] font-semibold text-gray-800">
                  Live in {city} · Zero Brokerage · Direct Owner &amp; Tenant
                </span>
              </div>

              <div className="space-y-3.5">
                <h1 className="text-[32px] sm:text-[42px] xl:text-[50px] font-extrabold text-gray-900 tracking-tight leading-[1.08]">
                  Find verified student rooms &amp; homestyle mess in minutes.
                </h1>
                <p className="text-[15px] sm:text-[17px] text-gray-600 leading-relaxed max-w-[660px]">
                  Skip brokers and guesswork. Check exact room vacancy, electricity-bill verified
                  owners, real shared photos, and daily tiffin rates around {city}.
                </p>
                <div className="inline-flex items-start sm:items-center gap-2.5 px-4 py-2.5 rounded-[16px] bg-white border border-gray-300 shadow-sm max-w-[640px]">
                  <ShieldIcon size={17} className="text-gray-900 shrink-0 mt-0.5 sm:mt-0" />
                  <p className="text-[13px] sm:text-[13.5px] font-semibold text-gray-800 leading-snug">
                    We provide platforms, not any accommodation.{' '}
                    <span className="font-normal text-gray-600">
                      RoomMitra connects students and listers directly—bookings &amp; visits are at
                      your own risk.
                    </span>
                  </p>
                </div>
              </div>

              {/* Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="p-1.5 rounded-full bg-white border-2 border-gray-900 shadow-[0_10px_28px_-10px_rgba(24,24,27,0.18)] flex items-center gap-2 max-w-[640px]"
              >
                <span className="pl-3.5 text-gray-700 shrink-0">
                  <SearchIcon size={19} />
                </span>
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={`Search area, college, landmark in ${city}…`}
                  className="flex-1 min-w-0 bg-transparent h-11 text-[14.5px] sm:text-[15px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 px-5 sm:px-6 rounded-full bg-gray-900 text-white text-[13.5px] sm:text-[14px] font-semibold hover:bg-gray-800 active:scale-95 transition-all shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Quick Area / Budget Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] font-semibold text-gray-500 mr-1">Popular:</span>
                {['Sadar Bazar', 'Powai Naka', 'YCIS College', 'Godoli'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => executeSearch(term)}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-gray-300 text-[12.5px] font-medium text-gray-800 hover:border-gray-900 active:scale-95 transition-all"
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => executeSearch('', { maxBudget: 5000 })}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-gray-300 text-[12.5px] font-medium text-gray-800 hover:border-gray-900 active:scale-95 transition-all"
                >
                  Under ₹5,000/mo
                </button>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="h-12 px-7 rounded-full bg-gray-900 text-white text-[15px] font-semibold inline-flex items-center gap-2 shadow-[0_10px_22px_-8px_rgba(24,24,27,0.45)] hover:bg-gray-800 active:scale-95 transition-all"
                >
                  <span>Browse All Rooms</span>
                  <ChevronRightIcon size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('mess')}
                  className="h-12 px-6 rounded-full bg-white border-2 border-gray-900 text-gray-900 text-[15px] font-semibold inline-flex items-center gap-2 hover:bg-gray-50 active:scale-95 transition-all"
                >
                  <MealsIcon size={17} />
                  <span>Explore Mess &amp; Tiffin</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('map')}
                  className="h-12 px-5 rounded-full bg-white/80 border border-gray-300 text-gray-800 text-[14px] font-semibold inline-flex items-center gap-1.5 hover:border-gray-500 active:scale-95 transition-all"
                >
                  <PinIcon size={16} strokeWidth={2.2} />
                  <span>Map View</span>
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => openAuth('signup')}
                    className="h-12 px-5 rounded-full bg-gray-100 border border-gray-300 text-gray-900 text-[14px] font-semibold inline-flex items-center gap-1.5 hover:border-gray-900 active:scale-95 transition-all"
                  >
                    <span>Join Free</span>
                  </button>
                )}
              </div>

              {/* Trust Stats Row */}
              <div className="grid grid-cols-3 gap-4 pt-3 max-w-[500px] border-t border-gray-300/70">
                <div>
                  <p className="text-[24px] sm:text-[28px] font-extrabold text-gray-900 leading-none">
                    {listings.length}+
                  </p>
                  <p className="text-[12.5px] text-gray-600 mt-1">Verified Stays</p>
                </div>
                <div>
                  <p className="text-[24px] sm:text-[28px] font-extrabold text-gray-900 leading-none">
                    {messes.length}+
                  </p>
                  <p className="text-[12.5px] text-gray-600 mt-1">Mess &amp; Tiffin</p>
                </div>
                <div>
                  <p className="text-[24px] sm:text-[28px] font-extrabold text-gray-900 leading-none">
                    ₹0
                  </p>
                  <p className="text-[12.5px] text-gray-600 mt-1">Brokerage Fee</p>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Layered Showcase Bento */}
            <div className="lg:col-span-5 space-y-4">
              {/* Main Floating Property Showcase Card */}
              <div className="float-banner rounded-[26px] bg-white border border-gray-300 p-4 shadow-[0_22px_48px_-16px_rgba(24,24,27,0.2)] space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AnimatedLogoSlot size="sm" />
                    <div>
                      <p className="text-[13.5px] font-bold text-gray-900 leading-none">
                        Featured in {city}
                      </p>
                      <p className="text-[11.5px] text-gray-500 mt-0.5">
                        Tap card to inspect or switch preview
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {featuredList.map((f, idx) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-label={`Preview ${f.title}`}
                        onClick={() => setHeroSlideIdx(idx)}
                        className={`h-2.5 rounded-full transition-all ${
                          idx === heroSlideIdx % Math.max(1, featuredList.length)
                            ? 'w-6 bg-gray-900'
                            : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {heroItem && (
                  <div
                    onClick={() => openDetail(heroItem.id)}
                    className="pressable-card rounded-[20px] border border-gray-200 overflow-hidden bg-gray-50"
                  >
                    <div className="relative w-full h-[195px] sm:h-[220px] bg-gray-200 border-b border-gray-200">
                      <RoomPhotoVisual photo={heroItem.photos[0]} />
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[11.5px] font-semibold">
                          {formatVacancy(heroItem.vacancy)}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-gray-200 text-[11.5px] font-semibold text-gray-900">
                          <VerifiedIcon size={13} /> Verified
                        </span>
                      </div>
                      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-gray-200 text-[12px] font-bold text-gray-900">
                          <StarIcon size={12} /> {heroItem.rating} ({heroItem.reviews})
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-900/90 text-white text-[11.5px] font-semibold">
                          <CameraIcon size={13} /> {heroItem.photos.length} Photos
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 bg-white flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[16px] font-bold text-gray-900 truncate">
                          {heroItem.title}
                        </h3>
                        <p className="text-[12.5px] text-gray-500 truncate mt-0.5">
                          {heroItem.locality}, {city} · {heroItem.roomType} · {heroItem.gender}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[17px] font-extrabold text-gray-900">
                          {formatINR(heroItem.price)}
                          <span className="text-[12px] font-normal text-gray-500">/mo</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Lower Bento Pair: Live Map + Mess Highlight */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-[22px] bg-white border border-gray-300 p-3.5 shadow-sm flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-[11px] font-semibold text-gray-800">
                      {within3km} within 3 km
                    </span>
                    <p className="text-[14.5px] font-bold text-gray-900 leading-snug">
                      Live {city} Map
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo('map')}
                      className="text-[12.5px] font-semibold text-gray-900 underline inline-flex items-center gap-1"
                    >
                      Open map <ChevronRightIcon size={13} />
                    </button>
                  </div>
                  <MiniMapThumb city={city} onClick={() => navigateTo('map')} />
                </div>

                {heroMess && (
                  <button
                    type="button"
                    onClick={() => setMessDetailModal({ messId: heroMess.id, photoIndex: 0 })}
                    className="rounded-[22px] bg-white border border-gray-300 p-3.5 shadow-sm text-left flex flex-col justify-between gap-2 hover:border-gray-900 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="px-2.5 py-0.5 rounded-full bg-gray-900 text-white text-[11px] font-semibold">
                        {heroMess.diet} Mess
                      </span>
                      <span className="text-[12px] font-bold text-gray-900 inline-flex items-center gap-1">
                        <StarIcon size={12} /> {heroMess.rating}
                      </span>
                    </div>
                    <div>
                      <p className="text-[14.5px] font-bold text-gray-900 truncate">
                        {heroMess.name}
                      </p>
                      <p className="text-[12px] text-gray-500 mt-0.5 flex items-center gap-1">
                        <ClockIcon size={12} /> {formatINR(heroMess.dailyRate)}/meal ·{' '}
                        {formatINR(heroMess.tiffinRate)}/mo
                      </p>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. BROWSE BY CATEGORY + SATARA NEIGHBOURHOODS
          ===================================================================== */}
      <section className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12 pt-10 sm:pt-12 space-y-10">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
                Everything Students Need
              </p>
              <h2 className="text-[22px] sm:text-[26px] font-bold text-gray-900 tracking-tight mt-0.5">
                Choose how you want to stay &amp; dine
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-[13.5px] font-semibold text-gray-700 underline hover:text-gray-900"
            >
              Open full explorer
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categoryCards.map((cat) => (
              <button
                key={cat.title}
                type="button"
                onClick={cat.action}
                className="pressable-card hover-photo-card p-5 rounded-[22px] bg-gray-50 border border-gray-200 hover:border-gray-900 text-left flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-[14px] bg-white border border-gray-300 text-gray-900 flex items-center justify-center">
                    {cat.icon}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[12px] font-bold">
                    {cat.count} live
                  </span>
                </div>
                <div>
                  <h3 className="text-[16.5px] font-bold text-gray-900">{cat.title}</h3>
                  <p className="text-[13px] text-gray-600 mt-1 leading-snug">{cat.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Neighbourhoods Grid */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
                Top Student Hubs
              </p>
              <h2 className="text-[22px] sm:text-[26px] font-bold text-gray-900 tracking-tight mt-0.5">
                Explore {city} neighbourhoods
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('search')}
              className="text-[13.5px] font-semibold text-gray-700 underline hover:text-gray-900"
            >
              Search all areas
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
            {popularAreas.map((area) => {
              const cnt = area.activeListingCount ?? listings.filter((x) => x.locality === area.name).length;
              return (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => executeSearch(city)}
                  className="pressable-card p-4 rounded-[20px] bg-white border border-gray-200 hover:border-gray-900 text-left flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-bold text-gray-900 truncate">
                      {area.name}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-[12px] font-bold text-gray-900 shrink-0">
                      {cnt}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-gray-500 leading-snug">{area.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. FEATURED VERIFIED LISTINGS
          ===================================================================== */}
      <section className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
              Handpicked Stays
            </p>
            <h2 className="text-[22px] sm:text-[26px] font-bold text-gray-900 tracking-tight mt-0.5">
              Popular verified rooms in {city}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="h-10 px-5 rounded-full bg-gray-900 text-white text-[13px] font-semibold hover:bg-gray-800 active:scale-95"
          >
            View All {listings.length} Stays
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredList.slice(0, 3).map((item) => (
            <RichHorizontalCard key={item.id} item={item} showFurnishing={true} />
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. HOW ROOMMITRA WORKS (3 STEPS)
          ===================================================================== */}
      <section className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12 pt-12">
        <div className="rounded-[28px] bg-gray-50 border border-gray-200 p-6 sm:p-8 lg:p-10">
          <div className="mb-7">
            <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
              Simple &amp; Transparent
            </p>
            <h2 className="text-[22px] sm:text-[26px] font-bold text-gray-900 tracking-tight mt-1">
              How RoomMitra works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Search by College or Area',
                desc: 'Filter stays by monthly budget, room type, exact vacancy count, furnishing, and distance from campus.',
              },
              {
                step: '02',
                title: 'Inspect Photos & Book a Visit',
                desc: 'Preview shared owner/tenant photos, check electricity-bill verification, and pick a site visit slot in one tap.',
              },
              {
                step: '03',
                title: 'Chat Direct & Move In',
                desc: 'Message owners directly inside Inbox, confirm your visit alert, and move in with zero brokerage fees.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="p-5 sm:p-6 rounded-[22px] bg-white border border-gray-200 space-y-3"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-900 text-white text-[13.5px] font-bold">
                  {s.step}
                </span>
                <h3 className="text-[17px] font-bold text-gray-900">{s.title}</h3>
                <p className="text-[13.5px] text-gray-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. DUAL LISTING CALLOUT (LIST A ROOM | POST A MESS)
          ===================================================================== */}
      <section className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12 pt-10 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Dark Card: List a Room */}
          <div className="rounded-[26px] bg-gray-900 text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-800 border border-gray-700 text-[12px] font-semibold text-gray-200">
                <CheckIcon size={13} /> For Property Owners &amp; Outgoing Tenants
              </span>
              <h3 className="text-[22px] sm:text-[26px] font-bold tracking-tight">
                Have a vacant room, flat, or PG bed?
              </h3>
              <p className="text-[14px] text-gray-300 leading-relaxed max-w-[500px]">
                Owners verify cleanly with an electricity bill; tenants can post directly. Set
                available vacancy, upload room photos, and receive instant visit alerts in Inbox.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigateTo('list-room')}
                className="h-12 px-6 rounded-full bg-white text-gray-900 text-[14.5px] font-bold inline-flex items-center gap-2 hover:bg-gray-100 active:scale-95 transition-all"
              >
                <PlusIcon size={17} />
                <span>List a Room Now</span>
              </button>
            </div>
          </div>

          {/* Light Card: Post a Mess */}
          <div className="rounded-[26px] bg-gray-100 border border-gray-300 text-gray-900 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-gray-300 text-[12px] font-semibold text-gray-800">
                <MealsIcon size={13} /> For Mess Owners &amp; Students
              </span>
              <h3 className="text-[22px] sm:text-[26px] font-bold tracking-tight">
                Run a mess or recommend your favourite tiffin?
              </h3>
              <p className="text-[14px] text-gray-600 leading-relaxed max-w-[500px]">
                Post Veg, Non-Veg, or combined mess timings, daily plate charges, monthly tiffin
                rates, and real thali photos directly for students nearby.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigateTo('list-mess')}
                className="h-12 px-6 rounded-full bg-gray-900 text-white text-[14.5px] font-bold inline-flex items-center gap-2 hover:bg-gray-800 active:scale-95 transition-all"
              >
                <PlusIcon size={17} />
                <span>Post a Mess Directly</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. FOOTER
          ===================================================================== */}
      <footer className="border-t border-gray-200 bg-gray-50">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <AnimatedLogoSlot size="md" />
            <div>
              <p className="text-[16px] font-extrabold text-gray-900">RoomMitra</p>
              <p className="text-[13px] text-gray-500">
                {city}, Maharashtra · We provide platforms, not any accommodation
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[13.5px] font-semibold text-gray-700">
            <button type="button" onClick={() => navigateTo('home')} className="hover:text-gray-900">
              Rooms
            </button>
            <button type="button" onClick={() => navigateTo('mess')} className="hover:text-gray-900">
              Mess &amp; Tiffin
            </button>
            <button type="button" onClick={() => navigateTo('map')} className="hover:text-gray-900">
              Map
            </button>
            <button
              type="button"
              onClick={() => navigateTo('list-room')}
              className="hover:text-gray-900"
            >
              List Room
            </button>
            <button
              type="button"
              onClick={() => navigateTo('list-mess')}
              className="hover:text-gray-900"
            >
              Post Mess
            </button>
            <button
              type="button"
              onClick={() => navigateTo('wishlist')}
              className="hover:text-gray-900"
            >
              Wishlist
            </button>
            <button
              type="button"
              onClick={() => navigateTo('messages')}
              className="hover:text-gray-900"
            >
              Inbox
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
