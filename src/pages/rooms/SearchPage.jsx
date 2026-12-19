import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/rooms/api/roomApi';
import { ArrowLeftIcon, ChevronRightIcon, ClockIcon, CloseIcon, SearchIcon } from '../../components/ui/Icons';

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
  const cityMatches = (supportedCities || []).filter((c) =>
    c.name.toLowerCase().includes(q)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(searchDraft);
  };

  return (
    <div className="bg-white min-h-[calc(100vh-70px)] pb-16">
      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-5 space-y-6">
        {/* Search Header */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={navigateBack}
            aria-label="Back"
            className="w-11 h-11 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 shrink-0 hover:bg-gray-200"
          >
            <ArrowLeftIcon size={19} />
          </button>

          <form
            onSubmit={handleSubmit}
            className="flex-1 h-12 sm:h-[52px] rounded-full bg-gray-50 border border-gray-900 pl-4 pr-2 flex items-center gap-2.5"
          >
            <span className="text-gray-700 shrink-0">
              <SearchIcon size={18} />
            </span>
            <input
              type="text"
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
                onClick={() => setSearchDraft('')}
                className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center shrink-0"
              >
                <CloseIcon size={13} />
              </button>
            )}
            <button
              type="submit"
              className="h-9 sm:h-10 px-5 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold shrink-0 hover:bg-gray-800"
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
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => executeSearch('YCIS College')}
              className="px-4 py-2 rounded-full bg-gray-100 border border-gray-200 text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Near YCIS College
            </button>
            <button
              type="button"
              onClick={() => executeSearch('Yashoda Technical Campus')}
              className="px-4 py-2 rounded-full bg-gray-100 border border-gray-200 text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Near Yashoda Campus
            </button>
            <button
              type="button"
              onClick={() => executeSearch('', { maxBudget: 5000 })}
              className="px-4 py-2 rounded-full bg-gray-100 border border-gray-200 text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
            >
              Under ₹5,000/mo
            </button>
            <button
              type="button"
              onClick={() => executeSearch('', { category: 'PG', verifiedOnly: true })}
              className="px-4 py-2 rounded-full bg-gray-100 border border-gray-200 text-[13.5px] font-medium text-gray-800 hover:border-gray-500"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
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
                  className="p-4 rounded-[18px] bg-gray-50 border border-gray-200 text-left hover:border-gray-500 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-gray-900 truncate">
                      {title}
                    </span>
                    {badge !== '' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-gray-200 text-[12px] font-bold text-gray-900">
                        {badge}
                      </span>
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
            <div className="rounded-[18px] bg-white border border-gray-200 divide-y divide-gray-100 overflow-hidden">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => executeSearch(term)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50"
                >
                  <span className="text-[14px] font-medium text-gray-800 inline-flex items-center gap-2.5">
                    <ClockIcon size={16} /> {term}
                  </span>
                  <span className="text-gray-400">
                    <ChevronRightIcon size={17} />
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
