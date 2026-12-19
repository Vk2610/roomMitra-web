import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { formatINR, formatVacancyShort, getListingPhotos } from '../../../lib/formatters';
import { RoomPhotoVisual } from '../../../components/ui/RoomVisual';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../../../components/ui/Icons';

export function HoverPeekModal() {
  const { city, listings, hoverPeek, setHoverPeek, openDetail } = useAppState();
  if (!hoverPeek) return null;
  const item = listings.find((x) => x.id === hoverPeek.listingId);
  if (!item) return null;
  const photos = getListingPhotos(item);
  const idx = (hoverPeek.photoIndex || 0) % photos.length;
  const activePhoto = photos[idx];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setHoverPeek(null);
      }}
      className="fixed inset-0 z-[65] bg-gray-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div className="float-banner w-full max-w-[460px] bg-white rounded-[26px] border border-gray-300 shadow-[0_24px_52px_rgba(24,24,27,0.28)] overflow-hidden">
        <div className="relative w-full h-[250px] bg-gray-200 border-b border-gray-200 overflow-hidden">
          <RoomPhotoVisual photo={activePhoto} />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
            <span className="px-3 py-1 rounded-full bg-gray-900/90 text-white text-[11.5px] font-semibold border border-white/30">
              Uploaded by {activePhoto.uploadedBy || 'Owner'} · Public
            </span>
            <button
              type="button"
              onClick={() => setHoverPeek(null)}
              className="w-9 h-9 rounded-full bg-white/95 border border-gray-300 text-gray-900 flex items-center justify-center"
            >
              <CloseIcon size={16} />
            </button>
          </div>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setHoverPeek((prev) => ({
                    ...prev,
                    photoIndex: (prev.photoIndex - 1 + photos.length) % photos.length,
                  }))
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-gray-300 text-gray-900 flex items-center justify-center shadow"
              >
                <ChevronLeftIcon size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setHoverPeek((prev) => ({
                    ...prev,
                    photoIndex: (prev.photoIndex + 1) % photos.length,
                  }))
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-gray-300 text-gray-900 flex items-center justify-center shadow"
              >
                <ChevronRightIcon size={17} />
              </button>
            </>
          )}
          <div className="absolute bottom-3 left-3 z-10">
            <span className="px-3 py-1 rounded-full bg-white/95 border border-gray-300 text-[12px] font-semibold text-gray-900">
              {idx + 1}/{photos.length} · {activePhoto.label}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[17px] font-bold text-gray-900 truncate">{item.title}</h3>
              <p className="text-[13px] text-gray-500 mt-0.5">
                {item.locality}, {city} · {item.roomType} · {formatVacancyShort(item.vacancy)}
              </p>
            </div>
            <span className="text-[17px] font-bold text-gray-900 shrink-0">
              {formatINR(item.price)}/mo
            </span>
          </div>
          <button
            type="button"
            onClick={() => openDetail(item.id)}
            className="w-full h-12 rounded-full bg-gray-900 text-white text-[14px] font-semibold hover:bg-gray-800"
          >
            Open Full Room Details
          </button>
        </div>
      </div>
    </div>
  );
}
