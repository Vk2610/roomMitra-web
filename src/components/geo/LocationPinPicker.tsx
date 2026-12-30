import { LocateFixed, MapPin } from 'lucide-react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import React, { useEffect, useRef, useState } from 'react';
import { MAP_STYLE_URL } from '../../lib/env';
import { INDIA_OVERVIEW_CENTER, isWithinIndiaBounds, reverseGeocode } from '../../lib/geo';
import { requestBrowserCoords } from '../../store/locationStore';
import type { PlaceSuggestion } from '../../types/geo';
import { AddressAutocomplete } from './AddressAutocomplete';

export interface LocationPinValue {
  city: string;
  locality: string;
  district?: string;
  approxLat: number | null;
  approxLng: number | null;
}

export interface LocationPinPickerProps {
  value: LocationPinValue;
  onChange: (next: Partial<LocationPinValue>) => void;
  tone?: 'rooms' | 'mess';
  showDistrict?: boolean;
  nearLat?: number | null;
  nearLng?: number | null;
}

const INDIA_BOUNDS: [[number, number], [number, number]] = [
  [68.0, 6.0],
  [98.0, 38.0],
];

const FALLBACK_OSM_RASTER_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors | Powered by Geoapify',
    },
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function LocationPinPicker({
  value,
  onChange,
  tone = 'rooms',
  showDistrict = true,
  nearLat = null,
  nearLng = null,
}: LocationPinPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const valueRef = useRef(value);
  valueRef.current = value;

  const [pinningGps, setPinningGps] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [showManualCoords, setShowManualCoords] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');

  useEffect(() => {
    setManualLat(
      typeof value.approxLat === 'number' && Number.isFinite(value.approxLat)
        ? value.approxLat.toFixed(6)
        : ''
    );
    setManualLng(
      typeof value.approxLng === 'number' && Number.isFinite(value.approxLng)
        ? value.approxLng.toFixed(6)
        : ''
    );
  }, [value.approxLat, value.approxLng]);

  const hasValidPin =
    typeof value.approxLat === 'number' &&
    typeof value.approxLng === 'number' &&
    isWithinIndiaBounds(value.approxLat, value.approxLng);

  const initialLngLat: [number, number] = hasValidPin
    ? [value.approxLng as number, value.approxLat as number]
    : INDIA_OVERVIEW_CENTER;
  const initialZoom = hasValidPin ? 14 : 4;

  const handleCoordsPicked = async (lat: number, lng: number) => {
    if (!isWithinIndiaBounds(lat, lng)) {
      setStatusMessage('Please place the pin inside India.');
      return;
    }
    setStatusMessage('');
    onChangeRef.current({ approxLat: lat, approxLng: lng });
    setResolvingAddress(true);
    try {
      const resolved = await reverseGeocode(lat, lng);
      if (resolved) {
        const cur = valueRef.current;
        const resolvedCity = resolved.city?.trim() || cur.city;
        const resolvedLocality = resolved.locality?.trim() || cur.locality;
        const resolvedDistrict =
          resolved.district?.trim() || resolved.city?.trim() || cur.district || '';
        onChangeRef.current({
          city: resolvedCity,
          locality: resolvedLocality,
          district: resolvedDistrict,
        });
      }
    } catch {
      // Keep manual city/locality/district editable if backend reverseGeocode is unreachable
    } finally {
      setResolvingAddress(false);
    }
  };

  const handleCoordsRef = useRef(handleCoordsPicked);
  handleCoordsRef.current = handleCoordsPicked;

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let fellBackStyle = false;
    const map = new maplibregl.Map({
      container,
      style: MAP_STYLE_URL,
      center: initialLngLat,
      zoom: initialZoom,
      minZoom: 4,
      maxZoom: 18,
      maxBounds: INDIA_BOUNDS,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: '© OpenStreetMap contributors | Powered by Geoapify',
      }),
      'bottom-right'
    );
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('error', () => {
      if (!fellBackStyle && MAP_STYLE_URL !== '') {
        fellBackStyle = true;
        try {
          map.setStyle(FALLBACK_OSM_RASTER_STYLE);
        } catch {
          // ignore
        }
      }
    });

    const marker = new maplibregl.Marker({
      color: tone === 'mess' ? '#b45332' : '#0f513c',
      draggable: true,
    })
      .setLngLat(initialLngLat)
      .addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLngLat();
      handleCoordsRef.current(pos.lat, pos.lng);
    });

    map.on('click', (e) => {
      if (!isWithinIndiaBounds(e.lngLat.lat, e.lngLat.lng)) {
        setStatusMessage('Please click inside India bounds.');
        return;
      }
      marker.setLngLat([e.lngLat.lng, e.lngLat.lat]);
      handleCoordsRef.current(e.lngLat.lat, e.lngLat.lng);
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.resize()) : null;
    resizeObserver?.observe(container);

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      resizeObserver?.disconnect();
      marker.remove();
      map.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !hasValidPin) return;
    const lng = value.approxLng as number;
    const lat = value.approxLat as number;
    marker.setLngLat([lng, lat]);
    map.easeTo({
      center: [lng, lat],
      zoom: Math.max(map.getZoom(), 14),
      duration: 380,
    });
  }, [hasValidPin, value.approxLat, value.approxLng]);

  const handleSelectSuggestion = (place: PlaceSuggestion) => {
    if (!isWithinIndiaBounds(place.lat, place.lng)) return;
    setStatusMessage('');
    const isDistrict = place.resultType === 'DISTRICT';
    onChange({
      approxLat: place.lat,
      approxLng: place.lng,
      city: place.city || value.city,
      locality: isDistrict
        ? value.locality
        : place.locality || place.title || value.locality,
      district:
        place.district ||
        place.city ||
        (isDistrict ? place.title : value.district || ''),
    });
    if (mapRef.current) {
      mapRef.current.flyTo({ center: [place.lng, place.lat], zoom: 15, duration: 500 });
    }
  };

  const handlePinGps = async () => {
    setPinningGps(true);
    setStatusMessage('');
    try {
      const coords = await requestBrowserCoords(8000);
      if (!isWithinIndiaBounds(coords.lat, coords.lng)) {
        setStatusMessage('Detected GPS coordinates are outside India bounds.');
        return;
      }
      if (mapRef.current) {
        mapRef.current.flyTo({ center: [coords.lng, coords.lat], zoom: 15, duration: 500 });
      }
      await handleCoordsPicked(coords.lat, coords.lng);
    } catch {
      setStatusMessage('Could not detect GPS location. Search or drag the pin on the map.');
    } finally {
      setPinningGps(false);
    }
  };

  const accentBtn =
    tone === 'mess'
      ? 'text-[#9e4527] border-[#e6cbc1] hover:border-[#b45332]'
      : 'text-[#0f513c] border-[#c6cfcb] hover:border-[#0f513c]';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[14px] font-semibold text-[#1c2423] inline-flex items-center gap-1.5">
            <MapPin size={15} aria-hidden="true" />
            <span>Search Area &amp; Pin Location</span>
          </p>
          <p className="text-[12px] text-[#606866]">
            Search your area to jump the pin, or drag the marker to fine-tune.
          </p>
        </div>
        <button
          type="button"
          disabled={pinningGps}
          onClick={handlePinGps}
          className={`h-9 px-3 rounded-lg bg-white border text-[12.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 ${accentBtn}`}
        >
          <LocateFixed size={14} aria-hidden="true" />
          <span>{pinningGps ? 'Locating…' : 'Pin my current GPS'}</span>
        </button>
      </div>

      <AddressAutocomplete
        tone={tone}
        nearLat={value.approxLat ?? nearLat}
        nearLng={value.approxLng ?? nearLng}
        placeholder="Search area, landmark, or society (e.g. Wakad, Hinjawadi, Pimpri)…"
        onSelect={handleSelectSuggestion}
        onUseCurrentLocation={handlePinGps}
        locating={pinningGps}
        ariaLabel="Search area or landmark to jump map pin"
      />

      <div className="relative w-full h-[220px] rounded-lg overflow-hidden border border-[#c6cfcb] bg-[#eef2f0]">
        <div ref={mapContainerRef} className="osm-map-canvas" />
        {resolvingAddress && (
          <div className="absolute top-2.5 left-2.5 z-10 rounded-md bg-white/95 border border-[#d5dbd8] px-2.5 py-1 text-[11.5px] font-medium text-[#1c2423]">
            Resolving locality…
          </div>
        )}
      </div>

      {statusMessage && <p className="text-[12.5px] font-medium text-[#902e23]">{statusMessage}</p>}

      <div className={`grid grid-cols-1 ${showDistrict ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
            Locality / Neighbourhood *
          </label>
          <input
            type="text"
            value={value.locality}
            onChange={(e) => onChange({ locality: e.target.value })}
            placeholder="e.g. Wakad, Pimpri-Chinchwad"
            className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
            City *
          </label>
          <input
            type="text"
            value={value.city}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="e.g. Pune"
            className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none"
          />
        </div>
        {showDistrict && (
          <div>
            <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
              District
            </label>
            <input
              type="text"
              value={value.district || ''}
              onChange={(e) => onChange({ district: e.target.value })}
              placeholder="e.g. Pune"
              className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] text-[#606866]">
          {hasValidPin
            ? `Pinned at ${(value.approxLat as number).toFixed(4)}, ${(value.approxLng as number).toFixed(4)} (approximate public map pin)`
            : 'Tap or search on the map to set your approximate pin inside India before publishing.'}
        </p>
        <button
          type="button"
          onClick={() => setShowManualCoords((prev) => !prev)}
          className="text-[12px] font-semibold text-[#525c59] underline hover:text-[#1c2423]"
        >
          {showManualCoords ? 'Hide manual coordinates' : 'Enter coordinates manually (fallback)'}
        </button>
      </div>

      {showManualCoords && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] p-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#1c2423] mb-1">
              Latitude (6.0–38.0)
            </label>
            <input
              type="number"
              step="any"
              min={6}
              max={38}
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
              placeholder="e.g. 18.5912"
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#c6cfcb] text-[13.5px] text-[#1c2423] focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#1c2423] mb-1">
              Longitude (68.0–98.0)
            </label>
            <input
              type="number"
              step="any"
              min={68}
              max={98}
              value={manualLng}
              onChange={(e) => setManualLng(e.target.value)}
              placeholder="e.g. 73.7389"
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#c6cfcb] text-[13.5px] text-[#1c2423] focus:border-brand focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                const latNum = Number(manualLat);
                const lngNum = Number(manualLng);
                if (!isWithinIndiaBounds(latNum, lngNum)) {
                  setStatusMessage(
                    'Please enter coordinates inside India (Lat 6.0–38.0, Lng 68.0–98.0).'
                  );
                  return;
                }
                if (mapRef.current) {
                  mapRef.current.flyTo({ center: [lngNum, latNum], zoom: 15, duration: 500 });
                }
                handleCoordsPicked(latNum, lngNum);
              }}
              className="w-full h-10 rounded-lg bg-brand text-white text-[13px] font-semibold hover:bg-brand-hover"
            >
              Apply Coordinates
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
