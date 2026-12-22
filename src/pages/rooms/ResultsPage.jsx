import { ArrowLeft, Search } from 'lucide-react';
import { DiscoveryBar } from '../../components/layout/Navbar';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { createDefaultFilters } from '../../lib/filterEngine';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';

export function ResultsPage() {
  const {
    city,
    searchResults,
    searchTotalCount,
    searchHasMore,
    searchQuery,
    resultsCategory,
    setResultsCategory,
    setFilters,
    sortBy,
    setSortBy,
    runRoomSearch,
    navigateTo,
    navigateBack,
  } = useAppState();

  const areaLabel = searchQuery || `All ${city}`;

  const results = searchResults;

  return (
    <div className="market">
      <div className="market-width results-layout">
        <div className="result-tools">
          <button onClick={navigateBack} aria-label="Back">
            <ArrowLeft size={20} />
          </button>
          <DiscoveryBar>
            <button className="search-trigger" onClick={() => navigateTo('search')}>
              <Search size={18} />
              <span>{searchQuery === city ? 'Search area, college, landmark…' : areaLabel}</span>
              <u>Edit</u>
            </button>
          </DiscoveryBar>
        </div>
        <div className="market-tabs">
          {['All', 'Rooms', 'Flat', 'PG', 'Hostel'].map((tab) => (
            <button
              key={tab}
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
        <div className="section-line">
          <h1>
            {searchTotalCount || results.length} Rooms &amp; Flats in {areaLabel}
          </h1>
          <select
            aria-label="Sort results"
            value={sortBy}
            onChange={(e) => {
              const nextSort = e.target.value;
              setSortBy(nextSort);
              runRoomSearch({ sort: nextSort, offset: 0 });
            }}
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
        {results.length > 0 ? (
          <>
            <div className="property-grid">
              {results.map((item) => (
                <RichHorizontalCard discovery key={item.id} item={item} showFurnishing={true} />
              ))}
            </div>
            {searchHasMore && (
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
                setFilters(createDefaultFilters());
                setResultsCategory('All');
              }}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[13.5px] font-semibold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
