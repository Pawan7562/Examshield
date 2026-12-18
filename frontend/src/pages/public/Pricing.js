import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../../components/common/SEOHead';
import { ArrowRight, Check, X, CreditCard, Building2, ChevronDown } from 'lucide-react';
import PublicLayout from '../../components/public/PublicLayout';
import { PRICING_TIERS, PORTAL_LINKS } from '../../content/landingContent';
import './Home.css';
import './PublicTheme.css';

const TIER_CLASSIFICATION = {
  basic: 'Department Starter',
  standard: 'Campus Growth Suite',
  premium: 'University Grid',
};

const COMPARISON_ROWS = [
  { label: 'Active Candidate Seats', vals: ['Up to 50', 'Up to 200', 'Unlimited'] },
  { label: 'Monthly Examination Slots', vals: ['10 / month', '50 / month', 'Unlimited'] },
  { label: 'MCQs & Negative Marking', vals: [true, true, true] },
  { label: 'Descriptive & Practical Theory', vals: [true, true, true] },
  { label: 'Multi-Language Coding Compiler (8+ Languages)', vals: [false, true, true] },
  { label: 'Fullscreen Kiosk & 3-Strike Tab Lock', vals: [true, true, true] },
  { label: 'Live Invigilation Cockpit + AI Face/Audio', vals: [false, true, true] },
  { label: 'AI Question Paper Studio + Custom Branding', vals: [false, false, true] },
  { label: 'Dedicated Onboarding & Campus SLA', vals: ['Email', 'Priority', 'Dedicated'] },
];

const PRICING_FAQS = [
  {
    q: 'Can our institution switch tiers between semesters?',
    a: 'Yes. Colleges and coaching institutes can upgrade ahead of end-semester examination windows and scale down between terms from the Admin Console billing panel.',
  },
  {
    q: 'How does the 14-day campus pilot work?',
    a: 'Your faculty team receives a full institutional workspace to import a test batch, run mock MCQ or coding exams with proctoring enabled, and evaluate reports with zero setup fee.',
  },
  {
    q: 'Are there per-student hidden surcharges above quoted prices?',
    a: 'No. Every plan specifies clear seat quotas and monthly assessment slots in INR with zero surprise per-attempt add-on fees.',
  },
  {
    q: 'Do you support custom university RFPs or multi-campus agreements?',
    a: 'Yes. Autonomous universities and educational trusts conducting exams for 5,000+ simultaneous students can request dedicated cluster provisioning and SLA billing via our engineering team.',
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const pricingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Nexify Examina Institutional License',
    description:
      'Enterprise AI exam-proctoring SaaS for colleges and universities with biometric facial verification and kiosk lockdown.',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: '999',
      highPrice: '7999',
      offerCount: '3',
    },
  };

  return (
    <PublicLayout>
      <SEOHead
        title="College & University Exam Pricing Plans | Nexify Examina"
        description="Transparent pricing for colleges and universities: Basic, Standard, and Premium tiers with online examinations, coding compiler, and live AI proctoring."
        keywords="college exam platform pricing, university exam software cost, online proctoring pricing, school assessment software plans, AI proctoring cost"
        canonical="https://exam.nexifyforge.in/pricing"
        jsonLd={pricingJsonLd}
      />

      {/* Executive Pricing Hero + Plan Cards */}
      <section className="es-section es-pricing-section" style={{ paddingTop: '64px' }}>
        <div className="es-container">
          <div className="es-section-header">
            <div className="es-section-eyebrow">
              <CreditCard size={14} aria-hidden="true" />
              <span>TRANSPARENT INSTITUTIONAL PRICING</span>
            </div>
            <h1 className="es-section-title">
              Predictable INR pricing for schools, colleges &amp; universities
            </h1>
            <p className="es-section-desc">
              Start with a 14-day guided campus pilot or select an institutional plan with zero desktop downloads and zero hidden student fees.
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
                  {tier.badge && <span className="es-popular-pill">{tier.badge}</span>}

                  <div className="es-price-card-head">
                    <span className="nx-tier-class">
                      {TIER_CLASSIFICATION[tier.id] || 'Institutional Plan'}
                    </span>
                    <h2 className="es-tier-name">{tier.name}</h2>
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
                    to={`/register?plan=${tier.id}&billing=${annual ? 'annually' : 'monthly'}`}
                    className={`es-btn es-btn-full es-btn-md ${tier.highlight ? 'es-btn-primary' : 'es-btn-secondary'}`}
                  >
                    <span>Get Started with {tier.name.split(' ')[0]}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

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
          <p style={{ margin: '14px 0 0', textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
            All prices are in INR. Applicable taxes (including GST where registered) are disclosed before payment. Subscription duration starts upon Super Admin approval — see our{' '}
            <Link to="/refund-policy" style={{ color: '#1d4ed8', fontWeight: 600 }}>Refund &amp; Cancellation Policy</Link> and{' '}
            <Link to="/terms" style={{ color: '#1d4ed8', fontWeight: 600 }}>Terms &amp; Conditions</Link>.
          </p>
        </div>
      </section>

      {/* Enterprise Matrix Comparison Table */}
      <section className="es-section nx-editorial-section" aria-labelledby="compare-heading">
        <div className="es-container">
          <div className="es-section-header">
            <span className="nx-eyebrow-plain">CAPABILITY BREAKDOWN</span>
            <h2 id="compare-heading" className="es-section-title">
              Compare Plans at a Glance
            </h2>
            <p className="es-section-desc">
              Every plan includes encrypted question delivery, Chrome/Edge/Safari browser lockdown, and administrator-controlled result release.
            </p>
          </div>

          <div className="nx-compare-table-wrap">
            <table className="nx-compare-table">
              <thead>
                <tr>
                  <th>Platform Capability</th>
                  {PRICING_TIERS.map((tier) => (
                    <th key={tier.id} className={tier.highlight ? 'is-featured' : ''}>
                      <span>{tier.name}</span>
                      <strong>
                        &#8377;{(annual ? tier.annualMonthlyPrice : tier.monthlyPrice).toLocaleString('en-IN')}/mo
                      </strong>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <td className="nx-cmp-feature">{row.label}</td>
                    {row.vals.map((val, idx) => (
                      <td key={idx} className={`nx-cmp-val ${idx === 1 ? 'is-featured' : ''}`}>
                        {typeof val === 'boolean' ? (
                          val ? (
                            <span className="nx-cmp-yes" aria-label="Included">
                              <Check size={16} />
                            </span>
                          ) : (
                            <span className="nx-cmp-no" aria-label="Not included">
                              <X size={15} />
                            </span>
                          )
                        ) : (
                          <strong>{val}</strong>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="es-section" style={{ background: '#ffffff' }} aria-labelledby="pricing-faq-heading">
        <div className="es-container" style={{ maxWidth: '820px' }}>
          <div className="es-section-header" style={{ marginBottom: '32px' }}>
            <span className="nx-eyebrow-plain">BILLING &amp; ONBOARDING FAQ</span>
            <h2 id="pricing-faq-heading" className="es-section-title">
              Common Billing Questions
            </h2>
          </div>

          <div className="nx-faq-list">
            {PRICING_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className={`nx-faq-row ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="nx-faq-btn"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`nx-faq-chevron ${isOpen ? 'open' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="nx-faq-panel">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
