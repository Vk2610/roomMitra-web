import { ArrowLeft } from 'lucide-react';
import React from 'react';
import { SiteFooter } from '../layout/SiteFooter';
import { useAppState } from '../../store/AppStateContext';
import '../../theme/site.css';

export function LegalPageLayout({
  kicker,
  title,
  lastUpdated,
  version,
  lead,
  notice,
  sections,
  crossLinkLabel,
  crossLinkScreen,
}) {
  const { navigateBack, navigateTo } = useAppState();

  const handleJump = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="rm-site rm-ab rm-legal">
      <section className="rm-ab-hero rm-legal-hero">
        <div className="market-width">
          <button
            type="button"
            onClick={navigateBack}
            className="market-link rm-legal-back"
          >
            <ArrowLeft size={17} /> Back
          </button>

          <div className="rm-legal-hero-inner">
            <p className="rm-ab-kicker">{kicker}</p>
            <h1>{title}</h1>
            <div className="rm-legal-meta" aria-label="Document metadata">
              <span>
                <strong>Last updated:</strong> {lastUpdated}
              </span>
              {version && (
                <span>
                  <strong>Version:</strong> {version}
                </span>
              )}
            </div>
            {lead && <p className="rm-ab-lead">{lead}</p>}
            {notice && <div className="rm-legal-callout is-note">{notice}</div>}
          </div>
        </div>
      </section>

      <section className="rm-ab-section rm-legal-body">
        <div className="market-width rm-legal-grid">
          <aside className="rm-legal-toc-wrap">
            <nav className="rm-legal-toc" aria-label="Table of contents">
              <p className="rm-legal-toc-title">On this page</p>
              <ol>
                {sections.map((section, idx) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} onClick={(e) => handleJump(e, section.id)}>
                      <span className="rm-legal-toc-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <details className="rm-legal-toc-mobile">
              <summary>Table of contents ({sections.length} sections)</summary>
              <ol>
                {sections.map((section, idx) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} onClick={(e) => handleJump(e, section.id)}>
                      <span className="rm-legal-toc-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          </aside>

          <article className="rm-legal-content">
            {sections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className="rm-legal-section"
                aria-labelledby={`${section.id}-heading`}
              >
                <div className="rm-legal-section-head">
                  <span className="rm-legal-num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 id={`${section.id}-heading`}>{section.title}</h2>
                </div>
                <div className="rm-legal-section-body">{section.content}</div>
              </section>
            ))}

            {crossLinkLabel && crossLinkScreen && (
              <div className="rm-legal-crosslink">
                <p>Related document</p>
                <button
                  type="button"
                  onClick={() => navigateTo(crossLinkScreen)}
                  className="rm-ab-text-link"
                >
                  <span>{crossLinkLabel}</span>
                </button>
              </div>
            )}
          </article>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
