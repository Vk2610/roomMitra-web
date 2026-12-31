import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { formatINR, formatVacancyShort, getListingPhotos } from '../../../lib/formatters';
import { RoomPhotoVisual } from '../../../components/ui/RoomVisual';

export function HoverPeekModal() {
  const {
    city,
    listings,
    searchResults = [],
    wishlistItems = [],
    myListings = [],
    detailData,
    hoverPeek,
    setHoverPeek,
    openDetail,
  } = useAppState();
  if (!hoverPeek) return null;
  const pool = [
    ...(detailData ? [detailData] : []),
    ...listings,
    ...searchResults,
    ...wishlistItems,
    ...myListings,
  ];
  const item = pool.find((x) => x.id === hoverPeek.listingId);
  if (!item) return null;
  const photos = getListingPhotos(item);
  const idx = (hoverPeek.photoIndex || 0) % Math.max(1, photos.length);
  const activePhoto = photos[idx] || { label: item.title, kind: 'room' };

  return (
    <ModalFrame
      label="Hover Peek"
      onClick={(e) => {
        if (e.target === e.currentTarget) setHoverPeek(null);
      }}
      className="z-[65]"
    >
      <div className="dialog-body HoverPeekModal">
        <div className="relative w-full h-[250px] bg-gray-200 border-b border-[#e3e6e5] overflow-hidden">
          <RoomPhotoVisual photo={activePhoto} />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
            <span className="px-3 py-1 rounded-lg bg-brand/90 text-white text-[12px] font-semibold border border-white/30">
              Uploaded by {activePhoto.uploadedBy || 'Owner'} · Public
            </span>
            <button
              aria-label="Close"
              type="button"
              onClick={() => setHoverPeek(null)}
              className="w-9 h-9 rounded-lg bg-white/95 border border-[#c6cfcb] text-[#1c2423] flex items-center justify-center"
            >
              <X size={16} />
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
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-lg bg-white/95 border border-[#c6cfcb] text-[#1c2423] flex items-center justify-center shadow"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setHoverPeek((prev) => ({
                    ...prev,
                    photoIndex: (prev.photoIndex + 1) % photos.length,
                  }))
                }
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-lg bg-white/95 border border-[#c6cfcb] text-[#1c2423] flex items-center justify-center shadow"
              >
                <ChevronRight size={17} />
              </button>
            </>
          )}
          <div className="absolute bottom-3 left-3 z-10">
            <span className="px-3 py-1 rounded-lg bg-white/95 border border-[#c6cfcb] text-[12px] font-semibold text-[#1c2423]">
              {idx + 1}/{photos.length} · {activePhoto.label}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[17px] font-bold text-[#1c2423] truncate">{item.title}</h3>
              <p className="text-[13px] text-[#606866] mt-0.5">
                {[item.locality, item.city || city].filter(Boolean).join(', ')} · {item.roomType} ·{' '}
                {formatVacancyShort(item.vacancy)}
              </p>
            </div>
            <span className="text-[17px] font-bold text-[#1c2423] shrink-0">
              {formatINR(item.price)}/mo
            </span>
          </div>
          <button
            type="button"
            onClick={() => openDetail(item.id)}
            className="w-full h-12 rounded-lg bg-brand text-white text-[14px] font-semibold hover:bg-brand-hover"
          >
            Open Full Room Details
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
