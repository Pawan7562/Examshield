import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Mail, Phone, ShieldCheck, Calendar } from 'lucide-react';
import { blogArticles } from '../../../pages/public/blogData';
import { BRAND_INFO, PORTAL_LINKS } from '../../../content/landingContent';
import { useRevealRef } from './LandingVisuals';

export default function ResourcesAndTrustSection() {
  const [ref, visible] = useRevealRef(0.12);
  const featuredGuides = blogArticles.slice(0, 3);

  return (
    <section
      id="resources"
      ref={ref}
      className={`es-section nx-resources-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="resources-heading"
    >
      <div className="es-container">
        <div className="nx-res-header">
          <div>
            <span className="nx-eyebrow-pill">RESOURCES &amp; IMPLEMENTATION GUIDES</span>
            <h2 id="resources-heading" className="nx-section-title" style={{ marginBottom: 8 }}>
              Practical playbooks for exam controllers &amp; IT leads
            </h2>
            <p className="nx-section-desc" style={{ margin: 0 }}>
              Architecture notes and evaluation guides authored by our engineering team in Mohali.
            </p>
          </div>
          <Link to={PORTAL_LINKS.blog} className="es-btn es-btn-secondary es-btn-md">
            <span>Browse all guides</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="nx-res-grid" role="list">
          {featuredGuides.map((article) => (
            <article key={article.slug} className="nx-res-card" role="listitem">
              <div className="nx-res-meta-top">
                <span className="nx-res-cat">{article.category}</span>
                <span className="nx-res-time">
                  <Clock size={12} aria-hidden="true" /> {article.readTime}
                </span>
              </div>
              <h3 className="nx-res-title">
                <Link to={`/blog/${article.slug}`}>{article.title}</Link>
              </h3>
              <p className="nx-res-summary">{article.summary}</p>
              <Link to={`/blog/${article.slug}`} className="nx-res-read">
                <span>Read guide</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>

        {/* Verified Company & Direct Support Strip (factual facts only) */}
        <div className="nx-company-strip" aria-label="Company ownership and support details">
          <div className="nx-company-strip-item">
            <ShieldCheck size={17} aria-hidden="true" />
            <div>
              <strong>Built by Nexify Forge</strong>
              <span>Direct engineering accountability</span>
            </div>
          </div>
          <div className="nx-company-strip-item">
            <MapPin size={17} aria-hidden="true" />
            <div>
              <strong>{BRAND_INFO.hqLocation}</strong>
              <span>IST-aligned exam day operations</span>
            </div>
          </div>
          <div className="nx-company-strip-item">
            <Calendar size={17} aria-hidden="true" />
            <div>
              <strong>Operating since {BRAND_INFO.foundedDate}</strong>
              <span>Dedicated institutional roadmap</span>
            </div>
          </div>
          <div className="nx-company-strip-item">
            <Mail size={17} aria-hidden="true" />
            <div>
              <a href={`mailto:${BRAND_INFO.email}`}>{BRAND_INFO.email}</a>
              <span>
                <Phone size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} aria-hidden="true" />
                {BRAND_INFO.phone}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
