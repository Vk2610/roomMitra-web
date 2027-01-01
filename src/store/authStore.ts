import { useSyncExternalStore } from 'react';
import * as authApi from '../features/auth/api/authApi';
import type { User } from '../features/auth/types';
import { ApiError } from '../lib/graphqlClient';
import { mapUserToUi, type UiUser } from '../lib/mappers';
import { stompManager } from '../lib/stompClient';
import {
  clearAuthSession,
  getAccessToken,
  getStoredUser,
  persistAuthSession,
  persistStoredUser,
} from '../lib/tokenStorage';

export interface AuthState {
  user: UiUser | null;
  hydrated: boolean;
}

const initialStored = typeof window !== 'undefined' ? getStoredUser() : null;
let state: AuthState = {
  user: initialStored ? mapUserToUi(initialStored) : null,
  hydrated: false,
};

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

export const authStore = {
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setSession(accessToken: string, refreshToken: string, rawUser: User, broadcast = true) {
    persistAuthSession(accessToken, refreshToken, rawUser, broadcast);
    state = { user: mapUserToUi(rawUser), hydrated: true };
    emit();
  },
  updateUser(rawUser: User) {
    persistStoredUser(rawUser);
    state = { user: mapUserToUi(rawUser), hydrated: true };
    emit();
  },
  clearSession(reason: 'LOGOUT' | 'ACCOUNT_DELETED' = 'LOGOUT', broadcast = true) {
    stompManager.disconnect();
    clearAuthSession(reason, broadcast);
    state = { user: null, hydrated: true };
    emit();
  },
  async hydrateSession(): Promise<UiUser | null> {
    const token = getAccessToken();
    if (!token) {
      state = { user: null, hydrated: true };
      emit();
      return null;
    }
    try {
      const me = await authApi.fetchMe(true);
      const uiUser = mapUserToUi(me);
      persistStoredUser(me);
      state = { user: uiUser, hydrated: true };
      emit();
      stompManager.connect();
      return uiUser;
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.errorCode === 'UNAUTHENTICATED' || err.errorCode === 'NOT_FOUND')
      ) {
        authStore.clearSession('LOGOUT', false);
      } else {
        state = { ...state, hydrated: true };
        emit();
      }
      return null;
    }
  },
  async logout(): Promise<void> {
    await authApi.logoutSession().catch(() => true);
    authStore.clearSession('LOGOUT', true);
  },
  async deleteAccount(params: {
    password?: string;
    googleIdToken?: string;
    reason?: string;
  }): Promise<void> {
    await authApi.deleteMyAccount(params);
    authStore.clearSession('ACCOUNT_DELETED', true);
  },
};

export function useAuthStore(): AuthState {
  return useSyncExternalStore(authStore.subscribe, authStore.getState, authStore.getState);
}
