export type NotificationAudience = 'ALL' | 'TENANT' | 'LISTER';
export type NotificationType =
  | 'VISIT_REQUEST'
  | 'VISIT_CONFIRMED'
  | 'VISIT_RESPONSE'
  | 'VISIT_FOLLOWUP'
  | 'NEW_MESSAGE'
  | 'LISTING_UPDATED'
  | 'REPORT_REVIEWED'
  | 'NEW_LISTING_ALERT';

export interface Notification {
  id: string;
  audience: Exclude<NotificationAudience, 'ALL'>;
  type: NotificationType;
  title: string;
  body: string;
  listingId?: string | null;
  conversationId?: string | null;
  visitId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreference {
  inquiryAlertsEnabled: boolean;
  listingChangeAlertsEnabled: boolean;
  newListingAlertsEnabled: boolean;
}

export interface NotificationPrefInput {
  inquiryAlertsEnabled: boolean;
  listingChangeAlertsEnabled: boolean;
  newListingAlertsEnabled: boolean;
}
