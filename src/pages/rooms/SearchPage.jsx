import { ArrowLeft, ChevronRight, Clock, Search, X } from 'lucide-react';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/rooms/api/roomApi';

export function SearchPage() {
  const {
    city,
    popularAreas,
    supportedCities,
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
          <div className="grid">
            {(q ? cityMatches : popularAreas).map((item) => {
              const isCityMatch = Boolean(q);
              const title = item.name;
              const badge = isCityMatch ? (item.isActive ? 'Active' : '') : item.activeListingCount;
              const subtitle = isCityMatch ? item.note : item.subtitle;
              return (
                <button
                  key={title}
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
            })}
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
