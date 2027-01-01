const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://api.roommitra.co.in').trim();

export const API_BASE_URL: string = RAW_API_BASE.replace(/\/+$/, '') || 'https://api.roommitra.co.in';

const EXPLICIT_GRAPHQL_URL = (import.meta.env.VITE_GRAPHQL_URL || '').trim();
export const GRAPHQL_ENDPOINT: string = EXPLICIT_GRAPHQL_URL || `${API_BASE_URL}/graphql`;

export function deriveWsUrl(httpBaseUrl: string): string {
  const explicit = (import.meta.env.VITE_WS_URL || '').trim();
  if (explicit) return explicit;

  const clean = httpBaseUrl.replace(/\/+$/, '');
  if (/^https:\/\//i.test(clean)) {
    return `${clean.replace(/^https:\/\//i, 'wss://')}/ws`;
  }
  if (/^http:\/\//i.test(clean)) {
    return `${clean.replace(/^http:\/\//i, 'ws://')}/ws`;
  }
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
    return `wss://${window.location.host}/ws`;
  }
  return 'wss://api.roommitra.co.in/ws';
}

export const WS_URL: string = deriveWsUrl(API_BASE_URL);

export const MAP_STYLE_URL: string =
  (import.meta.env.VITE_MAP_STYLE_URL || '').trim() ||
  'https://tiles.openfreemap.org/styles/liberty';

export const GOOGLE_CLIENT_ID: string = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
