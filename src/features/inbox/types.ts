import type { GraphQlErrorCode } from '../../lib/graphqlClient';
import type { VisitRequest, VisitStatus } from '../visits/types';

export type InboxTab = 'ALL' | 'VISITS' | 'CHATS';
export type SenderType = 'USER' | 'SYSTEM';

export interface Conversation {
  id: string;
  listingId: string;
  propertyTitle: string;
  locality: string;
  counterpartName: string;
  hasVisitRequest: boolean;
  visitStatus?: VisitStatus | null;
  unreadCount: number;
  lastMessagePreview?: string | null;
  lastMessageAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderUserId?: string | null;
  senderType: SenderType;
  body: string;
  isRead: boolean;
  clientMessageId?: string | null;
  createdAt: string;
  visitCard?: VisitRequest | null;
}

export interface ChatSendPayload {
  conversationId: string;
  body: string;
  clientMessageId: string;
}

export interface ChatReadPayload {
  conversationId: string;
  upToMessageId: string | null;
}

export interface ReadReceiptPayload {
  conversationId: string;
  readByUserId: string;
  upToMessageId: string | null;
  readCount: number;
  readAt: string;
}

export interface WsErrorPayload {
  errorCode: GraphQlErrorCode | string;
  message: string;
  timestamp: string;
}
