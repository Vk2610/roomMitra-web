import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import {
  FILTER_AMENITIES,
  FILTER_DISTANCES,
  FILTER_FURNISHING,
  FILTER_PREFERRED,
  FILTER_ROOM_TYPES,
} from '../../lib/constants';
import { createDefaultFilters, getFilteredListings } from '../../lib/filterEngine';
import { formatINR } from '../../lib/formatters';
import { CloseIcon } from '../../components/ui/Icons';

export function FilterPage() {
  const {
    city,
    listings,
    searchQuery,
    resultsCategory,
    draftFilters,
    setDraftFilters,
    setFilters,
    runRoomSearch,
    navigateTo,
    navigateBack,
  } = useAppState();

  const matchCount = getFilteredListings(
    listings,
    searchQuery,
    resultsCategory,
    draftFilters,
    'relevance'
  ).length;

  const toggleMulti = (key, val) => {
    setDraftFilters((prev) => {
      const arr = prev[key];
      const exists = arr.includes(val);
      return {
        ...prev,
        [key]: exists ? arr.filter((x) => x !== val) : [...arr, val],
      };
    });
  };

  const applyFilters = () => {
    const next = {
      ...draftFilters,
      roomTypes: [...draftFilters.roomTypes],
      furnishing: [...draftFilters.furnishing],
      amenities: [...draftFilters.amenities],
    };
    setFilters(next);
    runRoomSearch({ activeFilters: next, offset: 0 });
    navigateTo('results');
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] py-5 sm:py-6 px-3.5 sm:px-6 lg:px-8 xl:px-10">
      <div className="w-full bg-white rounded-[24px] border border-gray-200 shadow-[0_8px_28px_rgba(24,24,27,0.06)] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={navigateBack}
              aria-label="Close filters"
              className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-200"
            >
              <CloseIcon size={18} />
            </button>
            <div>
              <h1 className="text-[20px] font-bold text-gray-900 leading-none">Filters</h1>
              <p className="text-[13px] text-gray-500 mt-1">
                {searchQuery ? `Area: ${searchQuery}` : `All ${city}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDraftFilters(createDefaultFilters())}
            className="text-[13.5px] font-semibold text-gray-600 underline hover:text-gray-900"
          >
            Reset all
          </button>
        </div>

        {/* Filter Controls (2-column grid on desktop) */}
        <div className="p-5 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Budget Slider */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-[15.5px] font-semibold text-gray-900">Monthly Budget</label>
              <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[13px] font-semibold">
                {draftFilters.maxBudget >= 16000
                  ? 'Any budget'
                  : `Up to ${formatINR(draftFilters.maxBudget)}/mo`}
              </span>
            </div>
            <input
              type="range"
              min="2500"
              max="16000"
              step="500"
              value={draftFilters.maxBudget}
              onChange={(e) =>
                setDraftFilters((prev) => ({ ...prev, maxBudget: Number(e.target.value) }))
              }
              className="gray-slider"
            />
            <div className="flex justify-between text-[12px] text-gray-500 mt-1.5">
              <span>₹2,500</span>
              <span>₹9,000</span>
              <span>₹16,000+</span>
            </div>
          </div>

          {/* Room Types */}
          <div>
            <p className="text-[15.5px] font-semibold text-gray-900 mb-2.5">
              Property &amp; Room Type
            </p>
            <div className="flex flex-wrap gap-2">
              {FILTER_ROOM_TYPES.map((rt) => {
                const active = draftFilters.roomTypes.includes(rt);
                return (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => toggleMulti('roomTypes', rt)}
                    className={`px-4 py-2 rounded-full text-[13.5px] font-medium border transition-colors ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    {rt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred For */}
          <div>
            <p className="text-[15.5px] font-semibold text-gray-900 mb-2.5">Preferred For</p>
            <div className="flex flex-wrap gap-2">
              {FILTER_PREFERRED.map((pref) => {
                const active = draftFilters.preferredFor === pref;
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setDraftFilters((prev) => ({ ...prev, preferredFor: pref }))}
                    className={`px-4 py-2 rounded-full text-[13.5px] font-medium border transition-colors ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Furnishing */}
          <div>
            <p className="text-[15.5px] font-semibold text-gray-900 mb-2.5">Furnishing</p>
            <div className="flex flex-wrap gap-2">
              {FILTER_FURNISHING.map((fn) => {
                const active = draftFilters.furnishing.includes(fn);
                return (
                  <button
                    key={fn}
                    type="button"
                    onClick={() => toggleMulti('furnishing', fn)}
                    className={`px-4 py-2 rounded-full text-[13.5px] font-medium border transition-colors ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    {fn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Distance Chips */}
          <div>
            <p className="text-[15.5px] font-semibold text-gray-900 mb-2.5">
              Distance from Area Center
            </p>
            <div className="flex flex-wrap gap-2">
              {FILTER_DISTANCES.map((d) => {
                const active = String(draftFilters.maxDistance) === String(d.val);
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() =>
                      setDraftFilters((prev) => ({
                        ...prev,
                        maxDistance: d.val === 'Any' ? 'Any' : Number(d.val),
                      }))
                    }
                    className={`px-4 py-2 rounded-full text-[13.5px] font-medium border transition-colors ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <p className="text-[15.5px] font-semibold text-gray-900 mb-2.5">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {FILTER_AMENITIES.map((am) => {
                const active = draftFilters.amenities.includes(am);
                return (
                  <button
                    key={am}
                    type="button"
                    onClick={() => toggleMulti('amenities', am)}
                    className={`px-4 py-2 rounded-full text-[13.5px] font-medium border transition-colors ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    {am}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Verified Toggle */}
          <button
            type="button"
            onClick={() =>
              setDraftFilters((prev) => ({ ...prev, verifiedOnly: !prev.verifiedOnly }))
            }
            className="lg:col-span-2 w-full p-4 rounded-[18px] bg-gray-50 border border-gray-200 flex items-center justify-between text-left"
          >
            <div>
              <p className="text-[15px] font-semibold text-gray-900">Verified listings only</p>
              <p className="text-[13px] text-gray-500">Physically checked by RoomMitra {city}</p>
            </div>
            <span
              className={`w-12 h-7 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                draftFilters.verifiedOnly ? 'bg-gray-900' : 'bg-gray-300'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  draftFilters.verifiedOnly ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 border-t border-gray-200 bg-white">
          <button
            type="button"
            onClick={applyFilters}
            className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.99]"
          >
            Show {matchCount} {matchCount === 1 ? 'Property' : 'Properties'}
          </button>
        </div>
      </div>
    </div>
  );
}
