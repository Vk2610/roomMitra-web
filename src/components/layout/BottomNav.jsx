import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { HomeIcon, PlusIcon, SearchIcon, SendIcon, UserIcon } from '../ui/Icons';

/**
 * Split Concave-Cutout Floating Bottom Nav (shown on mobile web viewports < md)
 * Responsive across 320px–767px screens with clear readable labels & icons.
 */
export function BottomNav() {
  const { activeScreen, unreadInboxCount, navigateTo } = useAppState();

  const showBottomNav = [
    'landing',
    'home',
    'mess',
    'results',
    'wishlist',
    'messages',
    'profile',
  ].includes(activeScreen);

  if (!showBottomNav) return null;

  const isHomeActive =
    activeScreen === 'landing' ||
    activeScreen === 'home' ||
    activeScreen === 'mess' ||
    activeScreen === 'wishlist';
  const isSearchActive = activeScreen === 'search' || activeScreen === 'results';
  const isInboxActive = activeScreen === 'messages' || activeScreen === 'chat';
  const isProfileActive = activeScreen === 'profile';

  const NavItem = ({ target, icon, label, isActive, badge = 0 }) => (
    <button
      type="button"
      onClick={() => navigateTo(target)}
      className="relative z-10 flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 transition-all active:scale-90"
    >
      <span className={`relative ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
        {icon}
        {badge > 0 && (
          <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-gray-900 text-white text-[10px] font-bold flex items-center justify-center">
            {badge}
          </span>
        )}
      </span>
      <span
        className={`text-[11px] mt-1 leading-none ${
          isActive ? 'font-bold text-gray-900' : 'font-medium text-gray-500'
        }`}
      >
        {label}
      </span>
      <span
        className={`w-4 h-[2.5px] rounded-full mt-1 ${isActive ? 'bg-gray-900' : 'bg-transparent'}`}
      />
    </button>
  );

  return (
    <nav className="split-nav-wrap md:hidden" aria-label="Mobile Bottom Navigation">
      {/* Left Concave-Cutout Wing: Home & Search */}
      <div className="split-nav-wing pl-1.5 pr-2.5 sm:pr-3">
        <svg
          className="split-nav-wing-bg"
          viewBox="0 0 138 62"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M31,1 H124 C114,14 114,48 124,61 H31 A30,30 0 0,1 31,1 Z"
            fill="#FFFFFF"
            stroke="#D4D4D8"
            strokeWidth="1.2"
          />
        </svg>
        <NavItem target="home" icon={<HomeIcon size={20} />} label="Home" isActive={isHomeActive} />
        <NavItem
          target="search"
          icon={<SearchIcon size={20} />}
          label="Search"
          isActive={isSearchActive}
        />
      </div>

      {/* Raised Center "+" List Circle */}
      <div className="split-nav-center">
        <button
          type="button"
          onClick={() => navigateTo(activeScreen === 'mess' ? 'list-mess' : 'list-room')}
          aria-label={activeScreen === 'mess' ? 'Post a mess' : 'List a room'}
          className="w-[54px] h-[54px] sm:w-[58px] sm:h-[58px] rounded-full bg-gray-900 text-white border-[2.5px] border-white shadow-[0_10px_22px_rgba(24,24,27,0.3)] flex items-center justify-center hover:bg-gray-800 active:scale-95 transition-transform"
        >
          <PlusIcon size={25} />
        </button>
        <span className="text-[11.5px] font-bold text-gray-900 mt-1 leading-none">
          List
        </span>
      </div>

      {/* Right Concave-Cutout Wing: Inbox & Profile */}
      <div className="split-nav-wing pl-2.5 sm:pl-3 pr-1.5">
        <svg
          className="split-nav-wing-bg"
          viewBox="0 0 138 62"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M14,1 H107 A30,30 0 0,1 107,61 H14 C24,48 24,14 14,1 Z"
            fill="#FFFFFF"
            stroke="#D4D4D8"
            strokeWidth="1.2"
          />
        </svg>
        <NavItem
          target="messages"
          icon={<SendIcon size={19} />}
          label="Inbox"
          isActive={isInboxActive}
          badge={unreadInboxCount}
        />
        <NavItem
          target="profile"
          icon={<UserIcon size={20} />}
          label="Profile"
          isActive={isProfileActive}
        />
      </div>
    </nav>
  );
}
