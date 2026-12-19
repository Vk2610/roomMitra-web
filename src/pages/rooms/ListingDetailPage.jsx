import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR, formatVacancy, getListingPhotos } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import {
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  HeartIcon,
  PinIcon,
  StarIcon,
  VerifiedIcon,
} from '../../components/ui/Icons';

export function ListingDetailPage() {
  const {
    city,
    user,
    listings,
    detailId,
    detailData,
    detailMovingInCost,
    detailReviews,
    detailSlide,
    setDetailSlide,
    savedIds,
    toggleSave,
    openRating,
    openReport,
    setHoverPeek,
    openVisitModal,
    openChatForListing,
    setEditTarget,
    setDeleteTarget,
    setActiveModal,
    openAuth,
    navigateBack,
  } = useAppState();

  const item = (detailData && detailData.id === detailId ? detailData : null) ||
    listings.find((x) => x.id === detailId) ||
    listings[0];

  if (!item) {
    return (
      <div className="bg-white min-h-[calc(100vh-70px)] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <p className="text-[16px] font-bold text-gray-900">Loading room details…</p>
          <button
            type="button"
            onClick={navigateBack}
            className="h-10 px-5 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isOwnListing = Boolean(user && item.owner?.id && user.id === item.owner.id);
  const photos = getListingPhotos(item);
  const slideIdx = detailSlide % photos.length;
  const activePhoto = photos[slideIdx];
  const isLiked = savedIds.has(item.id);

  return (
    <div className="bg-white min-h-[calc(100vh-70px)] pb-24 lg:pb-14">
      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-4 sm:pt-5">
        {/* Top Breadcrumb Bar */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            onClick={navigateBack}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-gray-100 border border-gray-200 text-[13.5px] font-semibold text-gray-900 hover:bg-gray-200"
          >
            <ArrowLeftIcon size={18} />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHoverPeek({ listingId: item.id, photoIndex: slideIdx })}
              className="h-10 px-4 rounded-full bg-gray-900 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 hover:bg-gray-800"
            >
              <CameraIcon size={15} /> Hover Card
            </button>
            <button
              type="button"
              onClick={() => toggleSave(item.id)}
              aria-label="Save"
              className={`h-10 px-4 rounded-full border text-[13px] font-semibold inline-flex items-center gap-1.5 ${
                isLiked
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-800 border-gray-300 hover:border-gray-500'
              }`}
            >
              <HeartIcon size={16} filled={isLiked} />
              <span>{isLiked ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* 2-Column Web Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Left Column: Gallery + Amenities + Landmarks + House Rules */}
          <div className="lg:col-span-7 space-y-5">
            {/* Hero Gallery */}
            <div className="relative w-full h-[240px] sm:h-[330px] lg:h-[400px] rounded-[22px] sm:rounded-[24px] bg-gray-200 border border-gray-300 overflow-hidden">
              <RoomPhotoVisual photo={activePhoto} />
              <button
                type="button"
                onClick={() => setDetailSlide((prev) => (prev + 1) % photos.length)}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 max-w-[90%] truncate px-4 py-1.5 rounded-full bg-white/95 border border-gray-300 text-[12.5px] font-semibold text-gray-900 shadow"
              >
                {slideIdx + 1}/{photos.length} · {activePhoto.label} ({activePhoto.uploadedBy || 'Owner'})
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              {photos.map((ph, idx) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => setDetailSlide(idx)}
                  className={`w-20 h-14 sm:w-24 sm:h-16 rounded-[14px] overflow-hidden border-2 shrink-0 transition-opacity ${
                    idx === slideIdx
                      ? 'border-gray-900 opacity-100'
                      : 'border-gray-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <RoomPhotoVisual photo={ph} />
                </button>
              ))}
            </div>

            <div className="lg:hidden">
              <SummaryCard
                item={item}
                city={city}
                user={user}
                isOwnListing={isOwnListing}
                movingInCost={detailMovingInCost}
                openRating={openRating}
                openReport={openReport}
                openVisitModal={openVisitModal}
                openChatForListing={openChatForListing}
                openAuth={openAuth}
                onEdit={() => {
                  setEditTarget({ type: 'room', item });
                  setActiveModal('edit-room');
                }}
                onDelete={() => {
                  setDeleteTarget({ type: 'room', id: item.id, title: item.title });
                  setActiveModal('confirm-delete');
                }}
                hideButtonsOnMobileSticky={true}
              />
            </div>

            {/* Amenities */}
            <div className="p-5 rounded-[22px] bg-white border border-gray-200">
              <h2 className="text-[16.5px] font-semibold text-gray-900 mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {(item.amenities || []).map((am) => (
                  <span
                    key={am}
                    className="px-3.5 py-2 rounded-full bg-gray-50 border border-gray-200 text-[13.5px] font-medium text-gray-800 inline-flex items-center gap-1.5"
                  >
                    <CheckIcon size={15} /> {am}
                  </span>
                ))}
              </div>
            </div>

            {/* Nearby Landmarks */}
            <div className="p-5 rounded-[22px] bg-white border border-gray-200">
              <h2 className="text-[16.5px] font-semibold text-gray-900 mb-3">Nearby Landmarks</h2>
              <ul className="space-y-2.5 text-[14px] text-gray-700">
                {(item.landmarks || []).map((lm) => (
                  <li key={lm} className="flex items-center gap-2.5">
                    <PinIcon size={16} strokeWidth={2} className="shrink-0" /> <span>{lm}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* House Rules */}
            {item.houseRules && item.houseRules.length > 0 && (
              <div className="p-5 rounded-[22px] bg-white border border-gray-200">
                <h2 className="text-[16.5px] font-semibold text-gray-900 mb-3">House Rules</h2>
                <ul className="space-y-2.5 text-[14px] text-gray-700">
                  {item.houseRules.map((hr) => (
                    <li key={hr} className="flex items-center gap-2.5">
                      <CheckIcon size={15} className="shrink-0" /> <span>{hr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Moving-In Cost Breakdown */}
            {detailMovingInCost && (
              <div className="p-5 rounded-[22px] bg-white border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16.5px] font-semibold text-gray-900">Moving-In Cost Estimate</h2>
                  <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800">
                    {item.pricingMode === 'TOTAL_UNIT' ? 'Split per head' : 'Per head'}
                  </span>
                </div>
                <div className="space-y-2 text-[13.5px] text-gray-700">
                  <div className="flex justify-between">
                    <span>First Month Rent</span>
                    <span className="font-semibold text-gray-900">{formatINR(detailMovingInCost.firstMonthRent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Security Deposit</span>
                    <span className="font-semibold text-gray-900">{formatINR(detailMovingInCost.securityDeposit)}</span>
                  </div>
                  {detailMovingInCost.brokerageCharge > 0 && (
                    <div className="flex justify-between">
                      <span>Brokerage</span>
                      <span className="font-semibold text-gray-900">{formatINR(detailMovingInCost.brokerageCharge)}</span>
                    </div>
                  )}
                  {detailMovingInCost.maintenanceCharge > 0 && (
                    <div className="flex justify-between">
                      <span>Maintenance</span>
                      <span className="font-semibold text-gray-900">{formatINR(detailMovingInCost.maintenanceCharge)}</span>
                    </div>
                  )}
                  {detailMovingInCost.otherCharges > 0 && (
                    <div className="flex justify-between">
                      <span>Other Charges</span>
                      <span className="font-semibold text-gray-900">{formatINR(detailMovingInCost.otherCharges)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-gray-200 flex justify-between text-[15px] font-bold text-gray-900">
                    <span>Estimated Total Upfront</span>
                    <span>{formatINR(detailMovingInCost.estimatedTotalUpfront)}</span>
                  </div>
                </div>
                {detailMovingInCost.disclaimer && (
                  <p className="text-[12px] text-gray-500">{detailMovingInCost.disclaimer}</p>
                )}
              </div>
            )}

            {/* Reviews & Star Distribution (Phase 6) */}
            {detailReviews && (
              <div className="p-5 rounded-[22px] bg-white border border-gray-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-[16.5px] font-semibold text-gray-900">Reviews &amp; Ratings</h2>
                    <p className="text-[13px] text-gray-500">
                      ★ {detailReviews.avgRating} average · {detailReviews.totalCount} reviews
                    </p>
                  </div>
                  {!isOwnListing && (
                    <button
                      type="button"
                      onClick={() => openRating(item.id, 'ROOM')}
                      className="h-9 px-4 rounded-full bg-gray-900 text-white text-[12.5px] font-semibold"
                    >
                      Write Review
                    </button>
                  )}
                </div>

                {detailReviews.distribution && (
                  <div className="space-y-1.5">
                    {detailReviews.distribution.map((b) => (
                      <div key={b.stars} className="flex items-center gap-2.5 text-[12.5px]">
                        <span className="w-8 font-semibold text-gray-700">{b.stars}★</span>
                        <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div className="h-full bg-gray-900 rounded-full" style={{ width: `${b.percentage}%` }} />
                        </div>
                        <span className="w-10 text-right text-gray-500">{b.count}</span>
                      </div>
                    ))}
                  </div>
                )}

                {detailReviews.reviews && detailReviews.reviews.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-gray-100">
                    {detailReviews.reviews.map((rev) => (
                      <div key={rev.id} className="p-3.5 rounded-[16px] bg-gray-50 border border-gray-200 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-bold text-gray-900">
                              {rev.reviewerName || 'Deleted User'}
                            </span>
                            {rev.isVerifiedStay && (
                              <span className="px-2 py-0.5 rounded-full bg-gray-900 text-white text-[10.5px] font-semibold">
                                Verified Stay
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[12.5px] font-bold text-gray-900">★ {rev.stars}</span>
                            <button
                              type="button"
                              onClick={() => openReport('REVIEW', rev.id, `Review by ${rev.reviewerName || 'Deleted User'}`)}
                              className="text-[11.5px] text-gray-500 underline hover:text-gray-900"
                            >
                              Report
                            </button>
                          </div>
                        </div>
                        {rev.feedbackTags && rev.feedbackTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {rev.feedbackTags.map((t) => (
                              <span key={t} className="px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[11px] text-gray-700">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        {rev.note && <p className="text-[13px] text-gray-700">{rev.note}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column (Desktop lg+): Sticky Pricing, Specs, Owner & Action Bar */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            <SummaryCard
              item={item}
              city={city}
              user={user}
              isOwnListing={isOwnListing}
              movingInCost={detailMovingInCost}
              openRating={openRating}
              openReport={openReport}
              openVisitModal={openVisitModal}
              openChatForListing={openChatForListing}
              openAuth={openAuth}
              onEdit={() => {
                setEditTarget({ type: 'room', item });
                setActiveModal('edit-room');
              }}
              onDelete={() => {
                setDeleteTarget({ type: 'room', id: item.id, title: item.title });
                setActiveModal('confirm-delete');
              }}
              hideButtonsOnMobileSticky={false}
            />
          </div>
        </div>
      </div>

      {/* Mobile Sticky Action Bar (< lg) */}
      {!isOwnListing && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-2 pb-3 border-t border-gray-200 bg-white/95 backdrop-blur space-y-1.5">
          <p className="text-[11px] font-semibold text-gray-600 text-center">
            At your own risk · We provide a platform only, not any accommodation.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openVisitModal}
              className="flex-1 h-11 rounded-full bg-gray-900 text-white text-[14.5px] font-semibold hover:bg-gray-800 active:scale-[0.98]"
            >
              Book Visit
            </button>
            <button
              type="button"
              onClick={() => openChatForListing(item.id)}
              className="flex-1 h-11 rounded-full bg-white border border-gray-900 text-gray-900 text-[14.5px] font-semibold hover:bg-gray-50 active:scale-[0.98]"
            >
              Message
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  item,
  city,
  user,
  isOwnListing,
  openRating,
  openReport,
  openVisitModal,
  openChatForListing,
  openAuth,
  onEdit,
  onDelete,
  hideButtonsOnMobileSticky,
}) {
  return (
    <div className="p-5 sm:p-6 rounded-[24px] bg-white border border-gray-200 shadow-[0_6px_24px_rgba(24,24,27,0.05)] space-y-5">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          {item.verified && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-[12px] font-semibold text-gray-900">
              <VerifiedIcon size={14} /> Verified
            </span>
          )}
          <button
            type="button"
            onClick={() => !isOwnListing && openRating(item.id, 'ROOM')}
            aria-label="Rate this room"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-900 text-[12px] font-semibold text-gray-900 hover:bg-gray-900 hover:text-white active:scale-95 transition-all"
          >
            <StarIcon size={13} /> {item.rating} ({item.reviews}) · Rate
          </button>
          <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[12px] font-semibold">
            {formatVacancy(item.vacancy)}
          </span>
        </div>

        <h1 className="text-[22px] sm:text-[25px] font-bold text-gray-900 leading-snug tracking-tight">
          {item.title}
        </h1>
        <p className="text-[14px] text-gray-500 flex items-center gap-1.5 mt-1.5">
          <PinIcon size={16} strokeWidth={2} /> {item.locality}, {item.city || city} · {item.distance} km from center
        </p>
        {item.exactAddress ? (
          <p className="text-[12.5px] text-gray-700 mt-1 font-medium">{item.exactAddress}</p>
        ) : !user ? (
          <button
            type="button"
            onClick={() => openAuth('signin')}
            className="text-[12px] font-semibold text-gray-700 underline mt-1"
          >
            Sign in to view exact address &amp; owner phone
          </button>
        ) : null}
      </div>

      {/* Rent & Deposit Box */}
      <div className="p-4 rounded-[18px] bg-gray-50 border border-gray-200 flex items-center justify-between">
        <div>
          <p className="text-[12px] text-gray-500">
            {item.pricingMode === 'TOTAL_UNIT' ? 'Per-Head Split Rent' : 'Monthly Rent'}
          </p>
          <p className="text-[23px] sm:text-[25px] font-bold text-gray-900">
            {formatINR(item.price)}
            <span className="text-[13.5px] font-normal text-gray-500">/mo</span>
          </p>
        </div>
        <div className="w-px h-10 bg-gray-200" />
        <div className="text-right">
          <p className="text-[12px] text-gray-500">Security Deposit</p>
          <p className="text-[17px] sm:text-[18px] font-semibold text-gray-900">
            {formatINR(item.deposit)}
          </p>
        </div>
      </div>

      {/* Specs Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-[14px] bg-white border border-gray-200">
          <p className="text-[11px] font-medium text-gray-500 uppercase">Room Type</p>
          <p className="text-[14.5px] font-semibold text-gray-900 mt-1">{item.roomType}</p>
        </div>
        <div className="p-3.5 rounded-[14px] bg-gray-50 border border-gray-900">
          <p className="text-[11px] font-semibold text-gray-600 uppercase">Vacancy Available</p>
          <p className="text-[14.5px] font-bold text-gray-900 mt-1">
            {formatVacancy(item.vacancy)}
          </p>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-gray-200">
          <p className="text-[11px] font-medium text-gray-500 uppercase">Preferred For</p>
          <p className="text-[14.5px] font-semibold text-gray-900 mt-1">{item.gender}</p>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-gray-200">
          <p className="text-[11px] font-medium text-gray-500 uppercase">Furnishing</p>
          <p className="text-[14.5px] font-semibold text-gray-900 mt-1">{item.furnishing}</p>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-gray-200 col-span-2 flex items-center justify-between">
          <p className="text-[11.5px] font-medium text-gray-500 uppercase">Available From</p>
          <p className="text-[14.5px] font-semibold text-gray-900">{item.availableFrom}</p>
        </div>
      </div>

      {/* Owner Card */}
      <div className="p-4 rounded-[18px] bg-gray-50 border border-gray-200 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-full bg-gray-200 border border-gray-300 flex items-center justify-center font-bold text-gray-900 text-[16px] shrink-0">
          {(item.owner.name || 'R')[0]}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-gray-900 truncate inline-flex items-center gap-1.5">
            {item.owner.name} {item.owner.verified && <VerifiedIcon size={15} />}
          </p>
          <p className="text-[13px] text-gray-500">
            {item.owner.contactPhone ? item.owner.contactPhone : `Direct · ${item.ownerBadge}`}
          </p>
        </div>
      </div>

      {!hideButtonsOnMobileSticky && (
        <div className="space-y-2.5 pt-1">
          {isOwnListing ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onEdit}
                className="flex-1 h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800"
              >
                Edit Room &amp; Vacancy
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="flex-1 h-12 rounded-full bg-white border border-gray-900 text-gray-900 text-[15px] font-semibold hover:bg-gray-50"
              >
                Delete
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openVisitModal}
                className="flex-1 h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.98]"
              >
                Book Visit
              </button>
              <button
                type="button"
                onClick={() => openChatForListing(item.id)}
                className="flex-1 h-12 rounded-full bg-white border border-gray-900 text-gray-900 text-[15px] font-semibold hover:bg-gray-50 active:scale-[0.98]"
              >
                Message
              </button>
            </div>
          )}
          <div className="flex items-center justify-between pt-1">
            <p className="text-[11.5px] font-medium text-gray-500">
              At your own risk · Platform only.
            </p>
            {!isOwnListing && (
              <button
                type="button"
                onClick={() => openReport('ROOM_LISTING', item.id, item.title)}
                className="text-[12px] font-semibold text-gray-500 underline hover:text-gray-900"
              >
                Report listing
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
