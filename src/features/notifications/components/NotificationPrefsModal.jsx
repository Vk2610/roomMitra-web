import { X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import { ErrorState, Skeleton } from '../../../components/ui/skeleton';
import React, { useCallback, useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as notificationApi from '../api/notificationApi';

export function NotificationPrefsModal() {
  const { activeModal, setActiveModal, notifPreferences, setNotifPreferences, showToast } =
    useAppState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadPrefs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const prefs = await notificationApi.fetchNotificationPreferences();
      setNotifPreferences(prefs);
    } catch {
      setError('Could not load saved alert preferences.');
    } finally {
      setLoading(false);
    }
  }, [setNotifPreferences]);

  useEffect(() => {
    if (activeModal === 'notif-prefs') {
      loadPrefs();
    }
  }, [activeModal, loadPrefs]);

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
    <ModalFrame
      label="Notification Prefs"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[70]"
    >
      <div className="dialog-body NotificationPrefsModal">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-[#1c2423]">Alert Settings</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="w-full p-4 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5] flex items-center justify-between gap-3"
                aria-hidden="true"
              >
                <div className="flex-1 space-y-2">
                  <Skeleton width="48%" height={14} radius={5} />
                  <Skeleton width="76%" height={12} radius={4} />
                </div>
                <Skeleton width={44} height={24} radius={9999} className="shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {error && (
              <ErrorState
                compact
                title="Could not sync preferences"
                message={error}
                onRetry={loadPrefs}
              />
            )}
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
                role="switch"
                aria-checked={Boolean(notifPreferences[key])}
                type="button"
                onClick={() => togglePref(key)}
                className="w-full p-4 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5] flex items-center justify-between text-left gap-3"
              >
                <div>
                  <p className="text-[14px] font-semibold text-[#1c2423]">{title}</p>
                  <p className="text-[12px] text-[#606866]">{desc}</p>
                </div>
                <span
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center shrink-0 transition-colors ${
                    notifPreferences[key] ? 'bg-brand' : 'bg-gray-300'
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
          </>
        )}
      </div>
    </ModalFrame>
  );
}
