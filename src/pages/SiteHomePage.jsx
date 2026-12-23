import {
  ArrowRight,
  Building2,
  Map,
  MapPin,
  Plus,
  Search,
  Utensils,
} from 'lucide-react';
import React, { useState } from 'react';
import { DiscoveryBar } from '../components/layout/Navbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { RoomPhotoVisual } from '../components/ui/RoomVisual';
import { formatINR } from '../lib/formatters';
import { useAppState } from '../store/AppStateContext';
import '../theme/site.css';

function DiscoverySchematic({ city }) {
  return (
    <div className="rm-visual-schematic" aria-hidden="true">
      <svg viewBox="0 0 420 276" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rm-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#dce4e0" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="420" height="276" fill="#f4f7f5" />
        <rect width="420" height="276" fill="url(#rm-grid)" opacity="0.65" />
        <circle
          cx="210"
          cy="138"
          r="92"
          fill="#0f513c"
          fillOpacity="0.05"
          stroke="#7e9b90"
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />
        <circle
          cx="210"
          cy="138"
          r="46"
          fill="#0f513c"
          fillOpacity="0.05"
          stroke="#9eb5aa"
          strokeWidth="1"
        />
        <path
          d="M 40 212 H 126 Q 146 212 146 192 V 142 Q 146 122 166 122 H 264 Q 284 122 284 102 V 56"
          fill="none"
          stroke="#0f513c"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
        <path
          d="M 118 42 V 158 Q 118 178 138 178 H 250 Q 270 178 270 198 V 242"
          fill="none"
          stroke="#0f3d2e"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.28"
        />
        <circle cx="210" cy="122" r="7" fill="#0f513c" />
        <circle cx="210" cy="122" r="3" fill="#ffffff" />
        <circle cx="146" cy="178" r="5" fill="#b45332" />
        <circle cx="284" cy="86" r="4.5" fill="#0f3d2e" fillOpacity="0.65" />
        <text
          x="210"
          y="252"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill="#3f4d48"
        >
          {city}
        </text>
      </svg>
    </div>
  );
}

export function SiteHomePage() {
  const { city, listings, messes, navigateTo, executeSearch, openDetail } = useAppState();
  const [query, setQuery] = useState('');

  const showcaseRoom = listings[0] || null;
  const showcaseMess = messes[0] || null;

  const handleSearch = (e) => {
    e.preventDefault();
    executeSearch(query);
  };

  const categories = [
    {
      id: 'rooms',
      title: 'Rooms, Flats & PGs',
      desc: 'Browse single rooms, shared flats and PGs by locality, room type, furnishing and monthly budget.',
      cta: 'Explore Rooms',
      icon: <Building2 size={20} strokeWidth={1.9} />,
      onClick: () => navigateTo('home'),
      isMess: false,
    },
    {
      id: 'mess',
      title: 'Mess & Tiffin',
      desc: 'Discover local Veg, Non-Veg and combined mess options with meal timings, daily plates and monthly tiffin plans.',
      cta: 'Explore Mess',
      icon: <Utensils size={20} strokeWidth={1.9} />,
      onClick: () => navigateTo('mess'),
      isMess: true,
    },
    {
      id: 'map',
      title: 'Location-based discovery',
      desc: 'See nearby stays around your college, workplace or preferred neighbourhood before planning your visit.',
      cta: 'Open Map',
      icon: <Map size={20} strokeWidth={1.9} />,
      onClick: () => navigateTo('map'),
      isMess: false,
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Explore',
      desc: 'Search rooms, flats, PGs and local messes by city, area or landmark, and filter down to what fits your routine.',
    },
    {
      num: '02',
      title: 'Connect',
      desc: 'Message owners, outgoing tenants or mess operators directly inside RoomMitra and discuss details openly.',
    },
    {
      num: '03',
      title: 'Experience',
      desc: 'Schedule a visit, see the neighbourhood and space for yourself, and decide with confidence.',
    },
  ];

  return (
    <div className="rm-site">
      {/* Hero */}
      <section className="rm-hero">
        <div className="market-width rm-hero-grid">
          <div className="rm-hero-copy">
            <span className="rm-eyebrow">
              <span className="rm-eyebrow-dot" aria-hidden="true" />
              {city} · Stays &amp; Local Mess
            </span>

            <h1>Find your place. Feel at home.</h1>

            <p className="rm-hero-lead">
              Discover rooms, flats, PGs and local messes. Connect personally and explore before you
              decide.
            </p>

            <div className="rm-hero-search">
              <DiscoveryBar>
                <form onSubmit={handleSearch}>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search area, college, landmark"
                    placeholder={`Search area, college, landmark in ${city}…`}
                  />
                  <button type="submit" className="primary">
                    <Search size={18} />
                    <span>Search</span>
                  </button>
                </form>
              </DiscoveryBar>
            </div>

            <div className="rm-hero-actions">
              <button
                type="button"
                className="rm-btn-primary"
                onClick={() => navigateTo('home')}
              >
                Explore Rooms
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="rm-btn-secondary"
                onClick={() => navigateTo('mess')}
              >
                Explore Mess
              </button>
            </div>

            <div className="rm-hero-meta">
              <span>Popular in {city}:</span>
              {['Sadar Bazar', 'Powai Naka', 'YCIS College', 'Godoli'].map((term) => (
                <button key={term} type="button" onClick={() => executeSearch(term)}>
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="rm-hero-visual">
            {showcaseRoom ? (
              <button
                type="button"
                className="rm-visual-main"
                onClick={() => openDetail(showcaseRoom.id)}
              >
                <div className="rm-visual-photo">
                  <RoomPhotoVisual photo={showcaseRoom.photos?.[0]} />
                </div>
                <div className="rm-visual-caption">
                  <div className="min-w-0">
                    <strong>{showcaseRoom.title}</strong>
                    <span>
                      {showcaseRoom.locality}, {city} · {showcaseRoom.roomType}
                    </span>
                  </div>
                  <div className="shrink-0 text-right">
                    <strong>{formatINR(showcaseRoom.price)}/mo</strong>
                    <span className="inline-flex items-center gap-1 justify-end">
                      <MapPin size={12} /> {showcaseRoom.distance} km
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <button
                type="button"
                className="rm-visual-main"
                onClick={() => navigateTo('map')}
              >
                <DiscoverySchematic city={city} />
                <div className="rm-visual-caption">
                  <div className="min-w-0">
                    <strong>Location discovery in {city}</strong>
                    <span>Explore nearby rooms, flats and PGs on the map</span>
                  </div>
                  <ArrowRight size={16} className="shrink-0 text-[#0f513c]" />
                </div>
              </button>
            )}

            <div className="rm-visual-subgrid">
              <button
                type="button"
                className="rm-visual-tile"
                onClick={() => navigateTo('map')}
              >
                <div className="rm-visual-tile-top">
                  <Map size={18} />
                  <ArrowRight size={15} />
                </div>
                <div>
                  <strong>Map Exploration</strong>
                  <span>Browse stays around {city} by distance radius.</span>
                </div>
              </button>

              <button
                type="button"
                className="rm-visual-tile is-mess"
                onClick={() => navigateTo('mess')}
              >
                <div className="rm-visual-tile-top">
                  <Utensils size={18} />
                  <ArrowRight size={15} />
                </div>
                <div>
                  <strong>{showcaseMess ? showcaseMess.name : 'Mess & Tiffin'}</strong>
                  <span>
                    {showcaseMess
                      ? `${showcaseMess.diet} · ${formatINR(showcaseMess.dailyRate)}/meal`
                      : 'Local daily meals and monthly tiffin options.'}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Explore RoomMitra */}
      <section className="rm-section">
        <div className="market-width">
          <div className="rm-section-head">
            <div>
              <span className="rm-eyebrow">Explore RoomMitra</span>
              <h2>Everything you need to settle into a new place.</h2>
            </div>
          </div>

          <div className="rm-category-grid">
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`rm-category-item${item.isMess ? ' is-mess' : ''}`}
                onClick={item.onClick}
              >
                <span className="rm-category-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <span className="rm-category-link">
                  {item.cta}
                  <ArrowRight size={15} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How RoomMitra works */}
      <section className="rm-section is-tinted">
        <div className="market-width">
          <div className="rm-section-head">
            <div>
              <span className="rm-eyebrow">How RoomMitra works</span>
              <h2>Three straightforward steps from search to visit.</h2>
            </div>
          </div>

          <div className="rm-steps-grid">
            {steps.map((step) => (
              <div key={step.num} className="rm-step-item">
                <span className="rm-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="rm-section">
        <div className="market-width rm-community-split">
          <div>
            <span className="rm-eyebrow">
              <span className="rm-eyebrow-dot" aria-hidden="true" />
              Community
            </span>
            <h2>Today&rsquo;s Tenant. Tomorrow&rsquo;s Lister.</h2>
            <p>
              When you move out or discover a reliable local mess, your experience helps the next
              person arriving in town. Use the same RoomMitra account to share available rooms,
              flats, PG beds or local meal information with the incoming generation.
            </p>
            <div className="rm-hero-actions">
              <button
                type="button"
                className="rm-btn-primary"
                onClick={() => navigateTo('list-room')}
              >
                <Plus size={17} />
                List a Room
              </button>
              <button
                type="button"
                className="rm-btn-text"
                onClick={() => navigateTo('list-mess')}
              >
                Post a Mess
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <ul className="rm-community-list" aria-label="Ways to participate">
            <li>
              Share a vacant room or bed
              <span>Outgoing tenants &amp; owners</span>
            </li>
            <li>
              Keep local mess info useful
              <span>Timings, diet &amp; meal rates</span>
            </li>
            <li>
              One account across roles
              <span>Search, visit &amp; contribute</span>
            </li>
          </ul>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
