import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import React, { useEffect, useMemo, useRef } from 'react';
import { MAP_STYLE_URL } from '../../lib/env';
import { formatINR } from '../../lib/formatters';
import type { MapViewportBounds } from '../../types/geo';

export type MapLayerMode = 'ROOMS' | 'MESSES' | 'BOTH';

export interface DiscoveryRoomPin {
  id: string;
  title?: string;
  locality?: string;
  perHeadRent?: number | null;
  price: number;
  approxLat?: number | null;
  approxLng?: number | null;
}

export interface DiscoveryMessPin {
  id: string;
  name?: string;
  title?: string;
  locality?: string;
  monthlyTiffinRate?: number | null;
  dailyRate?: number | null;
  price?: number | null;
  approxLat?: number | null;
  approxLng?: number | null;
}

export interface DiscoveryMapProps {
  centerLat: number;
  centerLng: number;
  cameraTargetKey: number;
  layerMode: MapLayerMode;
  onViewportChange: (bounds: MapViewportBounds) => void;
  roomPins: DiscoveryRoomPin[];
  messPins: DiscoveryMessPin[];
  selectedId?: string | null;
  selectedKind?: 'ROOM' | 'MESS';
  onSelectRoom: (id: string) => void;
  onSelectMess: (id: string) => void;
}

const INDIA_MAX_BOUNDS: [[number, number], [number, number]] = [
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

function detectStyleTextFont(map: maplibregl.Map): string[] | null {
  try {
    const layers = map.getStyle()?.layers;
    if (!Array.isArray(layers)) return null;
    for (const layer of layers) {
      if (layer.type === 'symbol') {
        const font = (layer.layout as Record<string, unknown> | undefined)?.['text-font'];
        if (Array.isArray(font) && font.every((f) => typeof f === 'string')) {
          return font as string[];
        }
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function buildRoomsGeoJson(pins: DiscoveryRoomPin[], show: boolean) {
  return {
    type: 'FeatureCollection' as const,
    features: show
      ? pins
          .filter(
            (r) =>
              typeof r.approxLat === 'number' &&
              Number.isFinite(r.approxLat) &&
              typeof r.approxLng === 'number' &&
              Number.isFinite(r.approxLng)
          )
          .map((r) => {
            const rent = r.perHeadRent ?? r.price;
            return {
              type: 'Feature' as const,
              geometry: {
                type: 'Point' as const,
                coordinates: [r.approxLng as number, r.approxLat as number],
              },
              properties: {
                id: r.id,
                kind: 'ROOM',
                price: rent,
                label: formatINR(rent),
                title: r.title || r.locality || 'Room',
              },
            };
          })
      : [],
  };
}

function buildMessesGeoJson(pins: DiscoveryMessPin[], show: boolean) {
  return {
    type: 'FeatureCollection' as const,
    features: show
      ? pins
          .filter(
            (m) =>
              typeof m.approxLat === 'number' &&
              Number.isFinite(m.approxLat) &&
              typeof m.approxLng === 'number' &&
              Number.isFinite(m.approxLng)
          )
          .map((m) => {
            const p = m.monthlyTiffinRate ?? m.price ?? m.dailyRate ?? null;
            return {
              type: 'Feature' as const,
              geometry: {
                type: 'Point' as const,
                coordinates: [m.approxLng as number, m.approxLat as number],
              },
              properties: {
                id: m.id,
                kind: 'MESS',
                price: p,
                label: p ? formatINR(p) : 'Mess',
                title: m.name || m.title || m.locality || 'Mess',
              },
            };
          })
      : [],
  };
}

export function DiscoveryMap({
  centerLat,
  centerLng,
  cameraTargetKey,
  layerMode,
  onViewportChange,
  roomPins,
  messPins,
  selectedId,
  selectedKind = 'ROOM',
  onSelectRoom,
  onSelectMess,
}: DiscoveryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const styleReadyRef = useRef(false);
  const pillMarkersRef = useRef<
    Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement; kind: 'ROOM' | 'MESS'; id: string }>
  >(new Map());

  const onViewportChangeRef = useRef(onViewportChange);
  onViewportChangeRef.current = onViewportChange;
  const onSelectRoomRef = useRef(onSelectRoom);
  onSelectRoomRef.current = onSelectRoom;
  const onSelectMessRef = useRef(onSelectMess);
  onSelectMessRef.current = onSelectMess;
  const selectedRef = useRef({ id: selectedId, kind: selectedKind });
  selectedRef.current = { id: selectedId, kind: selectedKind };

  const showRooms = layerMode === 'ROOMS' || layerMode === 'BOTH';
  const showMesses = layerMode === 'MESSES' || layerMode === 'BOTH';

  const roomsGeoJson = useMemo(() => buildRoomsGeoJson(roomPins, showRooms), [roomPins, showRooms]);
  const messesGeoJson = useMemo(() => buildMessesGeoJson(messPins, showMesses), [messPins, showMesses]);
  const latestDataRef = useRef({ roomsGeoJson, messesGeoJson });
  latestDataRef.current = { roomsGeoJson, messesGeoJson };

  const syncUnclusteredPills = useRef<() => void>(() => {});
  syncUnclusteredPills.current = () => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;

    const layersToQuery = ['room-points', 'mess-points'].filter((id) => Boolean(map.getLayer(id)));
    const features =
      layersToQuery.length > 0 ? map.queryRenderedFeatures(undefined, { layers: layersToQuery }) : [];

    const visibleMap = new Map<
      string,
      { id: string; kind: 'ROOM' | 'MESS'; label: string; title: string; coords: [number, number] }
    >();

    for (const feat of features) {
      const props = feat.properties || {};
      if (props.cluster) continue;
      const id = String(props.id || '');
      const kind: 'ROOM' | 'MESS' = props.kind === 'MESS' ? 'MESS' : 'ROOM';
      const coords =
        feat.geometry && feat.geometry.type === 'Point'
          ? (feat.geometry.coordinates as [number, number])
          : null;
      if (!id || !coords || coords.length < 2) continue;
      const key = `${kind}:${id}`;
      if (!visibleMap.has(key)) {
        visibleMap.set(key, {
          id,
          kind,
          label: String(props.label || (kind === 'MESS' ? 'Mess' : '')),
          title: String(props.title || ''),
          coords,
        });
      }
    }

    // Remove pills no longer unclustered in view
    for (const [key, entry] of pillMarkersRef.current.entries()) {
      if (!visibleMap.has(key)) {
        entry.marker.remove();
        pillMarkersRef.current.delete(key);
      }
    }

    const { id: selId, kind: selKind } = selectedRef.current;

    // Add or update pills in view
    for (const [key, item] of visibleMap.entries()) {
      const isActive = item.id === selId && item.kind === selKind;
      const existing = pillMarkersRef.current.get(key);
      if (existing) {
        existing.marker.setLngLat(item.coords);
        existing.el.textContent = item.label;
        existing.el.classList.toggle('is-active', isActive);
        existing.el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        existing.el.style.zIndex = isActive ? '22' : item.kind === 'MESS' ? '12' : '11';
        continue;
      }

      const el = document.createElement('button');
      el.type = 'button';
      el.className = `osm-price-pin ${item.kind === 'MESS' ? 'is-mess' : 'is-room'}${
        isActive ? ' is-active' : ''
      }`;
      el.textContent = item.label;
      el.setAttribute('aria-label', `${item.title} (${item.label})`);
      el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      el.style.zIndex = isActive ? '22' : item.kind === 'MESS' ? '12' : '11';
      el.addEventListener('click', (event) => {
        event.stopPropagation();
        if (item.kind === 'MESS') onSelectMessRef.current(item.id);
        else onSelectRoomRef.current(item.id);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(item.coords)
        .addTo(map);
      pillMarkersRef.current.set(key, { marker, el, kind: item.kind, id: item.id });
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let styleFellBack = false;
    let debounceTimer: number | undefined;
    let disposed = false;

    const map = new maplibregl.Map({
      container,
      style: MAP_STYLE_URL,
      center: [centerLng, centerLat],
      zoom: 13,
      minZoom: 5,
      maxZoom: 18,
      maxBounds: INDIA_MAX_BOUNDS,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({
        compact: false,
        customAttribution: '© OpenStreetMap contributors | Powered by Geoapify',
      }),
      'bottom-right'
    );
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: false,
        showUserLocation: true,
      }),
      'top-right'
    );

    const emitBounds = () => {
      if (disposed) return;
      const b = map.getBounds();
      onViewportChangeRef.current({
        minLat: b.getSouth(),
        maxLat: b.getNorth(),
        minLng: b.getWest(),
        maxLng: b.getEast(),
      });
    };

    const ensureSourcesAndLayers = () => {
      if (disposed) return;
      styleReadyRef.current = true;

      const textFont = detectStyleTextFont(map);
      const hasGlyphs = Boolean(map.getStyle()?.glyphs);

      if (!map.getSource('rooms')) {
        map.addSource('rooms', {
          type: 'geojson',
          data: latestDataRef.current.roomsGeoJson,
          cluster: true,
          clusterMaxZoom: 14,
          clusterRadius: 48,
        });
      }
      if (!map.getSource('messes')) {
        map.addSource('messes', {
          type: 'geojson',
          data: latestDataRef.current.messesGeoJson,
          cluster: true,
          clusterMaxZoom: 14,
          clusterRadius: 48,
        });
      }

      if (!map.getLayer('room-clusters')) {
        map.addLayer({
          id: 'room-clusters',
          type: 'circle',
          source: 'rooms',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#14243B',
            'circle-radius': 18,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF',
          },
        });
      }
      if (hasGlyphs && !map.getLayer('room-cluster-count')) {
        map.addLayer({
          id: 'room-cluster-count',
          type: 'symbol',
          source: 'rooms',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 12,
            ...(textFont ? { 'text-font': textFont } : {}),
          },
          paint: {
            'text-color': '#FFFFFF',
          },
        });
      }
      if (!map.getLayer('room-points')) {
        map.addLayer({
          id: 'room-points',
          type: 'circle',
          source: 'rooms',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': '#14243B',
            'circle-radius': 8,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF',
            'circle-opacity': 0.25,
          },
        });
      }

      if (!map.getLayer('mess-clusters')) {
        map.addLayer({
          id: 'mess-clusters',
          type: 'circle',
          source: 'messes',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#0E7490',
            'circle-radius': 18,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF',
          },
        });
      }
      if (hasGlyphs && !map.getLayer('mess-cluster-count')) {
        map.addLayer({
          id: 'mess-cluster-count',
          type: 'symbol',
          source: 'messes',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 12,
            ...(textFont ? { 'text-font': textFont } : {}),
          },
          paint: {
            'text-color': '#FFFFFF',
          },
        });
      }
      if (!map.getLayer('mess-points')) {
        map.addLayer({
          id: 'mess-points',
          type: 'circle',
          source: 'messes',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': '#0E7490',
            'circle-radius': 8,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF',
            'circle-opacity': 0.25,
          },
        });
      }

      syncUnclusteredPills.current();
    };

    map.on('style.load', ensureSourcesAndLayers);
    map.on('load', () => {
      ensureSourcesAndLayers();
      emitBounds();
    });

    map.on('error', () => {
      if (!styleFellBack && !styleReadyRef.current) {
        styleFellBack = true;
        try {
          map.setStyle(FALLBACK_OSM_RASTER_STYLE);
        } catch {
          // ignore
        }
      }
    });

    const handleClusterClick = async (sourceId: 'rooms' | 'messes', e: maplibregl.MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const clusterId = Number(feature.properties?.cluster_id);
      const source = map.getSource(sourceId) as maplibregl.GeoJSONSource | undefined;
      if (!source || !Number.isFinite(clusterId)) return;
      try {
        const expansionZoom = await source.getClusterExpansionZoom(clusterId);
        const coords =
          feature.geometry && feature.geometry.type === 'Point'
            ? (feature.geometry.coordinates as [number, number])
            : null;
        if (coords) {
          map.easeTo({ center: coords, zoom: expansionZoom, duration: 400 });
        }
      } catch {
        // ignore
      }
    };

    map.on('click', 'room-clusters', (e) => handleClusterClick('rooms', e));
    map.on('click', 'mess-clusters', (e) => handleClusterClick('messes', e));

    map.on('click', 'room-points', (e) => {
      const id = e.features?.[0]?.properties?.id;
      if (id) onSelectRoomRef.current(String(id));
    });
    map.on('click', 'mess-points', (e) => {
      const id = e.features?.[0]?.properties?.id;
      if (id) onSelectMessRef.current(String(id));
    });

    for (const clusterLayer of ['room-clusters', 'mess-clusters', 'room-points', 'mess-points']) {
      map.on('mouseenter', clusterLayer, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', clusterLayer, () => {
        map.getCanvas().style.cursor = '';
      });
    }

    map.on('moveend', () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        emitBounds();
        syncUnclusteredPills.current();
      }, 350);
    });

    map.on('idle', () => {
      syncUnclusteredPills.current();
    });

    map.on('sourcedata', (e) => {
      if ((e.sourceId === 'rooms' || e.sourceId === 'messes') && e.isSourceLoaded) {
        syncUnclusteredPills.current();
      }
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.resize()) : null;
    resizeObserver?.observe(container);

    mapRef.current = map;

    return () => {
      disposed = true;
      window.clearTimeout(debounceTimer);
      resizeObserver?.disconnect();
      for (const entry of pillMarkersRef.current.values()) {
        entry.marker.remove();
      }
      pillMarkersRef.current.clear();
      styleReadyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fly camera ONLY when explicit area search / GPS target changes (never on pan/zoom fetch)
  const prevCameraKeyRef = useRef(cameraTargetKey);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || cameraTargetKey === prevCameraKeyRef.current) return;
    prevCameraKeyRef.current = cameraTargetKey;
    map.flyTo({ center: [centerLng, centerLat], zoom: 13, duration: 650 });
  }, [cameraTargetKey, centerLat, centerLng]);

  // Push updated Room & Mess GeoJSON sources (preserves camera)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;

    const roomsSrc = map.getSource('rooms') as maplibregl.GeoJSONSource | undefined;
    roomsSrc?.setData(roomsGeoJson);

    const messesSrc = map.getSource('messes') as maplibregl.GeoJSONSource | undefined;
    messesSrc?.setData(messesGeoJson);

    const t = window.setTimeout(() => syncUnclusteredPills.current(), 60);
    return () => window.clearTimeout(t);
  }, [roomsGeoJson, messesGeoJson]);

  // Highlight active pill without moving camera unnecessarily
  useEffect(() => {
    for (const entry of pillMarkersRef.current.values()) {
      const isActive = entry.id === selectedId && entry.kind === selectedKind;
      entry.el.classList.toggle('is-active', isActive);
      entry.el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      entry.el.style.zIndex = isActive ? '22' : entry.kind === 'MESS' ? '12' : '11';
    }
  }, [selectedId, selectedKind]);

  return <div ref={containerRef} className="osm-map-canvas" />;
}
