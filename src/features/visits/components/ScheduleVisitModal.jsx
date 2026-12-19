import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { generateUuid } from '../../../lib/tokenStorage';
import { CloseIcon } from '../../../components/ui/Icons';

function getUpcomingDateOptions() {
  const opts = [];
  for (let i = 0; i < 4; i += 1) {
    const d = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
    const iso = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? 'Today'
        : i === 1
        ? 'Tomorrow'
        : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    opts.push({ iso, label });
  }
  return opts;
}

export function ScheduleVisitModal() {
  const {
    activeModal,
    setActiveModal,
    visitDate,
    setVisitDate,
    visitTime,
    setVisitTime,
    detailId,
    listings,
    confirmBookVisit,
  } = useAppState();

  if (activeModal !== 'visit') return null;
  const item = listings.find((x) => x.id === detailId) || listings[0];
  if (!item) return null;
  const dateOptions = getUpcomingDateOptions();
  const selectedIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(visitDate) ? visitDate : dateOptions[1].iso;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[60] bg-gray-900/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-[460px] max-h-[90dvh] overflow-y-auto bg-white rounded-t-[28px] sm:rounded-[26px] border border-gray-200 p-5 sm:p-6 pb-7 space-y-4 shadow-2xl">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[19px] font-bold text-gray-900">Schedule Site Visit</h3>
            <p className="text-[13px] text-gray-500 mt-0.5">{item.title}</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 text-gray-900 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-gray-900 mb-2">Choose Date</p>
          <div className="flex flex-wrap gap-2">
            {dateOptions.map((d) => (
              <button
                key={d.iso}
                type="button"
                onClick={() => setVisitDate(d.iso)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium border ${
                  selectedIsoDate === d.iso
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-gray-50 text-gray-700 border-gray-200'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-gray-900 mb-2">Choose Time Slot</p>
          <div className="flex flex-wrap gap-2">
            {['10:00 AM', '11:00 AM', '03:00 PM', '05:30 PM'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setVisitTime(t)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium border ${
                  visitTime === t
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-gray-50 text-gray-700 border-gray-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="p-3.5 rounded-[16px] bg-gray-100 border border-gray-300 space-y-1">
          <p className="text-[12.5px] font-bold text-gray-900 uppercase tracking-wide">
            ⚠ At Your Own Risk
          </p>
          <p className="text-[12px] text-gray-700 leading-snug">
            We provide a platform only, not any accommodation. Please inspect the room and verify
            details in person—all visits and bookings are strictly at your own risk.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            confirmBookVisit({
              listingId: item.id,
              date: selectedIsoDate,
              time: visitTime,
              idempotencyKey: generateUuid(),
            })
          }
          className="w-full h-12 rounded-full bg-gray-900 text-white text-[14.5px] font-semibold hover:bg-gray-800 active:scale-[0.98]"
        >
          Confirm Visit · {selectedIsoDate}, {visitTime}
        </button>
      </div>
    </div>
  );
}
