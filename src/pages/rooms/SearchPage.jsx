import { ArrowLeft, ChevronRight, Clock, Search, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/rooms/api/roomApi';
import { searchOsmPlaces } from '../../lib/geo';
import { ErrorState, SkeletonList } from '../../components/ui/skeleton';

export function SearchPage() {
  const {
    city,
    popularAreas,
    supportedCities,
    areasLoading,
    areasHasLoaded,
    areasError,
    citiesLoading,
    citiesHasLoaded,
    citiesError,
    refreshPopularAreas,
    refreshSupportedCities,
    searchDraft,
    setSearchDraft,
    recentSearches,
    setRecentSearches,
    user,
    navigateBack,
    executeSearch,
  } = useAppState();

  const q = (searchDraft || '').trim().toLowerCase();
  const cityMatches = (supportedCities || []).filter((c) => c.name.toLowerCase().includes(q));
  const [osmCityMatches, setOsmCityMatches] = useState([]);

  useEffect(() => {
    const clean = (searchDraft || '').trim();
    if (clean.length < 3) {
      setOsmCityMatches([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await searchOsmPlaces(clean, {
          citiesOnly: true,
          limit: 5,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setOsmCityMatches(results);
        }
      } catch {
        if (!controller.signal.aborted) {
          setOsmCityMatches([]);
        }
      }
    }, 380);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchDraft]);

  const isAreaListLoading = q
    ? Boolean(citiesLoading && !citiesHasLoaded && cityMatches.length === 0)
    : Boolean(areasLoading && !areasHasLoaded && popularAreas.length === 0);
  const supportedNamesLower = new Set(cityMatches.map((c) => c.name.trim().toLowerCase()));
  const hybridCityMatches = [
    ...cityMatches,
    ...osmCityMatches.filter((m) => !supportedNamesLower.has(m.name.trim().toLowerCase())),
  ];
  const displayItems = q ? hybridCityMatches : popularAreas;

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(searchDraft);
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
            className="flex-1 min-w-0 h-12 sm:h-[52px] rounded-lg bg-white border border-brand pl-4 pr-2 flex items-center gap-2.5"
          >
            <span className="text-gray-700 shrink-0">
              <Search size={18} />
            </span>
            <input
              type="text"
              aria-label="Search by city"
              autoFocus
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search by city (e.g. Satara, Pune, Solapur)…"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
              autoComplete="off"
            />
            {searchDraft && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchDraft('')}
                className="w-7 h-7 rounded-lg bg-gray-200 text-gray-700 flex items-center justify-center shrink-0"
              >
                <X size={16} />
              </button>
            )}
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
              onClick={() => executeSearch('YCIS College')}
              className="text-left py-3 border-b text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Near YCIS College
            </button>
            <button
              type="button"
              onClick={() => executeSearch('Yashoda Technical Campus')}
              className="text-left py-3 border-b text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Near Yashoda Campus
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
          </div>
        </div>

        {/* Popular Areas */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
              Popular Areas in {city}
            </p>
            <button
              type="button"
              onClick={() => executeSearch('')}
              className="text-[13.5px] font-semibold text-gray-600 underline hover:text-gray-900"
            >
              All {city}
            </button>
          </div>
          <div className="grid" aria-busy={isAreaListLoading || undefined}>
            {isAreaListLoading ? (
              <SkeletonList variant="area-row" count={5} />
            ) : q && citiesError && supportedCities.length === 0 ? (
              <ErrorState
                compact
                title="Could not load cities"
                message={citiesError}
                onRetry={refreshSupportedCities}
              />
            ) : !q && areasError && popularAreas.length === 0 ? (
              <ErrorState
                compact
                title="Could not load popular areas"
                message={areasError}
                onRetry={() => refreshPopularAreas(city)}
              />
            ) : displayItems.length === 0 ? (
              <p className="py-4 text-[13.5px] text-gray-500">
                {q ? `No supported cities match "${searchDraft.trim()}".` : `No popular areas listed for ${city} yet.`}
              </p>
            ) : (
              displayItems.map((item, idx) => {
                const isCityMatch = Boolean(q);
                const title = item.name;
                const badge = isCityMatch ? (item.isActive ? 'Active' : '') : item.activeListingCount;
                const subtitle = isCityMatch ? (item.note ?? item.subtitle) : item.subtitle;
                return (
                  <button
                    key={`${title}-${idx}`}
                    type="button"
                    onClick={() => executeSearch(isCityMatch ? title : city)}
                    className="py-3 border-b border-gray-200 text-left hover:border-gray-500 active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-semibold text-gray-900 truncate">
                        {title}
                      </span>
                      {badge !== '' && (
                        <span className="ml-2 text-[12px] font-bold text-gray-900">{badge}</span>
                      )}
                    </div>
                    <p className="text-[13px] text-gray-500 truncate mt-1">{subtitle}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
                Recent City Searches
              </p>
              <button
                type="button"
                onClick={() => {
                  setRecentSearches([]);
                  if (user) api.clearRecentSearches().catch(() => {});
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
