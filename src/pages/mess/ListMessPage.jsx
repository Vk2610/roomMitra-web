import { Camera, Check, X } from 'lucide-react';
import React, { useState } from 'react';
import { createFreshMessWizard, useAppState } from '../../store/AppStateContext';
import { MESS_TIMING_PRESETS } from '../../lib/constants';
import * as uploads from '../../lib/uploadClient';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { Skeleton } from '../../components/ui/skeleton';
export function ListMessPage() {
  const {
    city,
    user,
    popularAreas,
    areasLoading,
    areasHasLoaded,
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
      <div className="workspace publish-success">
        <div className="max-w-md w-full space-y-6">
          <div className="text-brand">
            <Check size={24} />
          </div>
          <h1 className="text-[24px] font-bold text-[#1c2423] tracking-tight">Mess Published</h1>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setMessWizard(createFreshMessWizard());
                navigateTo('mess', { replace: true });
              }}
              className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.98]"
            >
              Go Back to Mess
            </button>
            <button
              type="button"
              onClick={() => {
                setMessWizard(createFreshMessWizard());
                navigateTo('home', { replace: true });
              }}
              className="w-full h-12 rounded-lg bg-white border border-brand text-[#1c2423] text-[15px] font-semibold active:scale-[0.98]"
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
              <h1 className="text-[20px] font-bold text-[#1c2423] leading-none">Post a Mess</h1>
              <p className="text-[13px] text-[#606866] mt-1">
                Mess Owners Only — direct post on RoomMitra
              </p>
            </div>
          </div>
          <span className="text-sm text-[#525c59]">{city}</span>
        </div>
        <nav className="editor-nav mess-index" aria-label="Form sections">
          <a href="#mess-details">Mess details</a>
          <a href="#mess-timings">Menu &amp; timings</a>
          <a href="#mess-rates">Rates &amp; meal photos</a>
        </nav>
        <div className="editor-body mess-editor">
          <div className="line-tabs">
            <button
              type="button"
              onClick={() => navigateTo('list-room')}
              className="h-10 rounded-lg text-gray-700 hover:text-[#1c2423] text-[14px] font-semibold flex items-center justify-center"
            >
              List a Room
            </button>
            <div className="current">Post a Mess</div>
          </div>
          <label className="flex gap-3 items-start cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(mw.ownerConfirmed)}
              onChange={(e) =>
                setMessWizard((prev) => ({ ...prev, ownerConfirmed: e.target.checked }))
              }
              className="mt-1 w-4 h-4 accent-gray-900"
            />
            <div>
              <p className="text-[14px] font-bold text-[#1c2423]">Mess Owner Confirmation *</p>
              <p className="text-[13px] text-[#525c59]">
                I confirm that I am the owner/operator of this mess or tiffin service.
              </p>
            </div>
          </label>
          <div id="mess-details" className="field-pair">
            {' '}
            <div>
              <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
                Mess Name *
              </label>
              <input
                type="text"
                value={mw.name}
                onChange={(e) => setMessWizard((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Shivneri Gharghuti Mess"
                className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#1c2423] mb-2.5">Locality in {city}</p>
              <input
                type="text"
                value={mw.locality}
                onChange={(e) => setMessWizard((prev) => ({ ...prev, locality: e.target.value }))}
                placeholder="e.g. Sadar Bazar"
                className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none mb-2.5"
              />
              {areasLoading && !areasHasLoaded && popularAreas.length === 0 ? (
                <div className="flex flex-wrap gap-2" aria-hidden="true">
                  {[96, 112, 84, 102].map((w, idx) => (
                    <Skeleton key={idx} width={w} height={36} radius={8} />
                  ))}
                </div>
              ) : popularAreas.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {popularAreas.map((a) => (
                    <button
                      key={a.name}
                      type="button"
                      onClick={() => setMessWizard((prev) => ({ ...prev, locality: a.name }))}
                      className={`h-9 px-4 rounded-lg text-[13px] font-medium border ${
                        mw.locality === a.name
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                      }`}
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <div id="mess-timings" className="editor-group">
            {' '}
            <div>
              <p className="text-[15px] font-semibold text-[#1c2423] mb-2.5">Food Type</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {['Veg', 'Non-Veg', 'Veg & Non-Veg'].map((diet) => (
                  <button
                    key={diet}
                    type="button"
                    onClick={() => setMessWizard((prev) => ({ ...prev, diet }))}
                    className={`h-11 rounded-lg text-[14px] font-semibold border ${
                      mw.diet === diet
                        ? 'bg-brand text-white border-brand'
                        : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                    }`}
                  >
                    {diet}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
                Mess Timings
              </label>
              <input
                type="text"
                value={mw.timings}
                onChange={(e) => setMessWizard((prev) => ({ ...prev, timings: e.target.value }))}
                className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none"
              />
              <div className="flex flex-wrap gap-2 mt-2.5">
                {MESS_TIMING_PRESETS.map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setMessWizard((prev) => ({ ...prev, timings: tp }))}
                    className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium border ${
                      mw.timings === tp
                        ? 'bg-brand text-white border-brand'
                        : 'bg-[#f7f8f8] text-[#525c59] border-[#e3e6e5]'
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div id="mess-rates" className="editor-group">
            {' '}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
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
                  className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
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
                  className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-semibold text-[#1c2423] focus:border-brand focus:outline-none"
                />
              </div>
            </div>
            <div className="upload-group">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[16px] font-bold text-[#1c2423] flex items-center gap-2">
                    <Camera size={17} /> Meal Photos ({mw.photos.length}/4) *
                  </p>
                  <p className="text-[13px] text-[#606866] mt-0.5">
                    Post photos of meals/thalis available in this mess.
                  </p>
                </div>
                <span className="text-[12px] font-semibold px-3 py-1 rounded-lg bg-brand text-white shrink-0">
                  By Mess Owner
                </span>
              </div>
              <label className="block w-full p-4 rounded-lg border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-brand">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploadingPhotos || mw.photos.length >= 4}
                  onChange={handleMealPhotos}
                  className="hidden"
                />
                <span className="text-[14px] font-semibold text-[#1c2423] inline-flex items-center gap-2">
                  <Camera size={17} />{' '}
                  {uploadingPhotos
                    ? 'Uploading meal photos…'
                    : 'Upload Meal Photos (1–4 images, max 5 MB each)'}
                </span>
              </label>
              {uploadError && (
                <p role="alert" className="form-error">
                  {uploadError}
                </p>
              )}
              {mw.photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {mw.photos.map((ph, idx) => (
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
                            setMessWizard((prev) => ({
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
          </div>
          <div>
            <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
              Today’s Menu / Items Included
            </label>
            <input
              type="text"
              value={mw.menuHighlight}
              onChange={(e) =>
                setMessWizard((prev) => ({ ...prev, menuHighlight: e.target.value }))
              }
              placeholder="e.g. 3 Chapati, 2 Bhaji, Dal, Rice, Papad"
              className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
            />
          </div>
        </div>
        {/* Footer */}
        <div className="editor-footer">
          <button
            type="button"
            onClick={publishMessListing}
            className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.99]"
          >
            Post Mess Directly
          </button>
        </div>
      </div>
    </div>
  );
}
