import React from 'react';
import { useAppState } from '../../store/AppStateContext';

export function SiteFooter() {
  const { city, navigateTo } = useAppState();

  return (
    <footer className="rm-footer">
      <div className="market-width rm-footer-inner">
        <div className="rm-footer-brand">
          <button
            type="button"
            className="wordmark"
            onClick={() => navigateTo('landing')}
            title="RoomMitra Home"
          >
            <img src={import.meta.env.BASE_URL + 'brand/roommitra-icon.png'} alt="" />
            <span>
              Room<span>Mitra</span>
            </span>
          </button>
          <p className="rm-footer-note">
            {city}, Maharashtra · Connecting people with rooms, flats, PGs and local messes.
            RoomMitra provides a discovery platform—visits and decisions are at your own discretion.
          </p>
        </div>

        <nav className="rm-footer-links" aria-label="Footer">
          <button type="button" onClick={() => navigateTo('landing')}>
            Home
          </button>
          <button type="button" onClick={() => navigateTo('about')}>
            About
          </button>
          <button type="button" onClick={() => navigateTo('home')}>
            Room
          </button>
          <button type="button" onClick={() => navigateTo('mess')}>
            Mess
          </button>
          <button type="button" onClick={() => navigateTo('map')}>
            Map
          </button>
          <button type="button" onClick={() => navigateTo('list-room')}>
            List Room
          </button>
          <button type="button" onClick={() => navigateTo('list-mess')}>
            Post Mess
          </button>
          <button type="button" onClick={() => navigateTo('wishlist')}>
            Wishlist
          </button>
          <button type="button" onClick={() => navigateTo('messages')}>
            Inbox
          </button>
        </nav>
      </div>
    </footer>
  );
}
