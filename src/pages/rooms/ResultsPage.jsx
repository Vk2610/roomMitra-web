import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { countActiveFilters, createDefaultFilters, getFilteredListings } from '../../lib/filterEngine';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { ArrowLeftIcon, PinIcon, SlidersIcon } from '../../components/ui/Icons';

export function ResultsPage() {
  const {
    city,
    searchResults,
    searchTotalCount,
    searchHasMore,
    searchQuery,
    resultsCategory,
    setResultsCategory,
    filters,
    setFilters,
    sortBy,
    setSortBy,
    runRoomSearch,
    navigateTo,
    navigateBack,
  } = useAppState();

  const areaLabel = searchQuery || `All ${city}`;
  const filterCount = countActiveFilters(filters);
  const results = searchResults;

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] pb-28 md:pb-12">
      {/* Results Controls Bar */}
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={navigateBack}
              aria-label="Back"
              className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 shrink-0 hover:bg-gray-200"
            >
              <ArrowLeftIcon size={19} />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('search')}
              className="flex-1 sm:max-w-[380px] h-11 px-4 rounded-full bg-gray-50 border border-gray-300 flex items-center justify-between gap-2 min-w-0 hover:border-gray-500"
            >
              <span className="text-[14px] font-semibold text-gray-900 truncate inline-flex items-center gap-2">
                <PinIcon size={16} strokeWidth={2.2} /> {areaLabel}
              </span>
              <span className="text-[12.5px] font-medium text-gray-500 shrink-0">Edit</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('filter')}
              className="h-11 px-4 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shrink-0 hover:bg-gray-800 active:scale-95"
            >
              <SlidersIcon size={16} />
              <span>Filter</span>
              {filterCount > 0 && (
                <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-white text-gray-900 text-[11px] font-bold flex items-center justify-center">
                  {filterCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto sm:ml-auto">
              {['All', 'Rooms', 'Flat', 'PG', 'Hostel'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setResultsCategory(tab);
                    runRoomSearch({ cat: tab, offset: 0 });
                  }}
                  className={`h-9 sm:h-10 px-4 sm:px-5 rounded-full text-[13px] font-semibold border whitespace-nowrap transition-all ${
                    resultsCategory === tab
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-[14.5px] font-semibold text-gray-900 truncate">
              {searchTotalCount || results.length} Rooms &amp; Flats in {areaLabel}
            </p>
            <select
              value={sortBy}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSortBy(nextSort);
                runRoomSearch({ sort: nextSort, offset: 0 });
              }}
              className="h-9 px-3.5 rounded-full bg-gray-50 border border-gray-300 text-[13px] font-semibold text-gray-800 focus:outline-none"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-6">
        {results.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
              {results.map((item) => (
                <RichHorizontalCard key={item.id} item={item} showFurnishing={true} />
              ))}
            </div>
            {searchHasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => runRoomSearch({ offset: results.length })}
                  className="h-11 px-6 rounded-full bg-white border border-gray-300 text-gray-900 text-[13.5px] font-semibold hover:border-gray-900"
                >
                  Load more rooms
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-[22px] border border-gray-200 p-8 text-center max-w-md mx-auto">
            <p className="text-[16px] font-bold text-gray-900">No properties match your filters</p>
            <p className="text-[13.5px] text-gray-500 mt-1">
              Try increasing your budget or resetting active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilters(createDefaultFilters());
                setResultsCategory('All');
              }}
              className="mt-4 h-11 px-6 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
