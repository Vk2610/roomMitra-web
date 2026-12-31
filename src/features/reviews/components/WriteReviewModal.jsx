import { Check, Star, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import {
  RATING_LABELS,
  RATING_PROMPTS,
  RATING_TAGS_BY_STARS,
} from '../../../lib/constants';
import { useAppState } from '../../../store/AppStateContext';
import '../../../theme/site.css';

export function WriteReviewModal() {
  const {
    ratingModal,
    setRatingModal,
    submitRating,
    listings,
    searchResults = [],
    wishlistItems = [],
    myListings = [],
    detailData,
    messes,
    myMessListings = [],
  } = useAppState();
  const [hoveredStar, setHoveredStar] = useState(0);

  const isOpen = Boolean(ratingModal);
  useEffect(() => {
    setHoveredStar(0);
  }, [ratingModal?.listingId, ratingModal?.targetType, isOpen]);

  if (!ratingModal) return null;

  const isMess = ratingModal.targetType === 'MESS';
  const targetKey = isMess ? 'MESS' : 'ROOM';
  const item = isMess
    ? [...messes, ...myMessListings].find((m) => m.id === ratingModal.listingId)
    : [
        ...(detailData ? [detailData] : []),
        ...listings,
        ...searchResults,
        ...wishlistItems,
        ...myListings,
      ].find((x) => x.id === ratingModal.listingId);
  const title = item ? (isMess ? item.name : item.title) : 'Rate Listing';

  const selectedStars = Number(ratingModal.stars || 0);
  const selectedTone =
    selectedStars > 0 ? RATING_PROMPTS[selectedStars]?.tone || 'neutral' : 'neutral';
  const statusTone =
    selectedStars > 0
      ? selectedTone
      : hoveredStar > 0
      ? RATING_PROMPTS[hoveredStar]?.tone || 'neutral'
      : 'neutral';

  const suggestedTags =
    selectedStars > 0 ? RATING_TAGS_BY_STARS[targetKey][selectedStars] || [] : [];
  const selectedPrompt = selectedStars > 0 ? RATING_PROMPTS[selectedStars] : null;

  const handleSelectStar = (star) => {
    const nextSuggested = RATING_TAGS_BY_STARS[targetKey][star] || [];
    setRatingModal((prev) => {
      if (!prev) return prev;
      const retainedTags = (prev.tags || []).filter((t) => nextSuggested.includes(t));
      return {
        ...prev,
        stars: star,
        tags: retainedTags,
      };
    });
  };

  const handleToggleTag = (tag) => {
    if (selectedStars === 0) return;
    setRatingModal((prev) => {
      if (!prev) return prev;
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
      };
    });
  };

  return (
    <ModalFrame
      label="Write Review"
      onClick={(e) => {
        if (e.target === e.currentTarget) setRatingModal(null);
      }}
      className="z-[65]"
    >
      <div className="dialog-body WriteReviewModal rm-review-dialog">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="rm-review-eyebrow">
              {isMess ? 'Rate this mess' : 'Rate this room'}
            </p>
            <h3 className="rm-review-title">{title}</h3>
          </div>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setRatingModal(null)}
            className="rm-review-close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Rating Scale (1-5) */}
        <div className="rm-review-rating-box">
          <div className="rm-review-rating-head">
            <span className="rm-review-label">Your rating</span>
            <span className={`rm-review-status is-${statusTone}`}>
              {selectedStars > 0
                ? `${selectedStars} · ${RATING_LABELS[selectedStars]}`
                : hoveredStar > 0
                ? `Click for ${hoveredStar} · ${RATING_LABELS[hoveredStar]}`
                : 'Select 1 to 5 stars'}
            </span>
          </div>

          <div
            className="rm-review-stars"
            role="radiogroup"
            aria-label="Rating out of 5 stars"
            onMouseLeave={() => setHoveredStar(0)}
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const isSelected = star <= selectedStars;
              const isHovered = hoveredStar > 0 && star <= hoveredStar;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={selectedStars === star}
                  aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${RATING_LABELS[star]}`}
                  onMouseEnter={() => setHoveredStar(star)}
                  onFocus={() => setHoveredStar(star)}
                  onBlur={() => setHoveredStar(0)}
                  onClick={() => handleSelectStar(star)}
                  className={`rm-review-star-btn${
                    isSelected ? ` is-filled is-${selectedTone}` : ''
                  }${!isSelected && isHovered ? ' is-hovered' : ''}`}
                >
                  <Star
                    size={19}
                    fill={isSelected ? 'currentColor' : 'none'}
                    strokeWidth={1.9}
                  />
                  <span>{star}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Suggested Feedback Options — shown only after selecting a rating */}
        {selectedStars > 0 && (
          <div className="rm-review-tags-block">
            <div className="rm-review-tags-head">
              <span className="rm-review-label">
                {selectedPrompt ? selectedPrompt.heading : 'Quick feedback'}
              </span>
              {ratingModal.tags.length > 0 && (
                <span className="rm-review-count">{ratingModal.tags.length} selected</span>
              )}
            </div>

            <div className="rm-review-tags-grid">
              {suggestedTags.map((tag) => {
                const active = ratingModal.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleTag(tag)}
                    className={`rm-review-tag is-${selectedTone}${active ? ' is-selected' : ''}`}
                  >
                    <span className="rm-review-tag-check" aria-hidden="true">
                      {active && <Check size={12} strokeWidth={2.5} />}
                    </span>
                    <span className="rm-review-tag-text">{tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Optional Note */}
        <div className="rm-review-note-block">
          <label htmlFor="rm-review-note" className="rm-review-label">
            Note <span>(optional)</span>
          </label>
          <textarea
            id="rm-review-note"
            rows={2}
            value={ratingModal.note}
            onChange={(e) => setRatingModal((prev) => ({ ...prev, note: e.target.value }))}
            placeholder={
              isMess
                ? 'Share details about meal quality, hygiene or timings…'
                : 'Share details that would help future tenants…'
            }
            className="rm-review-textarea"
          />
        </div>

        {/* Submit */}
        <button
          type="button"
          disabled={selectedStars === 0}
          onClick={submitRating}
          className={`rm-review-submit${selectedStars > 0 ? ' is-ready' : ''}`}
        >
          {selectedStars > 0 ? (
            <>
              Submit {selectedStars}
              <Star size={14} fill="currentColor" aria-hidden="true" /> Review
            </>
          ) : (
            'Select a rating to submit'
          )}
        </button>
      </div>
    </ModalFrame>
  );
}
