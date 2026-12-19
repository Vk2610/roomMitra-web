import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as messApi from '../api/messApi';
import * as reviewApi from '../../reviews/api/reviewReportApi';
import { generateUuid } from '../../../lib/tokenStorage';
import { formatINR } from '../../../lib/formatters';
import { RoomPhotoVisual } from '../../../components/ui/RoomVisual';
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon, CloseIcon } from '../../../components/ui/Icons';

export function MessDetailModal() {
  const {
    city,
    messDetailModal,
    setMessDetailModal,
    messes,
    openRating,
    openReport,
    requireAuth,
    showToast,
  } = useAppState();

  const [messEnquiryType, setMessEnquiryType] = useState('MONTHLY_TIFFIN');
  const [messEnquiryMsg, setMessEnquiryMsg] = useState('');
  const [messEnquirySending, setMessEnquirySending] = useState(false);
  const [messReviewsData, setMessReviewsData] = useState(null);

  useEffect(() => {
    if (!messDetailModal?.messId) {
      setMessReviewsData(null);
      return;
    }
    reviewApi
      .fetchMessReviews(messDetailModal.messId)
      .then(setMessReviewsData)
      .catch(() => setMessReviewsData(null));
  }, [messDetailModal?.messId]);

  if (!messDetailModal) return null;
  const mess = messes.find((m) => m.id === messDetailModal.messId);
  if (!mess) return null;
  const photos = mess.photos || [];
  const idx = (messDetailModal.photoIndex || 0) % Math.max(1, photos.length);
  const currentPhoto = photos[idx] || {
    label: 'Daily Meal',
    kind: 'thali',
    uploadedBy: 'Mess Owner',
  };

  const handleSendEnquiry = async () => {
    if (!requireAuth('send a mess enquiry')) return;
    setMessEnquirySending(true);
    try {
      await messApi.enquireMess({
        messId: mess.id,
        enquiryType: messEnquiryType,
        message: messEnquiryMsg.trim() || null,
        idempotencyKey: generateUuid(),
      });
      setMessEnquiryMsg('');
      setMessDetailModal(null);
      showToast(`Enquiry sent to ${mess.name}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send enquiry');
    } finally {
      setMessEnquirySending(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setMessDetailModal(null);
      }}
      className="fixed inset-0 z-[65] bg-gray-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[500px] max-h-[90vh] overflow-y-auto no-scrollbar bg-white rounded-[26px] border border-gray-300 shadow-[0_24px_52px_rgba(24,24,27,0.28)] overflow-hidden">
        <div className="relative w-full h-[220px] bg-gray-200 border-b border-gray-200 overflow-hidden">
          <RoomPhotoVisual photo={currentPhoto} />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
            <span className="px-3 py-1 rounded-full bg-gray-900/90 text-white text-[11.5px] font-semibold border border-white/30">
              {mess.diet} · Mess Owner
            </span>
            <button
              type="button"
              onClick={() => setMessDetailModal(null)}
              className="w-9 h-9 rounded-full bg-white/95 border border-gray-300 text-gray-900 flex items-center justify-center"
            >
              <CloseIcon size={16} />
            </button>
          </div>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setMessDetailModal((prev) => ({
                    ...prev,
                    photoIndex: (prev.photoIndex - 1 + photos.length) % photos.length,
                  }))
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-gray-300 text-gray-900 flex items-center justify-center shadow"
              >
                <ChevronLeftIcon size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setMessDetailModal((prev) => ({
                    ...prev,
                    photoIndex: (prev.photoIndex + 1) % photos.length,
                  }))
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-gray-300 text-gray-900 flex items-center justify-center shadow"
              >
                <ChevronRightIcon size={17} />
              </button>
            </>
          )}
          <div className="absolute bottom-3 left-3 z-10">
            <span className="px-3 py-1 rounded-full bg-white/95 border border-gray-300 text-[12px] font-semibold text-gray-900">
              {idx + 1}/{Math.max(1, photos.length)} · {currentPhoto.label}
            </span>
          </div>
        </div>

        <div className="p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[19px] font-bold text-gray-900">{mess.name}</h3>
              <p className="text-[13px] text-gray-500 mt-0.5">
                {mess.locality}, {mess.city || city} · ★ {mess.rating} ({mess.reviews})
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openRating(mess.id, 'MESS')}
                className="h-8 px-3 rounded-full bg-gray-100 border border-gray-300 text-[12px] font-semibold text-gray-900"
              >
                Rate
              </button>
              <button
                type="button"
                onClick={() => openReport('MESS_LISTING', mess.id, mess.name)}
                className="text-[12px] text-gray-500 underline"
              >
                Report
              </button>
            </div>
          </div>

          <p className="text-[13.5px] font-semibold text-gray-800 flex items-center gap-2">
            <ClockIcon size={15} />
            <span>{mess.timings}</span>
          </p>

          {mess.contactPhone && (
            <p className="text-[13px] font-semibold text-gray-900">Contact: {mess.contactPhone}</p>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-[14px] bg-gray-50 border border-gray-200">
              <p className="text-[11px] font-semibold uppercase text-gray-500">Daily Rate</p>
              <p className="text-[17px] font-bold text-gray-900 mt-0.5">
                {formatINR(mess.dailyRate)}/meal
              </p>
            </div>
            <div className="p-3 rounded-[14px] bg-gray-50 border border-gray-200">
              <p className="text-[11px] font-semibold uppercase text-gray-500">Monthly Tiffin</p>
              <p className="text-[17px] font-bold text-gray-900 mt-0.5">
                {formatINR(mess.tiffinRate)}/mo
              </p>
            </div>
          </div>

          <p className="text-[13.5px] text-gray-700 leading-relaxed">
            <strong className="text-gray-900">Menu:</strong> {mess.menuHighlight}
          </p>

          <div className="p-3.5 rounded-[16px] bg-gray-50 border border-gray-200 space-y-2.5">
            <p className="text-[12.5px] font-bold text-gray-900">Send Enquiry</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['TRIAL_MEAL', 'Trial Meal'],
                ['MONTHLY_TIFFIN', 'Monthly Tiffin'],
              ].map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMessEnquiryType(val)}
                  className={`h-9 rounded-full text-[12.5px] font-semibold border ${
                    messEnquiryType === val
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={messEnquiryMsg}
              onChange={(e) => setMessEnquiryMsg(e.target.value)}
              placeholder="Optional note (e.g. starting 1st next month)…"
              className="w-full h-10 px-3.5 rounded-full bg-white border border-gray-300 text-[13px] text-gray-900 focus:outline-none"
            />
          </div>

          {messReviewsData && messReviewsData.reviews && messReviewsData.reviews.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[12.5px] font-bold text-gray-900">
                Recent Reviews ({messReviewsData.totalCount})
              </p>
              {messReviewsData.reviews.slice(0, 3).map((rev) => (
                <div
                  key={rev.id}
                  className="p-2.5 rounded-[12px] bg-gray-50 border border-gray-200 text-[12.5px]"
                >
                  <div className="flex justify-between font-semibold text-gray-900">
                    <span>{rev.reviewerName || 'Deleted User'}</span>
                    <span>★ {rev.stars}</span>
                  </div>
                  {rev.note && <p className="text-gray-600 mt-0.5">{rev.note}</p>}
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={messEnquirySending}
            onClick={handleSendEnquiry}
            className="w-full h-12 rounded-full bg-gray-900 text-white text-[14.5px] font-semibold hover:bg-gray-800 disabled:opacity-60"
          >
            {messEnquirySending ? 'Sending…' : 'Send Enquiry'}
          </button>
        </div>
      </div>
    </div>
  );
}
