import { Camera, Check, FileText, MapPin, Upload, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { createFreshListWizard, useAppState } from '../../store/AppStateContext';
import { FILTER_AMENITIES } from '../../lib/constants';
import * as uploads from '../../lib/uploadClient';
import { formatINR, formatVacancy } from '../../lib/formatters';
import { forwardGeocodeLocation, reverseGeocodeLocation, searchOsmPlaces } from '../../lib/geo';
import { OsmPinPicker } from '../../components/maps/OsmMapView';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { Skeleton } from '../../components/ui/skeleton';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
export function ListRoomPage() {
  const {
    city,
    user,
    popularAreas,
    areasLoading,
    areasHasLoaded,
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
  const [localitySuggestions, setLocalitySuggestions] = useState([]);
  const [showLocalityMenu, setShowLocalityMenu] = useState(false);
  const [geocodingStep2, setGeocodingStep2] = useState(false);
  const geocodedLocalityRef = useRef('');
  const w = listWizard;

  useEffect(() => {
    if (w.step !== 2) {
      setShowLocalityMenu(false);
      return;
    }
    const clean = (w.locality || '').trim();
    if (clean.length < 3) {
      setLocalitySuggestions([]);
      return;
    }
    const cacheKey = `${city}:${clean}`;
    if (geocodedLocalityRef.current === cacheKey) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await searchOsmPlaces(clean, {
          city,
          limit: 5,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setLocalitySuggestions(results);
        }
      } catch {
        if (!controller.signal.aborted) {
          setLocalitySuggestions([]);
        }
      }
    }, 380);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [w.step, w.locality, city]);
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
  const handleNext = async () => {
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
      const cleanLocality = (w.locality || '').trim();
      const cacheKey = `${city}:${cleanLocality}`;
      if (cleanLocality && geocodedLocalityRef.current !== cacheKey) {
        setGeocodingStep2(true);
        try {
          const coords = await forwardGeocodeLocation(cleanLocality, city);
          geocodedLocalityRef.current = cacheKey;
          setListWizard((prev) => ({
            ...prev,
            approxLat: coords.lat,
            approxLng: coords.lng,
            step: 3,
          }));
          return;
        } finally {
          setGeocodingStep2(false);
        }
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
          <span className="text-sm text-[#525c59]">{city}</span>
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
                    <label className="block w-full p-4 rounded-lg border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-brand">
                      <input
                        type="file"
                        accept=".pdf,image/jpeg,image/png"
                        disabled={uploadingBill}
                        onChange={handleBillFile}
                        className="hidden"
                      />
                      <span className="text-[14px] font-semibold text-[#1c2423]">
                        {uploadingBill
                          ? 'Uploading electricity bill…'
                          : <><Upload size={16} /> Upload Electricity Bill (PDF / Image, max 5 MB)</>}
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
                <label className="block w-full p-4 rounded-lg border-2 border-dashed border-gray-400 bg-white text-center cursor-pointer hover:border-brand">
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    multiple
                    disabled={uploadingPhotos || w.photos.length >= 4}
                    onChange={handleRoomPhotos}
                    className="hidden"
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
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2.5">Property Category</p>
                <div className="grid grid-cols-3 gap-2">
                  {['Rooms', 'Flat', 'PG'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setListWizard((prev) => ({
                          ...prev,
                          category: cat,
                          roomType:
                            cat === 'Flat' ? '1 BHK' : cat === 'PG' ? 'Double Sharing' : '1 RK',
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
                  Locality in {city}
                </p>
                <div className="relative mb-2.5">
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={showLocalityMenu && localitySuggestions.length > 0}
                    aria-controls="list-room-locality-listbox"
                    aria-autocomplete="list"
                    value={w.locality}
                    onFocus={() => setShowLocalityMenu(true)}
                    onBlur={() => {
                      setTimeout(() => setShowLocalityMenu(false), 120);
                    }}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setListWizard((prev) => ({ ...prev, locality: nextVal }));
                      setShowLocalityMenu(true);
                    }}
                    placeholder="e.g. Sadar Bazar"
                    autoComplete="off"
                    className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] font-medium text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                  {showLocalityMenu &&
                    (() => {
                      const cleanTerm = (w.locality || '').trim().toLowerCase();
                      const matchingAreas =
                        cleanTerm.length >= 2
                          ? (popularAreas || []).filter((a) =>
                              a.name.toLowerCase().includes(cleanTerm)
                            )
                          : [];
                      const areaKeys = new Set(matchingAreas.map((a) => a.name.toLowerCase()));
                      const filteredOsm = localitySuggestions.filter(
                        (s) => !areaKeys.has(s.name.toLowerCase())
                      );
                      if (matchingAreas.length === 0 && filteredOsm.length === 0) return null;
                      return (
                        <ul
                          id="list-room-locality-listbox"
                          role="listbox"
                          aria-label={`Localities in ${city}`}
                          className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 bg-white border border-[#d5dbd8] rounded-lg shadow-md max-h-60 overflow-y-auto py-1"
                        >
                          {matchingAreas.map((area) => (
                            <li key={`area-${area.name}`} role="presentation">
                              <button
                                type="button"
                                role="option"
                                aria-selected={w.locality === area.name}
                                onMouseDown={async (e) => {
                                  e.preventDefault();
                                  setShowLocalityMenu(false);
                                  setListWizard((prev) => ({
                                    ...prev,
                                    locality: area.name,
                                    exactAddress: prev.exactAddress.trim()
                                      ? prev.exactAddress
                                      : `${area.name}, ${city}`,
                                  }));
                                  const coords = await forwardGeocodeLocation(area.name, city);
                                  geocodedLocalityRef.current = `${city}:${area.name}`;
                                  setListWizard((prev) => ({
                                    ...prev,
                                    approxLat: coords.lat,
                                    approxLng: coords.lng,
                                  }));
                                }}
                                className="w-full px-3.5 py-2.5 text-left hover:bg-[#f3f6f4] flex items-start gap-2.5"
                              >
                                <MapPin size={15} className="text-brand mt-0.5 shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[13.5px] font-semibold text-[#1c2423] truncate">
                                    {area.name}
                                  </p>
                                  <p className="text-[12px] text-[#606866] truncate">
                                    {area.subtitle || `Popular area in ${city}`}
                                  </p>
                                </div>
                              </button>
                            </li>
                          ))}
                          {filteredOsm.map((item) => (
                            <li key={`${item.name}-${item.lat}-${item.lng}`} role="presentation">
                              <button
                                type="button"
                                role="option"
                                aria-selected={w.locality === item.name}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  geocodedLocalityRef.current = `${city}:${item.name}`;
                                  setListWizard((prev) => ({
                                    ...prev,
                                    locality: item.name,
                                    approxLat: item.lat,
                                    approxLng: item.lng,
                                    exactAddress: prev.exactAddress.trim()
                                      ? prev.exactAddress
                                      : `${item.name}, ${city}`,
                                  }));
                                  setShowLocalityMenu(false);
                                }}
                                className="w-full px-3.5 py-2.5 text-left hover:bg-[#f3f6f4] flex items-start gap-2.5"
                              >
                                <MapPin size={15} className="text-[#606866] mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-[13.5px] font-semibold text-[#1c2423] truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[12px] text-[#606866] truncate">
                                    {item.subtitle}
                                  </p>
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      );
                    })()}
                </div>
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
                        onClick={async () => {
                          setListWizard((prev) => ({ ...prev, locality: a.name }));
                          const coords = await forwardGeocodeLocation(a.name, city);
                          geocodedLocalityRef.current = `${city}:${a.name}`;
                          setListWizard((prev) => ({
                            ...prev,
                            approxLat: coords.lat,
                            approxLng: coords.lng,
                          }));
                        }}
                        className={`h-9 px-4 rounded-lg text-[13px] font-medium border ${
                          w.locality === a.name
                            ? 'bg-brand text-white border-brand'
                            : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
                        }`}
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#1c2423]">
                      Approximate Map Pin
                    </p>
                    <p className="text-[12px] text-[#606866]">
                      Drag pin or tap map to adjust area
                    </p>
                  </div>
                  <OsmPinPicker
                    lat={w.approxLat}
                    lng={w.approxLng}
                    city={city}
                    onPinDragEnd={async ({ lat, lng }) => {
                      setListWizard((prev) => ({
                        ...prev,
                        approxLat: lat,
                        approxLng: lng,
                      }));
                      const rev = await reverseGeocodeLocation(lat, lng, city);
                      if (rev.locality) {
                        geocodedLocalityRef.current = `${city}:${rev.locality}`;
                        setListWizard((prev) => ({
                          ...prev,
                          locality: rev.locality,
                          exactAddress: prev.exactAddress.trim()
                            ? prev.exactAddress
                            : `${rev.locality}, ${city}`,
                        }));
                      }
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[15px] font-semibold text-[#1c2423] mb-2">
                  Property Title
                </label>
                <input
                  type="text"
                  value={w.title}
                  onChange={(e) => setListWizard((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder={`e.g. ${w.locality} Bright ${w.roomType}`}
                  className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:border-brand focus:outline-none"
                />
              </div>
            </div>
          )}
          {w.step === 3 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[16px] font-semibold text-[#1c2423]">
                    People Vacancy Available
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
                      onClick={() => setListWizard((prev) => ({ ...prev, vacancy: cnt }))}
                      className={`h-11 rounded-lg text-[15px] font-semibold border transition-all active:scale-95 ${
                        Number(w.vacancy) === cnt
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#f7f8f8] text-gray-800 border-[#e3e6e5] hover:border-gray-500'
                      }`}
                    >
                      {cnt === 6 ? '6+' : cnt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[16px] font-semibold text-[#1c2423]">Monthly Rent</label>
                  <span className="px-3 py-1 rounded-lg bg-brand text-white text-[13px] font-semibold">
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
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2">
                  Sharing / BHK Config
                </p>
                <div className="flex flex-wrap gap-2">
                  {roomTypeOpts.map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setListWizard((prev) => ({ ...prev, roomType: rt }))}
                      className={`px-4 py-2 rounded-lg text-[14px] font-medium border ${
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
                <p className="text-[15px] font-semibold text-[#1c2423] mb-2">Preferred For</p>
                <div className="flex flex-wrap gap-2">
                  {['Boys', 'Girls', 'Co-living', 'Family'].map((g) => (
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
            </div>
          )}
          {w.step === 4 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-[15px] font-bold text-[#1c2423]">
                  <Check size={16} /> {w.isOwner ? 'Verified Owner Post' : 'Direct Tenant Post'}
                </p>
                <p className="text-[13px] text-[#606866] mt-0.5">
                  {w.photos.length} shared room photos · {formatVacancy(w.vacancy)} · Hovering card
                  preview below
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
              disabled={geocodingStep2}
              onClick={handleNext}
              className={`flex-1 h-12 rounded-lg text-[15px] font-semibold active:scale-[0.99] transition-all ${
                w.step === 1 && !canProceedStep1
                  ? 'bg-gray-300 text-[#525c59]'
                  : 'bg-brand text-white hover:bg-brand-hover'
              }`}
            >
              {geocodingStep2 ? 'Locating area…' : 'Continue'}
            </button>
          ) : (
            <button
              type="button"
              onClick={publishRoomListing}
              className="flex-1 h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.99]"
            >
              Publish Room
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
