import { BadgeCheck, BedDouble, Building2, Camera, Check, ChevronRight, Map, Plus, Search, Star, Utensils } from 'lucide-react';
import { DiscoveryBar } from '../../components/layout/Navbar';
import React, { useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { formatINR, formatVacancy } from '../../lib/formatters';
import { RoomPhotoVisual } from '../../components/ui/RoomVisual';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';

export function LandingPage() {
  const {
    city,
    user,
    listings,
    popularAreas,
    messes,
    openAuth,
    navigateTo,
    executeSearch,
    openDetail,
    setMessDetailModal,
  } = useAppState();

  const [heroQuery, setHeroQuery] = useState('');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  const featuredList = listings;
  const heroItem =
    featuredList[heroSlideIdx % Math.max(1, featuredList.length)] || listings[0] || null;
  const heroMess = messes[0];
  const within3km = listings.filter((x) => x.distance <= 3).length;

  const categoryCards = [
    {
      short: 'Rooms',
      title: '1 RK & Single Rooms',
      desc: 'Affordable student rooms near colleges & bus stands',
      count: listings.filter((x) => x.category === 'Rooms').length,
      icon: <BedDouble size={20} />,
      action: () => executeSearch('', { category: 'Rooms' }),
    },
    {
      short: 'Flats',
      title: '1 BHK & 2 BHK Flats',
      desc: 'Spacious independent flats for friends & families',
      count: listings.filter((x) => x.category === 'Flat').length,
      icon: <Building2 size={20} />,
      action: () => executeSearch('', { category: 'Flat' }),
    },
    {
      short: 'PGs',
      title: 'Verified Boys & Girls PGs',
      desc: 'Furnished sharing & single PGs with Wi-Fi and water',
      count: listings.filter((x) => x.category === 'PG').length,
      icon: <BadgeCheck size={20} />,
      action: () => executeSearch('', { category: 'PG' }),
    },
    {
      short: 'Mess',
      title: 'Daily Mess & Tiffin',
      desc: 'Veg & Non-Veg gharghuti thalis with monthly tiffin rates',
      count: messes.length,
      icon: <Utensils size={20} />,
      action: () => navigateTo('mess'),
    },
  ];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    executeSearch(heroQuery);
  };

  return (
    <div className="market">
      <div className="market-width">
        <div className="market-heading">
          <h1>Find verified student rooms &amp; homestyle mess in minutes.</h1>
          {!user && (
            <button className="market-link" onClick={() => openAuth('signup')}>
              Join Free <ChevronRight size={16} />
            </button>
          )}
        </div>
        <p>Live in {city} · Zero Brokerage · Direct Owner &amp; Tenant</p>
        <DiscoveryBar>
          <form onSubmit={handleHeroSearch}>
            <input
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              aria-label="Search area, college, landmark"
              placeholder={`Search area, college, landmark in ${city}…`}
            />
            <button type="submit" className="primary">
              <Search size={18} />
              <span>Search</span>
            </button>
          </form>
        </DiscoveryBar>
        <div className="quick-links no-scrollbar">
          Popular:
          {['Sadar Bazar', 'Powai Naka', 'YCIS College', 'Godoli'].map((term) => (
            <button key={term} onClick={() => executeSearch(term)}>
              {term}
            </button>
          ))}
          <button onClick={() => executeSearch('', { maxBudget: 5000 })}>Under ₹5,000/mo</button>
        </div>
        <div className="market-tabs no-scrollbar">
          <button aria-pressed="true" onClick={() => navigateTo('home')}>
            <span className="hidden lg:inline">Browse All Rooms</span>
            <span className="lg:hidden">All</span>
          </button>
          {categoryCards.map((cat) => (
            <button key={cat.title} onClick={cat.action} title={cat.desc}>
              <span className="hidden lg:flex items-center gap-2">
                {cat.icon}
                {cat.title}
              </span>
              <span className="lg:hidden">{cat.short}</span>
            </button>
          ))}
          <button className="map-link" onClick={() => navigateTo('map')}>
            <Map size={16} />
            Map View
          </button>
        </div>
        <section>
          <div className="section-line">
            <h2>Popular verified rooms in {city}</h2>
            <button className="market-link" onClick={() => navigateTo('home')}>
              {listings.length ? `View All ${listings.length} Stays` : 'Browse All Rooms'}{' '}
              <ChevronRight size={16} />
            </button>
          </div>
          {featuredList.length ? (
            <div className="property-grid featured-grid">
              {featuredList.slice(0, 3).map((item) => (
                <RichHorizontalCard discovery key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="empty-copy">
              <h3>No stays to show in {city}</h3>
              <button className="market-link" onClick={() => navigateTo('search')}>
                Search all areas <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
        {heroItem && (
          <section>
            <div className="section-line">
              <h2>Featured in {city}</h2>
              <span>Handpicked Stays</span>
            </div>
            <div className="feature-preview">
              <button onClick={() => openDetail(heroItem.id)}>
                <div className="preview-image">
                  <RoomPhotoVisual photo={heroItem.photos[0]} />
                </div>
                <div>
                  <h3>{heroItem.title}</h3>
                  <p>
                    {heroItem.locality}, {city} · {heroItem.roomType} · {heroItem.gender}
                  </p>
                  <p>
                    {formatVacancy(heroItem.vacancy)} · {formatINR(heroItem.price)}/mo
                  </p>
                  <div className="flex items-center flex-wrap gap-2">
                    {heroItem.verified && (
                      <>
                        <BadgeCheck size={16} /> Verified
                      </>
                    )}
                    <Star size={14} fill="currentColor" /> {heroItem.rating} ({heroItem.reviews})
                    <Camera size={16} /> {heroItem.photos.length} Photos
                  </div>
                </div>
              </button>
              <div>
                <p>Tap card to inspect or switch preview</p>
                <div className="flex flex-wrap gap-1">
                  {featuredList.map((item, idx) => (
                    <button
                      key={item.id}
                      aria-label={`Preview ${item.title}`}
                      aria-pressed={idx === heroSlideIdx % featuredList.length}
                      onClick={() => setHeroSlideIdx(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
        <section className="local-guide">
          <div>
            <span>Top Student Hubs</span>
            <h2>Explore {city} neighbourhoods</h2>
            {popularAreas.map((area) => (
              <button className="directory-row" key={area.name} onClick={() => executeSearch(city)}>
                <div>
                  <b>{area.name}</b>
                  <p>{area.subtitle}</p>
                </div>
                {area.activeListingCount ?? listings.filter((x) => x.locality === area.name).length}
              </button>
            ))}
            <button className="market-link" onClick={() => navigateTo('search')}>
              Search all areas <ChevronRight size={16} />
            </button>
          </div>
          <div>
            <span>{within3km} within 3 km</span>
            <h2>Live {city} Map</h2>
            <button className="market-link" onClick={() => navigateTo('map')}>
              Open map <ChevronRight size={16} />
            </button>
          </div>
          <div>
            <span>
              {messes.length}
              {messes.length > 0 && '+'} Mess &amp; Tiffin
            </span>
            <h2>Mess &amp; Tiffin in {city}</h2>
            {heroMess && (
              <button
                className="text-left"
                onClick={() => setMessDetailModal({ messId: heroMess.id, photoIndex: 0 })}
              >
                <b>{heroMess.name}</b> · {heroMess.diet} Mess · <Star size={14} fill="currentColor" /> {heroMess.rating}
                <p>
                  {formatINR(heroMess.dailyRate)}/meal · {formatINR(heroMess.tiffinRate)}/mo
                </p>
              </button>
            )}
            <button className="market-link" onClick={() => navigateTo('mess')}>
              Explore Mess &amp; Tiffin <ChevronRight size={16} />
            </button>
          </div>
        </section>
        <section>
          <span>Everything Students Need</span>
          <div className="section-line">
            <h2>Choose how you want to stay &amp; dine</h2>
            <button className="market-link" onClick={() => navigateTo('home')}>
              Open full explorer <ChevronRight size={16} />
            </button>
          </div>
          <div className="directory">
            {categoryCards.map((cat) => (
              <button className="directory-row" key={cat.title} onClick={cat.action}>
                <div>
                  <b>{cat.title}</b>
                  <p>{cat.desc}</p>
                </div>
                <span>{cat.count} live</span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <span>
            Simple &amp; Transparent · {listings.length}
            {listings.length > 0 && '+'} Verified Stays · ₹0 Brokerage Fee
          </span>
          <h2>How RoomMitra works</h2>
          <p>
            Skip brokers and guesswork. Check exact room vacancy, electricity-bill verified owners,
            real shared photos, and daily tiffin rates around {city}.
          </p>
          <div className="steps">
            {[
              {
                step: '01',
                title: 'Search by College or Area',
                desc: 'Filter stays by monthly budget, room type, exact vacancy count, furnishing, and distance from campus.',
              },
              {
                step: '02',
                title: 'Inspect Photos & Book a Visit',
                desc: 'Preview shared owner/tenant photos, check electricity-bill verification, and pick a site visit slot in one tap.',
              },
              {
                step: '03',
                title: 'Chat Direct & Move In',
                desc: 'Message owners directly inside Inbox, confirm your visit alert, and move in with zero brokerage fees.',
              },
            ].map((s) => (
              <div key={s.step}>
                <span>{s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="posting">
          <div>
            <div>
              <span>
                <Check size={16} /> For Property Owners &amp; Outgoing Tenants
              </span>
              <h3>Have a vacant room, flat, or PG bed?</h3>
              <p>
                Owners verify cleanly with an electricity bill; tenants can post directly. Set
                available vacancy, upload room photos, and receive instant visit alerts in Inbox.
              </p>
            </div>
            <div>
              <button type="button" onClick={() => navigateTo('list-room')}>
                <Plus size={17} />
                <span>List a Room Now</span>
              </button>
            </div>
          </div>

          <div>
            <div>
              <span>
                <Utensils size={16} /> For Mess Owners &amp; Students
              </span>
              <h3>Run a mess or recommend your favourite tiffin?</h3>
              <p>
                Post Veg, Non-Veg, or combined mess timings, daily plate charges, monthly tiffin
                rates, and real thali photos directly for students nearby.
              </p>
            </div>
            <div>
              <button type="button" onClick={() => navigateTo('list-mess')}>
                <Plus size={17} />
                <span>Post a Mess Directly</span>
              </button>
            </div>
          </div>
        </section>
        <footer>
          <p>
            {city}, Maharashtra · We provide platforms, not any accommodation. RoomMitra connects
            students and listers directly—bookings &amp; visits are at your own risk.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[13.5px] font-semibold text-gray-700">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:text-gray-900"
            >
              Rooms
            </button>
            <button
              type="button"
              onClick={() => navigateTo('mess')}
              className="hover:text-gray-900"
            >
              Mess &amp; Tiffin
            </button>
            <button type="button" onClick={() => navigateTo('map')} className="hover:text-gray-900">
              Map
            </button>
            <button
              type="button"
              onClick={() => navigateTo('list-room')}
              className="hover:text-gray-900"
            >
              List Room
            </button>
            <button
              type="button"
              onClick={() => navigateTo('list-mess')}
              className="hover:text-gray-900"
            >
              Post Mess
            </button>
            <button
              type="button"
              onClick={() => navigateTo('wishlist')}
              className="hover:text-gray-900"
            >
              Wishlist
            </button>
            <button
              type="button"
              onClick={() => navigateTo('messages')}
              className="hover:text-gray-900"
            >
              Inbox
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
