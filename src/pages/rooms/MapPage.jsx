import React, { useEffect } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR, formatVacancyShort, getListingPhotos } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { ArrowLeftIcon, SlidersIcon } from '../../components/ui/Icons';

export function MapPage() {
  const {
    city,
    listings,
    mapPins,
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

  const mapItems = mapPins && mapPins.length > 0
    ? mapPins
    : listings.filter((x) => x.distance <= mapRadius);
  const selected = mapItems.find((x) => x.id === mapSelectedId) || mapItems[0] || listings[0];

  return (
    <div className="bg-white min-h-[calc(100vh-70px)] flex flex-col">
      {/* Map Top Bar */}
      <div className="border-b border-gray-200 bg-white">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={navigateBack}
              className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-200 shrink-0"
            >
              <ArrowLeftIcon size={19} />
            </button>
            <div>
              <h1 className="text-[18px] sm:text-[20px] font-bold text-gray-900 leading-none">
                Rooms around {city}
              </h1>
              <p className="text-[12.5px] sm:text-[13px] text-gray-500 mt-1">
                {mapItems.length} stays within {mapRadius} km
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[1, 3, 5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setMapRadius(r)}
                className={`h-9 px-4 rounded-full text-[13px] font-semibold border whitespace-nowrap transition-all ${
                  mapRadius === r
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                }`}
              >
                Within {r} km
              </button>
            ))}

            <button
              type="button"
              onClick={() => navigateTo('filter')}
              className="h-9 px-4 rounded-full bg-gray-900 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <SlidersIcon size={15} /> Filter
            </button>
          </div>
        </div>
      </div>

      {/* Web Split View: Property List + Interactive Grayscale Map */}
      <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left List Panel (Desktop) */}
        <div className="hidden lg:block lg:col-span-4 border-r border-gray-200 p-4 space-y-3 max-h-[calc(100vh-145px)] overflow-y-auto">
          {mapItems.map((item) => {
            const active = selected && selected.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMapSelectedId(item.id)}
                className={`w-full p-3.5 rounded-[18px] border flex items-center gap-3.5 text-left transition-all ${
                  active
                    ? 'bg-gray-50 border-gray-900 shadow-sm'
                    : 'bg-white border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="w-[76px] h-[68px] rounded-[12px] overflow-hidden border border-gray-300 bg-gray-200 shrink-0">
                  <RoomPhotoVisual photo={getListingPhotos(item)[0]} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-gray-800">
                      {item.roomType} · {formatVacancyShort(item.vacancy)}
                    </span>
                    <span className="text-[12px] font-semibold text-gray-600">
                      {item.distance} km
                    </span>
                  </div>
                  <p className="text-[14.5px] font-bold text-gray-900 truncate mt-1">{item.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[12.5px] text-gray-500">{item.locality}</span>
                    <span className="text-[14px] font-bold text-gray-900">
                      {formatINR(item.price)}/mo
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Interactive Grayscale Map */}
        <div className="lg:col-span-8 relative min-h-[460px] h-[calc(100dvh-210px)] lg:h-[calc(100vh-145px)] bg-gray-200 overflow-hidden">
          <svg
            viewBox="0 0 800 600"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="800" height="600" fill="#E4E4E7" />
            <path
              d="M0 150 H800 M0 340 H800 M230 0 V600 M550 0 V600"
              stroke="#FAFAFA"
              strokeWidth="12"
            />
            <circle
              cx="400"
              cy="255"
              r="160"
              fill="rgba(24,24,27,0.04)"
              stroke="#71717A"
              strokeWidth="1.8"
              strokeDasharray="6 6"
            />
          </svg>

          {/* Tappable Price Pins */}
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
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-[13px] font-bold border shadow transition-transform active:scale-95 ${
                  active
                    ? 'bg-gray-900 text-white border-white z-20 scale-110'
                    : 'bg-white text-gray-900 border-gray-400 z-10 hover:border-gray-900'
                }`}
              >
                {formatINR(item.price)}
              </button>
            );
          })}

          {/* Selected Listing Card */}
          {selected && (
            <article
              onClick={() => openDetail(selected.id)}
              className="pressable-card absolute bottom-4 left-3.5 right-3.5 sm:left-5 sm:right-auto sm:w-[440px] z-30 rounded-[20px] bg-white border border-gray-300 p-3.5 shadow-[0_14px_30px_rgba(24,24,27,0.18)] flex items-center gap-3.5"
            >
              <div className="w-[82px] h-[74px] rounded-[14px] overflow-hidden border border-gray-300 bg-gray-200 shrink-0">
                <RoomPhotoVisual photo={getListingPhotos(selected)[0]} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-gray-800 truncate">
                    {selected.roomType} · {formatVacancyShort(selected.vacancy)}
                  </span>
                  <span className="text-[12px] font-semibold text-gray-600 shrink-0">
                    {selected.distance} km
                  </span>
                </div>
                <h3 className="text-[15px] font-bold text-gray-900 truncate mt-1">
                  {selected.title}
                </h3>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[13px] text-gray-500 truncate">
                    {selected.locality}
                  </span>
                  <span className="text-[15px] font-bold text-gray-900 shrink-0">
                    {formatINR(selected.price)}/mo
                  </span>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
