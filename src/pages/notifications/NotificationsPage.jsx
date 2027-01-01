import { ArrowLeft } from 'lucide-react';
import React, { useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/notifications/api/notificationApi';
import {
  ErrorState,
  RefetchBanner,
  SkeletonPage,
} from '../../components/ui/skeleton';
export function NotificationsPage() {
  const {
    user,
    notifications,
    setNotifications,
    notifTab,
    setNotifTab,
    isAuthLoading,
    authDataLoading,
    authDataHasLoaded,
    notificationsError,
    refreshAuthenticatedData,
    openAuth,
    setActiveModal,
    setVisitFollowupModal,
    openChat,
    openDetail,
    navigateBack,
    showToast,
  } = useAppState();
  const [markingRead, setMarkingRead] = useState(false);
  const isInitialLoading = Boolean(
    isAuthLoading || (user && authDataLoading && !authDataHasLoaded && notifications.length === 0)
  );
  const isRefetching = Boolean(user && authDataLoading && authDataHasLoaded);
  const shown =
    notifTab === 'all' ? notifications : notifications.filter((n) => n.audience === notifTab);
  const handleOpenPrefs = () => {
    if (!user) {
      openAuth('signin');
      return;
    }
    setActiveModal('notif-prefs');
  };
  const handleMarkAllRead = async () => {
    if (!user || markingRead || notifications.length === 0) return;
    const prevSnapshot = notifications;
    setMarkingRead(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await api.markAllNotificationsRead();
      showToast('All notifications marked read');
    } catch (err) {
      setNotifications(prevSnapshot);
      showToast(err instanceof Error ? err.message : 'Could not mark read');
    } finally {
      setMarkingRead(false);
    }
  };
  if (!isInitialLoading && (!user || !user.emailVerified)) {
    const unverified = Boolean(user && !user.emailVerified);
    return (
      <div className="workspace">
        <div className="market-width alerts">
          <div className="empty-copy">
            <p className="text-[17px] font-bold text-[#1c2423]">
              {unverified ? 'Verify your email to view notifications' : 'Sign in to view notifications'}
            </p>
            <p className="text-[14px] text-[#606866] mt-1">
              {unverified
                ? `Enter the 6-digit verification code sent to ${user.email} to unlock visit and listing alerts.`
                : 'Track visit updates, incoming requests, and listing alerts in one place.'}
            </p>
            <button
              type="button"
              onClick={() => openAuth(unverified ? 'verify-email' : 'signin')}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
            >
              {unverified ? 'Verify Email' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="workspace">
      <div className="market-width alerts">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={navigateBack}
                aria-label="Back"
                className="w-10 h-10 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] flex items-center justify-center text-[#1c2423] hover:bg-[#e9eeec]"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-[20px] font-bold text-[#1c2423] leading-none">Notifications</h1>
                <p className="text-[13px] text-[#606866] mt-1">Owner &amp; Tenant visit alerts</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpenPrefs}
                className="h-9 px-4 rounded-lg bg-white border border-[#c6cfcb] text-gray-800 text-[13px] font-semibold hover:border-brand"
              >
                Alert Settings
              </button>
              <button
                type="button"
                disabled={markingRead || notifications.length === 0}
                onClick={handleMarkAllRead}
                className="text-[13px] font-semibold text-[#525c59] underline hover:text-[#1c2423] disabled:opacity-40"
              >
                {markingRead ? 'Marking…' : 'Mark read'}
              </button>
            </div>
          </div>
          <div className="line-tabs">
            {[
              ['all', 'All'],
              ['lister', 'Lister / Owner'],
              ['tenant', 'Tenant'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setNotifTab(k)}
                aria-pressed={notifTab === k}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div className="alert-list" aria-busy={isInitialLoading || isRefetching || undefined}>
          <RefetchBanner visible={isRefetching} label="Checking for new alerts…" className="mt-3" />
          {isInitialLoading ? (
            <SkeletonPage variant="notifications" message="Loading notifications" />
          ) : notificationsError && notifications.length === 0 ? (
            <ErrorState
              title="Could not load notifications"
              message={notificationsError}
              onRetry={refreshAuthenticatedData}
            />
          ) : (
            <>
              {notificationsError && (
                <ErrorState
                  compact
                  title="Could not refresh notifications"
                  message={notificationsError}
                  onRetry={refreshAuthenticatedData}
                />
              )}
              {!shown.length && <p className="py-10 text-[#606866]">No notifications here yet.</p>}
              {shown.map((n) => (
            <div key={n.id} className="alert-row" data-unread={n.unread}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#525c59]">
                  {n.audience === 'lister' ? 'For Lister / Owner' : 'For Tenant'}
                </span>
                <span className="text-[12px] text-[#606866]">{n.time}</span>
              </div>
              <p className="text-[16px] font-semibold text-[#1c2423]">{n.title}</p>
              <p className="text-[14px] text-[#525c59] leading-snug">{n.body}</p>
              <div className="flex items-center gap-2 pt-1">
                {n.type === 'VISIT_FOLLOWUP' && n.visitId && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisitFollowupModal({
                        visitId: n.visitId,
                        listingId: n.listingId,
                        title: n.title,
                        body: n.body,
                      })
                    }
                    className="h-9 px-4 rounded-lg bg-brand text-white text-[13px] font-semibold hover:bg-brand-hover"
                  >
                    Update Vacancy
                  </button>
                )}
                {n.chatId && (
                  <button
                    type="button"
                    onClick={() => openChat(n.chatId)}
                    className="h-9 px-4 rounded-lg bg-brand text-white text-[13px] font-semibold hover:bg-brand-hover"
                  >
                    Open in Inbox
                  </button>
                )}
                {n.listingId && (
                  <button
                    type="button"
                    onClick={() => openDetail(n.listingId)}
                    className="h-9 px-4 rounded-lg bg-white border border-[#c6cfcb] text-gray-800 text-[13px] font-semibold hover:border-gray-500"
                  >
                    View Room
                  </button>
                )}
              </div>
            </div>
          ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
