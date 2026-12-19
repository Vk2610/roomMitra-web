import React, { useState } from 'react';
import { createFreshMessWizard, useAppState } from '../../store/AppStateContext';
import { MESS_TIMING_PRESETS } from '../../lib/constants';
import * as uploads from '../../lib/uploadClient';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { CameraIcon, CheckIcon, CloseIcon } from '../../components/ui/Icons';

export function ListMessPage() {
  const {
    city,
    user,
    popularAreas,
    openAuth,
    messWizard,
    setMessWizard,
    publishMessListing,
    navigateTo,
    navigateBack,
    showToast,
  } = useAppState();

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const mw = messWizard;

  if (mw.publishedMessId) {
    return (
      <div className="bg-gray-50 min-h-[calc(100vh-70px)] py-10 px-4 flex items-center justify-center">
        <div className="w-full max-w-[460px] bg-white rounded-[28px] border border-gray-200 p-8 text-center shadow-[0_12px_32px_rgba(24,24,27,0.06)] space-y-6">
          <div className="w-20 h-20 rounded-full bg-gray-900 text-white flex items-center justify-center mx-auto shadow-[0_12px_28px_rgba(24,24,27,0.22)]">
            <CheckIcon size={38} />
          </div>
          <h1 className="text-[24px] font-bold text-gray-900 tracking-tight">Mess Published</h1>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setMessWizard(createFreshMessWizard());
                navigateTo('mess', { replace: true });
              }}
              className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.98]"
            >
              Go Back to Mess
            </button>
            <button
              type="button"
              onClick={() => {
                setMessWizard(createFreshMessWizard());
                navigateTo('home', { replace: true });
              }}
              className="w-full h-12 rounded-full bg-white border border-gray-900 text-gray-900 text-[14.5px] font-semibold active:scale-[0.98]"
            >
              Go Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleMealPhotos = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - mw.photos.length);
    if (files.length === 0) return;
    if (!user) {
      openAuth('signin');
      return;
    }
    setUploadError('');
    setUploadingPhotos(true);
    try {
      const { photos: uploaded } = await uploads.uploadMessPhotos(files);
      setMessWizard((prev) => ({
        ...prev,
        photos: [
          ...prev.photos,
          ...uploaded.map((u, i) => ({
            id: u.mediaId,
            label: (files[i]?.name || `Meal ${i + 1}`).replace(/\.[^.]+$/, '').slice(0, 22),
            url: u.imageUrl,
            uploadedBy: 'Mess Owner',
          })),
        ].slice(0, 4),
      }));
      showToast(`${uploaded.length} meal photo(s) uploaded`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Meal photo upload failed.');
    } finally {
      setUploadingPhotos(false);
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
              <h1 className="text-[20px] font-bold text-gray-900 leading-none">Post a Mess</h1>
              <p className="text-[13px] text-gray-500 mt-1">
                Mess Owners Only — direct post on RoomMitra
              </p>
            </div>
          </div>
          <span className="text-[12.5px] font-semibold px-3.5 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-200">
            {city}
          </span>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 lg:p-8 space-y-6">
          <div className="p-1 rounded-full bg-gray-100 border border-gray-200 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => navigateTo('list-room')}
              className="h-10 rounded-full text-gray-700 hover:text-gray-900 text-[13.5px] font-semibold flex items-center justify-center"
            >
              List a Room
            </button>
            <div className="h-10 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold flex items-center justify-center">
              Post a Mess
            </div>
          </div>

          <label className="p-4 rounded-[18px] bg-gray-50 border border-gray-300 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(mw.ownerConfirmed)}
              onChange={(e) =>
                setMessWizard((prev) => ({ ...prev, ownerConfirmed: e.target.checked }))
              }
              className="mt-1 w-4 h-4 accent-gray-900"
            />
            <div>
              <p className="text-[14px] font-bold text-gray-900">Mess Owner Confirmation *</p>
              <p className="text-[12.5px] text-gray-600">
                I confirm that I am the owner/operator of this mess or tiffin service.
              </p>
            </div>
          </label>

          <div>
            <label className="block text-[15px] font-semibold text-gray-900 mb-2">
              Mess Name *
            </label>
            <input
              type="text"
              value={mw.name}
              onChange={(e) => setMessWizard((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Shivneri Gharghuti Mess"
              className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <p className="text-[15px] font-semibold text-gray-900 mb-2.5">Locality in {city}</p>
            <input
              type="text"
              value={mw.locality}
              onChange={(e) => setMessWizard((prev) => ({ ...prev, locality: e.target.value }))}
              placeholder="e.g. Sadar Bazar"
              className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px] font-medium text-gray-900 focus:border-gray-900 focus:outline-none mb-2.5"
            />
            {popularAreas.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {popularAreas.map((a) => (
                  <button
                    key={a.name}
                    type="button"
                    onClick={() => setMessWizard((prev) => ({ ...prev, locality: a.name }))}
                    className={`h-9 px-4 rounded-full text-[13px] font-medium border ${
                      mw.locality === a.name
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
            <p className="text-[15px] font-semibold text-gray-900 mb-2.5">Food Type</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {['Veg', 'Non-Veg', 'Veg & Non-Veg'].map((diet) => (
                <button
                  key={diet}
                  type="button"
                  onClick={() => setMessWizard((prev) => ({ ...prev, diet }))}
                  className={`h-11 rounded-[14px] text-[13.5px] font-semibold border ${
                    mw.diet === diet
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  }`}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[15px] font-semibold text-gray-900 mb-2">
              Mess Timings
            </label>
            <input
              type="text"
              value={mw.timings}
              onChange={(e) => setMessWizard((prev) => ({ ...prev, timings: e.target.value }))}
              className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px] font-medium text-gray-900 focus:border-gray-900 focus:outline-none"
            />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {MESS_TIMING_PRESETS.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setMessWizard((prev) => ({ ...prev, timings: tp }))}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border ${
                    mw.timings === tp
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-50 text-gray-600 border-gray-200'
                  }`}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[14.5px] font-semibold text-gray-900 mb-2">
                Daily Rate (₹/meal)
              </label>
              <input
                type="number"
                min="40"
                max="400"
                value={mw.dailyRate}
                onChange={(e) =>
                  setMessWizard((prev) => ({ ...prev, dailyRate: Number(e.target.value) }))
                }
                className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 text-[15px] font-semibold text-gray-900 focus:border-gray-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[14.5px] font-semibold text-gray-900 mb-2">
                Tiffin Rate (₹/mo)
              </label>
              <input
                type="number"
                min="1200"
                max="8000"
                value={mw.tiffinRate}
                onChange={(e) =>
                  setMessWizard((prev) => ({ ...prev, tiffinRate: Number(e.target.value) }))
                }
                className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 text-[15px] font-semibold text-gray-900 focus:border-gray-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-[22px] bg-gray-50 border border-gray-300 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[15.5px] font-bold text-gray-900 flex items-center gap-2">
                  <CameraIcon size={17} /> Meal Photos ({mw.photos.length}/4) *
                </p>
                <p className="text-[13px] text-gray-500 mt-0.5">
                  Post photos of meals/thalis available in this mess.
                </p>
              </div>
              <span className="text-[11.5px] font-semibold px-3 py-1 rounded-full bg-gray-900 text-white shrink-0">
                By Mess Owner
              </span>
            </div>

            <label className="block w-full p-4 rounded-[16px] border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-gray-900">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploadingPhotos || mw.photos.length >= 4}
                onChange={handleMealPhotos}
                className="hidden"
              />
              <span className="text-[14px] font-semibold text-gray-900 inline-flex items-center gap-2">
                <CameraIcon size={17} /> {uploadingPhotos ? 'Uploading meal photos…' : 'Upload Meal Photos (1–4 images, max 5 MB each)'}
              </span>
            </label>

            {uploadError && (
              <p className="text-[12.5px] font-semibold text-gray-900">{uploadError}</p>
            )}

            {mw.photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {mw.photos.map((ph, idx) => (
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
                          setMessWizard((prev) => ({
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
            <label className="block text-[15px] font-semibold text-gray-900 mb-2">
              Today’s Menu / Items Included
            </label>
            <input
              type="text"
              value={mw.menuHighlight}
              onChange={(e) =>
                setMessWizard((prev) => ({ ...prev, menuHighlight: e.target.value }))
              }
              placeholder="e.g. 3 Chapati, 2 Bhaji, Dal, Rice, Papad"
              className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-200 bg-white">
          <button
            type="button"
            onClick={publishMessListing}
            className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.99]"
          >
            Post Mess Directly
          </button>
        </div>
      </div>
    </div>
  );
}
