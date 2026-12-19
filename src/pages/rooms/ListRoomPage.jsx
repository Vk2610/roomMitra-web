import React, { useState } from 'react';
import { createFreshListWizard, useAppState } from '../../store/AppStateContext';
import { FILTER_AMENITIES } from '../../lib/constants';
import * as uploads from '../../lib/uploadClient';
import { formatINR, formatVacancy } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { CameraIcon, CheckIcon, CloseIcon, FileIcon } from '../../components/ui/Icons';

export function ListRoomPage() {
  const {
    city,
    user,
    popularAreas,
    openAuth,
    listWizard,
    setListWizard,
    publishRoomListing,
    navigateTo,
    navigateBack,
    showToast,
  } = useAppState();

  const [uploadingBill, setUploadingBill] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const w = listWizard;

  if (w.publishedListingId) {
    return (
      <div className="bg-gray-50 min-h-[calc(100vh-70px)] py-10 px-4 flex items-center justify-center">
        <div className="w-full max-w-[460px] bg-white rounded-[28px] border border-gray-200 p-8 text-center shadow-[0_12px_32px_rgba(24,24,27,0.06)] space-y-6">
          <div className="w-20 h-20 rounded-full bg-gray-900 text-white flex items-center justify-center mx-auto shadow-[0_12px_28px_rgba(24,24,27,0.22)]">
            <CheckIcon size={38} />
          </div>
          <h1 className="text-[24px] font-bold text-gray-900 tracking-tight">Room Published</h1>
          <button
            type="button"
            onClick={() => {
              setListWizard(createFreshListWizard());
              navigateTo('home', { replace: true });
            }}
            className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.98] transition-all"
          >
            Go Back to Home
          </button>
        </div>
      </div>
    );
  }

  const canProceedStep1 =
    w.isOwner === false || (w.isOwner === true && Boolean(w.electricityBillToken));
  const roomTypeOpts =
    w.category === 'Flat'
      ? ['1 BHK', '2 BHK']
      : w.category === 'PG'
      ? ['Single PG', 'Double Sharing', 'Triple Sharing']
      : ['1 RK', 'Single Room'];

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
    if (w.step === 2 && w.photos.length === 0) {
      showToast('Add at least 1 room photo to continue');
      return;
    }
    if (w.step < 4) {
      setListWizard((prev) => ({ ...prev, step: prev.step + 1 }));
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] py-5 sm:py-6 px-3.5 sm:px-6 lg:px-8 xl:px-10 pb-20">
      <div className="w-full bg-white rounded-[24px] border border-gray-200 shadow-[0_8px_28px_rgba(24,24,27,0.06)] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={navigateBack}
              aria-label="Close"
              className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-200"
            >
              <CloseIcon size={18} />
            </button>
            <div>
              <h1 className="text-[20px] font-bold text-gray-900 leading-none">List a Room</h1>
              <p className="text-[13px] text-gray-500 mt-1">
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
          <span className="text-[12.5px] font-semibold px-3.5 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-200">
            {city}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="px-5 pt-3.5 pb-1 grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-2 rounded-full ${w.step >= s ? 'bg-gray-900' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {/* Wizard Body */}
        <div className="p-5 sm:p-6 lg:p-8 space-y-6">
          {w.step === 1 && (
            <div className="space-y-5">
              <div className="p-1 rounded-full bg-gray-100 border border-gray-200 grid grid-cols-2 gap-1">
                <div className="h-10 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold flex items-center justify-center">
                  List a Room
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('list-mess')}
                  className="h-10 rounded-full text-gray-700 hover:text-gray-900 text-[13.5px] font-semibold flex items-center justify-center"
                >
                  Post a Mess
                </button>
              </div>

              <h2 className="text-[22px] font-bold text-gray-900 tracking-tight">
                Are you the owner?
              </h2>

              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setListWizard((prev) => ({ ...prev, isOwner: true }))}
                  className={`py-6 rounded-[20px] border-2 text-center transition-all active:scale-95 ${
                    w.isOwner === true
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-50 text-gray-900 border-gray-200 hover:border-gray-500'
                  }`}
                >
                  <p className="text-[18px] font-bold">Yes</p>
                  <p
                    className={`text-[13px] mt-1 ${
                      w.isOwner === true ? 'text-gray-300' : 'text-gray-500'
                    }`}
                  >
                    Owner
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setListWizard((prev) => ({ ...prev, isOwner: false }))}
                  className={`py-6 rounded-[20px] border-2 text-center transition-all active:scale-95 ${
                    w.isOwner === false
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-50 text-gray-900 border-gray-200 hover:border-gray-500'
                  }`}
                >
                  <p className="text-[18px] font-bold">No</p>
                  <p
                    className={`text-[13px] mt-1 ${
                      w.isOwner === false ? 'text-gray-300' : 'text-gray-500'
                    }`}
                  >
                    Tenant
                  </p>
                </button>
              </div>

              {w.isOwner === true && (
                <div className="p-4 sm:p-5 rounded-[20px] bg-gray-50 border border-gray-300 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[15px] font-semibold text-gray-900">Electricity Bill</p>
                    <span className="text-[12.5px] font-medium text-gray-500">Required</span>
                  </div>

                  {w.billFileName && w.electricityBillToken ? (
                    <div className="p-3.5 rounded-[14px] bg-white border border-gray-900 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-gray-900 truncate inline-flex items-center gap-2">
                          <FileIcon size={17} /> {w.billFileName}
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
                          className="text-[13px] font-semibold text-gray-600 underline shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                      {w.billPrivacyNote && (
                        <p className="text-[11.5px] text-gray-500">{w.billPrivacyNote}</p>
                      )}
                    </div>
                  ) : (
                    <label className="block w-full p-4 rounded-[14px] border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-gray-900">
                      <input
                        type="file"
                        accept=".pdf,image/jpeg,image/png,image/webp"
                        disabled={uploadingBill}
                        onChange={handleBillFile}
                        className="hidden"
                      />
                      <span className="text-[14px] font-semibold text-gray-900">
                        {uploadingBill ? 'Uploading electricity bill…' : '↑ Upload Electricity Bill (PDF / Image, max 5 MB)'}
                      </span>
                    </label>
                  )}
                  {uploadError && w.step === 1 && (
                    <p className="text-[12.5px] font-semibold text-gray-900">{uploadError}</p>
                  )}
                </div>
              )}

              {w.isOwner === false && (
                <p className="text-[14px] font-medium text-gray-600">
                  No bill needed — you can post directly.
                </p>
              )}
            </div>
          )}

          {w.step === 2 && (
            <div className="space-y-5">
              <div className="p-4 sm:p-5 rounded-[22px] bg-gray-50 border border-gray-300 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[15.5px] font-bold text-gray-900 flex items-center gap-2">
                      <CameraIcon size={17} /> Room Photos ({w.photos.length}/4) *
                    </p>
                    <p className="text-[13px] text-gray-500 mt-0.5">
                      Shown hovering to visitors &amp; identically to everyone.
                    </p>
                  </div>
                  <span className="text-[11.5px] font-semibold px-3 py-1 rounded-full bg-gray-900 text-white shrink-0">
                    By {w.isOwner ? 'Owner' : 'Tenant'}
                  </span>
                </div>

                <label className="block w-full p-4 rounded-[16px] border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-gray-900">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingPhotos || w.photos.length >= 4}
                    onChange={handleRoomPhotos}
                    className="hidden"
                  />
                  <span className="text-[14px] font-semibold text-gray-900 inline-flex items-center gap-2">
                    <CameraIcon size={17} /> {uploadingPhotos ? 'Uploading room photos…' : 'Upload Room Photos (1–4 images, max 5 MB each)'}
                  </span>
                </label>

                {uploadError && w.step === 2 && (
                  <p className="text-[12.5px] font-semibold text-gray-900">{uploadError}</p>
                )}

                {w.photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {w.photos.map((ph, idx) => (
                      <div
                        key={ph.id}
                        className={`rounded-[14px] bg-white border overflow-hidden ${
                          idx === 0 ? 'border-gray-900' : 'border-gray-200'
                        }`}
                      >
                        <div className="w-full h-[84px] bg-gray-200 relative overflow-hidden">
                          <RoomPhotoVisual photo={ph} />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 px-2 py-[1px] rounded-full bg-gray-900 text-white text-[10px] font-bold">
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
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-gray-900/85 text-white flex items-center justify-center"
                          >
                            <CloseIcon size={12} />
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
                <p className="text-[15px] font-semibold text-gray-900 mb-2.5">Property Category</p>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Rooms', 'Flat', 'PG'].map((cat) => (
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
                              : '1 RK',
                        }))
                      }
                      className={`h-11 rounded-[14px] text-[14px] font-semibold border ${
                        w.category === cat
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-gray-900 mb-2.5">Locality in {city}</p>
                <input
                  type="text"
                  value={w.locality}
                  onChange={(e) => setListWizard((prev) => ({ ...prev, locality: e.target.value }))}
                  placeholder="e.g. Sadar Bazar"
                  className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px] font-medium text-gray-900 focus:border-gray-900 focus:outline-none mb-2.5"
                />
                {popularAreas.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {popularAreas.map((a) => (
                      <button
                        key={a.name}
                        type="button"
                        onClick={() => setListWizard((prev) => ({ ...prev, locality: a.name }))}
                        className={`h-9 px-4 rounded-full text-[13px] font-medium border ${
                          w.locality === a.name
                            ? 'bg-gray-900 text-white border-gray-900'
                            : 'bg-gray-50 text-gray-700 border-gray-200'
                        }`}
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[15px] font-semibold text-gray-900 mb-2">
                  Property Title
                </label>
                <input
                  type="text"
                  value={w.title}
                  onChange={(e) => setListWizard((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder={`e.g. ${w.locality} Bright ${w.roomType}`}
                  className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          {w.step === 3 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[15.5px] font-semibold text-gray-900">
                    People Vacancy Available
                  </label>
                  <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[13px] font-semibold">
                    {formatVacancy(w.vacancy)}
                  </span>
                </div>
                <p className="text-[13px] text-gray-500 mb-3">
                  How many people can move into this room right now?
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {[1, 2, 3, 4, 5, 6].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, vacancy: cnt }))}
                      className={`h-11 rounded-[14px] text-[14.5px] font-semibold border transition-all active:scale-95 ${
                        Number(w.vacancy) === cnt
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-gray-50 text-gray-800 border-gray-200 hover:border-gray-500'
                      }`}
                    >
                      {cnt === 6 ? '6+' : cnt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[15.5px] font-semibold text-gray-900">Monthly Rent</label>
                  <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-[13px] font-semibold">
                    {formatINR(w.price)}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min="2500"
                  max="15000"
                  step="200"
                  value={w.price}
                  onChange={(e) =>
                    setListWizard((prev) => ({ ...prev, price: Number(e.target.value) }))
                  }
                  className="gray-slider"
                />
              </div>

              <div>
                <p className="text-[15px] font-semibold text-gray-900 mb-2">Sharing / BHK Config</p>
                <div className="flex flex-wrap gap-2">
                  {roomTypeOpts.map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, roomType: rt }))}
                      className={`px-4 py-2 rounded-full text-[13.5px] font-medium border ${
                        w.roomType === rt
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      {rt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-gray-900 mb-2">Preferred For</p>
                <div className="flex flex-wrap gap-2">
                  {['Boys', 'Girls', 'Co-living', 'Family'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, gender: g }))}
                      className={`px-4 py-2 rounded-full text-[13.5px] font-medium border ${
                        w.gender === g
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[15px] font-semibold text-gray-900 mb-2">Amenities</p>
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
                        className={`px-4 py-2 rounded-full text-[13.5px] font-medium border ${
                          active
                            ? 'bg-gray-900 text-white border-gray-900'
                            : 'bg-gray-50 text-gray-700 border-gray-200'
                        }`}
                      >
                        {am}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {w.step === 4 && (
            <div className="space-y-4">
              <div className="p-4 rounded-[18px] bg-gray-50 border border-gray-200">
                <p className="text-[15px] font-bold text-gray-900">
                  {w.isOwner ? '✓ Verified Owner Post' : '✓ Direct Tenant Post'}
                </p>
                <p className="text-[13px] text-gray-500 mt-0.5">
                  {w.photos.length} shared room photos · {formatVacancy(w.vacancy)} · Hovering card preview below
                </p>
              </div>
              <div className="float-banner max-w-[440px] mx-auto">
                <RichHorizontalCard
                  isPreview={true}
                  showFurnishing={true}
                  item={{
                    id: 'preview-card',
                    title: w.title.trim() || `${w.locality} ${w.roomType} Stay`,
                    category: w.category,
                    roomType: w.roomType,
                    locality: w.locality,
                    price: w.price,
                    vacancy: w.vacancy,
                    gender: w.gender,
                    furnishing: w.furnishing,
                    distance: 1.0,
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
            </div>
          )}
        </div>

        {/* Wizard Footer */}
        <div className="px-5 py-4 border-t border-gray-200 bg-white flex items-center gap-3">
          {w.step > 1 && (
            <button
              type="button"
              onClick={() => setListWizard((prev) => ({ ...prev, step: prev.step - 1 }))}
              className="h-12 px-6 rounded-full border border-gray-300 text-[14.5px] font-semibold text-gray-800 hover:bg-gray-50"
            >
              Back
            </button>
          )}
          {w.step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className={`flex-1 h-12 rounded-full text-[15px] font-semibold active:scale-[0.99] transition-all ${
                w.step === 1 && !canProceedStep1
                  ? 'bg-gray-300 text-gray-600'
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={publishRoomListing}
              className="flex-1 h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.99]"
            >
              Publish Room
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
