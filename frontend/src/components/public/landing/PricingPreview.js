import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, CreditCard, Building2 } from 'lucide-react';
import { PRICING_TIERS, PORTAL_LINKS } from '../../../content/landingContent';

const TIER_CLASSIFICATION = {
  basic: 'Department Starter',
  standard: 'Campus Growth Suite',
  premium: 'University Grid',
};

export default function PricingPreview() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="es-section es-pricing-section" aria-labelledby="pricing-heading">
      <div className="es-container">
        <div className="es-section-header">
          <div className="es-section-eyebrow">
            <CreditCard size={14} aria-hidden="true" />
            <span>TRANSPARENT INSTITUTIONAL PRICING</span>
          </div>
          <h2 id="pricing-heading" className="es-section-title">
            Predictable plans for departments, colleges &amp; universities
          </h2>
          <p className="es-section-desc">
            Start with a 14-day pilot or choose a predictable monthly or annual subscription with zero per-student hidden fees.
          </p>

          <div className="es-pricing-toggle-wrap" role="group" aria-label="Billing interval toggle">
            <button
              type="button"
              className={`es-billing-btn ${!annual ? 'active' : ''}`}
              onClick={() => setAnnual(false)}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              className={`es-billing-btn ${annual ? 'active' : ''}`}
              onClick={() => setAnnual(true)}
            >
              <span>Annual Billing</span>
              <span className="es-save-badge">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="es-pricing-grid" role="list">
          {PRICING_TIERS.map((tier) => {
            const displayPrice = annual ? tier.annualMonthlyPrice : tier.monthlyPrice;
            return (
              <article
                key={tier.id}
                className={`es-pricing-card ${tier.highlight ? 'highlighted' : ''}`}
                role="listitem"
              >
                {tier.badge && (
                  <span className="es-popular-pill">{tier.badge}</span>
                )}

                <div className="es-price-card-head">
                  <span className="nx-tier-class">{TIER_CLASSIFICATION[tier.id] || 'Institutional Plan'}</span>
                  <h3 className="es-tier-name">{tier.name}</h3>
                  <p className="es-tier-tagline">{tier.tagline}</p>
                </div>

                <div className="es-price-amount-row">
                  <span className="es-currency">&#8377;</span>
                  <span className="es-price-num">{displayPrice.toLocaleString('en-IN')}</span>
                  <span className="es-price-period">/ month</span>
                </div>
                {annual && (
                  <div className="es-annual-note">
                    Billed annually at &#8377;{tier.annualTotal.toLocaleString('en-IN')} / year
                  </div>
                )}

                <ul className="es-tier-features" role="list">
                  {tier.features.map((feat) => (
                    <li key={feat} className="es-tier-feat-item">
                      <Check size={15} className="es-check-icon" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={tier.id === 'premium' ? PORTAL_LINKS.demoRequest : PORTAL_LINKS.registerInstitution}
                  className={`es-btn es-btn-full es-btn-md ${tier.highlight ? 'es-btn-primary' : 'es-btn-secondary'}`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>

        {/* Custom Multi-Campus Callout */}
        <div className="nx-enterprise-pricing-bar">
          <div className="nx-ent-bar-left">
            <div className="nx-ent-icon" aria-hidden="true">
              <Building2 size={18} />
            </div>
            <div>
              <strong>State Universities, Autonomous Councils &amp; Custom Tenders</strong>
              <p>Need dedicated multi-campus clusters, custom branding, or support for 5,000+ concurrent examinees?</p>
            </div>
          </div>
          <Link to={PORTAL_LINKS.demoRequest} className="es-btn es-btn-secondary es-btn-md">
            <span>Request Custom Quote</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="es-section-action-center">
          <Link to={PORTAL_LINKS.pricing} className="es-link-inline-cta">
            <span>Compare detailed plan matrix &amp; institutional quotas</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
