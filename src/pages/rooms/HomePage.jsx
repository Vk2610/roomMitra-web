import { ChevronLeft, ChevronRight, Map, Search, Star } from 'lucide-react';
import React, { useRef } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { DiscoveryBar } from '../../components/layout/Navbar';
import { LocationPromptCard } from '../../components/geo/LocationPromptCard';
import {
  CompactRecentCard,
  PortraitCard,
  RichHorizontalCard,
} from '../../features/rooms/components/ListingCards';
import {
  ErrorState,
  RefetchBanner,
  SkeletonPage,
} from '../../components/ui/skeleton';

export function HomePage() {
  const {
    activeLocation,
    locationStatus,
    locationLabel,
    selectPlaceSuggestion,
    detectCurrentLocation,
    city,
    popularAreas,
    homeFeedData,
    listings,
    myListingIds,
    homeCategory,
    setHomeCategory,
    homeLoading,
    homeHasLoaded,
    homeError,
    refreshHomeFeed,
    navigateTo,
    executeSearch,
    showToast,
  } = useAppState();

  const railRef = useRef(null);
  const displayArea = locationLabel || city || 'your area';
  const needsLocationGate = locationStatus === 'NEEDS_LOCATION' && !activeLocation;
  const isInitialLoading = Boolean(locationStatus === 'INITIALIZING' || (homeLoading && !homeHasLoaded));
  const isRefetching = Boolean(homeLoading && homeHasLoaded);
  const within3km =
    homeFeedData?.within3KmCount ??
    listings.filter((x) => x.distance != null && x.distance <= 3).length;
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
    <div className="market">
      <div className="market-width">
        <div className="market-heading">
          <h1>
            {activeLocation || city
              ? `Rooms around ${displayArea}`
              : 'Discover rooms near your location'}
          </h1>
          <button className="market-link" onClick={() => navigateTo('mess')}>
            Explore Mess &amp; Tiffin <ChevronRight size={16} />
          </button>
        </div>
        <p>
          Browse transparent zero-brokerage rooms, flats &amp; PGs near colleges, IT parks, and
          residential neighbourhoods.
        </p>
        <DiscoveryBar>
          <button className="search-trigger" onClick={() => navigateTo('search')}>
            <Search size={18} />
            <span>Search area, college, landmark…</span>
            <strong>Search</strong>
          </button>
        </DiscoveryBar>
        <div className="market-tabs">
          {['All', 'Flat', 'PG', 'Rooms'].map((chip) => (
            <button
              key={chip}
              aria-pressed={homeCategory === chip}
              onClick={() => setHomeCategory(chip)}
            >
              {chip}
            </button>
          ))}
          <button className="map-link" title="Maps" onClick={() => navigateTo('map')}>
            <Map size={16} />
            View on map
          </button>
        </div>
        {needsLocationGate ? (
          <LocationPromptCard
            variant="rooms"
            onSelectPlace={(place) => selectPlaceSuggestion(place)}
            onDetectGps={detectCurrentLocation}
            onError={(msg) => showToast(msg)}
          />
        ) : isInitialLoading ? (
          <SkeletonPage variant="home" message={`Loading rooms near ${displayArea}`} />
        ) : homeError && listings.length === 0 ? (
          <ErrorState
            title={`Couldn't load rooms near ${displayArea}`}
            message={homeError}
            onRetry={() => refreshHomeFeed(activeLocation || city, homeCategory)}
          />
        ) : (
          <div aria-busy={isRefetching || undefined}>
            <RefetchBanner
              visible={isRefetching}
              label={`Refreshing ${homeCategory === 'All' ? 'rooms' : homeCategory} near ${displayArea}…`}
            />
            {homeError && (
              <ErrorState
                compact
                title="Refresh failed"
                message={homeError}
                onRetry={() => refreshHomeFeed(activeLocation || city, homeCategory)}
              />
            )}
            <section>
              <div className="section-line">
                <h2>Explore near you</h2>
                <div className="flex items-center gap-3">
                  {exploreItems.length > 0 && (
                    <div className="hidden md:flex gap-2">
                      <button onClick={() => scrollRail(-1)} aria-label="Scroll left">
                        <ChevronLeft size={16} />
                      </button>
                      <button onClick={() => scrollRail(1)} aria-label="Scroll right">
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                  <button className="market-link" onClick={() => executeSearch('')}>
                    See all <ChevronRight size={16} />
                  </button>
                </div>
              </div>
              <p>
                {totalActiveCount} stays near {displayArea} · {within3km} rooms within 3 km
              </p>
              {exploreItems.length > 0 ? (
                <>
                  <div ref={railRef} className="photo-rail no-scrollbar">
                    {exploreItems.map((item) => (
                      <PortraitCard key={item.id} item={item} />
                    ))}
                  </div>
                  <p className="text-xs">
                    Hover cards to cycle photos · Tap <Star size={14} fill="currentColor" /> to rate or camera pill to peek
                  </p>
                </>
              ) : (
                <div className="empty-copy">
                  <h3>No rooms to show near {displayArea}</h3>
                  <button className="market-link" onClick={() => navigateTo('search')}>
                    Search other areas <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </section>
            {popularItems.length > 0 && (
              <section>
                <div className="section-line">
                  <h2>Popular near {displayArea}</h2>
                  <button className="market-link" onClick={() => executeSearch('')}>
                    See all <ChevronRight size={16} />
                  </button>
                </div>
                <div className="property-grid">
                  {popularItems.map((item) => (
                    <RichHorizontalCard discovery key={item.id} item={item} showFurnishing={false} />
                  ))}
                </div>
              </section>
            )}
            {recentItems.length > 0 && (
              <section>
                <div className="section-line">
                  <h2>Recently added</h2>
                  <span>Updated live</span>
                </div>
                <div className="property-grid">
                  {recentItems.map((item) => (
                    <CompactRecentCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
        <footer>
          <p>{displayArea} • We provide platforms, not any accommodation</p>
          {popularAreas && popularAreas.length > 0 && (
            <p>{popularAreas.map((a) => a.name).join(' · ')} · Book visits at your own risk</p>
          )}
        </footer>
      </div>
    </div>
  );
}
