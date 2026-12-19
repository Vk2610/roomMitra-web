import React, { useState, useEffect, useRef } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { formatINR, formatVacancy, formatVacancyShort, getListingPhotos } from '../../../lib/formatters';
import { RoomPhotoVisual } from '../../../components/ui/RoomVisual';
import { CameraIcon, HeartIcon, PinIcon, StarIcon, VerifiedIcon } from '../../../components/ui/Icons';

function useHoverPhotoCycle(photos) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const timerRef = useRef(null);

  const startCycle = () => {
    if (photos.length <= 1) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setPhotoIdx((prev) => (prev + 1) % photos.length);
    }, 1600);
  };

  const stopCycle = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return { photoIdx: photoIdx % photos.length, startCycle, stopCycle };
}

export function PortraitCard({ item }) {
  const { savedIds, toggleSave, openRating, setHoverPeek, openDetail } = useAppState();
  const isLiked = savedIds.has(item.id);
  const photos = getListingPhotos(item);
  const { photoIdx, startCycle, stopCycle } = useHoverPhotoCycle(photos);
  const activePhoto = photos[photoIdx];

  return (
    <article
      onClick={() => openDetail(item.id)}
      onMouseEnter={startCycle}
      onMouseLeave={stopCycle}
      className="pressable-card hover-photo-card relative w-[166px] sm:w-[184px] md:w-[198px] lg:min-w-[186px] lg:flex-1 h-[236px] sm:h-[250px] rounded-[22px] border border-gray-300 overflow-hidden shrink-0 flex flex-col justify-between p-2.5 sm:p-3 bg-gray-200 snap-start"
    >
      <div className="absolute inset-0">
        <RoomPhotoVisual photo={activePhoto} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-gray-900/35 to-transparent pointer-events-none" />

      {/* Top Row: Locality Chip + Heart Toggle */}
      <div className="relative z-10 flex items-center justify-between gap-1.5">
        <span className="max-w-[108px] sm:max-w-[120px] px-2.5 py-0.5 rounded-full bg-white/95 border border-gray-200 text-[11px] font-semibold text-gray-800 truncate">
          {item.locality}
        </span>
        <button
          type="button"
          aria-label="Save room"
          onClick={(e) => {
            e.stopPropagation();
            toggleSave(item.id);
          }}
          className={`w-8 h-8 rounded-full bg-white/95 border border-gray-200 flex items-center justify-center shrink-0 active:scale-90 ${
            isLiked ? 'text-gray-900' : 'text-gray-500'
          }`}
        >
          <HeartIcon size={15} filled={isLiked} />
        </button>
      </div>

      {/* Mid Row: Clickable Rating Badge + Hover Photo Count */}
      <div className="relative z-10 flex items-center justify-between gap-1.5">
        <button
          type="button"
          aria-label="Rate room"
          onClick={(e) => {
            e.stopPropagation();
            openRating(item.id);
          }}
          className="px-2.5 py-0.5 rounded-full bg-white/95 border border-gray-300 text-[11.5px] font-bold text-gray-900 inline-flex items-center gap-1 hover:bg-gray-900 hover:text-white active:scale-95 transition-colors"
        >
          <StarIcon size={12} /> {item.rating}
        </button>
        <button
          type="button"
          aria-label="Hover photo preview"
          onClick={(e) => {
            e.stopPropagation();
            setHoverPeek({ listingId: item.id, photoIndex: 0 });
          }}
          className="px-2.5 py-0.5 rounded-full bg-gray-900/85 text-white border border-white/40 text-[11.5px] font-semibold inline-flex items-center gap-1 active:scale-95"
        >
          <CameraIcon size={12} /> {photos.length}
        </button>
      </div>

      {/* Bottom Overlay: Room-Type + Vacancy + Price + Verified */}
      <div className="relative z-10 flex flex-col gap-1.5 bg-white/95 rounded-[15px] p-2 sm:p-2.5 border border-gray-200">
        <div className="flex items-center gap-1 overflow-hidden">
          <span className="px-2 py-[2px] rounded-full bg-gray-100 border border-gray-200 text-[10.5px] sm:text-[11px] font-semibold text-gray-800 truncate">
            {item.roomType}
          </span>
          <span className="px-2 py-[2px] rounded-full bg-gray-900 text-white text-[10px] sm:text-[10.5px] font-semibold shrink-0">
            {formatVacancyShort(item.vacancy)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-1 pt-0.5">
          <span className="text-[13.5px] sm:text-[14.5px] font-bold text-gray-900 tracking-tight leading-none">
            {formatINR(item.price)}/mo
          </span>
          {item.verified && (
            <span className="text-gray-900 shrink-0" title="Verified">
              <VerifiedIcon size={15} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function RichHorizontalCard({ item, showFurnishing = true, isPreview = false }) {
  const { city, savedIds, toggleSave, openRating, setHoverPeek, openDetail } = useAppState();
  const isLiked = savedIds.has(item.id);
  const displayAmenities = (item.amenities || []).slice(0, 4);
  const photos = getListingPhotos(item);
  const { photoIdx, startCycle, stopCycle } = useHoverPhotoCycle(photos);
  const activePhoto = photos[photoIdx];
  const uploadedBy = activePhoto.uploadedBy || (item.verified ? 'Owner' : 'Tenant');

  return (
    <article
      onClick={() => !isPreview && openDetail(item.id)}
      onMouseEnter={startCycle}
      onMouseLeave={stopCycle}
      className={`pressable-card hover-photo-card rounded-[22px] bg-white border border-gray-200 overflow-hidden shadow-[0_2px_10px_rgba(24,24,27,0.04)] flex flex-col ${
        isPreview ? 'pointer-events-none' : ''
      }`}
    >
      <div
        className={`w-full aspect-[16/10] min-h-[200px] ${
          item.tone || 'bg-gray-200'
        } relative overflow-hidden border-b border-gray-200`}
      >
        <div className="absolute inset-0">
          <RoomPhotoVisual photo={activePhoto} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gray-900/35 to-transparent pointer-events-none" />

        {/* Top Row: Tags + Heart */}
        <div className="absolute top-3 inset-x-3 flex items-start justify-between gap-2 z-10">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-white/95 border border-gray-200 text-[11.5px] sm:text-[12px] font-semibold text-gray-900">
              {item.roomType}
            </span>
            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-gray-900 text-white text-[11.5px] sm:text-[12px] font-semibold">
              {formatVacancy(item.vacancy)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-gray-100/95 border border-gray-300 text-[11px] sm:text-[11.5px] font-semibold text-gray-800">
              {item.gender}
            </span>
            {showFurnishing && (
              <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-gray-100/95 border border-gray-300 text-[11px] font-medium text-gray-700">
                {item.furnishing}
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label="Save listing"
            onClick={(e) => {
              e.stopPropagation();
              if (!isPreview) toggleSave(item.id);
            }}
            className={`w-9 h-9 rounded-full bg-white/95 border border-gray-200 flex items-center justify-center shrink-0 active:scale-90 ${
              isLiked ? 'text-gray-900' : 'text-gray-500'
            }`}
          >
            <HeartIcon size={17} filled={isLiked} />
          </button>
        </div>

        {/* Bottom Row: Trust/Rating Pill + Hover Photo Peek */}
        <div className="absolute bottom-3 inset-x-3 z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {item.verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-gray-200 text-[11.5px] font-semibold text-gray-900 shrink-0">
                <VerifiedIcon size={13} /> <span className="hidden sm:inline">Verified</span>
              </span>
            )}
            <button
              type="button"
              aria-label="Rate this room"
              onClick={(e) => {
                e.stopPropagation();
                if (!isPreview) openRating(item.id);
              }}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-white/95 border border-gray-300 text-[11.5px] sm:text-[12px] font-bold text-gray-900 hover:bg-gray-900 hover:text-white active:scale-95 transition-colors shrink-0"
            >
              <StarIcon size={12} /> {item.rating}{' '}
              <span className="opacity-75 font-normal">({item.reviews})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isPreview) setHoverPeek({ listingId: item.id, photoIndex: 0 });
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-gray-900/90 text-white border border-white/40 text-[11.5px] sm:text-[12px] font-semibold hover:bg-gray-800 active:scale-95 shrink-0 max-w-[55%] truncate"
          >
            <CameraIcon size={13} />
            <span className="truncate">
              {photos.length} {photos.length === 1 ? 'Photo' : 'Photos'} · {uploadedBy}
            </span>
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-gray-900 truncate">{item.title}</h3>
            <p className="text-[13px] text-gray-500 flex items-center gap-1.5 mt-1">
              <PinIcon size={14} strokeWidth={2} />
              <span className="truncate">
                {item.locality}, {city} · {item.distance} km
              </span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[17px] font-bold text-gray-900 leading-tight">
              {formatINR(item.price)}
              <span className="text-[12.5px] font-normal text-gray-500">/mo</span>
            </p>
            <p className="text-[11.5px] text-gray-500 mt-0.5">Zero brokerage</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-100">
          {displayAmenities.map((am) => (
            <span
              key={am}
              className="px-2.5 py-1 rounded-full bg-gray-50 border border-gray-200 text-[12px] font-medium text-gray-700"
            >
              {am}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function CompactRecentCard({ item }) {
  const { myListingIds, setHoverPeek, openDetail } = useAppState();
  const isMine = myListingIds.includes(item.id);
  const photos = getListingPhotos(item);

  return (
    <article
      onClick={() => openDetail(item.id)}
      className="pressable-card rounded-[20px] bg-white border border-gray-200 p-3 sm:p-3.5 flex items-center gap-3.5 shadow-[0_2px_8px_rgba(24,24,27,0.03)] hover:border-gray-300"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setHoverPeek({ listingId: item.id, photoIndex: 0 });
        }}
        className="relative w-[84px] sm:w-[90px] h-[74px] sm:h-[78px] rounded-[14px] overflow-hidden border border-gray-300 bg-gray-200 shrink-0"
      >
        <RoomPhotoVisual photo={photos[0]} />
        <span className="absolute bottom-1 right-1 px-1.5 py-[1px] rounded-full bg-gray-900/85 text-white text-[10px] font-bold inline-flex items-center gap-0.5">
          <CameraIcon size={10} /> {photos.length}
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold truncate ${
              isMine
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-800 border border-gray-200'
            }`}
          >
            {isMine ? `${item.ownerBadge || 'Posted'} · ` : ''}
            {item.roomType}
          </span>
          <span className="text-[11.5px] text-gray-500 shrink-0">{item.addedLabel || 'New'}</span>
        </div>
        <h4 className="text-[15px] font-semibold text-gray-900 truncate mt-1">
          {item.title}
        </h4>
        <div className="flex items-center justify-between gap-2 mt-1">
          <span className="text-[12.5px] text-gray-500 truncate">
            {item.locality} · {formatVacancyShort(item.vacancy)}
          </span>
          <span className="text-[14.5px] font-bold text-gray-900 shrink-0">
            {formatINR(item.price)}/mo
          </span>
        </div>
      </div>
    </article>
  );
}
