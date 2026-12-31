import { ArrowLeft, MapPin, Search } from 'lucide-react';
import { DiscoveryBar } from '../../components/layout/Navbar';
import React, { useEffect } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { createDefaultFilters } from '../../lib/filterEngine';
import { BrandSelect } from '../../components/ui/BrandSelect';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import {
  ErrorState,
  RefetchBanner,
  Skeleton,
  SkeletonCard,
  SkeletonPage,
} from '../../components/ui/skeleton';

export function ResultsPage() {
  const {
    activeLocation,
    locationLabel,
    city,
    isInitialLoading: isBootLoading,
    searchResults,
    searchTotalCount,
    searchHasMore,
    searchQuery,
    searchScope,
    searchDistrict,
    expandSearchToDistrict,
    searchLoading,
    searchLoadingMore,
    searchHasLoaded,
    searchError,
    resultsCategory,
    setResultsCategory,
    setFilters,
    sortBy,
    setSortBy,
    runRoomSearch,
    navigateTo,
    navigateBack,
  } = useAppState();

  const areaLabel =
    searchScope === 'DISTRICT' && searchDistrict
      ? `${searchDistrict} district`
      : searchQuery || locationLabel || (city ? `All ${city}` : 'Nearby Areas');
  const showDistrictExpansionChip =
    searchScope === 'LOCALITY' &&
    Boolean(searchDistrict) &&
    typeof expandSearchToDistrict === 'function';

  const results = searchResults;
  const isInitialLoading = Boolean(searchLoading && (!searchHasLoaded || results.length === 0));
  const isRefetching = Boolean(searchLoading && searchHasLoaded && results.length > 0);

  useEffect(() => {
    if (!isBootLoading && !searchHasLoaded && !searchLoading && (activeLocation || searchQuery)) {
      runRoomSearch({ offset: 0 });
    }
  }, [activeLocation, isBootLoading, runRoomSearch, searchHasLoaded, searchLoading, searchQuery]);

  return (
    <div className="market">
      <div className="market-width results-layout">
        <div className="result-tools">
          <button type="button" onClick={navigateBack} aria-label="Back">
            <ArrowLeft size={20} />
          </button>
          <DiscoveryBar>
            <button type="button" className="search-trigger" onClick={() => navigateTo('search')}>
              <Search size={18} />
              <span>{areaLabel || 'Search area, college, landmark…'}</span>
              <u>Edit</u>
            </button>
          </DiscoveryBar>
        </div>
        <div className="market-tabs">
          {['All', 'Rooms', 'Flat', 'PG', 'Hostel'].map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={resultsCategory === tab}
              onClick={() => {
                setResultsCategory(tab);
                runRoomSearch({ cat: tab, offset: 0 });
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        {showDistrictExpansionChip && (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => expandSearchToDistrict(searchDistrict)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0f513c]/30 bg-[#eff6f3] px-3.5 py-1.5 text-[13px] font-semibold text-[#0f513c] hover:bg-[#e1efe9] transition-colors"
            >
              <MapPin size={14} aria-hidden="true" />
              <span>Show all listings in {searchDistrict} district</span>
            </button>
          </div>
        )}
        <div className="section-line">
          <h1>
            {isInitialLoading ? (
              <span className="inline-flex items-center gap-2 align-middle">
                <Skeleton width={210} height={24} radius={6} />
              </span>
            ) : (
              `${searchTotalCount || results.length} Rooms & Flats in ${areaLabel}`
            )}
          </h1>
          <BrandSelect
            ariaLabel="Sort results"
            variant="inline"
            align="right"
            tone="rooms"
            disabled={isInitialLoading}
            value={sortBy}
            options={[
              { value: 'relevance', label: 'Sort: Relevance' },
              { value: 'newest', label: 'Newest First' },
              { value: 'price_asc', label: 'Price: Low → High' },
              { value: 'price_desc', label: 'Price: High → Low' },
              { value: 'rating', label: 'Top Rated' },
            ]}
            onChange={(nextSort) => {
              setSortBy(nextSort);
              runRoomSearch({ sort: nextSort, offset: 0 });
            }}
          />
        </div>
        <div aria-busy={isInitialLoading || isRefetching || searchLoadingMore || undefined}>
          <RefetchBanner
            visible={isRefetching}
            label="Updating matching rooms…"
          />
          {isInitialLoading ? (
            <SkeletonPage variant="results" message={`Searching rooms in ${areaLabel}`} />
          ) : searchError && results.length === 0 ? (
            <ErrorState
              title="Could not load search results"
              message={searchError}
              onRetry={() => runRoomSearch({ offset: 0 })}
            />
          ) : results.length > 0 ? (
            <>
              {searchError && (
                <ErrorState
                  compact
                  title="Could not refresh results"
                  message={searchError}
                  onRetry={() => runRoomSearch({ offset: 0 })}
                />
              )}
              <div className="property-grid">
                {results.map((item) => (
                  <RichHorizontalCard discovery key={item.id} item={item} showFurnishing={true} />
                ))}
                {searchLoadingMore &&
                  Array.from({ length: 3 }).map((_, idx) => (
                    <SkeletonCard key={`more-skel-${idx}`} variant="room-discovery" />
                  ))}
              </div>
              {searchHasMore && !searchLoadingMore && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => runRoomSearch({ offset: results.length })}
                    className="h-11 px-6 rounded-lg bg-white border border-gray-300 text-gray-900 text-[13.5px] font-semibold hover:border-brand"
                  >
                    Load more rooms
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-copy">
              <p className="text-[16px] font-bold text-gray-900">No properties match your filters</p>
              <p className="text-[13.5px] text-gray-500 mt-1">
                Try increasing your budget or resetting active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  const fresh = createDefaultFilters();
                  setFilters(fresh);
                  setResultsCategory('All');
                  runRoomSearch({ cat: 'All', activeFilters: fresh, offset: 0 });
                }}
                className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[13.5px] font-semibold"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
