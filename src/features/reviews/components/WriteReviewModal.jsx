import { Star, X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { RATING_LABELS, RATING_TAGS } from '../../../lib/constants';

export function WriteReviewModal() {
  const { ratingModal, setRatingModal, submitRating, listings, messes } = useAppState();
  if (!ratingModal) return null;

  const isMess = ratingModal.targetType === 'MESS';
  const item = isMess
    ? messes.find((m) => m.id === ratingModal.listingId)
    : listings.find((x) => x.id === ratingModal.listingId);
  const title = item ? (isMess ? item.name : item.title) : 'Rate Listing';

  return (
    <ModalFrame
      label="Write Review"
      onClick={(e) => {
        if (e.target === e.currentTarget) setRatingModal(null);
      }}
      className="z-[65]"
    >
      <div className="dialog-body WriteReviewModal">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#606866]">
              {isMess ? 'Rate This Mess' : 'Rate This Room'}
            </p>
            <h3 className="text-[18px] font-bold text-[#1c2423] truncate mt-0.5">{title}</h3>
          </div>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setRatingModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] text-[#1c2423] flex items-center justify-center shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="text-center space-y-2">
          <p className="text-[15px] font-semibold text-[#1c2423]">How was your experience?</p>
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= ratingModal.stars;
              return (
                <button
                  key={star}
                  aria-label={`${star} stars`}
                  aria-pressed={filled}
                  type="button"
                  onClick={() => setRatingModal((prev) => ({ ...prev, stars: star }))}
                  className={`w-12 h-12 rounded-lg border flex items-center justify-center text-[22px] transition-all active:scale-90 ${
                    filled
                      ? 'bg-brand text-white border-brand'
                      : 'bg-[#f1f4f3] text-[#525c59] border-[#c6cfcb] hover:border-gray-600'
                  }`}
                >
                  <Star size={24} fill={filled ? "currentColor" : "none"} />
                </button>
              );
            })}
          </div>
          <p className="text-[13px] font-semibold text-gray-700">
            {ratingModal.stars > 0 ? RATING_LABELS[ratingModal.stars] : 'Tap a star to rate'}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {RATING_TAGS.map((tag) => {
            const active = ratingModal.tags.includes(tag);
            return (
              <button
                key={tag}
                aria-pressed={active}
                type="button"
                onClick={() =>
                  setRatingModal((prev) => {
                    const exists = prev.tags.includes(tag);
                    return {
                      ...prev,
                      tags: exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
                    };
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium border ${
                  active
                    ? 'bg-brand text-white border-brand'
                    : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={ratingModal.note}
          onChange={(e) => setRatingModal((prev) => ({ ...prev, note: e.target.value }))}
          placeholder="Add a quick review note (optional)…"
          className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] text-[#1c2423] focus:border-brand focus:outline-none"
        />

        <button
          type="button"
          onClick={submitRating}
          className={`w-full h-12 rounded-lg text-white text-[15px] font-semibold active:scale-[0.98] ${
            ratingModal.stars > 0 ? 'bg-brand hover:bg-brand-hover' : 'bg-gray-400'
          }`}
        >
          {ratingModal.stars > 0 ? <>Submit {ratingModal.stars}<Star size={14} fill="currentColor" /> Rating</> : 'Submit Rating'}
        </button>
      </div>
    </ModalFrame>
  );
}
