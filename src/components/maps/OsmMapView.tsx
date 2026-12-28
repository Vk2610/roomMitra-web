import React, { useEffect, useMemo, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { formatINR } from '../../lib/formatters';
import { getCityCenter } from '../../lib/geo';

export interface OsmMapItem {
  id: string;
  title?: string;
  locality?: string;
  price: number;
  approxLat?: number | null;
  approxLng?: number | null;
}

export interface OsmMapViewProps {
  city: string;
  radiusKm: number;
  items: OsmMapItem[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

function createCircleGeoJson(center: [number, number], radiusKm: number, steps = 64) {
  const [centerLng, centerLat] = center;
  const safeRadius = Math.max(0.2, Number(radiusKm) || 3);
  const kmPerDegLat = 111.32;
  const kmPerDegLng = Math.max(0.1, 111.32 * Math.cos((centerLat * Math.PI) / 180));
  const ring: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const lng = centerLng + (safeRadius * Math.cos(theta)) / kmPerDegLng;
    const lat = centerLat + (safeRadius * Math.sin(theta)) / kmPerDegLat;
    ring.push([lng, lat]);
  }

  return {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'Polygon' as const,
          coordinates: [ring],
        },
      },
    ],
  };
}

function zoomForRadius(radiusKm: number): number {
  if (radiusKm <= 1) return 14;
  if (radiusKm <= 3) return 13;
  return 12;
}

export function OsmMapView({ city, radiusKm, items, selectedId, onSelect }: OsmMapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapLoadedRef = useRef(false);
  const markersRef = useRef<Array<{ id: string; marker: maplibregl.Marker; el: HTMLButtonElement }>>(
    []
  );
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const initialCityRef = useRef(city);
  const initialRadiusRef = useRef(radiusKm);

  const geoItems = useMemo(
    () =>
      (items || []).filter(
        (item): item is OsmMapItem & { approxLat: number; approxLng: number } =>
          typeof item.approxLat === 'number' &&
          Number.isFinite(item.approxLat) &&
          typeof item.approxLng === 'number' &&
          Number.isFinite(item.approxLng)
      ),
    [items]
  );

  // Initialize MapLibre instance with OpenStreetMap raster tiles once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialCenter = getCityCenter(initialCityRef.current);
    const map = new maplibregl.Map({
      container,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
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
      },
      center: initialCenter,
      zoom: zoomForRadius(initialRadiusRef.current),
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: false,
        showUserLocation: true,
      }),
      'top-right'
    );

    map.on('load', () => {
      mapLoadedRef.current = true;
      const circleData = createCircleGeoJson(
        getCityCenter(initialCityRef.current),
        initialRadiusRef.current
      );

      if (!map.getSource('radius-source')) {
        map.addSource('radius-source', {
          type: 'geojson',
          data: circleData,
        });
      }

      if (!map.getLayer('radius-fill')) {
        map.addLayer({
          id: 'radius-fill',
          type: 'fill',
          source: 'radius-source',
          paint: {
            'fill-color': '#0f513c',
            'fill-opacity': 0.06,
          },
        });
      }

      if (!map.getLayer('radius-line')) {
        map.addLayer({
          id: 'radius-line',
          type: 'line',
          source: 'radius-source',
          paint: {
            'line-color': '#0f513c',
            'line-width': 1.5,
            'line-dasharray': [3, 2],
            'line-opacity': 0.6,
          },
        });
      }
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.resize();
          })
        : null;
    resizeObserver?.observe(container);

    mapRef.current = map;

    return () => {
      resizeObserver?.disconnect();
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current = [];
      mapLoadedRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update GeoJSON radius circle when city or radius changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoadedRef.current) return;
    const source = map.getSource('radius-source') as maplibregl.GeoJSONSource | undefined;
    if (source) {
      source.setData(createCircleGeoJson(getCityCenter(city), radiusKm));
    }
  }, [city, radiusKm]);

  // Keep radius circle synced once map finishes loading if props changed before load
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onLoadSync = () => {
      const source = map.getSource('radius-source') as maplibregl.GeoJSONSource | undefined;
      if (source) {
        source.setData(createCircleGeoJson(getCityCenter(city), radiusKm));
      }
    };
    map.on('load', onLoadSync);
    return () => {
      map.off('load', onLoadSync);
    };
  }, [city, radiusKm]);

  // Rebuild price markers when geoItems change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current = geoItems.map((item) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'osm-price-pin';
      el.textContent = formatINR(item.price);
      el.setAttribute('aria-label', `${item.locality || item.title || 'Stay'}, ${formatINR(item.price)}`);
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', (event) => {
        event.stopPropagation();
        onSelectRef.current(item.id);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([item.approxLng, item.approxLat])
        .addTo(map);

      return { id: item.id, marker, el };
    });
  }, [geoItems]);

  // Sync active pin style and pan into view if selected pin is off-screen
  useEffect(() => {
    markersRef.current.forEach(({ id, el }) => {
      const isActive = id === selectedId;
      el.classList.toggle('is-active', isActive);
      el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      el.style.zIndex = isActive ? '20' : '10';
    });

    const map = mapRef.current;
    if (!map || !selectedId) return;
    const selectedItem = geoItems.find((item) => item.id === selectedId);
    if (!selectedItem) return;

    const lngLat: [number, number] = [selectedItem.approxLng, selectedItem.approxLat];
    if (!map.getBounds().contains(lngLat)) {
      map.easeTo({ center: lngLat, duration: 400 });
    }
  }, [geoItems, selectedId]);

  // Fit bounds or ease to city center when items, city, or radius change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (geoItems.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      geoItems.forEach((item) => {
        bounds.extend([item.approxLng, item.approxLat]);
      });
      map.fitBounds(bounds, {
        padding: { top: 56, right: 56, bottom: 132, left: 56 },
        maxZoom: 15,
        duration: 450,
      });
    } else if (geoItems.length === 1) {
      map.easeTo({
        center: [geoItems[0].approxLng, geoItems[0].approxLat],
        zoom: 14,
        duration: 450,
      });
    } else {
      map.easeTo({
        center: getCityCenter(city),
        zoom: zoomForRadius(radiusKm),
        duration: 450,
      });
    }
  }, [city, radiusKm, geoItems]);

  return <div ref={containerRef} className="osm-map-canvas" />;
}
