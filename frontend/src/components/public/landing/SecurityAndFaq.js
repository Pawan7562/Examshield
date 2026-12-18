import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Laptop,
  Server,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  SECURITY_PILLARS,
  INSTITUTIONAL_FAQS,
  PORTAL_LINKS,
} from '../../../content/landingContent';
import { useRevealRef } from './LandingVisuals';

function getSecurityIcon(iconName) {
  switch (iconName) {
    case 'Laptop':
      return <Laptop size={18} aria-hidden="true" />;
    case 'Server':
      return <Server size={18} aria-hidden="true" />;
    case 'CheckCircle2':
      return <CheckCircle2 size={18} aria-hidden="true" />;
    case 'ShieldCheck':
    default:
      return <ShieldCheck size={18} aria-hidden="true" />;
  }
}

export default function SecurityAndFaq() {
  const [openIndex, setOpenIndex] = useState(0);
  const [ref, visible] = useRevealRef(0.12);

  const toggleIndex = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section
      id="security"
      ref={ref}
      className={`es-section nx-sec-faq-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="security-heading"
    >
      <div className="es-container">
        <div className="nx-sec-faq-grid">
          {/* Left Column — Security, Tenant Isolation & Infrastructure */}
          <div className="nx-sec-col">
            <span className="nx-eyebrow-pill">
              <Lock size={12} aria-hidden="true" /> SECURITY & RELIABILITY
            </span>
            <h2 id="security-heading" className="nx-section-title">
              Built for institutional privacy and zero-fail exam days
            </h2>
            <p className="nx-section-desc">
              Strict multi-tenant data isolation, encrypted question papers, and 16-node cluster throughput ensure your institutional exams never go down.
            </p>

            <div className="nx-sec-pillar-list" role="list">
              {SECURITY_PILLARS.map((pillar) => (
                <article key={pillar.id} className="nx-sec-pillar-row" role="listitem">
                  <div className="nx-sec-pillar-icon" aria-hidden="true">
                    {getSecurityIcon(pillar.iconName)}
                  </div>
                  <div className="nx-sec-pillar-body">
                    <div className="nx-sec-pillar-head">
                      <h3>{pillar.title}</h3>
                      <span className="nx-sec-pillar-badge">{pillar.badge}</span>
                    </div>
                    <p>{pillar.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="nx-sec-links-row" style={{ flexWrap: 'wrap', gap: '14px 22px' }}>
              <Link to="/security-disclosure" className="nx-inline-link">
                Security &amp; CERT-In Disclosure <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/proctoring-disclosure" className="nx-inline-link muted">
                Proctoring Disclosure
              </Link>
              <Link to="/privacy" className="nx-inline-link muted">
                Privacy Policy
              </Link>
              <Link to="/legal" className="nx-inline-link muted">
                Trust &amp; Legal Center
              </Link>
            </div>
          </div>

          {/* Right Column — Institutional FAQ Accordion */}
          <div id="faq" className="nx-faq-col">
            <span className="nx-eyebrow-plain">INSTITUTIONAL FAQ</span>
            <h2 id="faq-heading" className="nx-subhead-lg">
              Common questions from exam controllers & IT leads
            </h2>

            <div
              className="nx-faq-list"
              role="region"
              aria-label="Frequently asked questions"
            >
              {INSTITUTIONAL_FAQS.map((faq, index) => {
                const isOpen = openIndex === index;
                return (
                  <div
                    key={faq.q}
                    className={`nx-faq-row ${isOpen ? 'open' : ''}`}
                  >
                    <button
                      type="button"
                      className="nx-faq-btn"
                      onClick={() => toggleIndex(index)}
                      aria-expanded={isOpen}
                      aria-controls={`nx-faq-panel-${index}`}
                      id={`nx-faq-trigger-${index}`}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={18}
                        className={`nx-faq-chevron ${isOpen ? 'open' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id={`nx-faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`nx-faq-trigger-${index}`}
                      className={`nx-faq-panel ${isOpen ? 'open' : ''}`}
                      hidden={!isOpen}
                    >
                      <p>{faq.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 18 }}>
              <Link to={PORTAL_LINKS.faq} className="nx-inline-link">
                Browse full institutional FAQ directory{' '}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
