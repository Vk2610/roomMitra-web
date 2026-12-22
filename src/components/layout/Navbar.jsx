import { Bell, ChevronDown, Heart, Map, MapPin, Plus, Search, Send, SlidersHorizontal, UserRound } from 'lucide-react';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { countActiveFilters } from '../../lib/filterEngine';
import '../../theme/discovery.css';

export function Navbar() {
  const { activeScreen, user, savedIds, unreadInboxCount, unreadNotifCount, openAuth, navigateTo } =
    useAppState();

  const mess = ['mess', 'list-mess'].includes(activeScreen);
  const discovery = ['landing', 'home', 'results'].includes(activeScreen);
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

  return (
    <header className="market-header">
      <div className="market-width market-nav">
        <button
          className="wordmark"
          onClick={() => navigateTo('landing')}
          title="RoomMitra Web · Verified local stays & mess"
        >
          <img src={import.meta.env.BASE_URL + 'brand/roommitra-icon.png'} alt="" />
          <span>
            Room<span>Mitra</span>
          </span>
        </button>
        <nav aria-label="Marketplace" className="market-links">
          <button aria-current={!mess && activeScreen !== 'map'} onClick={() => navigateTo('home')}>
            Rooms
          </button>
          <button aria-current={mess} onClick={() => navigateTo('mess')}>
            Mess
          </button>
          <button aria-current={activeScreen === 'map'} onClick={() => navigateTo('map')}>
            <Map size={16} /> Map
          </button>
        </nav>
        <div className="market-tools">
          {!discovery && <CityButton />}
          <button
            title="Search area, college, landmark…"
            aria-label="Search areas"
            onClick={() => navigateTo('search')}
          >
            <Search size={20} />
          </button>
          {!discovery && <FilterButton compact />}
          <button
            className="post-link"
            onClick={() => navigateTo(mess ? 'list-mess' : 'list-room')}
          >
            <Plus size={20} /> {mess ? 'Post Mess' : 'List Room'}
          </button>
          {utilities.map(([screen, label, icon, count]) => (
            <button
              key={screen}
              title={label}
              aria-label={label}
              data-page={screen}
              aria-current={
                activeScreen === screen || (screen === 'messages' && activeScreen === 'chat')
              }
              onClick={() => navigateTo(screen)}
            >
              {icon}
              {count > 0 && <small>{count}</small>}
            </button>
          ))}
          {user ? (
            <button aria-label="Profile" className="account" onClick={() => navigateTo('profile')}>
              <strong>{user.initials || 'AS'}</strong>
              <span>{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button className="signin" onClick={() => openAuth('signin')}>
              <UserRound size={18} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function CityButton() {
  const { city, setActiveModal } = useAppState();
  return (
    <button className="city-choice" title="Change city" onClick={() => setActiveModal('city')}>
      <MapPin size={18} />
      <span>{city}</span>
      <ChevronDown size={16} />
    </button>
  );
}

function FilterButton({ compact }) {
  const { filters, navigateTo } = useAppState();
  const count = countActiveFilters(filters);
  return (
    <button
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
