import { BadgeCheck, Check, X } from 'lucide-react';
import React from 'react';
import { AmenityIcon } from '../../components/ui/AmenityIcon';
import {
  FILTER_AMENITIES,
  FILTER_DISTANCES,
  FILTER_FURNISHING,
  FILTER_PREFERRED,
  FILTER_ROOM_TYPES,
} from '../../lib/constants';
import {
  countActiveFilters,
  createDefaultFilters,
  getFilteredListings,
} from '../../lib/filterEngine';
import { formatINR } from '../../lib/formatters';
import { useAppState } from '../../store/AppStateContext';
import '../../theme/site.css';

const BUDGET_PRESETS = [
  { label: 'Any', value: 16000 },
  { label: '≤ ₹5,000', value: 5000 },
  { label: '≤ ₹8,000', value: 8000 },
  { label: '≤ ₹12,000', value: 12000 },
];

export function FilterPage() {
  const { locationLabel, city, listings, mapViewportBounds, searchQuery, resultsCategory, draftFilters, setDraftFilters, setFilters, runRoomSearch, refreshViewportMap, navigateTo, navigateBack } = useAppState();

  const matchCount = getFilteredListings(
    listings,
    searchQuery,
    resultsCategory,
    draftFilters,
    'relevance',
  ).length;

  const activeCount = countActiveFilters(draftFilters);
  const budgetPct = Math.round(((draftFilters.maxBudget - 2500) / (16000 - 2500)) * 100);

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
    if (mapViewportBounds && typeof refreshViewportMap === 'function') {
      refreshViewportMap(mapViewportBounds);
    }
    navigateTo('results');
  };

  return (
    <div className="rm-filter-page">
      <div className="market-width rm-filter-shell" role="region" aria-label="Property filters">
        {/* Top Bar */}
        <header className="rm-filter-head">
          <div className="rm-filter-head-left">
            <button
              type="button"
              onClick={navigateBack}
              aria-label="Close filters"
              className="rm-filter-close"
            >
              <X size={19} />
            </button>
            <div className="min-w-0">
              <div className="rm-filter-title-row">
                <h1>Filters</h1>
                {activeCount > 0 && (
                  <span className="rm-filter-active-count">{activeCount} active</span>
                )}
              </div>
              <p className="rm-filter-subtitle">
                {searchQuery ? `Area: ${searchQuery}` : locationLabel || city || 'Nearby areas'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={activeCount === 0}
            onClick={() => setDraftFilters(createDefaultFilters())}
            className="rm-filter-reset"
          >
            Reset all
          </button>
        </header>

        {/* Open Two-Column Desktop Layout */}
        <div className="rm-filter-columns">
          {/* Left Column */}
          <div className="rm-filter-col">
            {/* Monthly Budget */}
            <section className="rm-filter-section">
              <div className="rm-filter-section-head">
                <label htmlFor="rm-filter-budget" className="rm-filter-label">
                  Monthly budget
                </label>
                <span className="rm-filter-budget-readout">
                  {draftFilters.maxBudget >= 16000
                    ? 'Any budget'
                    : `Up to ${formatINR(draftFilters.maxBudget)}/mo`}
                </span>
              </div>

              <div className="rm-filter-slider-box">
                <input
                  id="rm-filter-budget"
                  type="range"
                  aria-label="Monthly Budget"
                  min="2500"
                  max="16000"
                  step="500"
                  value={draftFilters.maxBudget}
                  style={{
                    background: `linear-gradient(to right, #0f513c 0%, #0f513c ${budgetPct}%, #dfe4e1 ${budgetPct}%, #dfe4e1 100%)`,
                  }}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      maxBudget: Number(e.target.value),
                    }))
                  }
                  className="rm-filter-range"
                />
                <div className="rm-filter-slider-scale">
                  <span>₹2,500</span>
                  <span>₹9,000</span>
                  <span>₹16,000+</span>
                </div>
              </div>

              <div className="rm-filter-presets" role="group" aria-label="Budget presets">
                {BUDGET_PRESETS.map((preset) => {
                  const active = draftFilters.maxBudget === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDraftFilters((prev) => ({ ...prev, maxBudget: preset.value }))
                      }
                      className={`rm-filter-preset${active ? ' is-active' : ''}`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Property & Room Type — Clean Unboxed Checklist */}
            <section className="rm-filter-section">
              <p className="rm-filter-label">Property &amp; room type</p>
              <div className="rm-filter-checklist">
                {FILTER_ROOM_TYPES.map((rt) => {
                  const active = draftFilters.roomTypes.includes(rt);
                  return (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => toggleMulti('roomTypes', rt)}
                      aria-pressed={active}
                      className={`rm-filter-check-row${active ? ' is-active' : ''}`}
                    >
                      <span className="rm-filter-checkbox" aria-hidden="true">
                        {active && <Check size={12} strokeWidth={2.8} />}
                      </span>
                      <span className="rm-filter-check-text">{rt}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Distance — Connected Segmented Bar */}
            <section className="rm-filter-section rm-filter-section-last">
              <p className="rm-filter-label">Distance from area center</p>
              <div className="rm-filter-segmented is-4">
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
                      aria-pressed={active}
                      className={`rm-filter-seg-btn${active ? ' is-active' : ''}`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="rm-filter-col">
            {/* Preferred For — Connected Segmented Bar */}
            <section className="rm-filter-section">
              <p className="rm-filter-label">Preferred for</p>
              <div className="rm-filter-segmented is-5">
                {FILTER_PREFERRED.map((pref) => {
                  const active = draftFilters.preferredFor === pref;
                  return (
                    <button
                      key={pref}
                      type="button"
                      onClick={() =>
                        setDraftFilters((prev) => ({ ...prev, preferredFor: pref }))
                      }
                      aria-pressed={active}
                      className={`rm-filter-seg-btn${active ? ' is-active' : ''}`}
                    >
                      {pref}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Furnishing — Multi-select Segmented Bar */}
            <section className="rm-filter-section">
              <p className="rm-filter-label">Furnishing</p>
              <div className="rm-filter-segmented is-3">
                {FILTER_FURNISHING.map((fn) => {
                  const active = draftFilters.furnishing.includes(fn);
                  return (
                    <button
                      key={fn}
                      type="button"
                      onClick={() => toggleMulti('furnishing', fn)}
                      aria-pressed={active}
                      className={`rm-filter-seg-btn is-soft${active ? ' is-active' : ''}`}
                    >
                      {active && <Check size={13} strokeWidth={2.6} aria-hidden="true" />}
                      <span>{fn}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Amenities — Clean Unboxed Icon Checklist */}
            <section className="rm-filter-section">
              <p className="rm-filter-label">Amenities</p>
              <div className="rm-filter-checklist">
                {FILTER_AMENITIES.map((am) => {
                  const active = draftFilters.amenities.includes(am);
                  return (
                    <button
                      key={am}
                      type="button"
                      onClick={() => toggleMulti('amenities', am)}
                      aria-pressed={active}
                      className={`rm-filter-check-row is-amenity${active ? ' is-active' : ''}`}
                    >
                      <span className="rm-filter-amenity-icon" aria-hidden="true">
                        <AmenityIcon name={am} />
                      </span>
                      <span className="rm-filter-check-text">{am}</span>
                      <span className="rm-filter-checkbox is-right" aria-hidden="true">
                        {active && <Check size={12} strokeWidth={2.8} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Verified Toggle */}
            <section className="rm-filter-section rm-filter-section-last">
              <button
                type="button"
                role="switch"
                aria-checked={draftFilters.verifiedOnly}
                onClick={() =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    verifiedOnly: !prev.verifiedOnly,
                  }))
                }
                className="rm-filter-toggle-row"
              >
                <div className="rm-filter-verified-left">
                  <BadgeCheck size={19} className="rm-filter-verified-icon" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="rm-filter-label">Verified listings only</p>
                    <p className="rm-filter-toggle-desc">
                      Physically checked by RoomMitra{city ? ` ${city}` : ''}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`rm-filter-switch${draftFilters.verifiedOnly ? ' is-on' : ''}`}
                >
                  <span className="rm-filter-switch-thumb" />
                </span>
              </button>
            </section>
          </div>
        </div>

        {/* Sticky Action Bar */}
        <footer className="rm-filter-foot">
          <p className="rm-filter-foot-summary">
            {listings.length > 0 ? (
              <>
                <strong>{matchCount}</strong> of {listings.length} loaded{' '}
                {matchCount === 1 ? 'room matches' : 'rooms match'}
              </>
            ) : (
              <>
                <strong>{activeCount}</strong> {activeCount === 1 ? 'filter' : 'filters'} selected
              </>
            )}
          </p>
          <div className="rm-filter-foot-actions">
            <button
              type="button"
              onClick={navigateBack}
              className="rm-filter-cancel"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={applyFilters}
              className="rm-filter-apply"
            >
              Apply Filters
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
