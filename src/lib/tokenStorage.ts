import type { User } from '../features/auth/types';

const ACCESS_TOKEN_KEY = 'roommitra_access_token';
const REFRESH_TOKEN_KEY = 'roommitra_refresh_token';
const USER_KEY = 'roommitra_user';
const AUTH_CHANNEL_NAME = 'roommitra_auth_sync';

export type AuthSyncEventType = 'LOGOUT' | 'ACCOUNT_DELETED' | 'SESSION_UPDATED';

export interface AuthSyncMessage {
  type: AuthSyncEventType;
  timestamp: number;
}

let authChannel: BroadcastChannel | null = null;
function getAuthChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!authChannel) {
    authChannel = new BroadcastChannel(AUTH_CHANNEL_NAME);
  }
  return authChannel;
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getAccessToken(): string {
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getRefreshToken(): string {
  try {
    return window.localStorage.getItem(REFRESH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function persistAuthSession(
  accessToken: string,
  refreshToken: string,
  user: User,
  broadcast = true
): void {
  try {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.localStorage.removeItem('roommitra_auth_token');
  } catch {
    // ignore storage quota errors
  }
  if (broadcast) {
    getAuthChannel()?.postMessage({
      type: 'SESSION_UPDATED',
      timestamp: Date.now(),
    } satisfies AuthSyncMessage);
  }
}

export function persistStoredUser(user: User | null): void {
  try {
    if (user) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(USER_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearAuthSession(
  reason: 'LOGOUT' | 'ACCOUNT_DELETED' = 'LOGOUT',
  broadcast = true
): void {
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.removeItem('roommitra_auth_token');
  } catch {
    // ignore
  }
  if (broadcast) {
    getAuthChannel()?.postMessage({ type: reason, timestamp: Date.now() } satisfies AuthSyncMessage);
  }
}

export function subscribeAuthSync(onSync: (msg: AuthSyncMessage) => void): () => void {
  const channel = getAuthChannel();
  const handleChannel = (ev: MessageEvent<AuthSyncMessage>) => {
    if (ev.data && ev.data.type) {
      onSync(ev.data);
    }
  };
  const handleStorage = (ev: StorageEvent) => {
    if (ev.key === ACCESS_TOKEN_KEY) {
      if (!ev.newValue) {
        onSync({ type: 'LOGOUT', timestamp: Date.now() });
      } else {
        onSync({ type: 'SESSION_UPDATED', timestamp: Date.now() });
      }
    }
  };

  channel?.addEventListener('message', handleChannel);
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    channel?.removeEventListener('message', handleChannel);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}
