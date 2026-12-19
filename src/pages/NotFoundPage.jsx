import React from 'react';
import { useAppState } from '../store/AppStateContext';
import { AnimatedLogoSlot } from '../components/ui/RoomVisual';
import {
  ArrowLeftIcon,
  ChevronRightIcon,
  HomeIcon,
  MealsIcon,
  PinIcon,
  SearchIcon,
} from '../components/ui/Icons';

export function NotFoundPage() {
  const { city, navigateTo, navigateBack, executeSearch } = useAppState();
  const attemptedPath =
    typeof window !== 'undefined' && window.location.pathname !== '/'
      ? window.location.pathname
      : '/unknown-page';

  return (
    <div className="bg-white min-h-[calc(100vh-70px)] w-full flex flex-col justify-between">
      {/* Shaded Diagonal Header Band */}
      <section className="d2-header-bulge pt-8 pb-12 sm:pt-12 sm:pb-16 flex-1 flex items-center">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-12">
          <div className="max-w-[960px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Grayscale 404 Architectural Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="float-banner w-full max-w-[360px] rounded-[28px] bg-white border border-gray-300 p-6 shadow-[0_20px_48px_-16px_rgba(24,24,27,0.18)] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AnimatedLogoSlot size="sm" />
                    <span className="text-[14px] font-bold text-gray-900">RoomMitra</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-gray-900 text-white text-[11px] font-bold">
                    Error 404
                  </span>
                </div>

                {/* Custom Grayscale SVG Missing Room / Door Schematic */}
                <div className="w-full h-[180px] rounded-[20px] bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                  <svg viewBox="0 0 260 170" className="w-full h-full block" aria-hidden="true">
                    <rect width="260" height="170" fill="#F4F4F5" />
                    <path d="M24 148 H236" stroke="#D4D4D8" strokeWidth="3" strokeLinecap="round" />
                    <path
                      d="M54 60 L130 16 L206 60"
                      fill="none"
                      stroke="#18181B"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="66"
                      y="62"
                      width="128"
                      height="86"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#18181B"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <rect
                      x="114"
                      y="102"
                      width="32"
                      height="46"
                      rx="4"
                      fill="#E4E4E7"
                      stroke="#52525B"
                      strokeWidth="2.5"
                    />
                    <circle cx="140" cy="125" r="2.6" fill="#18181B" />
                    <rect x="74" y="71" width="112" height="24" rx="12" fill="#18181B" />
                    <text
                      x="130"
                      y="83"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize="11"
                      fontWeight="800"
                      letterSpacing="0.6"
                      fontFamily="Inter, system-ui, sans-serif"
                    >
                      404 · EMPTY
                    </text>
                  </svg>
                </div>

                <div className="p-3 rounded-[14px] bg-gray-50 border border-gray-200 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-gray-500 truncate">
                    Path: <strong className="text-gray-900">{attemptedPath}</strong>
                  </span>
                  <span className="text-[11px] font-semibold text-gray-600 shrink-0">
                    {city}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Headline, Recovery Actions & Shortcuts */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-gray-300 text-[12.5px] font-semibold text-gray-800">
                <span className="w-2 h-2 rounded-full bg-gray-900" />
                404 · Page Not Found
              </div>

              <div className="space-y-2.5">
                <h1 className="text-[32px] sm:text-[42px] font-extrabold text-gray-900 tracking-tight leading-[1.1]">
                  This room or page doesn’t exist.
                </h1>
                <p className="text-[15px] sm:text-[16.5px] text-gray-600 leading-relaxed max-w-[540px] mx-auto lg:mx-0">
                  The link you opened may have moved, expired, or been mistyped. Let’s take you back
                  to verified rooms, PGs, and mess listings in {city}.
                </p>
              </div>

              {/* Primary Recovery Actions */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigateTo('landing')}
                  className="h-12 px-6 rounded-full bg-gray-900 text-white text-[14.5px] font-semibold inline-flex items-center gap-2 hover:bg-gray-800 active:scale-95 transition-all"
                >
                  <HomeIcon size={17} />
                  <span>Go to Start Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="h-12 px-6 rounded-full bg-white border-2 border-gray-900 text-gray-900 text-[14.5px] font-semibold inline-flex items-center gap-2 hover:bg-gray-50 active:scale-95 transition-all"
                >
                  <span>Browse Rooms</span>
                  <ChevronRightIcon size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('mess')}
                  className="h-12 px-5 rounded-full bg-white border border-gray-300 text-gray-800 text-[14px] font-semibold inline-flex items-center gap-1.5 hover:border-gray-900 active:scale-95 transition-all"
                >
                  <MealsIcon size={16} />
                  <span>Mess &amp; Tiffin</span>
                </button>

                <button
                  type="button"
                  onClick={navigateBack}
                  className="h-12 px-5 rounded-full bg-gray-100 border border-gray-300 text-gray-800 text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-gray-200 active:scale-95 transition-all"
                >
                  <ArrowLeftIcon size={16} />
                  <span>Go Back</span>
                </button>
              </div>

              {/* Quick Area Shortcuts */}
              <div className="pt-3">
                <p className="text-[12px] font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                  Quick Destinations in {city}
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  {['Sadar Bazar', 'Powai Naka', 'YCIS College'].map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => executeSearch(area)}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-gray-300 text-[12.5px] font-medium text-gray-800 hover:border-gray-900 inline-flex items-center gap-1.5"
                    >
                      <SearchIcon size={13} /> {area}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => navigateTo('map')}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-gray-300 text-[12.5px] font-medium text-gray-800 hover:border-gray-900 inline-flex items-center gap-1.5"
                  >
                    <PinIcon size={13} /> Open Map
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white py-5 px-4 text-center">
        <p className="text-[13px] font-semibold text-gray-600">
          RoomMitra • {city}, Maharashtra • We provide platforms, not any accommodation
        </p>
      </footer>
    </div>
  );
}
