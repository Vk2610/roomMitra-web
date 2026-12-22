import { X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React from 'react';
import { useAppState } from '../../../store/AppStateContext';

export function ReportContentModal() {
  const { reportModal, setReportModal, submitReport } = useAppState();
  if (!reportModal) return null;

  const reasons = [
    ['FAKE_LISTING', 'Fake Listing'],
    ['INCORRECT_INFO', 'Incorrect Info'],
    ['NO_LONGER_AVAILABLE', 'No Longer Available'],
    ['ABUSIVE_REVIEW', 'Abusive Review'],
    ['MISLEADING', 'Misleading'],
  ];

  return (
    <ModalFrame
      label="Report Content"
      onClick={(e) => {
        if (e.target === e.currentTarget) setReportModal(null);
      }}
      className="z-[70]"
    >
      <div className="dialog-body ReportContentModal">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-[#1c2423]">Report Content</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setReportModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        {reportModal.targetTitle && (
          <p className="text-[13px] text-[#606866] truncate">{reportModal.targetTitle}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {reasons.map(([val, lbl]) => (
            <button
              key={val}
              aria-pressed={reportModal.reason === val}
              type="button"
              onClick={() => setReportModal((p) => ({ ...p, reason: val }))}
              className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold border ${
                reportModal.reason === val
                  ? 'bg-brand text-white border-brand'
                  : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          aria-label="Optional details"
          value={reportModal.details}
          onChange={(e) => setReportModal((p) => ({ ...p, details: e.target.value }))}
          placeholder="Optional details…"
          className="w-full p-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] text-[#1c2423] focus:outline-none"
        />
        <button
          type="button"
          onClick={submitReport}
          className="w-full h-11 rounded-lg bg-brand text-white text-[14px] font-semibold"
        >
          Submit Report
        </button>
      </div>
    </ModalFrame>
  );
}
