import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { CloseIcon } from '../../../components/ui/Icons';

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
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setReportModal(null);
      }}
      className="fixed inset-0 z-[70] bg-gray-900/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[26px] border border-gray-200 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-gray-900">Report Content</h3>
          <button
            type="button"
            onClick={() => setReportModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        {reportModal.targetTitle && (
          <p className="text-[13px] text-gray-500 truncate">{reportModal.targetTitle}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {reasons.map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              onClick={() => setReportModal((p) => ({ ...p, reason: val }))}
              className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold border ${
                reportModal.reason === val
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={reportModal.details}
          onChange={(e) => setReportModal((p) => ({ ...p, details: e.target.value }))}
          placeholder="Optional details…"
          className="w-full p-3.5 rounded-[16px] bg-gray-50 border border-gray-300 text-[13.5px] text-gray-900 focus:outline-none"
        />
        <button
          type="button"
          onClick={submitReport}
          className="w-full h-11 rounded-full bg-gray-900 text-white text-[14px] font-semibold"
        >
          Submit Report
        </button>
      </div>
    </div>
  );
}
