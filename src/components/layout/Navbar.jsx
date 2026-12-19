import React, { useState, useEffect } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { countActiveFilters } from '../../lib/filterEngine';
import { AnimatedLogoSlot } from '../ui/RoomVisual';
import {
  BellIcon,
  ChevronDownIcon,
  HeartIcon,
  HomeIcon,
  MealsIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  SlidersIcon,
  UserIcon,
} from '../ui/Icons';

export function Navbar() {
  const {
    activeScreen,
    city,
    user,
    savedIds,
    filters,
    unreadInboxCount,
    unreadNotifCount,
    setActiveModal,
    openAuth,
    navigateTo,
  } = useAppState();

  const [isScrolled, setIsScrolled] = useState(false);
  const filterCount = countActiveFilters(filters);
  const isMessMode = activeScreen === 'mess' || activeScreen === 'list-mess';
  const isLanding = activeScreen === 'landing';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 d2-header-top-sticky border-b border-gray-200 ${
        isScrolled ? 'is-scrolled' : ''
      }`}
    >
      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Animated Logo + City Selector */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => navigateTo('landing')}
            className="flex items-center gap-2.5 text-left active:scale-95 transition-transform shrink-0"
          >
            <AnimatedLogoSlot size="md" />
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="text-[18px] font-extrabold text-gray-900 tracking-tight leading-none">
                  RoomMitra
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-gray-300 text-[11px] font-semibold text-gray-700">
                  Web
                </span>
              </div>
              <p className="text-[12px] text-gray-500 mt-0.5">Verified local stays &amp; mess</p>
            </div>
          </button>

          <div className="h-7 w-px bg-gray-300 hidden sm:block" />

          {/* City Selector Pill */}
          <button
            type="button"
            onClick={() => setActiveModal('city')}
            className="flex items-center gap-2 text-left active:scale-95 transition-transform min-w-0"
          >
            <span className="w-9 h-9 rounded-full bg-white border border-gray-300 text-gray-900 flex items-center justify-center shrink-0">
              <PinIcon size={17} strokeWidth={2.2} />
            </span>
            <span className="flex flex-col min-w-0">
              <span className="text-[15px] font-semibold text-gray-900 leading-tight truncate">
                {city}
              </span>
              <span className="text-[12px] font-medium text-gray-600 underline inline-flex items-center gap-0.5 leading-tight whitespace-nowrap">
                Change city <ChevronDownIcon size={13} />
              </span>
            </span>
          </button>
        </div>

        {/* Right: Web Quick Actions & Account */}
        <div className="flex items-center gap-2 lg:order-3">
          {/* Desktop / Tablet Navigation Pills */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo('map')}
              className={`h-10 px-4 rounded-full text-[13.5px] font-semibold border transition-all active:scale-95 inline-flex items-center gap-1.5 whitespace-nowrap ${
                activeScreen === 'map'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-800 border-gray-300 hover:border-gray-500'
              }`}
            >
              <PinIcon size={16} strokeWidth={2.2} />
              <span>Map</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo(isMessMode ? 'list-mess' : 'list-room')}
              className={`h-10 px-4 rounded-full text-[13.5px] font-semibold border transition-all active:scale-95 inline-flex items-center gap-1.5 whitespace-nowrap ${
                activeScreen === 'list-room' || activeScreen === 'list-mess'
                  ? 'bg-gray-800 text-white border-gray-900'
                  : 'bg-gray-900 text-white border-gray-900 hover:bg-gray-800'
              }`}
            >
              <PlusIcon size={16} />
              <span>{isMessMode ? 'Post Mess' : 'List Room'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('messages')}
            aria-label="Inbox"
            className={`hidden md:flex relative w-10 h-10 rounded-full border items-center justify-center transition-transform active:scale-95 shrink-0 ${
              activeScreen === 'messages' || activeScreen === 'chat'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <SendIcon size={18} />
            {unreadInboxCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-gray-900 text-white border border-white text-[10.5px] font-bold flex items-center justify-center">
                {unreadInboxCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('notifications')}
            aria-label="Notifications"
            className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-transform active:scale-95 shrink-0 ${
              activeScreen === 'notifications'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <BellIcon size={19} />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-gray-900 text-white border border-white text-[10.5px] font-bold flex items-center justify-center">
                {unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('wishlist')}
            aria-label="Saved Wishlist"
            className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-transform active:scale-95 shrink-0 ${
              activeScreen === 'wishlist'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <HeartIcon size={19} filled={savedIds.size > 0} />
            {savedIds.size > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-gray-900 text-white border border-white text-[10.5px] font-bold flex items-center justify-center">
                {savedIds.size}
              </span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              aria-label="Profile"
              className={`hidden md:flex items-center gap-2 h-10 pl-1.5 pr-3.5 rounded-full border text-[13.5px] font-semibold transition-transform active:scale-95 shrink-0 ${
                activeScreen === 'profile'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  activeScreen === 'profile' ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'
                }`}
              >
                {user.initials || 'AS'}
              </span>
              <span className="hidden xl:inline">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuth('signin')}
              className={`h-10 px-3.5 sm:px-4 rounded-full border-2 text-[13px] sm:text-[13.5px] font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 shrink-0 ${
                activeScreen === 'auth'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-900 border-gray-900 hover:bg-gray-100'
              }`}
            >
              <UserIcon size={16} />
              <span>Sign In</span>
            </button>
          )}
        </div>

        {/* Center/Second Row on Mobile & Tablet: Rooms | Mess Switcher + Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-[540px] xl:max-w-[680px] 2xl:max-w-[780px] justify-center lg:order-2 w-full lg:w-auto basis-full lg:basis-auto">
          <div className="p-1 rounded-full bg-white/95 border border-gray-300 grid grid-cols-2 gap-1 shadow-[0_2px_6px_rgba(24,24,27,0.04)] shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`h-9 px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                !isMessMode && !isLanding
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              <HomeIcon size={16} />
              <span>Rooms</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('mess')}
              className={`h-9 px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                isMessMode ? 'bg-gray-900 text-white' : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              <MealsIcon size={16} />
              <span>Mess</span>
            </button>
          </div>

          {/* Search Bar + Filter Button */}
          <div className="flex-1 h-[46px] rounded-full bg-gray-50 border border-gray-300 pl-4 pr-1.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(24,24,27,0.04)] min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('search')}
              className="flex-1 flex items-center gap-2.5 text-left min-w-0 h-full"
            >
              <span className="text-gray-700 shrink-0">
                <SearchIcon size={18} />
              </span>
              <span className="text-[14px] font-medium text-gray-500 truncate">
                Search area, college, landmark…
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('filter')}
              aria-label="Open filters"
              className="relative w-9 h-9 rounded-full bg-white border border-gray-300 text-gray-900 flex items-center justify-center shrink-0 hover:bg-gray-100 active:scale-95"
            >
              <SlidersIcon size={17} />
              {filterCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gray-900 text-white text-[10.5px] font-bold flex items-center justify-center">
                  {filterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
