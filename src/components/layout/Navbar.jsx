import {
  Bell,
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { countActiveFilters } from '../../lib/filterEngine';
import { Skeleton, SkeletonAvatar } from '../ui/skeleton';
import '../../theme/discovery.css';
import '../../theme/site.css';

export function Navbar() {
  const {
    activeScreen,
    user,
    isAuthLoading,
    savedIds,
    unreadInboxCount,
    unreadNotifCount,
    openAuth,
    logoutUser,
    navigateTo,
  } = useAppState();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  const isHome = activeScreen === 'landing';
  const isAbout = activeScreen === 'about';
  const isMess = ['mess', 'list-mess'].includes(activeScreen);
  const isRoom = ['home', 'results', 'search', 'filter', 'detail', 'map', 'list-room'].includes(
    activeScreen,
  );
  const discovery = ['landing', 'about', 'privacy', 'terms', 'home', 'results'].includes(
    activeScreen,
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [activeScreen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const utilities = [
    ['messages', 'Inbox', <Send size={20} />, unreadInboxCount],
    ['notifications', 'Notifications', <Bell size={20} />, unreadNotifCount],
    [
      'wishlist',
      'Saved Wishlist',
      <Heart size={20} fill={savedIds.size > 0 ? 'currentColor' : 'none'} />,
      savedIds.size,
    ],
  ];

  const handleMenuNav = (screen) => {
    setMenuOpen(false);
    navigateTo(screen);
  };

  return (
    <header className="market-header">
      <div className="market-width market-nav">
        <button
          type="button"
          className="wordmark"
          onClick={() => navigateTo('landing')}
          title="RoomMitra Web · Home"
          aria-label="RoomMitra Home"
        >
          <img
            className="wordmark-svg"
            src={import.meta.env.BASE_URL + 'brand/roommitra-logo.svg'}
            alt="RoomMitra"
          />
        </button>
        <nav aria-label="Primary" className="market-links">
          <button
            type="button"
            aria-current={isHome ? 'page' : undefined}
            onClick={() => navigateTo('landing')}
          >
            Home
          </button>
          <button
            type="button"
            aria-current={isAbout ? 'page' : undefined}
            onClick={() => navigateTo('about')}
          >
            About
          </button>
          <button
            type="button"
            aria-current={isRoom ? 'page' : undefined}
            onClick={() => navigateTo('home')}
          >
            Room
          </button>
          <button
            type="button"
            aria-current={isMess ? 'page' : undefined}
            onClick={() => navigateTo('mess')}
          >
            Mess
          </button>
        </nav>
        <div className="market-tools">
          {!discovery && <CityButton />}
          <button
            type="button"
            title="Search area, college, landmark…"
            aria-label="Search areas"
            onClick={() => navigateTo('search')}
          >
            <Search size={20} />
          </button>
          {!discovery && <FilterButton compact />}
          <button
            type="button"
            className="post-link"
            title={isMess ? 'Post Mess' : 'List Room'}
            aria-label={isMess ? 'Post Mess' : 'List Room'}
            onClick={() => navigateTo(isMess ? 'list-mess' : 'list-room')}
          >
            <Plus size={20} /> {isMess ? 'Post Mess' : 'List Room'}
          </button>
          {utilities.map(([screen, label, icon, count]) => (
            <button
              key={screen}
              type="button"
              title={label}
              aria-label={label}
              data-page={screen}
              aria-current={
                activeScreen === screen || (screen === 'messages' && activeScreen === 'chat')
                  ? 'page'
                  : undefined
              }
              onClick={() => navigateTo(screen)}
            >
              {icon}
              {count > 0 && <small>{count}</small>}
            </button>
          ))}
          {isAuthLoading && !user ? (
            <div
              aria-busy="true"
              aria-label="Checking session"
              className="rm-profile-wrap flex items-center gap-2 px-2"
            >
              <SkeletonAvatar size={30} shape="circle" />
              <Skeleton width={46} height={14} radius={5} className="hidden lg:block" />
            </div>
          ) : user && user.emailVerified ? (
            <div className="rm-profile-wrap" ref={menuRef}>
              <button
                ref={triggerRef}
                type="button"
                aria-label="Profile menu"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="rm-profile-trigger"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <strong>{user.initials || 'AS'}</strong>
                <span className="rm-profile-name">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className="rm-profile-chevron" />
              </button>
              {menuOpen && (
                <div className="rm-profile-menu" role="menu" aria-label="Account menu">
                  <div className="rm-profile-menu-head">
                    <strong>{user.name}</strong>
                    {(user.email || user.phone) && <span>{user.email || user.phone}</span>}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    className="rm-profile-menu-item"
                    onClick={() => handleMenuNav('profile')}
                  >
                    <UserRound size={16} />
                    <span>Profile</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="rm-profile-menu-item"
                    onClick={() => handleMenuNav('wishlist')}
                  >
                    <Heart size={16} />
                    <span>Wishlist</span>
                    {savedIds.size > 0 && (
                      <span className="rm-profile-menu-item-badge">{savedIds.size}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="rm-profile-menu-item"
                    onClick={() => handleMenuNav('messages')}
                  >
                    <Send size={16} />
                    <span>Messages</span>
                    {unreadInboxCount > 0 && (
                      <span className="rm-profile-menu-item-badge">{unreadInboxCount}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="rm-profile-menu-item"
                    onClick={() => handleMenuNav('notifications')}
                  >
                    <Bell size={16} />
                    <span>Notifications</span>
                    {unreadNotifCount > 0 && (
                      <span className="rm-profile-menu-item-badge">{unreadNotifCount}</span>
                    )}
                  </button>
                  <div className="rm-profile-menu-sep" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="rm-profile-menu-item is-danger"
                    onClick={() => {
                      setMenuOpen(false);
                      logoutUser();
                    }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="signin"
              onClick={() => openAuth(user ? 'verify-email' : 'signin')}
            >
              <UserRound size={18} />
              {user ? 'Verify Email' : 'Sign In'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function CityButton() {
  const { locationLabel, city, setActiveModal } = useAppState();
  const display = locationLabel || city || 'Set location';
  return (
    <button
      type="button"
      className="city-choice"
      title="Change location"
      onClick={() => setActiveModal('city')}
    >
      <MapPin size={18} />
      <span>{display}</span>
      <ChevronDown size={16} />
    </button>
  );
}

function FilterButton({ compact }) {
  const { filters, navigateTo } = useAppState();
  const count = countActiveFilters(filters);
  return (
    <button
      type="button"
      className="filter-choice"
      aria-label="Open filters"
      onClick={() => navigateTo('filter')}
    >
      <SlidersHorizontal size={18} />
      {!compact && <span>Filters</span>}
      {count > 0 && <b>{count}</b>}
    </button>
  );
}

export function DiscoveryBar({ children }) {
  return (
    <div className="discovery-bar">
      <div className="location-search">
        <CityButton />
        {children}
      </div>
      <FilterButton />
    </div>
  );
}
