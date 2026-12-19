import React from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { CloseIcon, PinIcon } from '../../../components/ui/Icons';

export function CityPickerModal() {
  const { city, setCity, supportedCities, activeModal, setActiveModal, showToast } = useAppState();
  if (activeModal !== 'city') return null;

  const handleUseGpsCity = () => {
    if (!navigator.geolocation) {
      showToast('Location unavailable — pick a city below');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        const fallback = supportedCities?.[0]?.name || 'Satara';
        setCity(fallback);
        setActiveModal(null);
        showToast(`Using location: ${fallback}`);
      },
      () => {
        showToast('Location permission denied — pick a city below');
      },
      { timeout: 5000 }
    );
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[60] bg-gray-900/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-[440px] max-h-[90dvh] overflow-y-auto bg-white rounded-t-[28px] sm:rounded-[26px] border border-gray-200 p-5 sm:p-6 pb-7 space-y-3.5 shadow-2xl">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-1 sm:hidden" />
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-gray-900">Select City</h3>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 text-gray-900 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <button
          type="button"
          onClick={handleUseGpsCity}
          className="w-full p-3.5 rounded-[16px] bg-gray-50 border border-gray-300 text-left text-[13.5px] font-semibold text-gray-900 hover:border-gray-900"
        >
          📍 Use Current Location
        </button>
        <div className="space-y-2.5">
          {(supportedCities || []).map((c) => {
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
                className={`w-full p-4 rounded-[16px] border flex items-center justify-between transition-all ${
                  active
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-gray-50 text-gray-900 border-gray-200 hover:border-gray-400'
                }`}
              >
                <span className="text-[15px] font-semibold inline-flex items-center gap-2">
                  <PinIcon size={16} strokeWidth={2} /> {c.name}
                </span>
                <span className={`text-[12.5px] ${active ? 'text-gray-300' : 'text-gray-500'}`}>
                  {c.note}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
