import { House, Plus, Search, Send, UserRound } from 'lucide-react';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';

export function BottomNav() {
  const { activeScreen, unreadInboxCount, navigateTo } = useAppState();

  const showBottomNav = [
    'landing',
    'about',
    'privacy',
    'terms',
    'home',
    'mess',
    'search',
    'results',
    'wishlist',
    'messages',
    'chat',
    'profile',
  ].includes(activeScreen);

  if (!showBottomNav) return null;

  const isHomeActive = activeScreen === 'landing';
  const isSearchActive = activeScreen === 'search' || activeScreen === 'results';
  const isInboxActive = activeScreen === 'messages' || activeScreen === 'chat';
  const isProfileActive = activeScreen === 'profile';

  const NavItem = ({ target, icon, label, isActive, badge = 0 }) => (
    <button
      type="button"
      aria-current={isActive ? 'page' : undefined}
      onClick={() => navigateTo(target)}
      className="relative z-10 flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 transition-all active:scale-90"
    >
      <span className={`relative ${isActive ? 'text-brand' : 'text-gray-500'}`}>
        {icon}
        {badge > 0 && (
          <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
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
        className={`w-4 h-[2.5px] rounded-full mt-1 ${isActive ? 'bg-brand' : 'bg-transparent'}`}
      />
    </button>
  );

  return (
    <nav aria-label="Mobile" className="mobile-dock">
      <NavItem target="landing" icon={<House size={20} />} label="Home" isActive={isHomeActive} />
      <NavItem
        target="search"
        icon={<Search size={20} />}
        label="Search"
        isActive={isSearchActive}
      />
      <button
        type="button"
        aria-label={activeScreen === 'mess' ? 'Post a mess' : 'List a room'}
        onClick={() => navigateTo(activeScreen === 'mess' ? 'list-mess' : 'list-room')}
      >
        <Plus size={21} />
        List
      </button>
      <NavItem
        target="messages"
        icon={<Send size={20} />}
        label="Inbox"
        isActive={isInboxActive}
        badge={unreadInboxCount}
      />
      <NavItem
        target="profile"
        icon={<UserRound size={20} />}
        label="Profile"
        isActive={isProfileActive}
      />
    </nav>
  );
}
