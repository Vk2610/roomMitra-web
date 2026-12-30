import { ArrowLeft, SlidersHorizontal, Star, Utensils } from 'lucide-react';
import React, { useMemo } from 'react';
import { AddressAutocomplete } from '../../components/geo/AddressAutocomplete';
import { LocationPromptCard } from '../../components/geo/LocationPromptCard';
import { DiscoveryMap } from '../../components/map/DiscoveryMap';
import { BrandSelect } from '../../components/ui/BrandSelect';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { ErrorState, RefetchBanner, SkeletonPage } from '../../components/ui/skeleton';
import { formatINR, formatVacancyShort, getListingPhotos } from '../../lib/formatters';
import { INDIA_OVERVIEW_CENTER } from '../../lib/geo';
import { useAppState } from '../../store/AppStateContext';

const MAP_DIET_OPTIONS = [
  { value: 'ALL', label: 'All Diets' },
  { value: 'VEG', label: 'Veg' },
  { value: 'NON_VEG', label: 'Non-Veg' },
  { value: 'VEG_AND_NON_VEG', label: 'Veg & Non-Veg' },
];

export function MapPage() {
  const {
    activeLocation,
    locationStatus,
    locationLabel,
    selectPlaceSuggestion,
    detectCurrentLocation,
    mapLayerMode,
    setMapLayerMode,
    mapDietType = 'ALL',
    setMapDietType,
    mapPins,
    mapMessPins,
    mapViewportBounds,
    mapCameraKey,
    mapLoading,
    mapHasLoaded,
    mapError,
    mapSelectedId,
    setMapSelectedId,
    mapSelectedKind,
    setMapSelectedKind,
    refreshViewportMap,
    openDetail,
    setMessDetailModal,
    navigateTo,
    navigateBack,
    showToast,
  } = useAppState();

  const visibleItems = useMemo(() => {
    const rooms =
      mapLayerMode === 'ROOMS' || mapLayerMode === 'BOTH'
        ? (mapPins || []).map((r) => ({ ...r, pinKind: 'ROOM' }))
        : [];
    const messes =
      mapLayerMode === 'MESSES' || mapLayerMode === 'BOTH'
        ? (mapMessPins || []).map((m) => ({ ...m, pinKind: 'MESS' }))
        : [];
    return [...rooms, ...messes];
  }, [mapLayerMode, mapPins, mapMessPins]);

  const selected =
    visibleItems.find((x) => x.id === mapSelectedId && x.pinKind === mapSelectedKind) ||
    visibleItems[0] ||
    null;

  const isInitialLoading = Boolean(
    locationStatus === 'INITIALIZING' || (mapLoading && !mapHasLoaded && visibleItems.length === 0)
  );
  const isRefetching = Boolean(mapLoading && (mapHasLoaded || visibleItems.length > 0));

  const handleLayerSwitch = (nextMode) => {
    setMapLayerMode(nextMode);
    if (mapViewportBounds) {
      refreshViewportMap(mapViewportBounds, nextMode, mapDietType);
    }
  };

  const handleDietSwitch = (nextDiet) => {
    setMapDietType?.(nextDiet);
    if (mapViewportBounds) {
      refreshViewportMap(mapViewportBounds, mapLayerMode, nextDiet);
    }
  };

  if (locationStatus === 'NEEDS_LOCATION' && !activeLocation) {
    return (
      <div className="workspace location-page">
        <div className="border-b border-[#e3e6e5] bg-white">
          <div className="market-width location-controls">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Back"
                onClick={navigateBack}
                className="w-10 h-10 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] flex items-center justify-center text-[#1c2423] hover:bg-[#e9eeec] shrink-0"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-[18px] sm:text-[20px] font-bold text-[#1c2423] leading-none">
                  Discovery Map
                </h1>
                <p className="text-[13px] text-[#606866] mt-1">
                  Explore Rooms &amp; Messes across India
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="market-width px-4 py-6">
          <LocationPromptCard
            variant="map"
            onSelectPlace={(place) => selectPlaceSuggestion(place)}
            onDetectGps={detectCurrentLocation}
            onError={(msg) => showToast(msg)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="workspace location-page">
      {/* Map Top Bar */}
      <div className="border-b border-[#e3e6e5] bg-white">
        <div className="market-width location-controls gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Back"
              onClick={navigateBack}
              className="w-10 h-10 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] flex items-center justify-center text-[#1c2423] hover:bg-[#e9eeec] shrink-0"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-[18px] sm:text-[20px] font-bold text-[#1c2423] leading-none truncate">
                {locationLabel ? `Map around ${locationLabel}` : 'Nearby Discovery Map'}
              </h1>
              <p className="text-[13px] text-[#606866] mt-1">
                {mapLayerMode === 'ROOMS'
                  ? `${mapPins.length} rooms in view`
                  : mapLayerMode === 'MESSES'
                    ? `${mapMessPins.length} messes in view`
                    : `${mapPins.length} rooms · ${mapMessPins.length} messes in view`}
              </p>
            </div>
          </div>

          <div className="flex-1 min-w-[220px] max-w-md">
            <AddressAutocomplete
              nearLat={activeLocation?.lat ?? null}
              nearLng={activeLocation?.lng ?? null}
              placeholder="Jump to area, college, or city…"
              onSelect={(place) => selectPlaceSuggestion(place)}
              onUseCurrentLocation={() => {
                detectCurrentLocation().catch(() =>
                  showToast('Location permission denied — search an area above')
                );
              }}
            />
          </div>

          <div className="radius-options flex-wrap" role="group" aria-label="Map layer toggle">
            {[
              { key: 'ROOMS', label: 'Rooms' },
              { key: 'MESSES', label: 'Messes' },
              { key: 'BOTH', label: 'Both' },
            ].map((mode) => (
              <button
                key={mode.key}
                type="button"
                onClick={() => handleLayerSwitch(mode.key)}
                aria-pressed={mapLayerMode === mode.key}
              >
                {mode.label}
              </button>
            ))}
            {mapLayerMode !== 'ROOMS' && setMapDietType && (
              <BrandSelect
                ariaLabel="Mess diet filter"
                variant="inline"
                tone="mess"
                value={mapDietType}
                options={MAP_DIET_OPTIONS}
                onChange={handleDietSwitch}
              />
            )}
            <button
              type="button"
              onClick={() => navigateTo('filter')}
              className="h-9 px-4 rounded-lg bg-brand text-white text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <SlidersHorizontal size={16} /> Filter
            </button>
          </div>
        </div>
      </div>

      {/* Web Split View: Visible List Panel + Viewport Clustered OSM Map */}
      {isInitialLoading && !activeLocation ? (
        <SkeletonPage variant="map" message="Locating nearby rooms and messes" />
      ) : mapError && visibleItems.length === 0 ? (
        <div className="market-width py-6">
          <ErrorState
            title="Could not load map listings"
            message={mapError}
            onRetry={() =>
              mapViewportBounds && refreshViewportMap(mapViewportBounds, mapLayerMode, mapDietType)
            }
          />
        </div>
      ) : (
        <div className="location-split" aria-busy={isRefetching || undefined}>
          {/* Left List Panel (Desktop) */}
          <div className="location-list" aria-label="Visible map listings">
            {isRefetching && (
              <div className="px-4 pt-3">
                <RefetchBanner visible label="Updating visible map area…" />
              </div>
            )}
            {mapError && (
              <div className="px-4 pb-2">
                <ErrorState
                  compact
                  title="Refresh failed"
                  message={mapError}
                  onRetry={() =>
                    mapViewportBounds &&
                    refreshViewportMap(mapViewportBounds, mapLayerMode, mapDietType)
                  }
                />
              </div>
            )}
            {!visibleItems.length && mapHasLoaded && !mapLoading && (
              <p className="p-6 text-sm text-[#606866]">
                No {mapLayerMode === 'MESSES' ? 'messes' : 'listings'} inside this map area. Pan
                or zoom out to explore nearby localities.
              </p>
            )}
            {visibleItems.map((item) => {
              const isMess = item.pinKind === 'MESS';
              const active = selected && selected.id === item.id && selected.pinKind === item.pinKind;
              return (
                <button
                  key={`${item.pinKind}-${item.id}`}
                  type="button"
                  onClick={() => {
                    setMapSelectedKind(item.pinKind);
                    setMapSelectedId(item.id);
                  }}
                  aria-pressed={active}
                >
                  <div className="w-[76px] h-[68px] rounded-lg overflow-hidden border border-[#c6cfcb] bg-gray-200 shrink-0">
                    <RoomPhotoVisual
                      photo={
                        item.photos?.[0] || {
                          label: item.name || item.title,
                          kind: isMess ? 'thali' : 'room',
                        }
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                          isMess
                            ? 'bg-[#f0fdfa] border-[#bae6fd] text-[#0e7490]'
                            : 'bg-[#f1f4f3] border-[#e3e6e5] text-[#14243b]'
                        }`}
                      >
                        {isMess ? (
                          <>
                            <Utensils size={11} />
                            {item.diet || 'Mess'}
                          </>
                        ) : (
                          `${item.roomType} · ${formatVacancyShort(item.vacancy)}`
                        )}
                      </span>
                      {item.distance > 0 && (
                        <span className="text-[12px] font-semibold text-[#525c59]">
                          {item.distance} km
                        </span>
                      )}
                    </div>
                    <p className="text-[15px] font-bold text-[#1c2423] truncate mt-1">
                      {isMess ? item.name || item.title : item.title}
                    </p>
                    <div className="flex items-center justify-between mt-1 gap-2">
                      <span className="text-[13px] text-[#606866] truncate">{item.locality}</span>
                      <span className="text-[14px] font-bold text-[#1c2423] shrink-0">
                        {isMess ? (
                          item.monthlyTiffinRate != null ? (
                            `${formatINR(item.monthlyTiffinRate)}/mo`
                          ) : item.dailyRate != null ? (
                            `${formatINR(item.dailyRate)}/meal`
                          ) : (
                            'Mess'
                          )
                        ) : (
                          `${formatINR(item.perHeadRent ?? item.price)}/mo`
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Interactive OpenStreetMap / OpenFreeMap */}
          <div className="location-map">
            <DiscoveryMap
              centerLat={activeLocation?.lat ?? INDIA_OVERVIEW_CENTER[1]}
              centerLng={activeLocation?.lng ?? INDIA_OVERVIEW_CENTER[0]}
              cameraTargetKey={mapCameraKey}
              layerMode={mapLayerMode}
              onViewportChange={(bounds) => refreshViewportMap(bounds, mapLayerMode, mapDietType)}
              roomPins={mapPins}
              messPins={mapMessPins}
              selectedId={selected ? selected.id : null}
              selectedKind={selected ? selected.pinKind : 'ROOM'}
              onSelectRoom={(id) => {
                setMapSelectedKind('ROOM');
                setMapSelectedId(id);
              }}
              onSelectMess={(id) => {
                setMapSelectedKind('MESS');
                setMapSelectedId(id);
              }}
            />
            <span className="map-caption z-20 pointer-events-none">
              {locationLabel || 'India'} · Pan or zoom anywhere
            </span>
            {!visibleItems.length && mapHasLoaded && !mapLoading && (
              <p className="absolute inset-x-4 top-1/3 z-20 pointer-events-none text-center text-sm font-semibold text-[#1c2423]">
                Pan or zoom out to discover nearby Rooms &amp; Messes
              </p>
            )}

            {/* Floating Bottom Preview Card (never renders phone numbers) */}
            {selected && (
              <button
                type="button"
                onClick={() => {
                  if (selected.pinKind === 'MESS') {
                    setMessDetailModal({ messId: selected.id, photoIndex: 0 });
                  } else {
                    openDetail(selected.id);
                  }
                }}
                className="location-selection"
              >
                <div className="w-[82px] h-[74px] rounded-lg overflow-hidden border border-[#c6cfcb] bg-gray-200 shrink-0">
                  <RoomPhotoVisual
                    photo={
                      selected.photos?.[0] ||
                      (selected.pinKind === 'ROOM'
                        ? getListingPhotos(selected)[0]
                        : { label: selected.name || selected.title, kind: 'thali' })
                    }
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-lg border truncate inline-flex items-center gap-1 ${
                        selected.pinKind === 'MESS'
                          ? 'bg-[#f0fdfa] border-[#bae6fd] text-[#0e7490]'
                          : 'bg-[#f1f4f3] border-[#e3e6e5] text-gray-800'
                      }`}
                    >
                      {selected.pinKind === 'MESS' ? (
                        <>
                          <Utensils size={12} />
                          <span>{selected.diet || 'Mess'}</span>
                          {selected.reviewCount > 0 && (
                            <span className="inline-flex items-center gap-0.5 ml-1">
                              · <Star size={11} fill="currentColor" /> {selected.rating} ({selected.reviewCount})
                            </span>
                          )}
                        </>
                      ) : (
                        `${selected.roomType} · ${formatVacancyShort(selected.vacancy)}`
                      )}
                    </span>
                    {selected.distance > 0 && (
                      <span className="text-[12px] font-semibold text-[#525c59] shrink-0">
                        {selected.distance} km
                      </span>
                    )}
                  </div>
                  <h3 className="text-[15px] font-bold text-[#1c2423] truncate mt-1">
                    {selected.pinKind === 'MESS' ? selected.name || selected.title : selected.title}
                  </h3>
                  <div className="flex items-center justify-between mt-1 gap-2">
                    <span className="text-[13px] text-[#606866] truncate">
                      {selected.locality}
                      {selected.pinKind === 'MESS' && selected.city ? `, ${selected.city}` : ''}
                    </span>
                    <span className="text-[14px] font-bold text-[#1c2423] shrink-0">
                      {selected.pinKind === 'MESS' ? (
                        <>
                          {selected.monthlyTiffinRate != null && `${formatINR(selected.monthlyTiffinRate)}/mo`}
                          {selected.monthlyTiffinRate != null && selected.dailyRate != null && ' · '}
                          {selected.dailyRate != null && `${formatINR(selected.dailyRate)}/meal`}
                          {selected.monthlyTiffinRate == null && selected.dailyRate == null && 'View Mess'}
                        </>
                      ) : (
                        `${formatINR(selected.perHeadRent ?? selected.price)}/mo`
                      )}
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
