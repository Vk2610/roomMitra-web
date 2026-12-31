import { ArrowLeft, Camera, Check, FileText, Upload, X } from 'lucide-react';
import React, { useState } from 'react';
import { createFreshListWizard, useAppState } from '../../store/AppStateContext';
import {
  FILTER_AMENITIES,
  FILTER_FURNISHING,
  FILTER_PREFERRED,
} from '../../lib/constants';
import * as uploads from '../../lib/uploadClient';
import { formatINR, formatVacancy } from '../../lib/formatters';
import { isWithinIndiaBounds } from '../../lib/geo';
import { LocationPinPicker } from '../../components/geo/LocationPinPicker';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { RequirePhoneGate } from '../../features/auth/components/RequirePhoneGate';
export function ListRoomPage() {
  const {
    activeLocation,
    city,
    user,
    isAuthLoading,
    openAuth,
    listWizard,
    setListWizard,
    publishRoomListing,
    isActionLoading,
    navigateTo,
    navigateBack,
    showToast,
  } = useAppState();
  const [uploadingBill, setUploadingBill] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const w = listWizard;
  const displayCity = w.city || city || 'India';
  if (w.publishedListingId) {
    return (
      <div className="workspace publish-success">
        <div className="max-w-md w-full space-y-6">
          <div className="text-brand">
            <Check size={24} />
          </div>
          <h1 className="text-[24px] font-bold text-[#1c2423] tracking-tight">Room Published</h1>
          <button
            type="button"
            onClick={() => {
              setListWizard(createFreshListWizard());
              navigateTo('home', { replace: true });
            }}
            className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.98] transition-all"
          >
            Go Back to Home
          </button>
        </div>
      </div>
    );
  }
  if (!isAuthLoading && !user) {
    return (
      <div className="workspace">
        <div className="market-width max-w-md mx-auto py-10 space-y-5">
          <button type="button" onClick={navigateBack} className="market-link">
            <ArrowLeft size={18} /> Back
          </button>
          <div className="rounded-xl border border-[#e3e6e5] bg-white p-6 space-y-4">
            <h1 className="text-[20px] font-bold text-[#1c2423]">Sign in to List a Room</h1>
            <p className="text-[14px] text-[#525c59] leading-relaxed">
              Sign in or create an account to upload property photos, pin your location, and
              publish directly with zero brokerage.
            </p>
            <button
              type="button"
              onClick={() => openAuth('signin')}
              className="w-full h-11 rounded-lg bg-brand text-white text-[14px] font-semibold hover:bg-brand-hover"
            >
              Sign In / Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (user && !user.phone) {
    return <RequirePhoneGate listingLabel="room listing" />;
  }
  const canProceedStep1 =
    w.isOwner === false || (w.isOwner === true && Boolean(w.electricityBillToken));
  const ALL_ROOM_TYPES = [
    '1 RK',
    'Single Room',
    '1 BHK',
    '2 BHK',
    'Single PG',
    'Double Sharing',
    'Triple Sharing',
    'Hostel Bed',
  ];
  const handleBillFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!user) {
      openAuth('signin');
      return;
    }
    setUploadError('');
    setUploadingBill(true);
    try {
      const res = await uploads.uploadElectricityBill(file);
      setListWizard((prev) => ({
        ...prev,
        billFileName: file.name,
        electricityBillToken: res.electricityBillToken,
        billVerificationStatus: res.verificationStatus,
        billPrivacyNote: res.privacyNote,
      }));
      showToast('Electricity bill uploaded securely');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Electricity bill upload failed.');
      setListWizard((prev) => ({
        ...prev,
        billFileName: '',
        electricityBillToken: null,
      }));
    } finally {
      e.target.value = '';
      setUploadingBill(false);
    }
  };
  const handleRoomPhotos = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - w.photos.length);
    if (files.length === 0) return;
    if (!user) {
      openAuth('signin');
      return;
    }
    const uploader = w.isOwner ? 'Owner' : 'Tenant';
    setUploadError('');
    setUploadingPhotos(true);
    try {
      const { photos: uploaded } = await uploads.uploadRoomPhotos(files);
      setListWizard((prev) => ({
        ...prev,
        photos: [
          ...prev.photos,
          ...uploaded.map((u, i) => ({
            id: u.mediaId,
            label: (files[i]?.name || `Room Photo ${i + 1}`).replace(/\.[^.]+$/, '').slice(0, 22),
            url: u.imageUrl,
            uploadedBy: uploader,
          })),
        ].slice(0, 4),
      }));
      showToast(`${uploaded.length} room photo(s) uploaded`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Room photo upload failed.');
    } finally {
      e.target.value = '';
      setUploadingPhotos(false);
    }
  };
  const handleNext = () => {
    if (!user) {
      showToast('Please sign in to post a room');
      openAuth('signin');
      return;
    }
    if (w.step === 1) {
      if (w.isOwner === null) {
        showToast('Please select Yes or No');
        return;
      }
      if (w.isOwner === true && !w.electricityBillToken) {
        showToast('Please upload an electricity bill to continue');
        return;
      }
    }
    if (w.step === 2) {
      if (w.photos.length === 0) {
        showToast('Add at least 1 room photo to continue');
        return;
      }
      if (!String(w.title || '').trim()) {
        showToast('Please enter a property title');
        return;
      }
      if (!isWithinIndiaBounds(Number(w.approxLat), Number(w.approxLng))) {
        showToast('Please pin your listing location inside India before continuing');
        return;
      }
      if (!String(w.city || '').trim() || !String(w.locality || '').trim()) {
        showToast('Please enter both Locality and City');
        return;
      }
      if (!String(w.exactAddress || '').trim()) {
        showToast('Please enter the exact street / landmark address');
        return;
      }
    }
    if (w.step === 3) {
      const maxOcc = Number(w.maxOccupancy);
      const availOcc = Number(w.vacancy);
      if (!Number.isFinite(maxOcc) || maxOcc < 1) {
        showToast('Max occupancy must be at least 1');
        return;
      }
      if (!Number.isFinite(availOcc) || availOcc < 1 || availOcc > maxOcc) {
        showToast('Available occupancy must be between 1 and max occupancy');
        return;
      }
      if (w.pricingMode === 'TOTAL_UNIT') {
        if (!Number.isFinite(Number(w.totalMonthlyRent)) || Number(w.totalMonthlyRent) < 100) {
          showToast('Total monthly unit rent must be at least ₹100');
          return;
        }
      } else if (!Number.isFinite(Number(w.price)) || Number(w.price) < 100) {
        showToast('Monthly rent per person must be at least ₹100');
        return;
      }
      for (const [label, val] of [
        ['Security deposit', w.securityDeposit],
        ['Brokerage', w.brokerageCharge],
        ['Maintenance', w.maintenanceCharge],
        ['Other charges', w.otherCharges],
      ]) {
        if (val !== '' && val !== null && val !== undefined && Number(val) < 0) {
          showToast(`${label} cannot be negative`);
          return;
        }
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(w.availableFrom || ''))) {
        showToast('Please choose a valid Available from date (YYYY-MM-DD)');
        return;
      }
      if (
        w.minRentalMonths !== '' &&
        w.minRentalMonths !== null &&
        w.minRentalMonths !== undefined &&
        (!Number.isFinite(Number(w.minRentalMonths)) ||
          Number(w.minRentalMonths) < 1 ||
          Number(w.minRentalMonths) > 60)
      ) {
        showToast('Min. duration must be between 1 and 60 months');
        return;
      }
    }
    if (w.step < 4) {
      setListWizard((prev) => ({ ...prev, step: prev.step + 1 }));
    }
  };
  return (
    <div className="workspace editor">
      <div className="market-width editor-grid">
        {/* Header */}
        <div className="editor-header">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={navigateBack}
              aria-label="Close"
              className="w-10 h-10 flex items-center justify-center"
            >
              <X size={18} />
            </button>
            <div>
              <h1 className="text-[20px] font-bold text-[#1c2423] leading-none">List a Room</h1>
              <p className="text-[13px] text-[#606866] mt-1">
                Step {w.step} of 4 ·{' '}
                {w.step === 1
                  ? 'Owner Check'
                  : w.step === 2
                    ? 'Photos & Basics'
                    : w.step === 3
                      ? 'Vacancy & Rent'
                      : 'Preview'}
              </p>
            </div>
          </div>
          <span className="text-sm text-[#525c59]">{displayCity}</span>
        </div>
        <ol className="editor-nav">
          {['Owner Check', 'Photos & Basics', 'Vacancy & Rent', 'Preview'].map((title, i) => (
            <li
              key={title}
              aria-current={w.step === i + 1 ? 'step' : undefined}
              data-complete={w.step > i + 1}
            >
              <span>{w.step > i + 1 ? <Check size={16} /> : i + 1}</span>
              {title}
            </li>
          ))}
        </ol>
        {/* Wizard Body */}
        <div className="editor-body">
          {w.step === 1 && (
            <div className="space-y-5">
              <div className="line-tabs">
                <div className="current">List a Room</div>
                <button
                  type="button"
                  onClick={() => navigateTo('list-mess')}
                  className="h-10 rounded-lg text-gray-700 hover:text-[#1c2423] text-[14px] font-semibold flex items-center justify-center"
                >
                  Post a Mess
                </button>
              </div>
              <h2 className="text-[22px] font-bold text-[#1c2423] tracking-tight">
                Are you the owner?
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setListWizard((prev) => ({ ...prev, isOwner: true }))}
                  className={`py-6 rounded-lg border-2 text-center transition-all active:scale-95 ${
                    w.isOwner === true
                      ? 'bg-brand text-white border-brand'
                      : 'bg-[#f7f8f8] text-[#1c2423] border-[#e3e6e5] hover:border-gray-500'
                  }`}
                >
                  <p className="text-[18px] font-bold">Yes</p>
                  <p
                    className={`text-[13px] mt-1 ${
                      w.isOwner === true ? 'text-gray-300' : 'text-[#606866]'
                    }`}
                  >
                    Owner
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setListWizard((prev) => ({ ...prev, isOwner: false }))}
                  className={`py-6 rounded-lg border-2 text-center transition-all active:scale-95 ${
                    w.isOwner === false
                      ? 'bg-brand text-white border-brand'
                      : 'bg-[#f7f8f8] text-[#1c2423] border-[#e3e6e5] hover:border-gray-500'
                  }`}
                >
                  <p className="text-[18px] font-bold">No</p>
                  <p
                    className={`text-[13px] mt-1 ${
                      w.isOwner === false ? 'text-gray-300' : 'text-[#606866]'
                    }`}
                  >
                    Tenant
                  </p>
                </button>
              </div>
              {w.isOwner === true && (
                <div className="upload-group">
                  <div className="flex items-center justify-between">
                    <p className="text-[15px] font-semibold text-[#1c2423]">Electricity Bill</p>
                    <span className="text-[13px] font-medium text-[#606866]">Required</span>
                  </div>
                  {w.billFileName && w.electricityBillToken ? (
                    <div className="p-4 rounded-lg bg-white border border-brand space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-[#1c2423] truncate inline-flex items-center gap-2">
                          <FileText size={17} /> {w.billFileName}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setListWizard((prev) => ({
                              ...prev,
                              billFileName: '',
                              electricityBillToken: null,
                              billVerificationStatus: null,
                              billPrivacyNote: '',
                            }))
                          }
                          className="text-[13px] font-semibold text-[#525c59] underline shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                      {w.billPrivacyNote && (
                        <p className="text-[12px] text-[#606866]">{w.billPrivacyNote}</p>
                      )}
                    </div>
                  ) : (
                    <label className="relative block w-full p-4 rounded-lg border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-brand focus-within:ring-2 focus-within:ring-brand">
                      <input
                        type="file"
                        accept="application/pdf,image/jpeg,image/png"
                        disabled={uploadingBill}
                        onChange={handleBillFile}
                        className="sr-only"
                      />
                      <span className="text-[14px] font-semibold text-[#1c2423] inline-flex items-center gap-2">
                        {uploadingBill
                          ? 'Uploading electricity bill…'
                          : <><Upload size={16} aria-hidden="true" /> Upload Electricity Bill (PDF / Image, max 5 MB)</>}
                      </span>
                    </label>
                  )}
                  {uploadError && w.step === 1 && (
                    <p role="alert" className="form-error">
                      {uploadError}
                    </p>
                  )}
                </div>
              )}
              {w.isOwner === false && (
                <p className="text-[14px] font-medium text-[#525c59]">
                  No bill needed — you can post directly.
                </p>
              )}
            </div>
          )}
          {w.step === 2 && (
            <div className="space-y-5">
              <div className="upload-group">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[16px] font-bold text-[#1c2423] flex items-center gap-2">
                      <Camera size={17} /> Room Photos ({w.photos.length}/4) *
                    </p>
                    <p className="text-[13px] text-[#606866] mt-0.5">
                      Shown hovering to visitors &amp; identically to everyone.
                    </p>
                  </div>
                  <span className="text-[12px] font-semibold px-3 py-1 rounded-lg bg-brand text-white shrink-0">
                    By {w.isOwner ? 'Owner' : 'Tenant'}
                  </span>
                </div>
                <label className="relative block w-full p-4 rounded-lg border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-brand focus-within:ring-2 focus-within:ring-brand">
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    multiple
                    disabled={uploadingPhotos || w.photos.length >= 4}
                    onChange={handleRoomPhotos}
                    className="sr-only"
                  />
                  <span className="text-[14px] font-semibold text-[#1c2423] inline-flex items-center gap-2">
                    <Camera size={17} />{' '}
                    {uploadingPhotos
                      ? 'Uploading room photos…'
                      : 'Upload Room Photos (1–4 images, max 5 MB each)'}
                  </span>
                </label>
                {uploadError && w.step === 2 && (
                  <p role="alert" className="form-error">
                    {uploadError}
                  </p>
                )}
                {w.photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {w.photos.map((ph, idx) => (
                      <div
                        key={ph.id}
                        className={`rounded-lg bg-white border overflow-hidden ${
                          idx === 0 ? 'border-brand' : 'border-[#e3e6e5]'
                        }`}
                      >
                        <div className="w-full h-[84px] bg-gray-200 relative overflow-hidden">
                          <RoomPhotoVisual photo={ph} />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 px-2 py-[1px] rounded-lg bg-brand text-white text-[10px] font-bold">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setListWizard((prev) => ({
                                ...prev,
                                photos: prev.photos.filter((p) => p.id !== ph.id),
                              }))
                            }
                            aria-label={`Remove photo ${idx + 1}`}
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-lg bg-brand/85 text-white flex items-center justify-center"
                          >
                            <X size={16} />
                          </button>
                        </div>
                        <p className="px-2.5 py-1.5 text-[12px] font-semibold text-gray-700 truncate">
                          {ph.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2.5">
                  Property Category *
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Rooms', 'Flat', 'PG', 'Hostel'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setListWizard((prev) => ({
                          ...prev,
                          category: cat,
                          roomType:
                            cat === 'Flat'
                              ? '1 BHK'
                              : cat === 'PG'
                                ? 'Double Sharing'
                                : cat === 'Hostel'
                                  ? 'Hostel Bed'
                                  : '1 RK',
                        }))
                      }
                      className={`h-11 rounded-lg text-[14px] font-semibold border ${
                        w.category === cat
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2.5">
                  Sharing / Room Type *
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_ROOM_TYPES.map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, roomType: rt }))}
                      className={`px-3.5 py-2 rounded-lg text-[13.5px] font-medium border ${
                        w.roomType === rt
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                      }`}
                    >
                      {rt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
                  Property Title *
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={w.title}
                  onChange={(e) => setListWizard((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder={`e.g. Spacious ${w.roomType} near ${w.nearCollege || w.locality || 'College Campus'}`}
                  className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                />
              </div>
              <LocationPinPicker
                tone="rooms"
                showDistrict={true}
                nearLat={activeLocation?.lat ?? null}
                nearLng={activeLocation?.lng ?? null}
                value={{
                  city: w.city || '',
                  locality: w.locality || '',
                  district: w.district || '',
                  approxLat: w.approxLat ?? null,
                  approxLng: w.approxLng ?? null,
                }}
                onChange={(patch) =>
                  setListWizard((prev) => ({
                    ...prev,
                    ...patch,
                  }))
                }
              />
              <div>
                <label className="block text-[14px] font-semibold text-[#1c2423] mb-1">
                  Exact Address *
                </label>
                <p className="text-[12px] text-[#606866] mb-1.5">
                  Only an approximate area is shown on discovery maps. Exact address stays private
                  until you confirm a visit booking.
                </p>
                <input
                  type="text"
                  maxLength={500}
                  value={w.exactAddress}
                  onChange={(e) =>
                    setListWizard((prev) => ({ ...prev, exactAddress: e.target.value }))
                  }
                  placeholder="Building / house number, street, landmark"
                  className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                    Nearby College (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={w.nearCollege || ''}
                    onChange={(e) =>
                      setListWizard((prev) => ({ ...prev, nearCollege: e.target.value }))
                    }
                    placeholder="e.g. Engineering / Arts College"
                    className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                    Landmarks (optional, comma separated)
                  </label>
                  <input
                    type="text"
                    value={w.landmarksText || ''}
                    onChange={(e) =>
                      setListWizard((prev) => ({ ...prev, landmarksText: e.target.value }))
                    }
                    placeholder="e.g. 400m from ST Stand, Near Main Market"
                    className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
          {w.step === 3 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[16px] font-semibold text-[#1c2423]">
                    People Vacancy Available *
                  </label>
                  <span className="px-3 py-1 rounded-lg bg-brand text-white text-[13px] font-semibold">
                    {formatVacancy(w.vacancy)}
                  </span>
                </div>
                <p className="text-[13px] text-[#606866] mb-3">
                  How many people can move into this room right now?
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() =>
                        setListWizard((prev) => ({
                          ...prev,
                          vacancy: cnt,
                          maxOccupancy: Math.max(Number(prev.maxOccupancy) || 1, cnt),
                        }))
                      }
                      className={`h-11 rounded-lg text-[15px] font-semibold border transition-all active:scale-95 ${
                        (cnt < 6 ? Number(w.vacancy) === cnt : Number(w.vacancy) >= 6)
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-800 border-[#e3e6e5] hover:border-gray-500'
                      }`}
                    >
                      {cnt === 6 ? '6+' : cnt}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
                      Max occupancy *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={w.maxOccupancy}
                      onChange={(e) =>
                        setListWizard((prev) => ({
                          ...prev,
                          maxOccupancy: e.target.value === '' ? '' : Math.max(1, Number(e.target.value)),
                        }))
                      }
                      className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14.5px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
                      Available occupancy *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Number(w.maxOccupancy) || 50}
                      value={w.vacancy}
                      onChange={(e) =>
                        setListWizard((prev) => ({
                          ...prev,
                          vacancy: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                        }))
                      }
                      className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14.5px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2">Pricing mode *</p>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5]">
                  {[
                    ['PER_HEAD', 'Per Head'],
                    ['TOTAL_UNIT', 'Total Unit'],
                  ].map(([modeVal, modeLabel]) => {
                    const active = (w.pricingMode || 'PER_HEAD') === modeVal;
                    return (
                      <button
                        key={modeVal}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setListWizard((prev) => ({ ...prev, pricingMode: modeVal }))
                        }
                        className={`h-10 rounded-md text-[14px] font-semibold transition-colors ${
                          active
                            ? 'bg-brand text-white'
                            : 'text-[#525c59] hover:text-[#1c2423]'
                        }`}
                      >
                        {modeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {w.pricingMode === 'TOTAL_UNIT' ? (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[15px] font-semibold text-[#1c2423]">
                        Total monthly unit rent (₹) *
                      </label>
                      <span className="px-3 py-1 rounded-lg bg-brand text-white text-[13px] font-semibold">
                        {formatINR(w.totalMonthlyRent || 0)}/mo
                      </span>
                    </div>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={w.totalMonthlyRent}
                      onChange={(e) =>
                        setListWizard((prev) => ({
                          ...prev,
                          totalMonthlyRent: e.target.value === '' ? '' : Number(e.target.value),
                        }))
                      }
                      placeholder="e.g. 9000"
                      className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div className="rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] p-3.5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#606866]">
                      Estimated Per-Head Rent
                    </p>
                    <p className="text-[16px] font-bold text-[#1c2423]">
                      {Number(w.totalMonthlyRent) > 0 && Number(w.maxOccupancy) >= 1
                        ? `${formatINR(
                            Math.round(Number(w.totalMonthlyRent) / Number(w.maxOccupancy))
                          )}/person/mo`
                        : 'Enter total rent & max occupancy to preview'}
                    </p>
                    <p className="text-[12px] text-[#606866]">
                      Calculated as total unit rent ÷ max occupancy. Final amounts are confirmed by
                      server.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[15px] font-semibold text-[#1c2423]">
                        Monthly rent per person (₹) *
                      </label>
                      <span className="px-3 py-1 rounded-lg bg-brand text-white text-[13px] font-semibold">
                        {formatINR(w.price || 0)}/mo
                      </span>
                    </div>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={w.price}
                      onChange={(e) =>
                        setListWizard((prev) => ({
                          ...prev,
                          price: e.target.value === '' ? '' : Number(e.target.value),
                        }))
                      }
                      placeholder="e.g. 4500"
                      className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none mb-2"
                    />
                    <input
                      type="range"
                      min="2500"
                      max="25000"
                      step="200"
                      value={Math.min(25000, Math.max(2500, Number(w.price) || 2500))}
                      onChange={(e) =>
                        setListWizard((prev) => ({ ...prev, price: Number(e.target.value) }))
                      }
                      className="gray-slider"
                    />
                  </div>
                  <div className="rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] p-3.5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#606866]">
                      Estimated Total Unit Rent
                    </p>
                    <p className="text-[16px] font-bold text-[#1c2423]">
                      {Number(w.price) > 0 && Number(w.maxOccupancy) >= 1
                        ? `${formatINR(
                            Math.round(Number(w.price) * Number(w.maxOccupancy))
                          )}/mo`
                        : 'Enter rent & max occupancy to preview'}
                    </p>
                    <p className="text-[12px] text-[#606866]">
                      Calculated as monthly rent × max occupancy. Final amounts are confirmed by
                      server.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
                    Security deposit (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={w.securityDeposit}
                    onChange={(e) =>
                      setListWizard((prev) => ({
                        ...prev,
                        securityDeposit:
                          e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
                    Brokerage (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={w.brokerageCharge}
                    onChange={(e) =>
                      setListWizard((prev) => ({
                        ...prev,
                        brokerageCharge:
                          e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
                    Maintenance (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={w.maintenanceCharge}
                    onChange={(e) =>
                      setListWizard((prev) => ({
                        ...prev,
                        maintenanceCharge:
                          e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
                    Other charges (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={w.otherCharges}
                    onChange={(e) =>
                      setListWizard((prev) => ({
                        ...prev,
                        otherCharges:
                          e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2">Preferred For *</p>
                <div className="flex flex-wrap gap-2">
                  {FILTER_PREFERRED.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, gender: g }))}
                      className={`px-4 py-2 rounded-lg text-[14px] font-medium border ${
                        w.gender === g
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2">Furnishing *</p>
                <div className="flex flex-wrap gap-2">
                  {FILTER_FURNISHING.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, furnishing: f }))}
                      className={`px-4 py-2 rounded-lg text-[14px] font-medium border ${
                        w.furnishing === f
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2">Amenities</p>
                <div className="flex flex-wrap gap-2">
                  {FILTER_AMENITIES.map((am) => {
                    const active = w.amenities.includes(am);
                    return (
                      <button
                        key={am}
                        type="button"
                        onClick={() =>
                          setListWizard((prev) => ({
                            ...prev,
                            amenities: active
                              ? prev.amenities.filter((x) => x !== am)
                              : [...prev.amenities, am],
                          }))
                        }
                        className={`px-4 py-2 rounded-lg text-[14px] font-medium border ${
                          active
                            ? 'bg-brand text-white border-brand'
                            : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                        }`}
                      >
                        {am}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                  House rules (optional, comma separated)
                </label>
                <input
                  type="text"
                  value={w.houseRulesText || ''}
                  onChange={(e) =>
                    setListWizard((prev) => ({ ...prev, houseRulesText: e.target.value }))
                  }
                  placeholder="e.g. No smoking inside rooms, Visitors till 8 PM"
                  className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                    Available from *
                  </label>
                  <input
                    type="date"
                    value={w.availableFrom}
                    onChange={(e) =>
                      setListWizard((prev) => ({ ...prev, availableFrom: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                    Min. duration (months)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={w.minRentalMonths ?? ''}
                    onChange={(e) =>
                      setListWizard((prev) => ({
                        ...prev,
                        minRentalMonths: e.target.value === '' ? '' : Number(e.target.value),
                      }))
                    }
                    placeholder="Optional"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
          {w.step === 4 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-[15px] font-bold text-[#1c2423]">
                  <Check size={16} /> {w.isOwner ? 'Verified Owner Post' : 'Direct Tenant Post'}
                </p>
                <p className="text-[13px] text-[#606866] mt-0.5">
                  {w.photos.length} shared room photos · {formatVacancy(w.vacancy)} (max{' '}
                  {w.maxOccupancy}) · Hovering card preview below
                </p>
              </div>
              <div className="max-w-[440px]">
                <RichHorizontalCard
                  discovery
                  isPreview={true}
                  showFurnishing={true}
                  item={{
                    id: 'preview-card',
                    title: w.title.trim() || `${w.locality} ${w.roomType} Stay`,
                    category: w.category,
                    roomType: w.roomType,
                    city: w.city,
                    locality: w.locality,
                    district: w.district,
                    price:
                      w.pricingMode === 'TOTAL_UNIT'
                        ? Math.round(
                            (Number(w.totalMonthlyRent) || 0) / Math.max(1, Number(w.maxOccupancy) || 1)
                          )
                        : Number(w.price) || 0,
                    deposit: Number(w.securityDeposit) || 0,
                    brokerageCharge: Number(w.brokerageCharge) || 0,
                    vacancy: Number(w.vacancy) || 1,
                    gender: w.gender,
                    furnishing: w.furnishing,
                    distance: null,
                    verified: Boolean(w.isOwner),
                    rating: 'New',
                    reviews: 0,
                    amenities: w.amenities,
                    photos:
                      w.photos.length > 0
                        ? w.photos
                        : [
                            {
                              id: 'p',
                              label: 'Main Room View',
                              kind: 'room',
                              uploadedBy: w.isOwner ? 'Owner' : 'Tenant',
                            },
                          ],
                    tone: 'bg-gray-200',
                  }}
                />
              </div>
              <div className="rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] p-4 space-y-2 text-[13px] text-[#525c59]">
                <p className="font-bold text-[#1c2423] text-[14px]">Summary before publishing</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <p>
                    <strong className="text-[#1c2423]">Category &amp; Type:</strong> {w.category} ·{' '}
                    {w.roomType}
                  </p>
                  <p>
                    <strong className="text-[#1c2423]">Pricing:</strong>{' '}
                    {w.pricingMode === 'TOTAL_UNIT'
                      ? `Total Unit (${formatINR(w.totalMonthlyRent)}/mo)`
                      : `Per Head (${formatINR(w.price)}/mo)`}
                  </p>
                  <p>
                    <strong className="text-[#1c2423]">Occupancy:</strong> {w.vacancy} available /{' '}
                    {w.maxOccupancy} max
                  </p>
                  <p>
                    <strong className="text-[#1c2423]">Deposit / Brokerage:</strong>{' '}
                    {formatINR(w.securityDeposit || 0)} / {formatINR(w.brokerageCharge || 0)}
                  </p>
                  {(Number(w.maintenanceCharge) > 0 || Number(w.otherCharges) > 0) && (
                    <p>
                      <strong className="text-[#1c2423]">Maintenance / Other:</strong>{' '}
                      {formatINR(w.maintenanceCharge || 0)} / {formatINR(w.otherCharges || 0)}
                    </p>
                  )}
                  <p>
                    <strong className="text-[#1c2423]">Available:</strong> {w.availableFrom}
                    {w.minRentalMonths ? ` (Min ${w.minRentalMonths} mo)` : ''}
                  </p>
                  {w.nearCollege && (
                    <p>
                      <strong className="text-[#1c2423]">Nearby College:</strong> {w.nearCollege}
                    </p>
                  )}
                  {w.landmarksText && (
                    <p>
                      <strong className="text-[#1c2423]">Landmarks:</strong> {w.landmarksText}
                    </p>
                  )}
                  {w.houseRulesText && (
                    <p className="sm:col-span-2">
                      <strong className="text-[#1c2423]">House Rules:</strong> {w.houseRulesText}
                    </p>
                  )}
                  <p className="sm:col-span-2">
                    <strong className="text-[#1c2423]">Private Address:</strong> {w.exactAddress}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Wizard Footer */}
        <div className="editor-footer">
          {w.step > 1 && (
            <button
              type="button"
              onClick={() => setListWizard((prev) => ({ ...prev, step: prev.step - 1 }))}
              className="h-12 px-6 rounded-lg border border-[#c6cfcb] text-[15px] font-semibold text-gray-800 hover:bg-[#f7f8f8]"
            >
              Back
            </button>
          )}
          {w.step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className={`flex-1 h-12 rounded-lg text-[15px] font-semibold active:scale-[0.99] transition-all ${
                w.step === 1 && !canProceedStep1
                  ? 'bg-gray-300 text-[#525c59]'
                  : 'bg-brand text-white hover:bg-brand-hover'
              }`}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={Boolean(isActionLoading || uploadingPhotos)}
              onClick={publishRoomListing}
              className="flex-1 h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.99] disabled:opacity-60"
            >
              {isActionLoading ? 'Publishing…' : 'Publish Room'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
