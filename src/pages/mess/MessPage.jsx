import { Camera, Clock, Plus, Search, Star, X } from 'lucide-react';
import React, { useEffect } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import {
  ErrorState,
  RefetchBanner,
  Skeleton,
  SkeletonPage,
} from '../../components/ui/skeleton';
export function MessPage() {
  const {
    city,
    messes,
    messLoading,
    messHasLoaded,
    messError,
    messDietFilter,
    setMessDietFilter,
    messSearchDraft,
    setMessSearchDraft,
    setMessDetailModal,
    refreshMesses,
    navigateTo,
  } = useAppState();
  useEffect(() => {
    const t = setTimeout(() => {
      refreshMesses(city, messSearchDraft, messDietFilter);
    }, 280);
    return () => clearTimeout(t);
  }, [city, messSearchDraft, messDietFilter, refreshMesses]);
  const filtered = messes;
  const isInitialLoading = Boolean(messLoading && !messHasLoaded && filtered.length === 0);
  const isRefetching = Boolean(messLoading && (messHasLoaded || filtered.length > 0));
  return (
    <div className="market workspace meals">
      <div className="market-width">
        <div className="market-heading">
          <h1>
            {isInitialLoading ? (
              <span className="inline-flex items-center gap-2 align-middle">
                <Skeleton width={230} height={26} radius={6} />
              </span>
            ) : (
              `Mess & Tiffin in ${city} (${filtered.length})`
            )}
          </h1>
          <button className="market-link" onClick={() => navigateTo('list-mess')}>
            <Plus size={20} /> Post Mess
          </button>
        </div>
        <p>Live meal photos</p>
        <div className="meal-search">
          <Search size={18} />
          <input
            aria-label="Search mess by city"
            value={messSearchDraft}
            onChange={(e) => setMessSearchDraft(e.target.value)}
            placeholder="Search mess by city (e.g. Satara, Pune)…"
            autoComplete="off"
          />
          {messSearchDraft && (
            <button aria-label="Clear search" onClick={() => setMessSearchDraft('')}>
              <X size={16} />
            </button>
          )}
        </div>
        <div className="market-tabs">
          {['All', 'Veg', 'Non-Veg', 'Veg & Non-Veg'].map((diet) => (
            <button
              key={diet}
              aria-pressed={messDietFilter === diet}
              onClick={() => setMessDietFilter(diet)}
            >
              {diet}
            </button>
          ))}
        </div>
        <div aria-busy={isInitialLoading || isRefetching || undefined} className="mt-4">
          <RefetchBanner visible={isRefetching} label="Updating mess listings…" />
          {isInitialLoading ? (
            <SkeletonPage variant="mess" message={`Loading mess and tiffin in ${city}`} />
          ) : messError && filtered.length === 0 ? (
            <ErrorState
              title="Could not load mess listings"
              message={messError}
              onRetry={() => refreshMesses(city, messSearchDraft, messDietFilter)}
            />
          ) : filtered.length > 0 ? (
            <>
              {messError && (
                <ErrorState
                  compact
                  title="Could not refresh mess listings"
                  message={messError}
                  onRetry={() => refreshMesses(city, messSearchDraft, messDietFilter)}
                />
              )}
              <div className="property-grid">
                {filtered.map((mess) => {
                  const photos = mess.photos || [];
                  const cover = photos[0] || {
                    label: 'Daily Meal',
                    kind: 'thali',
                    uploadedBy: mess.postedBy,
                  };
                  return (
                    <article key={mess.id} className="stay meal">
                      <div className="stay-image">
                        <RoomPhotoVisual photo={cover} />
                        <span className="peek">
                          <Camera size={16} />
                          {photos.length} Meal {photos.length === 1 ? 'Photo' : 'Photos'}
                        </span>
                      </div>
                      <div className="stay-line">
                        <h3>
                          <button
                            onClick={() => setMessDetailModal({ messId: mess.id, photoIndex: 0 })}
                          >
                            {mess.name}
                          </button>
                        </h3>
                        <span className="inline-flex items-center gap-1">
                          <Star size={14} fill="currentColor" />
                          {mess.rating} ({mess.reviews})
                        </span>
                      </div>
                      <p>
                        {mess.diet} · {mess.locality}, {city}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock size={16} />
                        {mess.timings}
                      </p>
                      <p>
                        <strong>Menu:</strong> {mess.menuHighlight}
                      </p>
                      <div className="meal-rates">
                        <div>
                          Daily Rate
                          <div>
                            <strong>{formatINR(mess.dailyRate)}</strong>/meal
                          </div>
                        </div>
                        <div>
                          Tiffin Rate
                          <div>
                            <strong>{formatINR(mess.tiffinRate)}</strong>/mo
                          </div>
                        </div>
                      </div>
                      <p>
                        Posted by {mess.postedBy} · {mess.addedLabel}
                      </p>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="empty-copy">
              <p className="text-[16px] font-semibold text-[#1c2423]">No mess found</p>
              <p className="text-[14px] text-[#606866] mt-1">
                Try switching the Veg/Non-Veg filter or post one yourself!
              </p>
              <button
                type="button"
                onClick={() => {
                  setMessDietFilter('All');
                  setMessSearchDraft('');
                }}
                className="mt-4 h-10 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
              >
                Show All Mess
              </button>
            </div>
          )}
        </div>
        <footer>
          <strong>Own a Mess or eat at a great one?</strong>
          <p>
            Owners &amp; customers can post timings, daily/tiffin rates &amp; meal photos directly.
          </p>
        </footer>
      </div>
    </div>
  );
}
