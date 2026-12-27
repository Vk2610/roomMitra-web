import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import React, { useEffect } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR, formatVacancyShort, getListingPhotos } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import {
  ErrorState,
  RefetchBanner,
  SkeletonPage,
} from '../../components/ui/skeleton';
export function MapPage() {
  const {
    city,
    listings,
    mapPins,
    mapLoading,
    mapHasLoaded,
    mapError,
    mapRadius,
    setMapRadius,
    mapSelectedId,
    setMapSelectedId,
    refreshMapPins,
    openDetail,
    navigateTo,
    navigateBack,
  } = useAppState();
  useEffect(() => {
    refreshMapPins(mapRadius);
  }, [city, mapRadius, refreshMapPins]);
  const mapItems =
    mapPins && mapPins.length > 0
      ? mapPins
      : mapHasLoaded
        ? []
        : listings.filter((x) => x.distance <= mapRadius);
  const selected = mapItems.find((x) => x.id === mapSelectedId) || mapItems[0] || null;
  const isInitialLoading = Boolean(mapLoading && !mapHasLoaded && mapItems.length === 0);
  const isRefetching = Boolean(mapLoading && (mapHasLoaded || mapItems.length > 0));
  return (
    <div className="workspace location-page">
      {/* Map Top Bar */}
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
                Rooms around {city}
              </h1>
              <p className="text-[13px] sm:text-[13px] text-[#606866] mt-1">
                {mapItems.length} stays within {mapRadius} km
              </p>
            </div>
          </div>
          <div className="radius-options">
            {[1, 3, 5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setMapRadius(r)}
                aria-pressed={mapRadius === r}
              >
                Within {r} km
              </button>
            ))}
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
      {/* Web Split View: Property List + Interactive Grayscale Map */}
      {isInitialLoading ? (
        <SkeletonPage variant="map" message={`Loading rooms around ${city}`} />
      ) : mapError && mapItems.length === 0 ? (
        <div className="market-width py-6">
          <ErrorState
            title={`Could not load map listings in ${city}`}
            message={mapError}
            onRetry={() => refreshMapPins(mapRadius)}
          />
        </div>
      ) : (
      <div className="location-split" aria-busy={isRefetching || undefined}>
        {/* Left List Panel (Desktop) */}
        <div className="location-list" aria-label="Nearby rooms">
          {isRefetching && (
            <div className="px-4 pt-3">
              <RefetchBanner visible label={`Updating ${mapRadius} km results…`} />
            </div>
          )}
          {mapError && (
            <div className="px-4 pb-2">
              <ErrorState
                compact
                title="Refresh failed"
                message={mapError}
                onRetry={() => refreshMapPins(mapRadius)}
              />
            </div>
          )}
          {!mapItems.length && (
            <p className="p-6 text-sm text-[#606866]">
              No rooms found within {mapRadius} km of {city}.
            </p>
          )}
          {mapItems.map((item) => {
            const active = selected && selected.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMapSelectedId(item.id)}
                aria-pressed={active}
              >
                <div className="w-[76px] h-[68px] rounded-lg overflow-hidden border border-[#c6cfcb] bg-gray-200 shrink-0">
                  <RoomPhotoVisual photo={getListingPhotos(item)[0]} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] text-gray-800">
                      {item.roomType} · {formatVacancyShort(item.vacancy)}
                    </span>
                    <span className="text-[12px] font-semibold text-[#525c59]">
                      {item.distance} km
                    </span>
                  </div>
                  <p className="text-[15px] font-bold text-[#1c2423] truncate mt-1">{item.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[13px] text-[#606866]">{item.locality}</span>
                    <span className="text-[14px] font-bold text-[#1c2423]">
                      {formatINR(item.price)}/mo
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {/* Right Interactive Grayscale Map */}
        <div className="location-map">
          <div className="location-radius" aria-hidden="true" />
          <span className="map-caption">{city} · Approximate locations</span>
          {/* Tappable Price Pins */}
          {!mapItems.length && (
            <p className="absolute inset-x-4 top-1/3 text-center text-sm font-semibold">
              No rooms within {mapRadius} km
            </p>
          )}
          {mapItems.map((item) => {
            const active = selected && selected.id === item.id;
            const rawX = item.mapPos ? item.mapPos.x : 50;
            const x = Math.min(86, Math.max(14, rawX));
            const y = Math.min(58, Math.max(12, (item.mapPos ? item.mapPos.y : 45) * 0.75));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMapSelectedId(item.id)}
                aria-pressed={active}
                aria-label={`${item.locality}, ${formatINR(item.price)}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-[13px] font-bold border shadow transition-transform active:scale-95 ${
                  active
                    ? 'bg-brand text-white border-white z-20 scale-110'
                    : 'bg-white text-[#1c2423] border-gray-400 z-10 hover:border-brand'
                }`}
              >
                {formatINR(item.price)}
              </button>
            );
          })}
          {/* Selected Listing Card */}
          {selected && (
            <button
              type="button"
              onClick={() => openDetail(selected.id)}
              className="location-selection"
            >
              <div className="w-[82px] h-[74px] rounded-lg overflow-hidden border border-[#c6cfcb] bg-gray-200 shrink-0">
                <RoomPhotoVisual photo={getListingPhotos(selected)[0]} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] text-gray-800 truncate">
                    {selected.roomType} · {formatVacancyShort(selected.vacancy)}
                  </span>
                  <span className="text-[12px] font-semibold text-[#525c59] shrink-0">
                    {selected.distance} km
                  </span>
                </div>
                <h3 className="text-[15px] font-bold text-[#1c2423] truncate mt-1">
                  {selected.title}
                </h3>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[13px] text-[#606866] truncate">{selected.locality}</span>
                  <span className="text-[15px] font-bold text-[#1c2423] shrink-0">
                    {formatINR(selected.price)}/mo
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
