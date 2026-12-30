import { ChevronLeft, ChevronRight, Clock, Star, X } from 'lucide-react';
import { ListingAddressBlock } from '../../../components/listings/ListingAddressBlock';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as messApi from '../api/messApi';
import * as reviewApi from '../../reviews/api/reviewReportApi';
import { generateUuid } from '../../../lib/tokenStorage';
import { mapMessToUi } from '../../../lib/mappers';
import { formatINR } from '../../../lib/formatters';
import { RoomPhotoVisual } from '../../../components/ui/RoomVisual';
import { ErrorState, SkeletonList } from '../../../components/ui/skeleton';
export function MessDetailModal() {
  const {
    city,
    user,
    messDetailModal,
    setMessDetailModal,
    messes,
    openRating,
    openReport,
    requireAuth,
    navigateTo,
    showToast,
  } = useAppState();
  const [messEnquiryType, setMessEnquiryType] = useState('MONTHLY_TIFFIN');
  const [messEnquiryMsg, setMessEnquiryMsg] = useState('');
  const [messEnquirySending, setMessEnquirySending] = useState(false);
  const [fetchedMess, setFetchedMess] = useState(null);
  const [messReviewsData, setMessReviewsData] = useState(null);
  const [messReviewsLoading, setMessReviewsLoading] = useState(false);
  const [messReviewsError, setMessReviewsError] = useState(null);
  const enquiryKeyRef = useRef(generateUuid());

  useEffect(() => {
    enquiryKeyRef.current = generateUuid();
  }, [messDetailModal?.messId, messEnquiryType, messEnquiryMsg]);
  const loadMessReviews = React.useCallback((messId) => {
    if (!messId) {
      setMessReviewsData(null);
      setMessReviewsError(null);
      setMessReviewsLoading(false);
      return;
    }
    setMessReviewsLoading(true);
    setMessReviewsError(null);
    reviewApi
      .fetchMessReviews(messId)
      .then((data) => {
        setMessReviewsData(data);
        setMessReviewsLoading(false);
      })
      .catch(() => {
        setMessReviewsData(null);
        setMessReviewsError('Could not load reviews.');
        setMessReviewsLoading(false);
      });
  }, []);
  useEffect(() => {
    const targetId = messDetailModal?.messId;
    loadMessReviews(targetId);
    if (!targetId) {
      setFetchedMess(null);
      return;
    }
    const existing = messes.find((m) => m.id === targetId);
    if (existing) {
      setFetchedMess(null);
      return;
    }
    let cancelled = false;
    messApi
      .fetchMessDetail(targetId)
      .then((raw) => {
        if (!cancelled && raw) setFetchedMess(mapMessToUi(raw));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [messDetailModal?.messId, loadMessReviews, messes]);
  if (!messDetailModal) return null;
  const mess =
    messes.find((m) => m.id === messDetailModal.messId) ||
    (fetchedMess?.id === messDetailModal.messId ? fetchedMess : null);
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
        idempotencyKey: enquiryKeyRef.current,
      });
      enquiryKeyRef.current = generateUuid();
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
    <ModalFrame
      label="Mess Detail"
      onClick={(e) => {
        if (e.target === e.currentTarget) setMessDetailModal(null);
      }}
      className="z-[65]"
    >
      <div className="dialog-body MessDetailModal">
        <div className="meal-cover relative overflow-hidden">
          <RoomPhotoVisual photo={currentPhoto} />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
            <span className="px-3 py-1 rounded-lg bg-brand/90 text-white text-[12px] font-semibold border border-white/30">
              {mess.diet} · Mess Owner
            </span>
            <button
              aria-label="Close"
              type="button"
              onClick={() => setMessDetailModal(null)}
              className="w-9 h-9 rounded-lg bg-white/95 border border-[#c6cfcb] text-[#1c2423] flex items-center justify-center"
            >
              <X size={16} />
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
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-lg bg-white/95 border border-[#c6cfcb] text-[#1c2423] flex items-center justify-center shadow"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setMessDetailModal((prev) => ({
                    ...prev,
                    photoIndex: (prev.photoIndex + 1) % photos.length,
                  }))
                }
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-lg bg-white/95 border border-[#c6cfcb] text-[#1c2423] flex items-center justify-center shadow"
              >
                <ChevronRight size={17} />
              </button>
            </>
          )}
          <div className="absolute bottom-3 left-3 z-10">
            <span className="px-3 py-1 rounded-lg bg-white/95 border border-[#c6cfcb] text-[12px] font-semibold text-[#1c2423]">
              {idx + 1}/{Math.max(1, photos.length)} · {currentPhoto.label}
            </span>
          </div>
        </div>
        <div className="meal-info">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[19px] font-bold text-[#1c2423]">{mess.name}</h3>
              <p className="text-[13px] text-[#606866] mt-0.5">
                {mess.locality}, {mess.city || city} · <Star size={14} fill="currentColor" /> {mess.rating} ({mess.reviews})
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openRating(mess.id, 'MESS')}
                className="h-8 px-3 rounded-lg bg-[#f1f4f3] border border-[#c6cfcb] text-[12px] font-semibold text-[#1c2423]"
              >
                Rate
              </button>
              <button
                type="button"
                onClick={() => openReport('MESS_LISTING', mess.id, mess.name)}
                className="text-[12px] text-[#606866] underline"
              >
                Report
              </button>
            </div>
          </div>
          <p className="text-[14px] font-semibold text-gray-800 flex items-center gap-2">
            <Clock size={16} />
            <span>{mess.timings}</span>
          </p>
          {mess.contactPhone && (
            <p className="text-[13px] font-semibold text-[#1c2423]">Contact: {mess.contactPhone}</p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5]">
              <p className="text-[11px] font-semibold uppercase text-[#606866]">Daily Rate</p>
              <p className="text-[17px] font-bold text-[#1c2423] mt-0.5">
                {formatINR(mess.dailyRate)}/meal
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5]">
              <p className="text-[11px] font-semibold uppercase text-[#606866]">Monthly Tiffin</p>
              <p className="text-[17px] font-bold text-[#1c2423] mt-0.5">
                {formatINR(mess.tiffinRate)}/mo
              </p>
            </div>
          </div>
          <ListingAddressBlock
            isRoom={false}
            locality={mess.locality}
            city={mess.city || city}
            approxLat={mess.approxLat}
            approxLng={mess.approxLng}
            isLoggedIn={Boolean(user)}
            onCopied={() => showToast('Mess area copied')}
            onViewApproximateArea={() => {
              setMessDetailModal(null);
              navigateTo('map');
            }}
          />
          <p className="text-[14px] text-gray-700 leading-relaxed">
            <strong className="text-[#1c2423]">Menu:</strong> {mess.menuHighlight}
          </p>
          <div className="enquiry">
            <p className="text-[13px] font-bold text-[#1c2423]">Send Enquiry</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['TRIAL_MEAL', 'Trial Meal'],
                ['MONTHLY_TIFFIN', 'Monthly Tiffin'],
              ].map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMessEnquiryType(val)}
                  className={`h-9 rounded-lg text-[13px] font-semibold border ${
                    messEnquiryType === val
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-gray-700 border-[#c6cfcb]'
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
              className="w-full h-10 px-3.5 rounded-lg bg-white border border-[#c6cfcb] text-[13px] text-[#1c2423] focus:outline-none"
            />
          </div>
          {messReviewsLoading ? (
            <div className="space-y-2 pt-1" aria-busy="true">
              <p className="text-[13px] font-bold text-[#1c2423]">Recent Reviews</p>
              <SkeletonList variant="review" count={2} />
            </div>
          ) : messReviewsError ? (
            <ErrorState
              compact
              title="Reviews unavailable"
              message={messReviewsError}
              onRetry={() => loadMessReviews(mess.id)}
            />
          ) : messReviewsData && messReviewsData.reviews && messReviewsData.reviews.length > 0 ? (
            <div className="space-y-2 pt-1">
              <p className="text-[13px] font-bold text-[#1c2423]">
                Recent Reviews ({messReviewsData.totalCount})
              </p>
              {messReviewsData.reviews.slice(0, 3).map((rev) => (
                <div
                  key={rev.id}
                  className="p-2.5 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5] text-[13px]"
                >
                  <div className="flex justify-between font-semibold text-[#1c2423]">
                    <span>{rev.reviewerName || 'Deleted User'}</span>
                    <span><Star size={14} fill="currentColor" /> {rev.stars}</span>
                  </div>
                  {rev.note && <p className="text-[#525c59] mt-0.5">{rev.note}</p>}
                </div>
              ))}
            </div>
          ) : messReviewsData ? (
            <p className="text-[12.5px] text-[#606866] pt-1">No reviews yet. Be the first to rate this mess.</p>
          ) : null}
          <button
            type="button"
            disabled={messEnquirySending}
            onClick={handleSendEnquiry}
            className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover disabled:opacity-60"
          >
            {messEnquirySending ? 'Sending…' : 'Send Enquiry'}
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
