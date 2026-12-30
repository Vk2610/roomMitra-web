import { BadgeCheck, Camera, Heart, MapPin, Star } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import {
  formatINR,
  formatListingArea,
  formatVacancy,
  formatVacancyShort,
  getListingPhotos,
} from '../../../lib/formatters';
import { RoomPhotoVisual } from '../../../components/ui/RoomVisual';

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
  return <DiscoveryCard item={item} compact />;
}

function DiscoveryCard({ item, compact = false, showFurnishing = true, isPreview = false }) {
  const { city, savedIds, toggleSave, openRating, setHoverPeek, openDetail } = useAppState();
  const photos = getListingPhotos(item);
  const { photoIdx, startCycle, stopCycle } = useHoverPhotoCycle(photos);
  const photo = photos[photoIdx] || { kind: 'room' };
  const saved = savedIds.has(item.id);
  const details = compact
    ? [item.roomType, formatVacancyShort(item.vacancy)]
    : [item.roomType, formatVacancy(item.vacancy), item.gender, showFurnishing && item.furnishing];

  return (
    <article
      className="stay"
      inert={isPreview || undefined}
      onMouseEnter={startCycle}
      onMouseLeave={stopCycle}
    >
      <div className="stay-image">
        <RoomPhotoVisual photo={photo} />
        <button
          className="save"
          aria-label={compact ? 'Save room' : 'Save listing'}
          aria-pressed={saved}
          onClick={() => toggleSave(item.id)}
        >
          <Heart size={20} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button
          className="peek"
          aria-label="Hover photo preview"
          onClick={() => setHoverPeek({ listingId: item.id, photoIndex: 0 })}
        >
          <Camera size={16} />
          {photos.length}
          {!compact &&
            ` ${photos.length === 1 ? 'Photo' : 'Photos'} · ${photo.uploadedBy || (item.verified ? 'Owner' : 'Tenant')}`}
        </button>
      </div>
      <div className="stay-line">
        <h3 className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => openDetail(item.id)}
            className="block w-full truncate text-left"
          >
            {item.title}
          </button>
        </h3>
        <button
          className="rate shrink-0"
          aria-label={compact ? 'Rate room' : 'Rate this room'}
          onClick={() => openRating(item.id)}
        >
          <Star size={14} fill="currentColor" />
          {item.rating}
          {!compact && <span>({item.reviews})</span>}
        </button>
      </div>
      <p className="truncate">
        {formatListingArea(item.locality, item.city || city, item.district)}
        {item.distance != null ? ` · ${Number(item.distance).toFixed(1)} km` : ''}
      </p>
      <p>{details.filter(Boolean).join(' · ')}</p>
      {!compact && <p>{(item.amenities || []).slice(0, 4).join(' · ')}</p>}
      <div className="stay-line">
        <div>
          <strong>{formatINR(item.price)}</strong>/mo {!compact && <span> · Zero brokerage</span>}
        </div>
        {item.verified && (
          <span className="verified" title="Verified">
            <BadgeCheck size={16} />
            Verified
          </span>
        )}
      </div>
    </article>
  );
}

export function RichHorizontalCard({ discovery, ...props }) {
  return discovery ? <DiscoveryCard {...props} /> : <StandardCard {...props} />;
}

function StandardCard({ item, showFurnishing = true, isPreview = false }) {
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
      className={`pressable-card hover-photo-card rounded-[16px] bg-white border border-gray-200 overflow-hidden shadow-[0_2px_10px_rgba(24,24,27,0.04)] flex flex-col ${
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
            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-brand text-white text-[11.5px] sm:text-[12px] font-semibold">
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
            <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Bottom Row: Trust/Rating Pill + Hover Photo Peek */}
        <div className="absolute bottom-3 inset-x-3 z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {item.verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-gray-200 text-[11.5px] font-semibold text-gray-900 shrink-0">
                <BadgeCheck size={16} /> <span className="hidden sm:inline">Verified</span>
              </span>
            )}
            <button
              type="button"
              aria-label="Rate this room"
              onClick={(e) => {
                e.stopPropagation();
                if (!isPreview) openRating(item.id);
              }}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-white/95 border border-gray-300 text-[11.5px] sm:text-[12px] font-bold text-gray-900 hover:bg-brand hover:text-white active:scale-95 transition-colors shrink-0"
            >
              <Star size={14} fill="currentColor" /> {item.rating}{' '}
              <span className="opacity-75 font-normal">({item.reviews})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isPreview) setHoverPeek({ listingId: item.id, photoIndex: 0 });
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-brand/90 text-white border border-white/40 text-[11.5px] sm:text-[12px] font-semibold hover:bg-brand-hover active:scale-95 shrink-0 max-w-[55%] truncate"
          >
            <Camera size={16} />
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
              <MapPin size={16} strokeWidth={2} />
              <span className="truncate">
                {formatListingArea(item.locality, item.city || city, item.district)}
                {item.distance != null ? ` · ${Number(item.distance).toFixed(1)} km` : ''}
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
  const photos = getListingPhotos(item);
  return (
    <article className="stay recent-stay">
      <button
        aria-label={`Preview photos of ${item.title}`}
        className="recent-image"
        onClick={() => setHoverPeek({ listingId: item.id, photoIndex: 0 })}
      >
        <RoomPhotoVisual photo={photos[0]} />
        <span className="peek">
          <Camera size={16} />
          {photos.length}
        </span>
      </button>
      <div>
        <p>
          {myListingIds.includes(item.id) && `${item.ownerBadge || 'Posted'} · `}
          {item.roomType} · {item.addedLabel || 'New'}
        </p>
        <h3>
          <button onClick={() => openDetail(item.id)}>{item.title}</button>
        </h3>
        <p>
          {item.locality} · {formatVacancyShort(item.vacancy)}
        </p>
        <strong>{formatINR(item.price)}/mo</strong>
      </div>
    </article>
  );
}
