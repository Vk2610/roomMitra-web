import { LocateFixed, MapPin, X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import { ErrorState, SkeletonList } from '../../../components/ui/skeleton';
import React, { useState } from 'react';
import { reverseGeocodeCity } from '../../../lib/geo';
import { useAppState } from '../../../store/AppStateContext';

export function CityPickerModal() {
  const {
    city,
    setCity,
    supportedCities,
    citiesLoading,
    citiesHasLoaded,
    citiesError,
    refreshSupportedCities,
    activeModal,
    setActiveModal,
    showToast,
  } = useAppState();
  const [locating, setLocating] = useState(false);

  if (activeModal !== 'city') return null;
  const isInitialLoading = Boolean(
    citiesLoading && !citiesHasLoaded && (!supportedCities || supportedCities.length === 0)
  );

  const handleUseGpsCity = () => {
    if (!navigator.geolocation) {
      showToast('Location unavailable — pick a city below');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const detected = await reverseGeocodeCity(
            pos.coords.latitude,
            pos.coords.longitude,
            supportedCities
          );
          setCity(detected);
          setActiveModal(null);
          showToast(`Using location: ${detected}`);
        } catch {
          const fallback = supportedCities?.[0]?.name || 'Satara';
          setCity(fallback);
          setActiveModal(null);
          showToast(`Using location: ${fallback}`);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        showToast('Location permission denied — pick a city below');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  return (
    <ModalFrame
      label="City Picker"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[60]"
    >
      <div className="dialog-body CityPickerModal">
        <div className="hidden mb-1 sm:hidden" />
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-[#1c2423]">Select City</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] text-[#1c2423] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <button
          type="button"
          disabled={locating}
          onClick={handleUseGpsCity}
          className="w-full flex items-center gap-2 py-3 text-brand text-left text-[14px] font-semibold text-[#1c2423] hover:border-brand disabled:opacity-60"
        >
          <LocateFixed size={16} />{' '}
          {locating ? 'Detecting current location…' : 'Use Current Location'}
        </button>
        <div className="space-y-2.5" aria-busy={isInitialLoading || undefined}>
          {isInitialLoading ? (
            <SkeletonList variant="city-row" count={4} />
          ) : citiesError && (!supportedCities || supportedCities.length === 0) ? (
            <ErrorState
              compact
              title="Could not load cities"
              message={citiesError}
              onRetry={refreshSupportedCities}
            />
          ) : supportedCities && supportedCities.length > 0 ? (
            supportedCities.map((c) => {
              const active = city === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setCity(c.name);
                    setActiveModal(null);
                    showToast(`City switched to ${c.name}`);
                  }}
                  className={`w-full p-4 rounded-lg border flex items-center justify-between transition-all ${
                    active
                      ? 'bg-brand text-white border-brand'
                      : 'bg-[#f7f8f8] text-[#1c2423] border-[#e3e6e5] hover:border-gray-400'
                  }`}
                >
                  <span className="text-[15px] font-semibold inline-flex items-center gap-2">
                    <MapPin size={16} strokeWidth={2} /> {c.name}
                  </span>
                  <span className={`text-[13px] ${active ? 'text-gray-300' : 'text-[#606866]'}`}>
                    {c.note}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="py-4 text-[13.5px] text-[#606866] text-center">
              No additional cities available right now.
            </p>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}
