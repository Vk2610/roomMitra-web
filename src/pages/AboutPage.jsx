import { ArrowRight, RotateCcw } from 'lucide-react';
import React from 'react';
import { SiteFooter } from '../components/layout/SiteFooter';
import { useAppState } from '../store/AppStateContext';
import '../theme/site.css';

const APPROACH_ITEMS = [
  {
    num: '01',
    title: 'Accommodation discovery',
    desc: 'Browse rooms, flats and PGs organized around locality, rent, furnishing, room type and vacancy details so options are easier to compare.',
  },
  {
    num: '02',
    title: 'Map and location exploration',
    desc: 'Explore stays by proximity and neighbourhood context, helping you understand how each option fits around daily travel and nearby landmarks.',
  },
  {
    num: '03',
    title: 'Personal contact',
    desc: 'Connect directly with owners, outgoing tenants and mess operators inside the app to ask practical questions before taking the next step.',
  },
  {
    num: '04',
    title: 'Visit before deciding',
    desc: 'Request a visit slot, experience the space and surroundings in person, and make decisions on your own terms.',
  },
  {
    num: '05',
    title: 'Community participation',
    desc: 'Encourage real contributors—including tenants moving out and locals sharing mess details—to keep discovery grounded and helpful for newcomers.',
  },
];

const CYCLE_STAGES = [
  {
    label: 'Discover',
    desc: 'Find rooms, flats, PGs and nearby messes in the area you are moving to.',
    accent: false,
  },
  {
    label: 'Connect',
    desc: 'Reach out directly, ask questions and coordinate visits in person.',
    accent: false,
  },
  {
    label: 'Contribute',
    desc: 'Share vacant spaces or local mess information once you settle or move out.',
    accent: true,
  },
  {
    label: 'Repeat',
    desc: 'Pass on real local knowledge so the next incoming batch starts ahead.',
    accent: false,
  },
];

export function AboutPage() {
  const { navigateTo } = useAppState();

  return (
    <div className="rm-site">
      {/* Opening section */}
      <section className="rm-about-hero">
        <div className="market-width">
          <span className="rm-eyebrow">
            <span className="rm-eyebrow-dot" aria-hidden="true" />
            About RoomMitra
          </span>
          <h1>More than a room. A community.</h1>
          <p className="rm-about-lead">
            RoomMitra brings accommodation discovery, personal connections and local food discovery
            together in one place—built for people navigating a move to a new neighbourhood or city.
          </p>
        </div>
      </section>

      {/* Our purpose */}
      <section className="rm-section">
        <div className="market-width rm-editorial-split">
          <div className="rm-editorial-label">
            <span className="rm-eyebrow">Our purpose</span>
            <h2>Making the first steps in a new place clearer.</h2>
          </div>
          <div className="rm-editorial-prose">
            <p>
              Moving somewhere new rarely stops at finding a bed or a flat. You also need to know
              which neighbourhoods fit your daily routine, how to reach the people offering a space,
              and where to find dependable daily meals nearby.
            </p>
            <p>
              RoomMitra exists to simplify that journey. Instead of scattering accommodation search,
              local mess discovery and direct conversations across disconnected channels, it gathers
              them into a calm, structured platform where you can explore first and decide in
              person.
            </p>
          </div>
        </div>
      </section>

      {/* Our approach */}
      <section className="rm-section is-tinted">
        <div className="market-width rm-editorial-split">
          <div className="rm-editorial-label">
            <span className="rm-eyebrow">Our approach</span>
            <h2>Practical discovery built around real decisions.</h2>
          </div>
          <div className="rm-approach-list">
            {APPROACH_ITEMS.map((item) => (
              <div key={item.num} className="rm-approach-row">
                <span className="rm-approach-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our vision */}
      <section className="rm-section">
        <div className="market-width">
          <div className="rm-editorial-split">
            <div className="rm-editorial-label">
              <span className="rm-eyebrow">Our vision</span>
              <h2>Today&rsquo;s Tenant. Tomorrow&rsquo;s Lister.</h2>
            </div>
            <div className="rm-editorial-prose">
              <p>
                RoomMitra is designed around a single account that supports different roles over
                time. The same person searching for a room or mess today can list a vacant space or
                share a local mess tomorrow—without switching platforms or starting over.
              </p>
              <p>
                As people move in, settle down and eventually move on, their firsthand knowledge
                continues to help the next incoming batch discover available accommodation and local
                food options with less guesswork.
              </p>
            </div>
          </div>

          <div className="rm-cycle-wrap" aria-label="Community participation cycle">
            <div className="rm-cycle-track">
              {CYCLE_STAGES.map((stage, idx) => (
                <React.Fragment key={stage.label}>
                  <div className="rm-cycle-stage">
                    <div className="rm-cycle-stage-head">
                      <span
                        className={`rm-cycle-dot${stage.accent ? ' is-accent' : ''}`}
                        aria-hidden="true"
                      />
                      <strong>{stage.label}</strong>
                    </div>
                    <p>{stage.desc}</p>
                  </div>
                  {idx < CYCLE_STAGES.length - 1 && (
                    <span className="rm-cycle-arrow" aria-hidden="true">
                      <ArrowRight size={17} />
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <div className="rm-cycle-return">
              <span className="rm-cycle-return-label">
                <RotateCcw size={14} aria-hidden="true" />
                One account, carrying real local insight forward to the next generation.
              </span>
              <span>Discover &rarr; Connect &rarr; Contribute &rarr; Repeat</span>
            </div>
          </div>
        </div>
      </section>

      {/* Closing section */}
      <section className="rm-about-closing">
        <div className="market-width">
          <div className="rm-about-closing-mark">RoomMitra.</div>
          <p className="rm-about-closing-tagline">
            Explore. Connect. <span>Experience.</span>
          </p>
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
            <button
              type="button"
              className="rm-btn-text"
              onClick={() => navigateTo('list-room')}
            >
              List a Room
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
