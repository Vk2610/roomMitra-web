import { X } from 'lucide-react';
import React from 'react';
import { useAppState } from '../../../store/AppStateContext';

export function FeedbackOverlays() {
  const {
    pushPayload,
    dismissPush,
    openChat,
    openDetail,
    setVisitFollowupModal,
    navigateTo,
    toastMsg,
    toastVisible,
  } = useAppState();

  return (
    <>
      {/* Live Top Slide-Down Push Notification */}
      <div
        className={`fixed top-24 md:top-20 right-3 left-3 sm:left-auto sm:right-4 sm:w-[380px] z-[80] transition-all duration-300 ${
          pushPayload
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-8 opacity-0 pointer-events-none'
        }`}
      >
        {pushPayload && (
          <div className="bg-white text-gray-900 rounded-lg p-4 shadow-md flex items-start gap-2.5 border border-[#e3e6e5]">
            <button
              type="button"
              onClick={() => {
                const payload = pushPayload;
                dismissPush();
                if (payload.type === 'VISIT_FOLLOWUP' && payload.visitId) {
                  setVisitFollowupModal({
                    visitId: payload.visitId,
                    listingId: payload.listingId,
                    title: payload.title,
                    body: payload.body,
                  });
                } else if (payload.chatId) {
                  openChat(payload.chatId);
                } else if (payload.listingId) {
                  openDetail(payload.listingId);
                } else {
                  navigateTo('notifications');
                }
              }}
              className="flex-1 text-left min-w-0"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
                {pushPayload.badge}
              </p>
              <p className="text-[14px] font-bold text-gray-900 truncate mt-0.5">
                {pushPayload.title}
              </p>
              <p className="text-[12.5px] text-gray-600 leading-snug mt-0.5">{pushPayload.body}</p>
            </button>
            <button
              type="button"
              onClick={dismissPush}
              aria-label="Dismiss notification"
              className="w-7 h-7 rounded-full bg-white text-gray-600 flex items-center justify-center shrink-0 hover:bg-gray-100"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Toast Snackbar */}
      <div
        role={toastVisible ? 'status' : undefined}
        aria-hidden={!toastVisible || undefined}
        className={`fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 z-[79] w-max max-w-[calc(100vw-24px)] transition-all duration-200 pointer-events-none ${
          toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        <div className="bg-brand text-white text-[13.5px] font-semibold text-center px-5 py-3 rounded-lg shadow-md">
          {toastMsg}
        </div>
      </div>
    </>
  );
}
