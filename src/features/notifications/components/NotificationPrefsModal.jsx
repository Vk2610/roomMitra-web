import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as notificationApi from '../api/notificationApi';
import { CloseIcon } from '../../../components/ui/Icons';

export function NotificationPrefsModal() {
  const { activeModal, setActiveModal, notifPreferences, setNotifPreferences, showToast } =
    useAppState();
  if (activeModal !== 'notif-prefs') return null;

  const togglePref = async (key) => {
    const next = {
      inquiryAlertsEnabled: Boolean(notifPreferences.inquiryAlertsEnabled),
      listingChangeAlertsEnabled: Boolean(notifPreferences.listingChangeAlertsEnabled),
      newListingAlertsEnabled: Boolean(notifPreferences.newListingAlertsEnabled),
      [key]: !notifPreferences[key],
    };
    setNotifPreferences(next);
    try {
      await notificationApi.updateNotificationPreferences(next);
      showToast('Alert preferences saved');
    } catch (err) {
      setNotifPreferences(notifPreferences);
      showToast(err instanceof Error ? err.message : 'Could not update preferences');
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[70] bg-gray-900/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[26px] border border-gray-200 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-gray-900">Alert Settings</h3>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        {[
          [
            'inquiryAlertsEnabled',
            'Visit & Chat Alerts',
            'Visit requests, 12h follow-ups, and new messages',
          ],
          [
            'listingChangeAlertsEnabled',
            'Listing & Review Alerts',
            'New reviews and listing moderation updates',
          ],
          ['newListingAlertsEnabled', 'New Listing Alerts', 'New rooms posted in your city'],
        ].map(([key, title, desc]) => (
          <button
            key={key}
            type="button"
            onClick={() => togglePref(key)}
            className="w-full p-3.5 rounded-[16px] bg-gray-50 border border-gray-200 flex items-center justify-between text-left gap-3"
          >
            <div>
              <p className="text-[14px] font-semibold text-gray-900">{title}</p>
              <p className="text-[12px] text-gray-500">{desc}</p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center shrink-0 transition-colors ${
                notifPreferences[key] ? 'bg-gray-900' : 'bg-gray-300'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  notifPreferences[key] ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
