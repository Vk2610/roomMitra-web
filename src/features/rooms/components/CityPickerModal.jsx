import { LocateFixed, MapPin, X } from 'lucide-react';
import React, { useState } from 'react';
import { AddressAutocomplete } from '../../../components/geo/AddressAutocomplete';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import { ErrorState, SkeletonList } from '../../../components/ui/skeleton';
import { useAppState } from '../../../store/AppStateContext';

export function CityPickerModal() {
  const {
    activeLocation,
    locationLabel,
    city,
    setCity,
    selectPlaceSuggestion,
    detectCurrentLocation,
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

  const handleUseGpsLocation = async () => {
    setLocating(true);
    try {
      const loc = await detectCurrentLocation();
      setActiveModal(null);
      showToast(`Using location: ${loc.label}`);
    } catch {
      showToast('Location permission denied — search your area below');
    } finally {
      setLocating(false);
    }
  };

  return (
    <ModalFrame
      label="Location Picker"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[60]"
    >
      <div className="dialog-body CityPickerModal">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[19px] font-bold text-[#1c2423]">Change Location</h3>
            {locationLabel && (
              <p className="text-[12.5px] text-[#606866] mt-0.5">Current: {locationLabel}</p>
            )}
          </div>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] text-[#1c2423] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <AddressAutocomplete
          nearLat={activeLocation?.lat ?? null}
          nearLng={activeLocation?.lng ?? null}
          placeholder="Search area, college, or city (e.g. Pimpri-Chinchwad, Wakad)…"
          onSelect={(place) => {
            selectPlaceSuggestion(place);
            setActiveModal(null);
            showToast(`Location switched to ${place.title}`);
          }}
          onUseCurrentLocation={handleUseGpsLocation}
          locating={locating}
        />

        <button
          type="button"
          disabled={locating}
          onClick={handleUseGpsLocation}
          className="w-full flex items-center gap-2 py-2.5 text-brand text-left text-[14px] font-semibold hover:opacity-80 disabled:opacity-60"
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
              const active = city && city.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={async () => {
                    await setCity(c.name);
                    setActiveModal(null);
                    showToast(`Location switched to ${c.name}`);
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
              Search any Indian area above to explore nearby listings.
            </p>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}
