import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { CloseIcon } from '../../../components/ui/Icons';

export function VacancyCheckInModal() {
  const { visitFollowupModal, setVisitFollowupModal, submitVisitOutcome } = useAppState();
  if (!visitFollowupModal) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setVisitFollowupModal(null);
      }}
      className="fixed inset-0 z-[75] bg-gray-900/60 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[26px] border border-gray-300 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[11px] font-bold uppercase">
            12-Hour Vacancy Check-In
          </span>
          <button
            type="button"
            onClick={() => setVisitFollowupModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <h3 className="text-[19px] font-bold text-gray-900">{visitFollowupModal.title}</h3>
        <p className="text-[13.5px] text-gray-600 leading-relaxed">{visitFollowupModal.body}</p>
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() =>
              submitVisitOutcome({
                visitId: visitFollowupModal.visitId,
                joined: true,
                markListingCompleted: false,
              })
            }
            className="w-full h-11 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
          >
            Yes, Joined (−1 Vacancy)
          </button>
          <button
            type="button"
            onClick={() =>
              submitVisitOutcome({
                visitId: visitFollowupModal.visitId,
                joined: true,
                markListingCompleted: true,
              })
            }
            className="w-full h-11 rounded-full bg-white border border-gray-900 text-gray-900 text-[13.5px] font-semibold"
          >
            Yes, Mark Room Completed (0 Vacancy)
          </button>
          <button
            type="button"
            onClick={() =>
              submitVisitOutcome({
                visitId: visitFollowupModal.visitId,
                joined: false,
                markListingCompleted: false,
              })
            }
            className="w-full h-11 rounded-full bg-gray-100 text-gray-800 text-[13.5px] font-semibold"
          >
            No, Didn&apos;t Join
          </button>
        </div>
      </div>
    </div>
  );
}
