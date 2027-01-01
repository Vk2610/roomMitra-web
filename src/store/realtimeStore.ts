import { useSyncExternalStore } from 'react';
import type { NotificationType } from '../features/notifications/types';

export interface VisitFollowupPopup {
  visitId: string;
  listingId?: string | null;
  title: string;
  body: string;
}

export interface PushBannerPayload {
  badge: string;
  title: string;
  body: string;
  chatId?: string | null;
  listingId?: string | null;
  visitId?: string | null;
  type?: NotificationType;
}

export interface RealtimeState {
  stompConnected: boolean;
  visitFollowupModal: VisitFollowupPopup | null;
  pushPayload: PushBannerPayload | null;
}

let state: RealtimeState = {
  stompConnected: false,
  visitFollowupModal: null,
  pushPayload: null,
};

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

export const realtimeStore = {
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setStompConnected(connected: boolean) {
    state = { ...state, stompConnected: connected };
    emit();
  },
  setVisitFollowupModal(modal: VisitFollowupPopup | null) {
    state = { ...state, visitFollowupModal: modal };
    emit();
  },
  setPushPayload(payload: PushBannerPayload | null) {
    state = { ...state, pushPayload: payload };
    emit();
  },
  reset() {
    state = {
      stompConnected: false,
      visitFollowupModal: null,
      pushPayload: null,
    };
    emit();
  },
};

export function useRealtimeStore(): RealtimeState {
  return useSyncExternalStore(
    realtimeStore.subscribe,
    realtimeStore.getState,
    realtimeStore.getState
  );
}
