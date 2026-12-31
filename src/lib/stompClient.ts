import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { WS_URL } from './env';
import { getAccessToken } from './tokenStorage';
import type {
  ChatReadPayload,
  ChatSendPayload,
  Message,
  ReadReceiptPayload,
  WsErrorPayload,
} from '../features/inbox/types';
import type { Notification } from '../features/notifications/types';

const DEDUP_CHANNEL_NAME = 'roommitra_ws_dedup';

export interface StompCallbacks {
  onMessage?: (msg: Message) => void;
  onReadReceipt?: (receipt: ReadReceiptPayload) => void;
  onNotification?: (notif: Notification) => void;
  onError?: (err: WsErrorPayload) => void;
  onConnectStateChange?: (connected: boolean) => void;
  onReconnect?: () => void;
  onAuthFailure?: (message: string) => void;
}

class RoomMitraStompManager {
  private client: Client | null = null;
  private subscriptions: StompSubscription[] = [];
  private callbacks: StompCallbacks = {};
  private hasConnectedOnce = false;
  private seenKeys = new Set<string>();
  private dedupChannel: BroadcastChannel | null = null;
  private activeToken = '';

  constructor() {
    if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
      this.dedupChannel = new BroadcastChannel(DEDUP_CHANNEL_NAME);
      this.dedupChannel.addEventListener('message', (ev: MessageEvent<{ key: string }>) => {
        if (ev.data?.key) {
          this.rememberKey(ev.data.key, false);
        }
      });
    }
  }

  private rememberKey(key: string, broadcast = true): boolean {
    if (this.seenKeys.has(key)) return false;
    this.seenKeys.add(key);
    if (this.seenKeys.size > 1000) {
      const oldest = this.seenKeys.values().next().value;
      if (oldest) this.seenKeys.delete(oldest);
    }
    if (broadcast) {
      this.dedupChannel?.postMessage({ key });
    }
    return true;
  }

  public setCallbacks(cb: StompCallbacks): void {
    this.callbacks = cb;
  }

  public connect(): void {
    const token = getAccessToken();
    if (!token) return;

    if (this.client && this.client.active && this.activeToken === token) {
      return;
    }

    if (this.client) {
      this.disconnect();
    }

    this.activeToken = token;
    const isReconnectAttempt = this.hasConnectedOnce;

    const client = new Client({
      brokerURL: WS_URL,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      reconnectDelay: 4000,
      onConnect: () => {
        this.callbacks.onConnectStateChange?.(true);
        this.clearSubscriptions();

        this.subscriptions.push(
          client.subscribe('/user/queue/messages', (frame: IMessage) => {
            try {
              const msg = JSON.parse(frame.body) as Message;
              const dedupKey = `msg:${msg.id}:${msg.clientMessageId || ''}`;
              if (!this.rememberKey(dedupKey)) return;
              this.callbacks.onMessage?.(msg);
            } catch {
              // ignore malformed frame
            }
          }),
          client.subscribe('/user/queue/read-receipts', (frame: IMessage) => {
            try {
              const receipt = JSON.parse(frame.body) as ReadReceiptPayload;
              this.callbacks.onReadReceipt?.(receipt);
            } catch {
              // ignore malformed frame
            }
          }),
          client.subscribe('/user/queue/notifications', (frame: IMessage) => {
            try {
              const notif = JSON.parse(frame.body) as Notification;
              const dedupKey = `notif:${notif.id}`;
              if (!this.rememberKey(dedupKey)) return;
              this.callbacks.onNotification?.(notif);
            } catch {
              // ignore malformed frame
            }
          }),
          client.subscribe('/user/queue/errors', (frame: IMessage) => {
            try {
              const err = JSON.parse(frame.body) as WsErrorPayload;
              if (err.errorCode === 'UNAUTHENTICATED') {
                this.callbacks.onAuthFailure?.(err.message);
                return;
              }
              this.callbacks.onError?.(err);
            } catch {
              // ignore malformed frame
            }
          })
        );

        if (this.hasConnectedOnce || isReconnectAttempt) {
          this.callbacks.onReconnect?.();
        }
        this.hasConnectedOnce = true;
      },
      onDisconnect: () => {
        this.callbacks.onConnectStateChange?.(false);
      },
      onWebSocketClose: () => {
        this.callbacks.onConnectStateChange?.(false);
      },
      onStompError: (frame) => {
        const msg = frame.headers['message'] || frame.body || 'WebSocket authentication error.';
        if (/unauthenticated|jwt|expired|revoked/i.test(msg)) {
          this.callbacks.onAuthFailure?.(msg);
        }
      },
    });

    this.client = client;
    client.activate();
  }

  private clearSubscriptions(): void {
    this.subscriptions.forEach((sub) => {
      try {
        sub.unsubscribe();
      } catch {
        // ignore
      }
    });
    this.subscriptions = [];
  }

  public disconnect(): void {
    this.clearSubscriptions();
    this.activeToken = '';
    this.hasConnectedOnce = false;
    this.seenKeys.clear();
    if (this.client) {
      const c = this.client;
      this.client = null;
      c.deactivate().catch(() => {});
    }
    this.callbacks.onConnectStateChange?.(false);
  }

  public sendChatMessage(payload: ChatSendPayload): boolean {
    if (!this.client || !this.client.connected) return false;
    this.client.publish({
      destination: '/app/chat.send',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return true;
  }

  public sendChatRead(payload: ChatReadPayload): boolean {
    if (!this.client || !this.client.connected) return false;
    this.client.publish({
      destination: '/app/chat.read',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return true;
  }
}

export const stompManager = new RoomMitraStompManager();
