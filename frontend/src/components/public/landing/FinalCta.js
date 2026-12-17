import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Phone, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { BRAND_INFO, PORTAL_LINKS } from '../../../content/landingContent';
import InstitutionalDemoForm from '../InstitutionalDemoForm';

export default function FinalCta() {
  const { user } = useAuth();

  return (
    <section id="request-demo" className="es-section es-final-cta-section" aria-labelledby="final-cta-heading">
      <div className="es-container">
        <div className="es-conversion-grid">
          {/* Left Side: Persuasive Enterprise Trial Info */}
          <div className="es-conversion-copy">
            <div className="es-section-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              <span>START YOUR INSTITUTIONAL PILOT</span>
            </div>

            <h2 id="final-cta-heading" className="es-conversion-title">
              Ready to modernize your campus examinations?
            </h2>

            <p className="es-conversion-desc">
              Launch a controlled mock test with your own faculty and students in under 48 hours. Get a guided technical walkthrough or register your institutional console immediately.
            </p>

            <ul className="es-conversion-checklist" role="list">
              <li>
                <CheckCircle2 size={16} className="es-check-icon" aria-hidden="true" />
                <span>Guided walkthrough tailored to your exam patterns</span>
              </li>
              <li>
                <CheckCircle2 size={16} className="es-check-icon" aria-hidden="true" />
                <span>Full access to MCQ, Coding IDE &amp; AI Proctoring controls</span>
              </li>
              <li>
                <CheckCircle2 size={16} className="es-check-icon" aria-hidden="true" />
                <span>Zero desktop software or browser extension setup</span>
              </li>
            </ul>

            <div className="es-conversion-actions">
              <Link
                to={user ? '/admin/dashboard' : PORTAL_LINKS.registerInstitution}
                className="es-btn es-btn-secondary es-btn-md"
              >
                <span>{user ? 'Open Console' : 'Register Institution Self-Serve'}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="es-conversion-direct-contact">
              <a href={`tel:${BRAND_INFO.phone}`} className="es-direct-link">
                <Phone size={15} aria-hidden="true" />
                <span>{BRAND_INFO.phone}</span>
              </a>
              <a href={`mailto:${BRAND_INFO.email}`} className="es-direct-link">
                <Mail size={15} aria-hidden="true" />
                <span>{BRAND_INFO.email}</span>
              </a>
            </div>
          </div>

          {/* Right Side: Live Integrated Demo Request Form */}
          <div className="es-conversion-form-wrap">
            <InstitutionalDemoForm
              sourcePage="/"
              title="Schedule Your Campus Demo"
              subtitle="Fill out your institutional details for a personalized pilot setup within 24 hours."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
