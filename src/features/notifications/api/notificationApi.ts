import { graphqlRequest } from '../../../lib/graphqlClient';
import type {
  Notification,
  NotificationAudience,
  NotificationPreference,
  NotificationPrefInput,
} from '../types';

export async function fetchNotifications(
  audience: NotificationAudience = 'ALL'
): Promise<Notification[]> {
  const data = await graphqlRequest<
    { notifications: Notification[] },
    { audience: NotificationAudience }
  >(
    `query Notifications($audience: NotificationAudience) {
      notifications(audience: $audience) {
        id audience type title body listingId conversationId visitId isRead createdAt
      }
    }`,
    { audience }
  );
  return Array.isArray(data?.notifications) ? data.notifications : [];
}

export async function fetchNotificationPreferences(): Promise<NotificationPreference> {
  const data = await graphqlRequest<{ notificationPreferences: NotificationPreference }>(
    `query NotificationPreferences {
      notificationPreferences {
        inquiryAlertsEnabled listingChangeAlertsEnabled newListingAlertsEnabled
      }
    }`
  );
  return data.notificationPreferences;
}

export async function markAllNotificationsRead(): Promise<boolean> {
  const data = await graphqlRequest<{ markAllNotificationsRead: boolean }>(
    `mutation MarkAllNotificationsRead { markAllNotificationsRead }`
  );
  return data.markAllNotificationsRead;
}

export async function updateNotificationPreferences(
  input: NotificationPrefInput
): Promise<NotificationPreference> {
  const data = await graphqlRequest<
    { updateNotificationPreferences: NotificationPreference },
    { input: NotificationPrefInput }
  >(
    `mutation UpdateNotificationPreferences($input: NotificationPrefInput!) {
      updateNotificationPreferences(input: $input) {
        inquiryAlertsEnabled listingChangeAlertsEnabled newListingAlertsEnabled
      }
    }`,
    { input }
  );
  return data.updateNotificationPreferences;
}
