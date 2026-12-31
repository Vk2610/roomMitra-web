import { graphqlRequest } from '../../../lib/graphqlClient';
import { VISIT_FIELDS } from '../../visits/api/visitApi';
import type { Conversation, InboxTab, Message } from '../types';

export async function fetchInboxConversations(tab: InboxTab = 'ALL'): Promise<Conversation[]> {
  const data = await graphqlRequest<{ inboxConversations: Conversation[] }, { tab: InboxTab }>(
    `query InboxConversations($tab: InboxTab) {
      inboxConversations(tab: $tab) {
        id listingId propertyTitle locality counterpartName
        hasVisitRequest visitStatus unreadCount lastMessagePreview lastMessageAt
      }
    }`,
    { tab }
  );
  return Array.isArray(data?.inboxConversations) ? data.inboxConversations : [];
}

export async function fetchConversationMessages(
  conversationId: string,
  limit = 50
): Promise<Message[]> {
  const data = await graphqlRequest<
    { conversationMessages: Message[] },
    { conversationId: string; limit: number }
  >(
    `query ConversationMessages($conversationId: ID!, $limit: Int) {
      conversationMessages(conversationId: $conversationId, limit: $limit) {
        id conversationId senderUserId senderType body isRead createdAt
        visitCard { ${VISIT_FIELDS} }
      }
    }`,
    { conversationId, limit }
  );
  return Array.isArray(data?.conversationMessages) ? data.conversationMessages : [];
}

export async function startConversation(listingId: string): Promise<Conversation> {
  const data = await graphqlRequest<{ startConversation: Conversation }, { listingId: string }>(
    `mutation StartConversation($listingId: ID!) {
      startConversation(listingId: $listingId) {
        id listingId propertyTitle locality counterpartName
        hasVisitRequest visitStatus unreadCount lastMessagePreview lastMessageAt
      }
    }`,
    { listingId }
  );
  return data.startConversation;
}
