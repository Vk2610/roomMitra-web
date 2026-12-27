import { ArrowRight } from 'lucide-react';
import React, { useMemo } from 'react';
import aboutLivingPhoto from '../assets/about-living.webp';
import { SiteFooter } from '../components/layout/SiteFooter';
import { RoomPhotoVisual } from '../components/ui/RoomVisual';
import { getListingPhotos } from '../lib/formatters';
import { useAppState } from '../store/AppStateContext';
import '../theme/site.css';

const WHY_POINTS = [
  'Finding suitable accommodation in an unfamiliar city can be difficult.',
  'Important costs such as rent, deposits and brokerage are not always communicated clearly.',
  'Discovering affordable and suitable monthly mess services can be equally challenging.',
  'Information is often scattered across local contacts and multiple platforms.',
];

const VALUES = [
  {
    title: 'Transparency',
    desc: 'Make important pricing information easier to understand.',
  },
  {
    title: 'Accessibility',
    desc: 'Make local accommodation and mess discovery easier.',
  },
  {
    title: 'Clarity',
    desc: 'Present useful information in a structured and understandable way.',
  },
  {
    title: 'Community',
    desc: 'Build a platform around the everyday needs of people living away from home.',
  },
];

const APPROACH_STEPS = [
  {
    num: '01',
    text: 'Discover relevant rooms or mess services.',
  },
  {
    num: '02',
    text: 'Compare available information and costs.',
  },
  {
    num: '03',
    text: 'Explore the details that matter.',
  },
  {
    num: '04',
    text: 'Contact the respective owner or provider.',
  },
];

export function AboutPage() {
  const { listings, messes, navigateTo } = useAppState();

  const { purposeRoomPhoto, purposeMessPhoto } = useMemo(() => {
    const roomsWithPhotos = (listings || []).filter((item) => getListingPhotos(item).length > 0);
    const secondRoom = roomsWithPhotos[1] || roomsWithPhotos[0] || null;
    const firstMessWithPhoto = (messes || []).find((m) => (m.photos || []).length > 0) || null;

    return {
      purposeRoomPhoto: secondRoom ? getListingPhotos(secondRoom)[0] : null,
      purposeMessPhoto: firstMessWithPhoto ? firstMessWithPhoto.photos[0] : null,
    };
  }, [listings, messes]);

  return (
    <div className="rm-site rm-ab">
      {/* Section 1 — Editorial Brand Introduction */}
      <section className="rm-ab-hero">
        <div className="market-width rm-ab-hero-grid">
          <div className="rm-ab-hero-copy">
            <p className="rm-ab-kicker">The story behind RoomMitra</p>
            <h1>More than finding a place. Finding your place.</h1>
            <p className="rm-ab-lead">
              Moving to a new city comes with enough challenges. Finding a comfortable place to
              stay and a reliable meal shouldn&rsquo;t be one of them. RoomMitra is built to make
              these everyday essentials easier to discover.
            </p>
          </div>

          <div className="rm-ab-hero-media">
            <div className="rm-ab-hero-photo">
              <img
                src={aboutLivingPhoto}
                alt="Sunlit everyday living and dining space inside a city apartment"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — Why RoomMitra Exists */}
      <section className="rm-ab-section">
        <div className="market-width rm-ab-split">
          <div className="rm-ab-split-head">
            <p className="rm-ab-eyebrow">Why RoomMitra exists</p>
            <h2>Finding a place shouldn&rsquo;t be this complicated.</h2>
          </div>

          <div className="rm-ab-narrative">
            <p className="rm-ab-narrative-lead">
              Relocating for studies or work comes with enough adjustments on its own. Yet the basic
              questions—where you will live, what the real monthly cost looks like, and where you
              will eat every day—often take far more effort than they should.
            </p>

            <ul className="rm-ab-problem-list">
              {WHY_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <p className="rm-ab-narrative-close">
              RoomMitra brings these essentials into one calm, structured space so you can focus on
              settling in rather than piecing together fragmented leads.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3 — Our Purpose */}
      <section className="rm-ab-section rm-ab-section-rule">
        <div className="market-width">
          <div className="rm-ab-section-intro">
            <p className="rm-ab-eyebrow">Our purpose</p>
            <h2>One platform. Everyday essentials.</h2>
          </div>

          <div className="rm-ab-purpose-grid">
            <article className="rm-ab-purpose-panel is-rooms">
              {purposeRoomPhoto && (
                <div className="rm-ab-purpose-media">
                  <RoomPhotoVisual photo={purposeRoomPhoto} />
                </div>
              )}
              <div className="rm-ab-purpose-body">
                <h3>Rooms &amp; Accommodation</h3>
                <p>
                  Discover rooms, flats, PGs, hostels and shared accommodation based on location,
                  budget and preferences.
                </p>
                <button
                  type="button"
                  className="rm-ab-text-link"
                  onClick={() => navigateTo('home')}
                >
                  <span>Browse rooms</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </article>

            <article className="rm-ab-purpose-panel is-mess">
              {purposeMessPhoto && (
                <div className="rm-ab-purpose-media">
                  <RoomPhotoVisual photo={purposeMessPhoto} />
                </div>
              )}
              <div className="rm-ab-purpose-body">
                <h3>Mess &amp; Food</h3>
                <p>
                  Discover monthly mess services, meal options, pricing and relevant details.
                </p>
                <button
                  type="button"
                  className="rm-ab-text-link is-mess"
                  onClick={() => navigateTo('mess')}
                >
                  <span>Explore mess services</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 4 — What We Believe In */}
      <section className="rm-ab-section rm-ab-section-rule">
        <div className="market-width rm-ab-split">
          <div className="rm-ab-split-head">
            <p className="rm-ab-eyebrow">What we believe in</p>
            <h2>Built on practical values.</h2>
          </div>

          <dl className="rm-ab-values-grid">
            {VALUES.map((val) => (
              <div key={val.title} className="rm-ab-value-item">
                <dt>{val.title}</dt>
                <dd>{val.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Section 5 — Our Approach */}
      <section className="rm-ab-section rm-ab-section-rule">
        <div className="market-width">
          <div className="rm-ab-section-intro">
            <p className="rm-ab-eyebrow">Our approach</p>
            <h2>Less confusion. Better decisions.</h2>
          </div>

          <ol className="rm-ab-approach-grid">
            {APPROACH_STEPS.map((step) => (
              <li key={step.num} className="rm-ab-approach-step">
                <span className="rm-ab-approach-num">{step.num}</span>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 6 — Closing Brand Statement */}
      <section className="rm-ab-closing">
        <div className="market-width rm-ab-closing-inner">
          <div className="rm-ab-closing-copy">
            <h2>Wherever life takes you, find a place that feels right.</h2>
            <p>RoomMitra is being built to make everyday living decisions a little simpler.</p>
          </div>
          <div className="rm-ab-closing-actions">
            <button
              type="button"
              className="rm-ab-btn-primary"
              onClick={() => navigateTo('home')}
            >
              Explore listings
            </button>
            <button
              type="button"
              className="rm-ab-text-link is-mess"
              onClick={() => navigateTo('mess')}
            >
              <span>Explore mess services</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
