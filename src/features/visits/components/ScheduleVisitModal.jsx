import { TriangleAlert, X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useRef } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { generateUuid } from '../../../lib/tokenStorage';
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
    detailData,
    listings,
    searchResults = [],
    wishlistItems = [],
    confirmBookVisit,
  } = useAppState();
  const idempotencyKeyRef = useRef(generateUuid());
  const pool = [
    ...(detailData ? [detailData] : []),
    ...listings,
    ...searchResults,
    ...wishlistItems,
  ];
  const item = detailId ? pool.find((x) => x.id === detailId) || null : null;
  const selectedIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(visitDate)
    ? visitDate
    : getUpcomingDateOptions()[1].iso;

  useEffect(() => {
    if (activeModal === 'visit') {
      idempotencyKeyRef.current = generateUuid();
    }
  }, [activeModal, item?.id, selectedIsoDate, visitTime]);

  if (activeModal !== 'visit') return null;
  if (!item) return null;
  const dateOptions = getUpcomingDateOptions();
  return (
    <ModalFrame
      label="Schedule Visit"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[60]"
    >
      <div className="dialog-body ScheduleVisitModal">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[19px] font-bold text-[#1c2423]">Schedule Site Visit</h3>
            <p className="text-[13px] text-[#606866] mt-0.5">{item.title}</p>
          </div>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] text-[#1c2423] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-[#1c2423] mb-2">Choose Date</p>
          <div className="visit-options">
            {dateOptions.map((d) => (
              <button
                key={d.iso}
                type="button"
                aria-pressed={selectedIsoDate === d.iso}
                onClick={() => setVisitDate(d.iso)}
                className={`px-4 py-2 rounded-lg text-[13px] font-medium border ${
                  selectedIsoDate === d.iso
                    ? 'bg-brand text-white border-brand'
                    : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-[#1c2423] mb-2">Choose Time Slot</p>
          <div className="visit-options">
            {['10:00 AM', '11:00 AM', '03:00 PM', '05:30 PM'].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={visitTime === t}
                onClick={() => setVisitTime(t)}
                className={`px-4 py-2 rounded-lg text-[13px] font-medium border ${
                  visitTime === t
                    ? 'bg-brand text-white border-brand'
                    : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-[#f1f4f3] border border-[#c6cfcb] space-y-1">
          <p className="text-[13px] font-bold text-[#1c2423] uppercase tracking-wide">
            <TriangleAlert size={16} /> At Your Own Risk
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
              idempotencyKey: idempotencyKeyRef.current,
            })
          }
          className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.98]"
        >
          Confirm Visit · {selectedIsoDate}, {visitTime}
        </button>
      </div>
    </ModalFrame>
  );
}
