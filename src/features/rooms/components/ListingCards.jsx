import { BadgeCheck, Camera, Heart, Star } from 'lucide-react';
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
          type="button"
          className="save"
          aria-label={compact ? 'Save room' : 'Save listing'}
          aria-pressed={saved}
          onClick={() => toggleSave(item.id)}
        >
          <Heart size={20} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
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
          type="button"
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

export function RichHorizontalCard({ discovery: _discovery, ...props }) {
  return <DiscoveryCard {...props} />;
}

export function CompactRecentCard({ item }) {
  const { myListingIds, setHoverPeek, openDetail } = useAppState();
  const photos = getListingPhotos(item);
  return (
    <article className="stay recent-stay">
      <button
        type="button"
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
          <button type="button" onClick={() => openDetail(item.id)}>{item.title}</button>
        </h3>
        <p>
          {item.locality} · {formatVacancyShort(item.vacancy)}
        </p>
        <strong>{formatINR(item.price)}/mo</strong>
      </div>
    </article>
  );
}
