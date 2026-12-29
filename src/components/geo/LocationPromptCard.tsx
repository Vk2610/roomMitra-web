import { LocateFixed, MapPin } from 'lucide-react';
import React, { useState } from 'react';
import type { PlaceSuggestion } from '../../types/geo';
import { AddressAutocomplete } from './AddressAutocomplete';

export interface LocationPromptCardProps {
  variant?: 'rooms' | 'mess' | 'map';
  compact?: boolean;
  onSelectPlace: (place: PlaceSuggestion) => void;
  onDetectGps: () => Promise<unknown>;
  onError?: (msg: string) => void;
}

const COPY_BY_VARIANT = {
  rooms: {
    title: 'Set your location to discover nearby stays',
    subtitle:
      'Allow location access or search any area, college, or city (e.g. Pimpri-Chinchwad, Wakad, Satara).',
  },
  mess: {
    title: 'Set your location to discover local mess services',
    subtitle:
      'Allow location access or search any area, college, or city to view nearby daily thali & monthly tiffins.',
  },
  map: {
    title: 'Choose where to open the discovery map',
    subtitle:
      'Detect your current GPS location or search an area to explore nearby Rooms and Messes seamlessly.',
  },
};

export function LocationPromptCard({
  variant = 'rooms',
  compact = false,
  onSelectPlace,
  onDetectGps,
  onError,
}: LocationPromptCardProps) {
  const [detecting, setDetecting] = useState(false);
  const copy = COPY_BY_VARIANT[variant] || COPY_BY_VARIANT.rooms;
  const isMess = variant === 'mess';

  const handleDetect = async () => {
    setDetecting(true);
    try {
      await onDetectGps();
    } catch {
      onError?.('Location access is blocked. Please search your area below.');
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div
      className={`rounded-xl border border-[#d7deda] bg-white ${
        compact ? 'p-5 sm:p-6' : 'mx-auto my-8 max-w-xl p-6 sm:p-8'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            isMess ? 'bg-[#fdf4f1] text-[#b45332]' : 'bg-[#eff6f3] text-[#0f513c]'
          }`}
        >
          <MapPin size={19} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] sm:text-[18px] font-bold text-[#1c2423] leading-snug">
            {copy.title}
          </h3>
          <p className="mt-1 text-[13.5px] text-[#525c59] leading-relaxed">{copy.subtitle}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 min-w-0">
          <AddressAutocomplete
            tone={isMess ? 'mess' : 'rooms'}
            placeholder="Search your area, college, or city — e.g. Pimpri-Chinchwad, Wakad…"
            onSelect={onSelectPlace}
            onUseCurrentLocation={handleDetect}
            locating={detecting}
          />
        </div>
        <button
          type="button"
          disabled={detecting}
          onClick={handleDetect}
          className={`h-11 shrink-0 rounded-lg px-4 text-[13.5px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
            isMess ? 'bg-[#b45332] hover:bg-[#994326]' : 'bg-brand hover:bg-brand-hover'
          }`}
        >
          <LocateFixed size={16} aria-hidden="true" />
          <span>{detecting ? 'Detecting…' : 'Try Detect My Location'}</span>
        </button>
      </div>
    </div>
  );
}
