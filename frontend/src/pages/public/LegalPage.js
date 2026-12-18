import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  FileText,
} from 'lucide-react';
import PublicLayout from '../../components/public/PublicLayout';
import SEOHead from '../../components/common/SEOHead';
import { LEGAL_DOCUMENTS, LEGAL_DOC_BY_SLUG, LEGAL_META, COMPLIANCE_MATRIX } from './legalData';
import './LegalPages.css';

const NAV_GROUPS = ['Overview', 'Core Policies', 'Data & Consent', 'Billing & Consumer', 'Proctoring & Security'];

export default function LegalPage({ docSlug = 'legal' }) {
  const doc = LEGAL_DOC_BY_SLUG[docSlug];
  if (!doc) return <Navigate to="/legal" replace />;

  const canonical = `https://exam.nexifyforge.in${doc.route}`;
  const isOverview = doc.slug === 'legal';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: doc.title,
        description: doc.seoDesc,
        dateModified: '2026-12-19',
        publisher: {
          '@type': 'Organization',
          name: 'Nexify Examina (Nexify Forge)',
          url: 'https://exam.nexifyforge.in/',
        },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://exam.nexifyforge.in/' },
            { '@type': 'ListItem', position: 2, name: 'Legal & Compliance', item: 'https://exam.nexifyforge.in/legal' },
            ...(isOverview
              ? []
              : [{ '@type': 'ListItem', position: 3, name: doc.shortLabel, item: canonical }]),
          ],
        },
      },
    ],
  };

  return (
    <PublicLayout>
      <SEOHead
        title={doc.seoTitle}
        description={doc.seoDesc}
        keywords={`${doc.shortLabel}, Nexify Examina legal, DPDP Act 2023 exam software, IT Act 2000 India, CERT-In compliance, online proctoring privacy`}
        canonical={canonical}
        jsonLd={jsonLd}
      />

      <div className="nx-legal-shell">
        {/* Breadcrumbs */}
        <nav className="nx-legal-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          {isOverview ? (
            <span className="is-current">Trust &amp; Legal Center</span>
          ) : (
            <>
              <Link to="/legal">Trust &amp; Legal Center</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="is-current">{doc.shortLabel}</span>
            </>
          )}
        </nav>

        <div className="nx-legal-layout">
          {/* Persistent Sidebar Policy Directory */}
          <aside className="nx-legal-sidebar" aria-label="Legal policies navigation">
            <div className="nx-legal-side-card">
              <div className="nx-legal-side-title">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Legal &amp; Compliance</span>
              </div>

              {NAV_GROUPS.map((group) => {
                const items = LEGAL_DOCUMENTS.filter((d) => d.navGroup === group);
                return (
                  <div key={group} className="nx-legal-nav-group">
                    <div className="nx-legal-nav-group-label">{group}</div>
                    <ul>
                      {items.map((item) => (
                        <li key={item.slug}>
                          <Link
                            to={item.route}
                            className={`nx-legal-nav-link ${item.slug === doc.slug ? 'active' : ''}`}
                          >
                            {item.shortLabel}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              <div className="nx-legal-side-contact">
                <div><strong>Grievance Desk</strong></div>
                <a href={`mailto:${LEGAL_META.email}`}>
                  <Mail size={12} aria-hidden="true" /> {LEGAL_META.email}
                </a>
                <a href={`tel:${LEGAL_META.phone}`}>
                  <Phone size={12} aria-hidden="true" /> {LEGAL_META.phone}
                </a>
              </div>
            </div>
          </aside>

          {/* Main Policy Article */}
          <article className="nx-legal-article">
            <header className="nx-legal-header">
              <span className="nx-legal-badge">{doc.badge}</span>
              <h1 className="nx-legal-title">{doc.title}</h1>
              <p className="nx-legal-summary">{doc.summary}</p>
              <div className="nx-legal-meta-row">
                <span><strong>Operator:</strong> {LEGAL_META.operatorName}</span>
                <span><strong>Effective:</strong> {LEGAL_META.effectiveDate}</span>
                <span><strong>Last Updated:</strong> {LEGAL_META.lastUpdated}</span>
                <span><strong>Jurisdiction:</strong> {LEGAL_META.jurisdiction}</span>
              </div>
            </header>

            <div className="nx-legal-status-banner" role="note">
              <AlertCircle size={17} aria-hidden="true" />
              <p>{doc.statusNote}</p>
            </div>

            {isOverview && (
              <>
                <section className="nx-legal-section">
                  <h2>Indian Regulatory Applicability Matrix</h2>
                  <p>
                    Summary distinguishing mandatory laws in force, staggered DPDP Rules 2025 commencement dates, and technical best-practice benchmarks.
                  </p>
                  <div className="nx-legal-table-wrap">
                    <table className="nx-legal-table">
                      <thead>
                        <tr>
                          <th>Law / Framework</th>
                          <th>Classification</th>
                          <th>Effective Timeline</th>
                          <th>Key Platform Obligations</th>
                        </tr>
                      </thead>
                      <tbody>
                        {COMPLIANCE_MATRIX.map((row) => (
                          <tr key={row.law}>
                            <td><strong>{row.law}</strong></td>
                            <td><span className="nx-legal-pill">{row.type}</span></td>
                            <td>{row.effective}</td>
                            <td>{row.notes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="nx-legal-section">
                  <h2>All Published Policies &amp; Disclosures</h2>
                  <div className="nx-legal-cards-grid">
                    {LEGAL_DOCUMENTS.filter((d) => d.slug !== 'legal').map((item) => (
                      <Link key={item.slug} to={item.route} className="nx-legal-index-card">
                        <div className="nx-legal-ic-head">
                          <FileText size={16} aria-hidden="true" />
                          <span>{item.navGroup}</span>
                        </div>
                        <h3>{item.shortLabel}</h3>
                        <p>{item.summary}</p>
                        <span className="nx-legal-ic-cta">
                          Read document <ArrowRight size={13} aria-hidden="true" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            )}

            {doc.sections.map((sec) => (
              <section key={sec.heading} className="nx-legal-section">
                <h2>{sec.heading}</h2>
                {sec.body && sec.body.map((para, idx) => <p key={idx}>{para}</p>)}
                {sec.bullets && (
                  <ul className="nx-legal-bullets">
                    {sec.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="nx-legal-table-wrap">
                    <table className="nx-legal-table">
                      <thead>
                        <tr>
                          {sec.table.headers.map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((r, rIdx) => (
                          <tr key={rIdx}>
                            {r.map((cell, cIdx) => (
                              <td key={cIdx}>{cIdx === 0 ? <strong>{cell}</strong> : cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {/* Consistent Legal Contact Footer Card */}
            <section className="nx-legal-footer-box">
              <div>
                <h3>Questions, Data Requests, or Legal Correspondence</h3>
                <p>
                  <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} aria-hidden="true" />
                  {LEGAL_META.address}
                </p>
              </div>
              <div className="nx-legal-footer-actions">
                <a href={`mailto:${LEGAL_META.email}`} className="es-btn es-btn-primary es-btn-sm">
                  Email Grievance Desk
                </a>
                <Link to="/contact" className="es-btn es-btn-secondary es-btn-sm">
                  Contact Support
                </Link>
              </div>
            </section>
          </article>
        </div>
      </div>
    </PublicLayout>
  );
}
