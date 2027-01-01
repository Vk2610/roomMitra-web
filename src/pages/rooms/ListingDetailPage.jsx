import { ArrowLeft, BadgeCheck, Camera, Check, Heart, MapPin, Star } from 'lucide-react';
import { ListingAddressBlock } from '../../components/listings/ListingAddressBlock';
import {
  findBlockingVisitForRoom,
  RoomDetailActionFooter,
} from '../../components/room/RoomDetailActionFooter';
import { AmenityIcon } from '../../components/ui/AmenityIcon';
import { CallContactButton } from '../../components/ui/CallContactButton';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import {
  formatINR,
  formatListingArea,
  formatVacancy,
  getListingPhotos,
} from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import {
  ErrorState,
  RefetchBanner,
  SkeletonList,
  SkeletonPage,
  SkeletonTable,
} from '../../components/ui/skeleton';
export function ListingDetailPage() {
  const {
    user,
    city,
    listings,
    searchResults = [],
    wishlistItems = [],
    myListings = [],
    detailId,
    detailData,
    detailMovingInCost,
    detailReviews,
    detailLoading,
    detailError,
    detailReviewsLoading,
    detailReviewsError,
    detailSlide,
    setDetailSlide,
    savedIds,
    scheduledVisits = [],
    toggleSave,
    openRating,
    openReport,
    openDetail,
    setHoverPeek,
    openVisitModal,
    openChatForListing,
    setEditTarget,
    setDeleteTarget,
    setActiveModal,
    openAuth,
    navigateTo,
    navigateBack,
    showToast,
  } = useAppState();
  const itemPool = [
    ...(detailData ? [detailData] : []),
    ...searchResults,
    ...wishlistItems,
    ...myListings,
    ...listings,
  ];
  const item =
    (detailData && detailData.id === detailId ? detailData : null) ||
    (detailId ? itemPool.find((x) => x.id === detailId) || null : null);
  if (!item && detailLoading) {
    return <SkeletonPage variant="detail" message="Loading room details" />;
  }
  if (!item && detailError) {
    return (
      <div className="workspace room-detail">
        <div className="market-width space-y-4">
          <button
            type="button"
            onClick={navigateBack}
            className="inline-flex gap-2 items-center text-sm font-semibold h-10"
          >
            <ArrowLeft size={18} />
            <span>Back</span>
          </button>
          <ErrorState
            title="Unable to load room details"
            message={detailError}
            onRetry={detailId ? () => openDetail(detailId) : navigateBack}
            retryLabel={detailId ? 'Try again' : 'Go Back'}
          />
        </div>
      </div>
    );
  }
  if (!item) {
    return (
      <div className="workspace room-detail">
        <div className="market-width space-y-4 py-8">
          <button
            type="button"
            onClick={navigateBack}
            className="inline-flex gap-2 items-center text-sm font-semibold h-10"
          >
            <ArrowLeft size={18} />
            <span>Back</span>
          </button>
          <div className="empty-copy">
            <p className="text-[17px] font-bold text-[#1c2423]">Room not selected or unavailable</p>
            <p className="text-[14px] text-[#606866] mt-1">
              Open a listing from Rooms or Search to view full property details.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
            >
              Browse Rooms
            </button>
          </div>
        </div>
      </div>
    );
  }
  const isRefetchingDetail = Boolean(detailLoading && detailData?.id === item.id);
  const isOwnListing = Boolean(user?.id && item.owner?.id && user.id === item.owner.id);
  const blockingVisit = findBlockingVisitForRoom(scheduledVisits, item.id, user?.id);
  const effectiveAvailableOccupancy =
    item.status === 'BOOKED_UNAVAILABLE' ? 0 : Number(item.vacancy ?? 0);
  const photos = getListingPhotos(item);
  const slideIdx = detailSlide % Math.max(1, photos.length);
  const activePhoto = photos[slideIdx] || { label: item.title, kind: 'room' };
  const isLiked = savedIds.has(item.id);
  return (
    <div className="workspace room-detail pb-24 lg:pb-0" aria-busy={isRefetchingDetail || undefined}>
      <div className="market-width">
        <RefetchBanner visible={isRefetchingDetail} label="Refreshing room details…" />
        {detailError && (
          <ErrorState
            compact
            title="Could not load latest listing details"
            message={detailError}
            onRetry={() => openDetail(item.id)}
          />
        )}
        {/* Top Breadcrumb Bar */}
        <div className="detail-actions">
          <button
            type="button"
            onClick={navigateBack}
            className="inline-flex gap-2 items-center text-sm font-semibold h-10"
          >
            <ArrowLeft size={18} />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHoverPeek({ listingId: item.id, photoIndex: slideIdx })}
              className="inline-flex gap-2 items-center text-sm font-semibold h-10 px-3 rounded-lg border border-[#c6cfcb]"
            >
              <Camera size={16} /> Hover Card
            </button>
            <button
              type="button"
              onClick={() => toggleSave(item.id)}
              aria-label="Save"
              aria-pressed={isLiked}
              className={`h-10 px-4 rounded-lg border text-[13px] font-semibold inline-flex items-center gap-1.5 ${
                isLiked
                  ? 'bg-brand text-white border-brand'
                  : 'bg-white text-gray-800 border-[#c6cfcb] hover:border-gray-500'
              }`}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
              <span>{isLiked ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
        <div className="property-title">
          <h1 className="text-[22px] sm:text-[25px] font-bold text-[#1c2423] leading-snug tracking-tight">
            {item.title}
          </h1>
          <p className="text-[14px] text-[#606866] flex items-center gap-1.5 mt-1.5">
            <MapPin size={16} strokeWidth={2} />{' '}
            {formatListingArea(item.locality, item.city || city, item.district)}
            {item.distance != null ? ` · ${item.distance} km from center` : ''}
          </p>
        </div>
        <div className="property-layout">
          {/* Left Column: Gallery + Amenities + Landmarks + House Rules */}
          <div className="min-w-0">
            {/* Hero Gallery */}
            <div className="gallery-cover">
              <RoomPhotoVisual photo={activePhoto} />
              <button
                type="button"
                hidden={!photos.length}
                onClick={() => setDetailSlide((prev) => (prev + 1) % Math.max(1, photos.length))}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 max-w-[90%] truncate px-4 py-1.5 rounded-lg bg-white/95 border border-[#c6cfcb] text-[13px] font-semibold text-[#1c2423] shadow"
              >
                {slideIdx + 1}/{photos.length} · {activePhoto.label} (
                {activePhoto.uploadedBy || 'Owner'})
              </button>
            </div>
            {/* Thumbnail Strip */}
            <div className="gallery-strip">
              {photos.map((ph, idx) => (
                <button
                  key={ph.id}
                  type="button"
                  aria-pressed={idx === slideIdx}
                  aria-label={`Photo ${idx + 1}: ${ph.label}`}
                  onClick={() => setDetailSlide(idx)}
                  className={`w-20 h-14 sm:w-24 sm:h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-opacity ${
                    idx === slideIdx
                      ? 'border-brand opacity-100'
                      : 'border-[#e3e6e5] opacity-70 hover:opacity-100'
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
                blockingVisit={blockingVisit}
                effectiveAvailableOccupancy={effectiveAvailableOccupancy}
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
            {!isOwnListing && (
              <button
                className="lg:hidden inline-block mb-4 text-sm underline"
                onClick={() => openReport('ROOM_LISTING', item.id, item.title)}
              >
                Report listing
              </button>
            )}
            {/* Dedicated Address Block (directly beneath title & rent summary, above Amenities) */}
            <div className="property-section">
              <ListingAddressBlock
                isRoom={true}
                exactAddress={item.exactAddress}
                locality={item.locality}
                city={item.city || city}
                district={item.district}
                nearCollege={item.nearCollege}
                landmarks={item.landmarks}
                approxLat={item.approxLat}
                approxLng={item.approxLng}
                isLoggedIn={Boolean(user)}
                onSignIn={() => openAuth('signin')}
                onCopied={() => showToast?.('Address copied')}
                onViewApproximateArea={
                  navigateTo ? () => navigateTo('map') : undefined
                }
              />
            </div>
            {/* Amenities */}
            <div className="property-section space-y-3">
              <h2 className="text-[17px] font-semibold text-[#1c2423] mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {(item.amenities || []).map((am) => (
                  <span
                    key={am}
                    className="px-3.5 py-2 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5] text-[14px] font-medium text-gray-800 inline-flex items-center gap-1.5"
                  >
                    <AmenityIcon name={am} /> {am}
                  </span>
                ))}
              </div>
            </div>
            {/* Nearby Landmarks */}
            <div className="property-section space-y-3">
              <h2 className="text-[17px] font-semibold text-[#1c2423] mb-3">Nearby Landmarks</h2>
              <ul className="space-y-2.5 text-[14px] text-gray-700">
                {(item.landmarks || []).map((lm) => (
                  <li key={lm} className="flex items-center gap-2">
                    <MapPin size={16} strokeWidth={2} className="shrink-0" /> <span>{lm}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* House Rules */}
            {item.houseRules && item.houseRules.length > 0 && (
              <div className="property-section space-y-3">
                <h2 className="text-[17px] font-semibold text-[#1c2423] mb-3">House Rules</h2>
                <ul className="space-y-2.5 text-[14px] text-gray-700">
                  {item.houseRules.map((hr) => (
                    <li key={hr} className="flex items-center gap-2">
                      <Check size={16} className="shrink-0" /> <span>{hr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {/* Moving-In Cost Breakdown */}
            {detailLoading && !detailMovingInCost ? (
              <div className="property-section space-y-3" aria-busy="true">
                <h2 className="text-[17px] font-semibold text-[#1c2423]">
                  Moving-In Cost Estimate
                </h2>
                <SkeletonTable rows={3} columns={2} showHeader={false} />
              </div>
            ) : detailMovingInCost ? (
              <div className="property-section space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-semibold text-[#1c2423]">
                    Moving-In Cost Estimate
                  </h2>
                  <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-lg bg-[#f1f4f3] text-gray-800">
                    {item.pricingMode === 'TOTAL_UNIT' ? 'Split per head' : 'Per head'}
                  </span>
                </div>
                <div className="space-y-2 text-[14px] text-gray-700">
                  <div className="flex justify-between">
                    <span>First Month Rent</span>
                    <span className="font-semibold text-[#1c2423]">
                      {formatINR(detailMovingInCost.firstMonthRent)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Security Deposit</span>
                    <span className="font-semibold text-[#1c2423]">
                      {formatINR(detailMovingInCost.securityDeposit)}
                    </span>
                  </div>
                  {detailMovingInCost.brokerageCharge > 0 && (
                    <div className="flex justify-between">
                      <span>Brokerage</span>
                      <span className="font-semibold text-[#1c2423]">
                        {formatINR(detailMovingInCost.brokerageCharge)}
                      </span>
                    </div>
                  )}
                  {detailMovingInCost.maintenanceCharge > 0 && (
                    <div className="flex justify-between">
                      <span>Maintenance</span>
                      <span className="font-semibold text-[#1c2423]">
                        {formatINR(detailMovingInCost.maintenanceCharge)}
                      </span>
                    </div>
                  )}
                  {detailMovingInCost.otherCharges > 0 && (
                    <div className="flex justify-between">
                      <span>Other Charges</span>
                      <span className="font-semibold text-[#1c2423]">
                        {formatINR(detailMovingInCost.otherCharges)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#e3e6e5] flex justify-between text-[15px] font-bold text-[#1c2423]">
                    <span>Estimated Total Upfront</span>
                    <span>{formatINR(detailMovingInCost.estimatedTotalUpfront)}</span>
                  </div>
                </div>
                {detailMovingInCost.disclaimer && (
                  <p className="text-[12px] text-[#606866]">{detailMovingInCost.disclaimer}</p>
                )}
              </div>
            ) : null}
            {/* Reviews & Star Distribution (Phase 6) */}
            {detailReviewsLoading && !detailReviews ? (
              <div className="property-section space-y-3" aria-busy="true">
                <h2 className="text-[17px] font-semibold text-[#1c2423]">
                  Reviews &amp; Ratings
                </h2>
                <SkeletonList variant="review" count={2} />
              </div>
            ) : detailReviewsError && !detailReviews ? (
              <div className="property-section">
                <ErrorState
                  compact
                  title="Could not load reviews"
                  message={detailReviewsError}
                  onRetry={() => openDetail(item.id)}
                />
              </div>
            ) : detailReviews ? (
              <div className="property-section space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-[17px] font-semibold text-[#1c2423]">
                      Reviews &amp; Ratings
                    </h2>
                    <p className="text-[13px] text-[#606866]">
                      <Star size={14} fill="currentColor" /> {detailReviews.avgRating} average · {detailReviews.totalCount} reviews
                    </p>
                  </div>
                  {!isOwnListing && (
                    <button
                      type="button"
                      onClick={() => openRating(item.id, 'ROOM')}
                      className="h-9 px-4 rounded-lg bg-brand text-white text-[13px] font-semibold"
                    >
                      Write Review
                    </button>
                  )}
                </div>
                {detailReviews.distribution && (
                  <div className="space-y-1.5">
                    {detailReviews.distribution.map((b) => (
                      <div key={b.stars} className="flex items-center gap-2 text-[13px]">
                        <span className="w-8 font-semibold text-gray-700">{b.stars}<Star size={14} fill="currentColor" /></span>
                        <div className="flex-1 h-2 rounded-lg bg-[#f1f4f3] overflow-hidden">
                          <div
                            className="h-full bg-brand rounded-lg"
                            style={{ width: `${b.percentage}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-[#606866]">{b.count}</span>
                      </div>
                    ))}
                  </div>
                )}
                {detailReviews.reviews && detailReviews.reviews.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-gray-100">
                    {detailReviews.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-bold text-[#1c2423]">
                              {rev.reviewerName || 'Deleted User'}
                            </span>
                            {rev.isVerifiedStay && (
                              <span className="px-2 py-0.5 rounded-lg bg-brand text-white text-[11px] font-semibold">
                                Verified Stay
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-bold text-[#1c2423]">
                              <Star size={14} fill="currentColor" /> {rev.stars}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                openReport(
                                  'REVIEW',
                                  rev.id,
                                  `Review by ${rev.reviewerName || 'Deleted User'}`,
                                )
                              }
                              className="text-[12px] text-[#606866] underline hover:text-[#1c2423]"
                            >
                              Report
                            </button>
                          </div>
                        </div>
                        {rev.feedbackTags && rev.feedbackTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {rev.feedbackTags.map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 rounded-lg bg-white border border-[#e3e6e5] text-[11px] text-gray-700"
                              >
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
            ) : null}
          </div>
          {/* Right Column (Desktop lg+): Sticky Pricing, Specs, Owner & Action Bar */}
          <div className="hidden lg:block summary-column">
            <SummaryCard
              item={item}
              user={user}
              isOwnListing={isOwnListing}
              blockingVisit={blockingVisit}
              effectiveAvailableOccupancy={effectiveAvailableOccupancy}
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
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-2 pb-3 border-t border-[#e3e6e5] bg-white/95 backdrop-blur space-y-1.5">
          <p className="text-[11px] font-semibold text-[#525c59] text-center">
            At your own risk · We provide a platform only, not any accommodation.
          </p>
          <RoomDetailActionFooter
            compact={true}
            blockingVisit={blockingVisit}
            availableOccupancy={effectiveAvailableOccupancy}
            onBookVisit={openVisitModal}
            onMessage={() => openChatForListing(item.id)}
          />
        </div>
      )}
    </div>
  );
}
function SummaryCard({
  item,
  user,
  isOwnListing,
  blockingVisit,
  effectiveAvailableOccupancy,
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
    <div className="summary-data">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          {item.verified && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] text-[12px] font-semibold text-[#1c2423]">
              <BadgeCheck size={16} /> Verified
            </span>
          )}
          <button
            type="button"
            disabled={isOwnListing}
            onClick={() => openRating(item.id, 'ROOM')}
            aria-label="Rate this room"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#f1f4f3] border border-brand text-[12px] font-semibold text-[#1c2423] hover:bg-brand hover:text-white active:scale-95 transition-all disabled:opacity-60 disabled:pointer-events-none"
          >
            <Star size={14} fill="currentColor" /> {item.rating} ({item.reviews}) · Rate
          </button>
          <span className="text-brand text-sm font-semibold">{formatVacancy(item.vacancy)}</span>
        </div>
      </div>
      {/* Rent & Deposit Box */}
      <div className="rent-line">
        <div>
          <p className="text-[12px] text-[#606866]">
            {item.pricingMode === 'TOTAL_UNIT' ? 'Per-Head Split Rent' : 'Monthly Rent'}
          </p>
          <p className="text-[23px] sm:text-[25px] font-bold text-[#1c2423]">
            {formatINR(item.price)}
            <span className="text-[14px] font-normal text-[#606866]">/mo</span>
          </p>
        </div>
        <div className="w-px h-10 bg-gray-200" />
        <div className="text-right">
          <p className="text-[12px] text-[#606866]">Security Deposit</p>
          <p className="text-[17px] sm:text-[18px] font-semibold text-[#1c2423]">
            {formatINR(item.deposit)}
          </p>
        </div>
      </div>
      {/* Specs Grid */}
      <div className="specifications">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#606866] uppercase">Room Type</p>
          <p className="text-[15px] font-semibold text-[#1c2423] mt-1">{item.roomType}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#525c59] uppercase">Vacancy Available</p>
          <p className="text-[15px] font-bold text-[#1c2423] mt-1">{formatVacancy(item.vacancy)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#606866] uppercase">Preferred For</p>
          <p className="text-[15px] font-semibold text-[#1c2423] mt-1">{item.gender}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#606866] uppercase">Furnishing</p>
          <p className="text-[15px] font-semibold text-[#1c2423] mt-1">{item.furnishing}</p>
        </div>
        <div className="flex items-center justify-between col-span-2">
          <p className="text-[12px] font-medium text-[#606866] uppercase">Available From</p>
          <p className="text-[15px] font-semibold text-[#1c2423]">{item.availableFrom}</p>
        </div>
        {item.minRentalMonths && (
          <div className="flex items-center justify-between col-span-2">
            <p className="text-[12px] font-medium text-[#606866] uppercase">Min. Duration</p>
            <p className="text-[15px] font-semibold text-[#1c2423]">
              {item.minRentalMonths} {item.minRentalMonths === 1 ? 'month' : 'months'}
            </p>
          </div>
        )}
        {item.nearCollege && (
          <div className="flex items-center justify-between col-span-2 gap-2">
            <p className="text-[12px] font-medium text-[#606866] uppercase shrink-0">Near College</p>
            <p className="text-[14px] font-semibold text-[#1c2423] truncate">{item.nearCollege}</p>
          </div>
        )}
      </div>
      {/* Owner Card */}
      <div className="owner-line">
        <div className="w-12 h-12 rounded-lg bg-gray-200 border border-[#c6cfcb] flex items-center justify-center font-bold text-[#1c2423] text-[16px] shrink-0">
          {(item.owner.name || 'R')[0]}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[15px] font-semibold text-[#1c2423] truncate inline-flex items-center gap-1.5">
            {item.owner.name} {item.owner.verified && <BadgeCheck size={16} />}
          </p>
          {isOwnListing ? (
            <p className="text-[13px] text-[#606866]">
              {item.owner.contactPhone
                ? `${item.owner.contactPhone} · Your listing`
                : `Your listing · ${item.ownerBadge}`}
            </p>
          ) : !user ? (
            <button
              type="button"
              onClick={() => openAuth('signin')}
              className="block text-left text-[12.5px] font-semibold text-[#525c59] underline hover:text-[#1c2423]"
            >
              Log in and schedule a visit to unlock contact details.
            </button>
          ) : (
            <CallContactButton
              phone={item.owner.contactPhone}
              roleLabel={item.postedByRole === 'TENANT' ? 'Call Tenant' : 'Call Owner'}
              compact
            />
          )}
        </div>
      </div>
      {(!hideButtonsOnMobileSticky || isOwnListing) && (
        <div className="space-y-2.5 pt-1">
          {isOwnListing ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onEdit}
                className="flex-1 h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover"
              >
                Edit Room &amp; Vacancy
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="flex-1 h-12 rounded-lg bg-white border border-brand text-[#1c2423] text-[15px] font-semibold hover:bg-[#f7f8f8]"
              >
                Delete
              </button>
            </div>
          ) : (
            <RoomDetailActionFooter
              blockingVisit={blockingVisit}
              availableOccupancy={effectiveAvailableOccupancy}
              onBookVisit={openVisitModal}
              onMessage={() => openChatForListing(item.id)}
            />
          )}
          <div className="flex items-center justify-between pt-1">
            <p className="text-[12px] font-medium text-[#606866]">
              At your own risk · Platform only.
            </p>
            {!isOwnListing && (
              <button
                type="button"
                onClick={() => openReport('ROOM_LISTING', item.id, item.title)}
                className="text-[12px] font-semibold text-[#606866] underline hover:text-[#1c2423]"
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
