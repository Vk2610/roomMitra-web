import { ArrowLeft, ChevronRight, Clock, Search } from 'lucide-react';
import React, { useState } from 'react';
import { AddressAutocomplete } from '../../components/geo/AddressAutocomplete';
import { ErrorState, SkeletonList } from '../../components/ui/skeleton';
import * as api from '../../features/rooms/api/roomApi';
import { useAppState } from '../../store/AppStateContext';

export function SearchPage() {
  const {
    activeLocation,
    locationLabel,
    city,
    detectCurrentLocation,
    popularAreas,
    supportedCities,
    areasLoading,
    areasHasLoaded,
    areasError,
    refreshPopularAreas,
    searchDraft,
    setSearchDraft,
    recentSearches,
    setRecentSearches,
    user,
    navigateBack,
    executeSearch,
    executePlaceSearch,
    showToast,
  } = useAppState();

  const [locating, setLocating] = useState(false);

  const isAreaListLoading = Boolean(areasLoading && !areasHasLoaded && popularAreas.length === 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(searchDraft);
  };

  const handleGpsJump = async () => {
    setLocating(true);
    try {
      const loc = await detectCurrentLocation();
      executePlaceSearch({
        placeId: 'gps-current',
        title: loc.label,
        subtitle: loc.city || '',
        locality: loc.locality,
        city: loc.city,
        district: loc.district,
        state: null,
        lat: loc.lat,
        lng: loc.lng,
        source: 'LOCAL_AREA',
        resultType: loc.scope === 'DISTRICT' ? 'DISTRICT' : 'LOCALITY',
        activeListingCount: null,
      });
    } catch {
      showToast('Location permission denied — type an area to search');
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="market">
      <div className="market-width search-editor">
        {/* Search Header */}
        <div className="flex items-center gap-3 col-span-full">
          <button
            type="button"
            onClick={navigateBack}
            aria-label="Back"
            className="w-11 h-11 rounded-lg bg-white flex items-center justify-center text-gray-900 shrink-0 hover:bg-gray-200"
          >
            <ArrowLeft size={20} />
          </button>

          <form
            onSubmit={handleSubmit}
            className="flex-1 min-w-0 h-12 sm:h-[52px] rounded-lg bg-white border border-brand pl-3 pr-2 flex items-center gap-2 overflow-visible"
          >
            <span className="text-gray-700 shrink-0">
              <Search size={18} />
            </span>
            <AddressAutocomplete
              autoFocus
              showIcon={false}
              value={searchDraft}
              onValueChange={setSearchDraft}
              nearLat={activeLocation?.lat ?? null}
              nearLng={activeLocation?.lng ?? null}
              placeholder="Search area, college, or city (e.g. Pimpri-Chinchwad, Wakad, Pune)…"
              ariaLabel="Search area, college, or city"
              onSelect={(place) => executePlaceSearch(place)}
              onFreeTextSubmit={(raw) => executeSearch(raw)}
              onUseCurrentLocation={handleGpsJump}
              locating={locating}
              inputClassName="w-full h-10 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none pr-8"
            />
            <button
              type="submit"
              className="h-9 sm:h-10 px-5 rounded-lg bg-brand text-white text-[13.5px] font-semibold shrink-0 hover:bg-brand-hover"
            >
              Search
            </button>
          </form>
        </div>

        {/* Quick Shortcuts */}
        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500 mb-3">
            Quick Shortcuts
          </p>
          <div className="shortcut-list">
            <button
              type="button"
              disabled={locating}
              onClick={handleGpsJump}
              className="text-left py-3 border-b text-[13.5px] font-medium text-gray-800 hover:border-gray-500 disabled:opacity-60"
            >
              {locating ? 'Detecting location…' : 'Use my current location (GPS)'}
            </button>
            <button
              type="button"
              onClick={() => executeSearch('', { maxBudget: 5000 })}
              className="text-left py-3 border-b text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Under ₹5,000/mo
            </button>
            <button
              type="button"
              onClick={() => executeSearch('', { category: 'PG', verifiedOnly: true })}
              className="text-left py-3 border-b text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Verified PGs
            </button>
            <button
              type="button"
              onClick={() => executeSearch('', { category: 'Flat' })}
              className="text-left py-3 border-b text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              1 BHK &amp; 2 BHK Flats
            </button>
          </div>
        </div>

        {/* Popular Areas */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
              {city ? `Popular Areas in ${city}` : 'Active Cities & Areas'}
            </p>
            {(locationLabel || city) && (
              <button
                type="button"
                onClick={() => executeSearch('')}
                className="text-[13.5px] font-semibold text-gray-600 underline hover:text-gray-900"
              >
                All nearby
              </button>
            )}
          </div>
          <div className="grid" aria-busy={isAreaListLoading || undefined}>
            {isAreaListLoading ? (
              <SkeletonList variant="area-row" count={5} />
            ) : areasError && popularAreas.length === 0 ? (
              <ErrorState
                compact
                title="Could not load popular areas"
                message={areasError}
                onRetry={() => refreshPopularAreas(activeLocation || city)}
              />
            ) : popularAreas.length > 0 ? (
              popularAreas.map((item, idx) => (
                <button
                  key={`${item.name}-${idx}`}
                  type="button"
                  onClick={() => executeSearch(item.name)}
                  className="py-3 border-b border-gray-200 text-left hover:border-gray-500 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-gray-900 truncate">
                      {item.name}
                    </span>
                    <span className="ml-2 text-[12px] font-bold text-gray-900">
                      {item.activeListingCount}
                    </span>
                  </div>
                  <p className="text-[13px] text-gray-500 truncate mt-1">{item.subtitle}</p>
                </button>
              ))
            ) : supportedCities.length > 0 ? (
              supportedCities.map((c, idx) => (
                <button
                  key={`${c.name}-${idx}`}
                  type="button"
                  onClick={() => executeSearch(c.name)}
                  className="py-3 border-b border-gray-200 text-left hover:border-gray-500 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-gray-900 truncate">
                      {c.name}
                    </span>
                    {c.isActive && (
                      <span className="ml-2 text-[12px] font-bold text-gray-900">Active</span>
                    )}
                  </div>
                  {c.note && <p className="text-[13px] text-gray-500 truncate mt-1">{c.note}</p>}
                </button>
              ))
            ) : (
              <p className="py-4 text-[13.5px] text-gray-500">
                Type an area, college, or city above to search nearby rooms.
              </p>
            )}
          </div>
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
                Recent Searches
              </p>
              <button
                type="button"
                onClick={async () => {
                  const snapshot = recentSearches;
                  setRecentSearches([]);
                  if (user) {
                    try {
                      await api.clearRecentSearches();
                    } catch {
                      setRecentSearches(snapshot);
                      showToast('Could not clear search history');
                    }
                  }
                }}
                className="text-[13px] text-gray-500 hover:text-gray-900"
              >
                Clear
              </button>
            </div>
            <div className="bg-white divide-y divide-gray-100 overflow-hidden">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => executeSearch(term)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50"
                >
                  <span className="text-[14px] font-medium text-gray-800 inline-flex items-center gap-2.5">
                    <Clock size={16} /> {term}
                  </span>
                  <span className="text-gray-400">
                    <ChevronRight size={17} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
