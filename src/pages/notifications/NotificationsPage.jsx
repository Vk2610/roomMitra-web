import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/notifications/api/notificationApi';
import { ArrowLeftIcon } from '../../components/ui/Icons';

export function NotificationsPage() {
  const {
    notifications,
    setNotifications,
    notifTab,
    setNotifTab,
    setNotifPreferences,
    setActiveModal,
    setVisitFollowupModal,
    openChat,
    openDetail,
    navigateBack,
    showToast,
  } = useAppState();

  const shown =
    notifTab === 'all' ? notifications : notifications.filter((n) => n.audience === notifTab);

  const handleOpenPrefs = async () => {
    setActiveModal('notif-prefs');
    try {
      const prefs = await api.fetchNotificationPreferences();
      setNotifPreferences(prefs);
    } catch {
      // keep existing
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await api.markAllNotificationsRead();
      showToast('All notifications marked read');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not mark read');
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] pb-20">
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={navigateBack}
                className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-200"
              >
                <ArrowLeftIcon size={19} />
              </button>
              <div>
                <h1 className="text-[20px] font-bold text-gray-900 leading-none">Notifications</h1>
                <p className="text-[13px] text-gray-500 mt-1">Owner &amp; Tenant visit alerts</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpenPrefs}
                className="h-9 px-4 rounded-full bg-white border border-gray-300 text-gray-800 text-[12.5px] font-semibold hover:border-gray-900"
              >
                Alert Settings
              </button>
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[13px] font-semibold text-gray-600 underline hover:text-gray-900"
              >
                Mark read
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[
              ['all', 'All'],
              ['lister', 'Lister / Owner'],
              ['tenant', 'Tenant'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setNotifTab(k)}
                className={`h-9 px-4 rounded-full text-[13px] font-semibold border whitespace-nowrap ${
                  notifTab === k
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shown.map((n) => (
          <div
            key={n.id}
            className={`p-4 sm:p-5 rounded-[20px] bg-white border space-y-2.5 ${
              n.unread ? 'border-gray-900' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-3 py-0.5 rounded-full text-[11.5px] font-semibold ${
                  n.audience === 'lister'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {n.audience === 'lister' ? 'For Lister / Owner' : 'For Tenant'}
              </span>
              <span className="text-[12px] text-gray-500">{n.time}</span>
            </div>
            <p className="text-[15.5px] font-semibold text-gray-900">{n.title}</p>
            <p className="text-[13.5px] text-gray-600 leading-snug">{n.body}</p>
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
                  className="h-9 px-4 rounded-full bg-gray-900 text-white text-[12.5px] font-semibold hover:bg-gray-800"
                >
                  Update Vacancy
                </button>
              )}
              {n.chatId && (
                <button
                  type="button"
                  onClick={() => openChat(n.chatId)}
                  className="h-9 px-4 rounded-full bg-gray-900 text-white text-[12.5px] font-semibold hover:bg-gray-800"
                >
                  Open in Inbox
                </button>
              )}
              {n.listingId && (
                <button
                  type="button"
                  onClick={() => openDetail(n.listingId)}
                  className="h-9 px-4 rounded-full bg-white border border-gray-300 text-gray-800 text-[12.5px] font-semibold hover:border-gray-500"
                >
                  View Room
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
