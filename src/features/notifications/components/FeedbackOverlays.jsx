import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { CloseIcon } from '../../../components/ui/Icons';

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
        className={`fixed top-16 right-3 left-3 sm:left-auto sm:right-4 sm:w-[380px] z-[80] transition-all duration-300 ${
          pushPayload
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-8 opacity-0 pointer-events-none'
        }`}
      >
        {pushPayload && (
          <div className="bg-gray-900 text-white rounded-[20px] p-3.5 shadow-[0_14px_30px_rgba(24,24,27,0.34)] flex items-start gap-2.5 border border-gray-700">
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
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-300">
                {pushPayload.badge}
              </p>
              <p className="text-[14px] font-bold text-white truncate mt-0.5">
                {pushPayload.title}
              </p>
              <p className="text-[12.5px] text-gray-300 leading-snug mt-0.5">{pushPayload.body}</p>
            </button>
            <button
              type="button"
              onClick={dismissPush}
              aria-label="Dismiss notification"
              className="w-7 h-7 rounded-full bg-gray-800 text-gray-300 flex items-center justify-center shrink-0 hover:bg-gray-700"
            >
              <CloseIcon size={13} />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Toast Snackbar */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 z-[75] max-w-[calc(100vw-24px)] transition-all duration-200 pointer-events-none ${
          toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        <div className="bg-gray-900 text-white text-[13.5px] font-semibold text-center px-5 py-3 rounded-full shadow-lg border border-gray-700">
          {toastMsg}
        </div>
      </div>
    </>
  );
}
