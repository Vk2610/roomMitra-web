import { X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React from 'react';
import { useAppState } from '../../../store/AppStateContext';

export function VacancyCheckInModal() {
  const { visitFollowupModal, setVisitFollowupModal, submitVisitOutcome } = useAppState();
  if (!visitFollowupModal) return null;

  return (
    <ModalFrame
      label="Vacancy Check In"
      onClick={(e) => {
        if (e.target === e.currentTarget) setVisitFollowupModal(null);
      }}
      className="z-[75]"
    >
      <div className="dialog-body VacancyCheckInModal">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-lg bg-brand text-white text-[11px] font-bold uppercase">
            12-Hour Vacancy Check-In
          </span>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setVisitFollowupModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <h3 className="text-[19px] font-bold text-[#1c2423]">{visitFollowupModal.title}</h3>
        <p className="text-[14px] text-[#525c59] leading-relaxed">{visitFollowupModal.body}</p>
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
            className="w-full h-11 rounded-lg bg-brand text-white text-[14px] font-semibold"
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
            className="w-full h-11 rounded-lg bg-white border border-brand text-[#1c2423] text-[14px] font-semibold"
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
            className="w-full h-11 rounded-lg bg-[#f1f4f3] text-gray-800 text-[14px] font-semibold"
          >
            No, Didn&apos;t Join
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
