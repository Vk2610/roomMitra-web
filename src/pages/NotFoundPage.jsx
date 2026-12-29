import { ArrowLeft, ChevronRight, House, Map, Search, Utensils } from 'lucide-react';
import React from 'react';
import { useAppState } from '../store/AppStateContext';

export function NotFoundPage() {
  const { locationLabel, city, popularAreas, navigateTo, navigateBack, executeSearch } =
    useAppState();
  const displayArea = locationLabel || city || 'your area';
  const attemptedPath =
    typeof window !== 'undefined' && window.location.pathname !== '/'
      ? window.location.pathname
      : '/unknown-page';

  return (
    <div className="workspace">
      <div className="market-width missing-page">
        <div className="text-sm font-semibold text-brand">404 · Page Not Found</div>
        <p className="break-all text-sm text-[#606866]">
          Path: <strong>{attemptedPath}</strong>
          {displayArea ? ` · ${displayArea}` : ''}
        </p>
        <div className="space-y-2.5">
          <h1 className="text-3xl font-bold tracking-tight">This room or page doesn’t exist.</h1>
          <p className="text-[15px] sm:text-[17px] text-[#525c59] leading-relaxed max-w-[540px] mx-auto lg:mx-0">
            The link you opened may have moved, expired, or been mistyped. Let’s take you back to
            rooms, PGs, and mess listings near {displayArea}.
          </p>
        </div>
        {/* Primary Recovery Actions */}
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigateTo('landing')}
            className="h-12 px-6 rounded-lg bg-brand text-white text-[15px] font-semibold inline-flex items-center gap-2 hover:bg-brand-hover active:scale-95 transition-all"
          >
            <House size={17} />
            <span>Go to Start Page</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="h-12 px-6 rounded-lg bg-white border-2 border-brand text-[#1c2423] text-[15px] font-semibold inline-flex items-center gap-2 hover:bg-[#f7f8f8] active:scale-95 transition-all"
          >
            <span>Browse Rooms</span>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            onClick={() => navigateTo('mess')}
            className="h-12 px-5 rounded-lg bg-white border border-[#c6cfcb] text-gray-800 text-[14px] font-semibold inline-flex items-center gap-1.5 hover:border-brand active:scale-95 transition-all"
          >
            <Utensils size={16} />
            <span>Mess &amp; Tiffin</span>
          </button>
          <button
            type="button"
            onClick={navigateBack}
            className="h-12 px-5 rounded-lg bg-[#f1f4f3] border border-[#c6cfcb] text-gray-800 text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#e9eeec] active:scale-95 transition-all"
          >
            <ArrowLeft size={16} />
            <span>Go Back</span>
          </button>
        </div>
        {/* Quick Area Shortcuts */}
        <div className="pt-3">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#606866] mb-2.5">
            Quick Destinations
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
            {(popularAreas || []).slice(0, 3).map((area) => (
              <button
                key={area.name}
                type="button"
                onClick={() => executeSearch(area.name)}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-[#c6cfcb] text-[13px] font-medium text-gray-800 hover:border-brand inline-flex items-center gap-1.5"
              >
                <Search size={16} /> {area.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigateTo('search')}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#c6cfcb] text-[13px] font-medium text-gray-800 hover:border-brand inline-flex items-center gap-1.5"
            >
              <Search size={16} /> Search Areas
            </button>
            <button
              type="button"
              onClick={() => navigateTo('map')}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#c6cfcb] text-[13px] font-medium text-gray-800 hover:border-brand inline-flex items-center gap-1.5"
            >
              <Map size={16} /> Open Map
            </button>
          </div>
        </div>
      </div>
      <footer className="border-t border-[#e3e6e5] bg-white py-5 px-4 text-center">
        <p className="text-[13px] font-semibold text-[#525c59]">
          RoomMitra • {city ? `${city} · ` : ''}We provide platforms, not any accommodation
        </p>
      </footer>
    </div>
  );
}
