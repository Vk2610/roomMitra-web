import { Check, Copy, MapPin, Navigation } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { formatListingArea } from '../../utils/formatLocation';

export interface ListingAddressBlockProps {
  exactAddress?: string | null;
  locality: string;
  city: string;
  district?: string | null;
  nearCollege?: string | null;
  landmarks?: string[] | null;
  approxLat?: number | null;
  approxLng?: number | null;
  isLoggedIn: boolean;
  isRoom?: boolean;
  onSignIn?: () => void;
  onViewApproximateArea?: () => void;
  onCopied?: (text: string) => void;
}

export function ListingAddressBlock({
  exactAddress,
  locality,
  city,
  district,
  nearCollege,
  landmarks,
  approxLat,
  approxLng,
  isLoggedIn,
  isRoom = true,
  onSignIn,
  onViewApproximateArea,
  onCopied,
}: ListingAddressBlockProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const areaLine = formatListingArea(locality, city, district);
  const cleanExact = exactAddress?.trim() || '';
  const hasCoords =
    typeof approxLat === 'number' &&
    Number.isFinite(approxLat) &&
    typeof approxLng === 'number' &&
    Number.isFinite(approxLng);
  const cleanLandmarks = Array.isArray(landmarks)
    ? landmarks.map((l) => String(l || '').trim()).filter(Boolean)
    : [];

  const copyTarget = cleanExact || areaLine;

  const handleCopy = async () => {
    if (!copyTarget) return;
    try {
      await navigator.clipboard.writeText(copyTarget);
      setCopied(true);
      onCopied?.(copyTarget);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins
    }
  };

  return (
    <div className="rounded-xl border border-[#e3e6e5] bg-[#f7f8f8] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#606866]">
          <MapPin size={14} aria-hidden="true" />
          <span>Address</span>
        </p>

        {isLoggedIn && (cleanExact || hasCoords) && (
          <div className="flex items-center gap-2">
            {cleanExact && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md border border-[#c6cfcb] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1c2423] hover:border-brand transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-brand" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} className="text-[#606866]" aria-hidden="true" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            )}
            {hasCoords && onViewApproximateArea && (
              <button
                type="button"
                onClick={onViewApproximateArea}
                className="inline-flex items-center gap-1 rounded-md border border-[#c6cfcb] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1c2423] hover:border-brand transition-colors"
              >
                <Navigation size={12} className="text-[#606866]" aria-hidden="true" />
                <span>View Approximate Area</span>
              </button>
            )}
          </div>
        )}
      </div>

      {cleanExact && (
        <p className="text-[14.5px] font-semibold text-[#1c2423] leading-snug">{cleanExact}</p>
      )}

      {areaLine && (
        <p
          className={
            cleanExact
              ? 'text-[13px] text-[#525c59]'
              : 'text-[14px] font-medium text-[#1c2423]'
          }
        >
          {areaLine}
        </p>
      )}

      {(nearCollege || cleanLandmarks.length > 0) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {nearCollege && (
            <span className="rounded-md border border-[#d0dfd8] bg-[#eff6f3] px-2.5 py-0.5 text-[12px] font-semibold text-[#0f513c]">
              Near {nearCollege}
            </span>
          )}
          {cleanLandmarks.map((lm) => (
            <span
              key={lm}
              className="rounded-md border border-[#e3e6e5] bg-white px-2.5 py-0.5 text-[12px] font-medium text-[#525c59]"
            >
              {lm}
            </span>
          ))}
        </div>
      )}

      {isRoom && !isLoggedIn && !cleanExact && (
        <p className="pt-0.5 text-[12.5px] text-[#606866]">
          {onSignIn ? (
            <button
              type="button"
              onClick={onSignIn}
              className="font-semibold text-[#1c2423] underline hover:text-brand"
            >
              Sign in to view the full street address.
            </button>
          ) : (
            'Sign in to view the full street address.'
          )}
        </p>
      )}
    </div>
  );
}
