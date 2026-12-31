import React from 'react';
import { useAppState } from '../../store/AppStateContext';

export function SiteFooter() {
  const { city, navigateTo, executeSearch, setProfileTab } = useAppState();

  const openManageListings = () => {
    setProfileTab?.('listings');
    navigateTo('profile');
  };

  const columns = [
    {
      heading: 'Explore',
      links: [
        { label: 'Find Rooms', onClick: () => navigateTo('home') },
        { label: 'Find Flats', onClick: () => executeSearch('', { category: 'Flat' }) },
        { label: 'Find PG', onClick: () => executeSearch('', { category: 'PG' }) },
        { label: 'Find Mess', onClick: () => navigateTo('mess') },
      ],
    },
    {
      heading: 'For Property Owners',
      links: [
        { label: 'List Your Property', onClick: () => navigateTo('list-room') },
        { label: 'List Your Mess', onClick: () => navigateTo('list-mess') },
        { label: 'Manage Listings', onClick: openManageListings },
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'About RoomMitra', onClick: () => navigateTo('about') },
        { label: 'Explore Map', onClick: () => navigateTo('map') },
        { label: 'Privacy Policy', onClick: () => navigateTo('privacy') },
        { label: 'Terms of Use', onClick: () => navigateTo('terms') },
      ],
    },
    {
      heading: 'Account',
      links: [
        { label: 'Search Areas', onClick: () => navigateTo('search') },
        { label: 'Saved Wishlist', onClick: () => navigateTo('wishlist') },
        { label: 'Inbox', onClick: () => navigateTo('messages') },
        { label: 'Notifications', onClick: () => navigateTo('notifications') },
      ],
    },
  ];

  return (
    <footer className="rm-footer" aria-label="Site footer">
      <div className="market-width">
        <div className="rm-footer-top">
          <div className="rm-footer-brand">
            <button
              type="button"
              className="rm-footer-logo"
              onClick={() => navigateTo('landing')}
              title="RoomMitra Home"
            >
              <img src={import.meta.env.BASE_URL + 'brand/roommitra-icon.png'} alt="" />
              <span className="rm-footer-wordmark">
                Room<span>Mitra</span>
              </span>
            </button>
            <p className="rm-footer-tagline">Your next chapter starts with the right place.</p>
            <p className="rm-footer-desc">
              Discover rooms, flats and monthly mess services that make finding your next place
              easier.
            </p>
          </div>

          <div className="rm-footer-cols">
            {columns.map((col) => (
              <nav key={col.heading} className="rm-footer-col" aria-label={col.heading}>
                <h2 className="rm-footer-heading">{col.heading}</h2>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <button type="button" onClick={link.onClick}>
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="rm-footer-bottom">
          <p className="rm-footer-copy">&copy; {new Date().getFullYear()} RoomMitra. All rights reserved.</p>
          <p className="rm-footer-meta">{city ? `${city} · India` : 'India'}</p>
        </div>
      </div>
    </footer>
  );
}
