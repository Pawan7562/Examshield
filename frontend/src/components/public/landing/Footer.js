import React from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  ChevronUp,
  MapPin
} from 'lucide-react';
import logoImg from '../../../assets/logo-mark.png';
import { BRAND_INFO, PORTAL_LINKS } from '../../../content/landingContent';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="es-footer" role="contentinfo">
      <div className="es-container">
        <div className="es-footer-grid-clean">
          {/* Column 1: Brand & Contact */}
          <div className="es-footer-col es-footer-col-brand">
            <Link to="/" className="es-footer-brand-logo" aria-label="Nexify Examina home">
              <img src={logoImg} alt="Nexify Examina Logo" className="es-footer-logo-img" />
              <span className="es-brand-name">
                Nexify <span className="es-brand-accent">Examina</span>
              </span>
            </Link>

            <p className="es-footer-brand-desc">
              Enterprise online examination, multi-language coding assessment, and AI proctoring platform engineered in Mohali, Punjab for educational institutions.
            </p>

            <div className="es-footer-contact-items">
              <div className="es-footer-contact-row">
                <MapPin size={14} className="es-contact-icon" aria-hidden="true" />
                <span>{BRAND_INFO.hqLocation}</span>
              </div>
              <div className="es-footer-contact-row">
                <Phone size={14} className="es-contact-icon" aria-hidden="true" />
                <a href={`tel:${BRAND_INFO.phone}`}>{BRAND_INFO.phone}</a>
              </div>
              <div className="es-footer-contact-row">
                <Mail size={14} className="es-contact-icon" aria-hidden="true" />
                <a href={`mailto:${BRAND_INFO.email}`}>{BRAND_INFO.email}</a>
              </div>
            </div>
          </div>

          {/* Column 2: Platform */}
          <div className="es-footer-col">
            <h4 className="es-footer-heading">Platform</h4>
            <ul className="es-footer-links-list" role="list">
              <li><Link to="/features">Features &amp; Security</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/ai-proctoring-software">AI Proctoring Software</Link></li>
              <li><Link to="/coding-assessment-platform">Coding Compiler Sandbox</Link></li>
              <li><Link to="/pricing">Institutional Pricing</Link></li>
            </ul>
          </div>

          {/* Column 3: Institutions */}
          <div className="es-footer-col">
            <h4 className="es-footer-heading">Solutions</h4>
            <ul className="es-footer-links-list" role="list">
              <li><Link to="/college-examination-software">College Exam Software</Link></li>
              <li><Link to="/university-examination-software">University Examination</Link></li>
              <li><Link to="/school-examination-software">School Exam Portal</Link></li>
              <li><Link to="/coaching-institute-examination-software">Coaching Test Series</Link></li>
              <li><Link to="/online-examination-software">National CBT Platform</Link></li>
            </ul>
          </div>

          {/* Column 4: Portals & Company */}
          <div className="es-footer-col">
            <h4 className="es-footer-heading">Portals &amp; Support</h4>
            <ul className="es-footer-links-list" role="list">
              <li>
                <Link to={PORTAL_LINKS.studentLogin} className="es-footer-live-link">
                  <span className="es-live-link-dot" aria-hidden="true" />
                  Student Exam Portal
                </Link>
              </li>
              <li><Link to={PORTAL_LINKS.collegeAdminLogin}>College Admin Console</Link></li>
              <li><Link to={PORTAL_LINKS.registerInstitution}>Register Institution</Link></li>
              <li><Link to={PORTAL_LINKS.demoRequest}>Book Institutional Demo</Link></li>
              <li><Link to="/blog">Knowledge Hub &amp; Blog</Link></li>
              <li><Link to="/about">About Nexify Examina</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        {/* Legal, Privacy & Compliance Bar */}
        <div
          style={{
            marginTop: '28px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(148, 163, 184, 0.14)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '8px 18px',
            fontSize: '0.78rem',
          }}
          aria-label="Legal and compliance policies"
        >
          <span style={{ color: '#f8fafc', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Legal &amp; Trust:
          </span>
          <Link to="/legal" className="es-footer-util-link">Compliance Center</Link>
          <Link to="/privacy" className="es-footer-util-link">Privacy Policy</Link>
          <Link to="/terms" className="es-footer-util-link">Terms &amp; Conditions</Link>
          <Link to="/cookie-policy" className="es-footer-util-link">Cookie Policy</Link>
          <Link to="/data-processing" className="es-footer-util-link">Data Processing</Link>
          <Link to="/data-notice" className="es-footer-util-link">Consent Notice</Link>
          <Link to="/refund-policy" className="es-footer-util-link">Refund &amp; Cancellation</Link>
          <Link to="/data-retention" className="es-footer-util-link">Data Retention</Link>
          <Link to="/proctoring-disclosure" className="es-footer-util-link">Proctoring Disclosure</Link>
          <Link to="/security-disclosure" className="es-footer-util-link">Security &amp; CERT-In</Link>
          <Link to="/grievance" className="es-footer-util-link">Grievance Officer</Link>
          <Link to="/accessibility" className="es-footer-util-link">Accessibility</Link>
        </div>

        {/* Bottom Bar */}
        <div className="es-footer-bottom">
          <div className="es-footer-bottom-left">
            <span className="es-footer-copyright">
              &copy; {new Date().getFullYear()} {BRAND_INFO.legalName}. Not government-affiliated. Policies aligned for Indian legal review.
            </span>
            <span className="es-footer-mesh-badge">
              <span className="es-live-status-dot" aria-hidden="true" />
              {BRAND_INFO.statusText}
            </span>
          </div>

          <div className="es-footer-utility-right">
            <Link to="/faq" className="es-footer-util-link">FAQ</Link>
            <Link to={PORTAL_LINKS.superAdminLogin} className="es-footer-util-link">System Governance</Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="es-back-to-top-btn"
              aria-label="Scroll back to top"
            >
              <span>Back to Top</span>
              <ChevronUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
