import { Camera, Clock, Plus, Search, Star } from 'lucide-react';
import React, { useEffect } from 'react';
import { AddressAutocomplete } from '../../components/geo/AddressAutocomplete';
import { LocationPromptCard } from '../../components/geo/LocationPromptCard';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { ErrorState, RefetchBanner, Skeleton, SkeletonPage } from '../../components/ui/skeleton';
import { formatINR } from '../../lib/formatters';
import { useAppState } from '../../store/AppStateContext';

export function MessPage() {
  const {
    activeLocation,
    locationStatus,
    locationLabel,
    selectPlaceSuggestion,
    detectCurrentLocation,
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
    showToast,
  } = useAppState();

  const displayArea = locationLabel || city || '';
  const needsLocationGate =
    locationStatus === 'NEEDS_LOCATION' && !activeLocation && !messSearchDraft.trim();

  useEffect(() => {
    if (needsLocationGate) return;
    const t = setTimeout(() => {
      refreshMesses(activeLocation || city, messSearchDraft, messDietFilter);
    }, 320);
    return () => clearTimeout(t);
  }, [activeLocation, city, messSearchDraft, messDietFilter, needsLocationGate, refreshMesses]);

  const filtered = messes;
  const isInitialLoading = Boolean(
    !needsLocationGate &&
      (locationStatus === 'INITIALIZING' ||
        (messLoading && !messHasLoaded && filtered.length === 0))
  );
  const isRefetching = Boolean(
    !needsLocationGate && messLoading && (messHasLoaded || filtered.length > 0)
  );

  return (
    <div className="market workspace meals">
      <div className="market-width">
        <div className="market-heading">
          <h1>
            {isInitialLoading ? (
              <span className="inline-flex items-center gap-2 align-middle">
                <Skeleton width={230} height={26} radius={6} />
              </span>
            ) : displayArea ? (
              `Mess & Tiffin near ${displayArea} (${filtered.length})`
            ) : (
              `Mess & Tiffin (${filtered.length})`
            )}
          </h1>
          <button className="market-link" onClick={() => navigateTo('list-mess')}>
            <Plus size={20} /> Post Mess
          </button>
        </div>
        <p>Live meal photos</p>
        <div className="meal-search">
          <Search size={18} />
          <AddressAutocomplete
            tone="mess"
            showIcon={false}
            value={messSearchDraft}
            onValueChange={setMessSearchDraft}
            nearLat={activeLocation?.lat ?? null}
            nearLng={activeLocation?.lng ?? null}
            placeholder="Search mess by area, college, or city (e.g. Wakad, Kothrud, Pune)…"
            ariaLabel="Search mess by area or city"
            onSelect={(place) => {
              selectPlaceSuggestion(place);
              setMessSearchDraft('');
              refreshMesses(null, '', messDietFilter, {
                lat: place.lat,
                lng: place.lng,
                radiusKm: 20,
              });
            }}
            onFreeTextSubmit={(raw) => refreshMesses(activeLocation || city, raw, messDietFilter)}
            onUseCurrentLocation={() => {
              detectCurrentLocation().catch(() =>
                showToast('Location permission denied — type an area to search')
              );
            }}
            inputClassName="w-full h-10 bg-transparent text-[15px] text-[#1c2423] placeholder-gray-400 focus:outline-none pr-8"
          />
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
          {needsLocationGate ? (
            <LocationPromptCard
              variant="mess"
              onSelectPlace={(place) => selectPlaceSuggestion(place)}
              onDetectGps={detectCurrentLocation}
              onError={(msg) => showToast(msg)}
            />
          ) : isInitialLoading ? (
            <SkeletonPage
              variant="mess"
              message={`Loading mess and tiffin${displayArea ? ` near ${displayArea}` : ''}`}
            />
          ) : messError && filtered.length === 0 ? (
            <ErrorState
              title="Could not load mess listings"
              message={messError}
              onRetry={() => refreshMesses(activeLocation || city, messSearchDraft, messDietFilter)}
            />
          ) : filtered.length > 0 ? (
            <>
              {messError && (
                <ErrorState
                  compact
                  title="Could not refresh mess listings"
                  message={messError}
                  onRetry={() =>
                    refreshMesses(activeLocation || city, messSearchDraft, messDietFilter)
                  }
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
                        {mess.diet} · {[mess.locality, mess.city || displayArea].filter(Boolean).join(', ')}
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
