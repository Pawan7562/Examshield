import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Phone, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { BRAND_INFO, PORTAL_LINKS } from '../../../content/landingContent';
import InstitutionalDemoForm from '../InstitutionalDemoForm';

export default function FinalCta() {
  const { user } = useAuth();
  const pricingTarget =
    user && user.role === 'admin' ? '/admin/billing' : PORTAL_LINKS.pricing;

  return (
    <section
      id="request-demo"
      className="es-section nx-navy-cta-section"
      aria-labelledby="final-cta-heading"
    >
      <div className="es-container">
        <div className="nx-navy-cta-grid">
          {/* Left Side — Executive Value Summary on Deep Navy */}
          <div className="nx-navy-cta-copy">
            <span className="nx-navy-eyebrow">
              <ShieldCheck size={14} aria-hidden="true" /> INSTITUTIONAL ONBOARDING
            </span>

            <h2 id="final-cta-heading" className="nx-navy-cta-title">
              Ready to modernize your campus examinations?
            </h2>

            <p className="nx-navy-cta-desc">
              Launch a full departmental pilot with live AI proctoring, automated objective &amp; coding evaluation, and dedicated admin workspace — configured in hours.
            </p>

            <ul className="nx-navy-checks" role="list">
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Includes live pilot walkthrough tailored to your exam rules</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Full role-based Admin, Faculty &amp; Student portal demonstration</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Direct campus deployment support via Phone &amp; Email</span>
              </li>
            </ul>

            <div className="nx-navy-actions">
              <Link to={PORTAL_LINKS.registerInstitution} className="es-btn es-btn-primary es-btn-md">
                Start Free Institution Account <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to={pricingTarget} className="nx-navy-outline-btn">
                View INR Pricing Plans
              </Link>
            </div>

            <div className="nx-navy-direct-row">
              <a href={`tel:${BRAND_INFO.phone}`} className="nx-navy-direct-link">
                <Phone size={14} aria-hidden="true" /> {BRAND_INFO.phone}
              </a>
              <a href={`mailto:${BRAND_INFO.email}`} className="nx-navy-direct-link">
                <Mail size={14} aria-hidden="true" /> {BRAND_INFO.email}
              </a>
            </div>
          </div>

          {/* Right Side — Clean Elevated White Card Wrapping Demo Form */}
          <div className="nx-navy-form-card">
            <InstitutionalDemoForm
              sourcePage="/"
              title="Schedule Your Live Campus Demo"
              subtitle="Submit your institutional details. Our deployment team responds quickly via phone or email."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
