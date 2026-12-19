import React, { useEffect } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import {
  CameraIcon,
  ClockIcon,
  CloseIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
} from '../../components/ui/Icons';

export function MessPage() {
  const {
    city,
    messes,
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

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] pb-28 md:pb-12">
      {/* Shaded Mess Filter Header */}
      <div className="d2-header-bulge pt-4 pb-5">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Mess Search Input */}
            <div className="h-[48px] flex-1 md:max-w-[520px] rounded-full bg-white border border-gray-300 pl-4 pr-2 flex items-center gap-2.5 shadow-[0_2px_8px_rgba(24,24,27,0.04)]">
              <span className="text-gray-700 shrink-0">
                <SearchIcon size={18} />
              </span>
              <input
                type="text"
                value={messSearchDraft}
                onChange={(e) => setMessSearchDraft(e.target.value)}
                placeholder="Search mess by city (e.g. Satara, Pune)…"
                className="flex-1 bg-transparent text-[14px] font-medium text-gray-900 placeholder-gray-500 focus:outline-none min-w-0"
                autoComplete="off"
              />
              {messSearchDraft && (
                <button
                  type="button"
                  onClick={() => setMessSearchDraft('')}
                  className="w-7 h-7 rounded-full bg-gray-200 text-gray-800 flex items-center justify-center shrink-0"
                >
                  <CloseIcon size={13} />
                </button>
              )}
            </div>

            {/* Diet Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {['All', 'Veg', 'Non-Veg', 'Veg & Non-Veg'].map((diet) => (
                <button
                  key={diet}
                  type="button"
                  onClick={() => setMessDietFilter(diet)}
                  className={`h-9 sm:h-10 px-4 sm:px-5 rounded-full text-[13px] sm:text-[13.5px] font-semibold border whitespace-nowrap shrink-0 transition-all ${
                    messDietFilter === diet
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500'
                  }`}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-6 space-y-6">
        {/* Direct Post a Mess CTA Banner */}
        <div className="p-4 sm:p-5 rounded-[22px] bg-white border border-gray-300 shadow-[0_4px_14px_rgba(24,24,27,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-[17px] font-bold text-gray-900 leading-snug">
              Own a Mess or eat at a great one?
            </p>
            <p className="text-[13.5px] text-gray-500 mt-0.5">
              Owners &amp; customers can post timings, daily/tiffin rates &amp; meal photos directly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('list-mess')}
            className="h-11 px-5 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 hover:bg-gray-800 active:scale-95"
          >
            <PlusIcon size={16} />
            <span>Post Mess</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[20px] sm:text-[22px] font-bold text-gray-900 tracking-tight truncate">
            Mess &amp; Tiffin in {city} ({filtered.length})
          </h1>
          <span className="text-[13px] font-medium text-gray-500 shrink-0">
            Live meal photos
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
            {filtered.map((mess) => {
              const photos = mess.photos || [];
              const cover = photos[0] || {
                label: 'Daily Meal',
                kind: 'thali',
                uploadedBy: mess.postedBy,
              };
              return (
                <article
                  key={mess.id}
                  onClick={() => setMessDetailModal({ messId: mess.id, photoIndex: 0 })}
                  className="pressable-card hover-photo-card rounded-[22px] bg-white border border-gray-200 overflow-hidden shadow-[0_2px_10px_rgba(24,24,27,0.04)] flex flex-col"
                >
                  <div className="w-full aspect-[16/10] min-h-[200px] bg-gray-200 relative overflow-hidden border-b border-gray-200">
                    <RoomPhotoVisual photo={cover} />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gray-900/35 to-transparent pointer-events-none" />

                    <div className="absolute top-3 inset-x-3 flex flex-wrap items-center gap-1.5 z-10">
                      <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[11.5px] sm:text-[12px] font-semibold">
                        {mess.diet}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white/95 border border-gray-200 text-[11.5px] font-semibold text-gray-900">
                        Posted by {mess.postedBy}
                      </span>
                    </div>

                    <div className="absolute bottom-3 inset-x-3 z-10 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-white/95 border border-gray-200 text-[11.5px] sm:text-[12px] font-semibold text-gray-900 shrink-0">
                        <StarIcon size={12} /> {mess.rating}{' '}
                        <span className="text-gray-500 font-normal">({mess.reviews})</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-gray-900/90 text-white border border-white/40 text-[11.5px] font-semibold shrink-0">
                        <CameraIcon size={13} />
                        <span>
                          {photos.length} Meal {photos.length === 1 ? 'Photo' : 'Photos'}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div>
                        <h3 className="text-[16.5px] font-bold text-gray-900 truncate">
                          {mess.name}
                        </h3>
                        <p className="text-[13px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                          <PinIcon size={14} strokeWidth={2} />
                          <span>
                            {mess.locality}, {city} · {mess.addedLabel}
                          </span>
                        </p>
                      </div>

                      <p className="text-[13px] font-medium text-gray-700 flex items-center gap-1.5">
                        <ClockIcon size={14} />
                        <span className="truncate">{mess.timings}</span>
                      </p>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-[14px] bg-gray-50 border border-gray-200">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                            Daily Rate
                          </p>
                          <p className="text-[16px] font-bold text-gray-900 mt-0.5">
                            {formatINR(mess.dailyRate)}
                            <span className="text-[12px] font-normal text-gray-500">/meal</span>
                          </p>
                        </div>
                        <div className="p-3 rounded-[14px] bg-gray-50 border border-gray-200">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                            Tiffin Rate
                          </p>
                          <p className="text-[16px] font-bold text-gray-900 mt-0.5">
                            {formatINR(mess.tiffinRate)}
                            <span className="text-[12px] font-normal text-gray-500">/mo</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-[13px] text-gray-600 pt-2.5 border-t border-gray-100 truncate">
                      <strong className="text-gray-800">Menu:</strong> {mess.menuHighlight}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-[22px] border border-gray-200 p-8 text-center max-w-md mx-auto">
            <p className="text-[16px] font-semibold text-gray-900">No mess found</p>
            <p className="text-[13.5px] text-gray-500 mt-1">
              Try switching the Veg/Non-Veg filter or post one yourself!
            </p>
            <button
              type="button"
              onClick={() => {
                setMessDietFilter('All');
                setMessSearchDraft('');
              }}
              className="mt-4 h-10 px-6 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
            >
              Show All Mess
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
