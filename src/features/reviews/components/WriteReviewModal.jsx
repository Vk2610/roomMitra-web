import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { RATING_LABELS, RATING_TAGS } from '../../../lib/constants';
import { CloseIcon } from '../../../components/ui/Icons';

export function WriteReviewModal() {
  const { ratingModal, setRatingModal, submitRating, listings, messes } = useAppState();
  if (!ratingModal) return null;

  const isMess = ratingModal.targetType === 'MESS';
  const item = isMess
    ? messes.find((m) => m.id === ratingModal.listingId)
    : listings.find((x) => x.id === ratingModal.listingId);
  const title = item ? (isMess ? item.name : item.title) : 'Rate Listing';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setRatingModal(null);
      }}
      className="fixed inset-0 z-[65] bg-gray-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[460px] max-h-[90vh] overflow-y-auto no-scrollbar bg-white rounded-[26px] border border-gray-300 p-5 sm:p-6 shadow-[0_24px_52px_rgba(24,24,27,0.28)] space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              {isMess ? 'Rate This Mess' : 'Rate This Room'}
            </p>
            <h3 className="text-[18px] font-bold text-gray-900 truncate mt-0.5">{title}</h3>
          </div>
          <button
            type="button"
            onClick={() => setRatingModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 text-gray-900 flex items-center justify-center shrink-0"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="text-center space-y-2">
          <p className="text-[14.5px] font-semibold text-gray-900">How was your experience?</p>
          <div className="flex items-center justify-center gap-2.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= ratingModal.stars;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingModal((prev) => ({ ...prev, stars: star }))}
                  className={`w-12 h-12 rounded-[14px] border flex items-center justify-center text-[22px] transition-all active:scale-90 ${
                    filled
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-100 text-gray-600 border-gray-300 hover:border-gray-600'
                  }`}
                >
                  {filled ? '★' : '☆'}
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
                className={`px-3 py-1.5 rounded-full text-[12.5px] font-medium border ${
                  active
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-gray-50 text-gray-700 border-gray-200'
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
          className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[13.5px] text-gray-900 focus:border-gray-900 focus:outline-none"
        />

        <button
          type="button"
          onClick={submitRating}
          className={`w-full h-12 rounded-full text-white text-[14.5px] font-semibold active:scale-[0.98] ${
            ratingModal.stars > 0 ? 'bg-gray-900 hover:bg-gray-800' : 'bg-gray-400'
          }`}
        >
          {ratingModal.stars > 0 ? `Submit ${ratingModal.stars}★ Rating` : 'Submit Rating'}
        </button>
      </div>
    </div>
  );
}
