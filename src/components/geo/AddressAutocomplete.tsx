import { LocateFixed, MapPin, Search, X } from 'lucide-react';
import React, { useEffect, useId, useRef, useState } from 'react';
import { fetchPlaceSuggestions } from '../../lib/geo';
import { ApiError } from '../../lib/graphqlClient';
import type { PlaceSuggestion } from '../../types/geo';

export interface AddressAutocompleteProps {
  placeholder?: string;
  initialValue?: string;
  value?: string;
  onValueChange?: (next: string) => void;
  nearLat?: number | null;
  nearLng?: number | null;
  fetchSuggestions?: (args: {
    query: string;
    nearLat?: number | null;
    nearLng?: number | null;
    limit?: number;
    signal?: AbortSignal;
  }) => Promise<PlaceSuggestion[]>;
  onSelect: (suggestion: PlaceSuggestion) => void;
  onFreeTextSubmit?: (rawText: string) => void;
  onUseCurrentLocation?: () => void;
  locating?: boolean;
  tone?: 'rooms' | 'mess';
  ariaLabel?: string;
  autoFocus?: boolean;
  showIcon?: boolean;
  showClearButton?: boolean;
  wrapperClassName?: string;
  inputClassName?: string;
}

export function AddressAutocomplete({
  placeholder = 'Search area, college, or city (e.g. Pimpri-Chinchwad, Wakad, Pune)…',
  initialValue = '',
  value,
  onValueChange,
  nearLat = null,
  nearLng = null,
  fetchSuggestions,
  onSelect,
  onFreeTextSubmit,
  onUseCurrentLocation,
  locating = false,
  tone = 'rooms',
  ariaLabel = 'Search area or locality',
  autoFocus = false,
  showIcon = true,
  showClearButton = true,
  wrapperClassName = '',
  inputClassName = '',
}: AddressAutocompleteProps) {
  const isControlled = typeof value === 'string';
  const [internalInput, setInternalInput] = useState(initialValue);
  const input = isControlled ? (value as string) : internalInput;

  const setInput = (next: string) => {
    if (!isControlled) setInternalInput(next);
    onValueChange?.(next);
  };

  const [items, setItems] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const baseId = useId();
  const listboxId = `${baseId}-listbox`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const reqSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const lastSelectedTextRef = useRef('');

  // Sync external initialValue changes (e.g., after GPS reverse-geocode) in uncontrolled mode
  useEffect(() => {
    if (!isControlled) {
      setInternalInput(initialValue);
    }
  }, [initialValue, isControlled]);

  // Close dropdown on outside pointer click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const loaderFnRef = useRef(fetchSuggestions);
  loaderFnRef.current = fetchSuggestions;

  // Debounced backend Geoapify proxy query (350 ms, min 3 chars, max 120 chars, race-condition safe)
  useEffect(() => {
    const trimmed = input.trim().slice(0, 120);
    if (trimmed.length < 3 || trimmed === lastSelectedTextRef.current) {
      abortRef.current?.abort();
      setItems([]);
      setLoading(false);
      setRateLimited(false);
      return;
    }

    const seq = ++reqSeqRef.current;
    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setRateLimited(false);
      try {
        const fn = loaderFnRef.current ?? fetchPlaceSuggestions;
        const res = await fn({
          query: trimmed,
          nearLat: nearLat ?? null,
          nearLng: nearLng ?? null,
          limit: 6,
          signal: controller.signal,
        });
        if (seq === reqSeqRef.current && !controller.signal.aborted) {
          setItems(Array.isArray(res) ? res : []);
          setActiveIndex(-1);
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (seq === reqSeqRef.current) {
          setItems([]);
          if (err instanceof ApiError && err.errorCode === 'RATE_LIMITED') {
            setRateLimited(true);
          }
        }
      } finally {
        if (seq === reqSeqRef.current && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [input, nearLat, nearLng]);

  const handleChoose = (place: PlaceSuggestion) => {
    const formatted = place.title;
    lastSelectedTextRef.current = formatted;
    setInput(formatted);
    setOpen(false);
    setActiveIndex(-1);
    onSelect(place);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (items.length ? Math.min(prev + 1, items.length - 1) : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter') {
      if (open && activeIndex >= 0 && items[activeIndex]) {
        e.preventDefault();
        handleChoose(items[activeIndex]);
      } else if (onFreeTextSubmit && input.trim().length >= 2) {
        e.preventDefault();
        setOpen(false);
        onFreeTextSubmit(input.trim());
      }
    }
  };

  const accentBorder =
    tone === 'mess' ? 'focus:border-[#b45332]' : 'focus:border-[#0f513c]';
  const accentText = tone === 'mess' ? 'text-[#9e4527]' : 'text-[#0f513c]';
  const accentBadgeBg =
    tone === 'mess' ? 'bg-[#fdf4f1] text-[#9e4527]' : 'bg-[#eff6f3] text-[#0f513c]';
  const accentActiveBg = tone === 'mess' ? 'bg-[#fdf4f1]' : 'bg-[#eff6f3]';

  const hasDropdownContent =
    Boolean(onUseCurrentLocation) ||
    loading ||
    items.length > 0 ||
    input.trim().length >= 3;

  return (
    <div ref={containerRef} className={`relative w-full min-w-0 ${wrapperClassName}`.trim()}>
      <div className="relative flex items-center w-full">
        {showIcon && (
          <Search
            size={16}
            className="pointer-events-none absolute left-3 text-[#606866]"
            aria-hidden="true"
          />
        )}
        <input
          type="text"
          value={input}
          maxLength={120}
          autoFocus={autoFocus}
          aria-label={ariaLabel}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            lastSelectedTextRef.current = '';
            setInput(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={open && hasDropdownContent}
          aria-controls={open && hasDropdownContent ? listboxId : undefined}
          aria-activedescendant={
            open && activeIndex >= 0 && items[activeIndex]
              ? `${listboxId}-opt-${activeIndex}`
              : undefined
          }
          aria-autocomplete="list"
          autoComplete="off"
          className={
            inputClassName ||
            `w-full h-11 rounded-lg border border-[#c6cfcb] bg-white ${
              showIcon ? 'pl-9' : 'px-3.5'
            } ${showClearButton && input ? 'pr-9' : 'pr-3.5'} text-[14px] font-medium text-[#1c2423] placeholder-[#737c79] outline-none transition-colors ${accentBorder}`
          }
        />
        {showClearButton && input && (
          <button
            type="button"
            aria-label="Clear location text"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              lastSelectedTextRef.current = '';
              setInput('');
              setItems([]);
              setActiveIndex(-1);
              setOpen(true);
            }}
            className="absolute right-2.5 w-6 h-6 rounded-md bg-[#f1f4f3] text-[#525c59] hover:text-[#1c2423] flex items-center justify-center"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {open && hasDropdownContent && (
        <div className="absolute left-0 right-0 z-[75] mt-1.5 overflow-hidden rounded-lg border border-[#d5dbd8] bg-white shadow-lg max-h-72 overflow-y-auto">
          {onUseCurrentLocation && (
            <button
              type="button"
              disabled={locating}
              onMouseDown={(e) => {
                e.preventDefault();
                setOpen(false);
                onUseCurrentLocation();
              }}
              className={`flex w-full items-center gap-2 border-b border-[#ecefed] px-3.5 py-2.5 text-left text-[13px] font-semibold ${accentText} hover:bg-[#f7f8f8] disabled:opacity-60`}
            >
              <LocateFixed size={15} aria-hidden="true" />
              <span>{locating ? 'Detecting your location…' : 'Use my current location (GPS)'}</span>
            </button>
          )}

          {loading && (
            <div className="px-3.5 py-2.5 text-[12.5px] text-[#606866]">
              Searching locations…
            </div>
          )}

          {!loading && rateLimited && (
            <div className="px-3.5 py-2.5 text-[12.5px] text-[#902e23]">
              Too many location requests. Please wait a moment and try again.
            </div>
          )}

          {!loading && !rateLimited && input.trim().length >= 3 && items.length === 0 && (
            <div className="px-3.5 py-2.5 text-[12.5px] text-[#606866]">
              {onFreeTextSubmit
                ? 'No matching areas found. Press Enter to search directly.'
                : 'No matching areas found. Try a nearby locality or landmark.'}
            </div>
          )}

          {!loading && items.length > 0 && (
            <div id={listboxId} role="listbox">
              {items.map((place, idx) => {
                const isDistrict = place.resultType === 'DISTRICT';
                const showCount =
                  place.source === 'LOCAL_AREA' &&
                  place.activeListingCount != null &&
                  place.activeListingCount > 0;
                return (
                  <button
                    key={`${place.source}-${place.placeId}-${idx}`}
                    id={`${listboxId}-opt-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={idx === activeIndex}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleChoose(place);
                    }}
                    className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#f7f8f8] transition-colors ${
                      idx === activeIndex ? accentActiveBg : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin
                        size={15}
                        className={`mt-0.5 shrink-0 ${
                          place.source === 'LOCAL_AREA' ? accentText : 'text-[#606866]'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-[#1c2423]">
                          {place.title}
                        </p>
                        {place.subtitle && (
                          <p className="truncate text-[12px] text-[#606866]">{place.subtitle}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isDistrict && (
                        <span className="rounded-md border border-[#d5dbd8] bg-[#f7f8f8] px-2 py-0.5 text-[11px] font-semibold text-[#525c59]">
                          District
                        </span>
                      )}
                      {showCount && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${accentBadgeBg}`}
                        >
                          {place.activeListingCount} listings
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
