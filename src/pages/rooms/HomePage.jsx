import React, { useRef } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { AnimatedLogoSlot, MiniMapThumb } from '../../components/ui/RoomVisual';
import { CompactRecentCard, PortraitCard, RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { ChevronLeftIcon, ChevronRightIcon, PinIcon } from '../../components/ui/Icons';

export function HomePage() {
  const {
    city,
    homeFeedData,
    listings,
    myListingIds,
    homeCategory,
    setHomeCategory,
    navigateTo,
    executeSearch,
  } = useAppState();

  const railRef = useRef(null);
  const within3km = homeFeedData?.within3KmCount ?? listings.filter((x) => x.distance <= 3).length;
  const totalActiveCount = homeFeedData?.totalActiveCount ?? listings.length;

  const exploreItems =
    homeFeedData?.exploreNearYou && homeFeedData.exploreNearYou.length > 0
      ? homeFeedData.exploreNearYou
      : listings;

  const popularItems =
    homeFeedData?.popularListings && homeFeedData.popularListings.length > 0
      ? homeFeedData.popularListings.slice(0, 6)
      : listings.slice(0, 3);

  const recentItems =
    homeFeedData?.recentlyAdded && homeFeedData.recentlyAdded.length > 0
      ? homeFeedData.recentlyAdded.slice(0, 6)
      : [
          ...listings.filter((x) => myListingIds.includes(x.id)),
          ...listings.filter((x) => !myListingIds.includes(x.id)),
        ].slice(0, 6);

  const scrollRail = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <div className="bg-white min-h-[calc(100vh-70px)] pb-28 md:pb-12">
      {/* Curved Bulge Header Extension */}
      <div className="d2-header-bulge pt-3.5 pb-5">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {['All', 'Flat', 'PG', 'Rooms', 'Maps'].map((chip) => {
                const active = homeCategory === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      if (chip === 'Maps') {
                        navigateTo('map');
                      } else {
                        setHomeCategory(chip);
                      }
                    }}
                    className={`h-9 sm:h-10 px-4 sm:px-5 rounded-full text-[13px] sm:text-[14px] font-semibold border whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3">
              <div className="flex items-center gap-2.5">
                <AnimatedLogoSlot size="sm" />
                <span className="text-[22px] sm:text-[26px] font-extrabold text-gray-900/[0.1] tracking-tight leading-none select-none">
                  RoomMitra
                </span>
              </div>
              <span className="text-[12.5px] sm:text-[13px] font-medium text-gray-600 bg-white/80 px-3 py-1.5 rounded-full border border-gray-200 whitespace-nowrap">
                {totalActiveCount} stays in {city}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10">
        {/* FLOATING HOVERING MAP BANNER ON TOP */}
        <section className="mt-5 sm:mt-6">
          <div className="float-banner rounded-[24px] bg-gray-100 border border-gray-300 p-4 sm:p-6 shadow-[0_12px_26px_-10px_rgba(24,24,27,0.14)] flex items-center justify-between gap-4 sm:gap-6">
            <div className="flex flex-col justify-between gap-3 min-w-0 flex-1">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-gray-300 text-[12px] font-semibold text-gray-800">
                  <span className="w-2 h-2 rounded-full bg-gray-900" />
                  {within3km} rooms within 3 km
                </span>
                <h1 className="text-[19px] sm:text-[24px] font-bold text-gray-900 leading-snug tracking-tight mt-2">
                  Rooms around your location in {city}
                </h1>
                <p className="hidden sm:block text-[14px] text-gray-600 mt-1">
                  Browse verified zero-brokerage rooms, flats &amp; PGs near YCIS, Shivaji College, and Yashoda Campus.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateTo('map')}
                  className="h-10 px-5 rounded-full bg-gray-900 text-white text-[13px] sm:text-[13.5px] font-semibold inline-flex items-center gap-2 hover:bg-gray-800 active:scale-95"
                >
                  <PinIcon size={15} strokeWidth={2.2} />
                  <span>View on map</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('mess')}
                  className="hidden sm:inline-flex h-10 px-5 rounded-full bg-white border border-gray-300 text-gray-900 text-[13.5px] font-semibold hover:border-gray-500 active:scale-95 items-center"
                >
                  Explore Mess &amp; Tiffin
                </button>
              </div>
            </div>
            <div className="shrink-0">
              <MiniMapThumb city={city} onClick={() => navigateTo('map')} />
            </div>
          </div>
        </section>

        {/* EXPLORE NEAR YOU (ROOM, FLAT, PG ROW) */}
        <section className="mt-8 sm:mt-10">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[20px] sm:text-[22px] font-semibold text-gray-900 tracking-tight">
                Explore near you
              </h2>
              <p className="text-[13px] text-gray-500 mt-0.5">
                Hover cards to cycle photos · Tap ★ to rate or camera pill to peek
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  aria-label="Scroll left"
                  className="w-9 h-9 rounded-full bg-white border border-gray-300 text-gray-800 flex items-center justify-center hover:bg-gray-50 active:scale-95"
                >
                  <ChevronLeftIcon size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  aria-label="Scroll right"
                  className="w-9 h-9 rounded-full bg-white border border-gray-300 text-gray-800 flex items-center justify-center hover:bg-gray-50 active:scale-95"
                >
                  <ChevronRightIcon size={17} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => executeSearch('')}
                className="text-[13.5px] font-semibold text-gray-700 underline hover:text-gray-900"
              >
                See all
              </button>
            </div>
          </div>

          <div
            ref={railRef}
            className="flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {exploreItems.map((item) => (
              <PortraitCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* POPULAR IN SATARA */}
        <section className="mt-8 sm:mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[20px] sm:text-[22px] font-semibold text-gray-900 tracking-tight">
              Popular in {city}
            </h2>
            <button
              type="button"
              onClick={() => executeSearch('')}
              className="text-[13.5px] font-semibold text-gray-700 underline hover:text-gray-900"
            >
              See all
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {popularItems.map((item) => (
              <RichHorizontalCard key={item.id} item={item} showFurnishing={false} />
            ))}
          </div>
        </section>

        {/* RECENTLY ADDED */}
        <section className="mt-8 sm:mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[20px] sm:text-[22px] font-semibold text-gray-900 tracking-tight">
              Recently added
            </h2>
            <span className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-[12px] font-semibold text-gray-700">
              Updated live
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5">
            {recentItems.map((item) => (
              <CompactRecentCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* FOOTER NOTE */}
        <footer className="mt-10 pt-6 border-t border-gray-200 text-center">
          <p className="text-[13px] font-semibold text-gray-600">
            RoomMitra • {city}, Maharashtra • We provide platforms, not any accommodation
          </p>
          <p className="text-[12px] text-gray-400 mt-1">
            Sadar Bazar · Powai Naka · Godoli · Shahupuri · Karanje · Radhika Road · Book visits at your own risk
          </p>
        </footer>
      </div>
    </div>
  );
}
