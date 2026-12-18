import React, { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowRight,
  User,
  GraduationCap,
  Building2,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import logoImg from '../../../assets/logo-mark.png';
import { PORTAL_LINKS } from '../../../content/landingContent';

const dashboardPathFor = (role) => {
  if (role === 'student') return '/student/dashboard';
  if (role === 'super_admin') return '/super-admin/dashboard';
  return '/admin/dashboard';
};

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginPage =
    location.pathname === '/login' ||
    location.pathname === '/admin/login' ||
    location.pathname === '/student/login';
  const isRegisterPage =
    location.pathname === '/register' || location.pathname === '/admin/register';

  const dashboardPath = dashboardPathFor(user?.role);
  const studentPortalTarget =
    user?.role === 'student' ? '/student/dashboard' : PORTAL_LINKS.studentLogin;

  const handleScroll = useCallback(() => {
    const y = window.scrollY;
    setScrolled(y > 8);
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    setScrollPct(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const desktopNavItems = [
    { label: 'Features', to: '/features' },
    { label: 'Solutions', to: '/college-examination-software' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'Blog', to: '/blog' },
  ];

  const allMobileNavItems = [
    { label: 'Home', to: '/' },
    { label: 'Features & AI Proctoring', to: '/features' },
    { label: 'Solutions for Colleges', to: '/college-examination-software' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Pricing Plans', to: '/pricing' },
    { label: 'Book Live Demo', to: '/book-demo' },
    { label: 'Knowledge Hub & Blog', to: '/blog' },
    { label: 'Contact & Support', to: '/contact' },
  ];

  return (
    <>
      {/* Enterprise Company Top Bar */}
      <div className="nx-top-announcement">
        <div className="es-container nx-top-announcement-inner">
          <span className="nx-ann-pill">UPDATE</span>
          <span className="nx-ann-text">
            Multi-Language Coding Practicals + 6-Layer MediaPipe Proctoring — zero student downloads
          </span>
          <Link to={PORTAL_LINKS.demoRequest} className="nx-ann-cta">
            Book 14-day campus pilot <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <header
        className={`es-navbar-header ${scrolled ? 'es-navbar-scrolled' : ''}`}
        role="banner"
      >
        <div className="es-container es-navbar-container">
          <Link to="/" className="es-navbar-brand" aria-label="Nexify Examina home page">
            <img src={logoImg} alt="Nexify Examina" className="es-brand-logo-img" />
            <span className="es-brand-name">
              Nexify <span className="es-brand-accent">Examina</span>
            </span>
          </Link>

          <nav className="es-desktop-nav" aria-label="Main navigation">
            <ul className="es-nav-list" role="list">
              {desktopNavItems.map((item) => (
                <li key={item.label} role="listitem">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => `es-nav-link ${isActive ? 'active' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="es-navbar-actions">
            {user ? (
              <Link
                to={dashboardPath}
                className="es-btn es-btn-primary es-btn-sm"
                aria-label="Open Dashboard"
              >
                <User size={14} aria-hidden="true" />
                <span>Dashboard</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            ) : isLoginPage ? (
              <div className="es-cta-hierarchy-group">
                <Link to={studentPortalTarget} className="es-nav-text-action">
                  <GraduationCap size={15} aria-hidden="true" />
                  <span>Student Login</span>
                </Link>
                <Link to={PORTAL_LINKS.registerInstitution} className="es-btn es-btn-primary es-btn-sm">
                  <span>Register Institution</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            ) : isRegisterPage ? (
              <div className="es-cta-hierarchy-group">
                <Link to={PORTAL_LINKS.collegeAdminLogin} className="es-nav-text-action">
                  <Building2 size={15} aria-hidden="true" />
                  <span>College Sign In</span>
                </Link>
                <Link to={PORTAL_LINKS.demoRequest} className="es-btn es-btn-primary es-btn-sm">
                  <span>Book Demo</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="es-cta-hierarchy-group">
                <Link
                  to={studentPortalTarget}
                  className="es-nav-text-action"
                  aria-label="Student Exam Portal Sign In"
                >
                  <GraduationCap size={15} aria-hidden="true" />
                  <span>Student Portal</span>
                </Link>

                <Link
                  to={PORTAL_LINKS.collegeAdminLogin}
                  className="es-btn es-btn-secondary es-btn-sm"
                  aria-label="College Admin Console Sign In"
                >
                  <span>College Login</span>
                </Link>

                <Link
                  to={PORTAL_LINKS.demoRequest}
                  className="es-btn es-btn-primary es-btn-sm"
                  aria-label="Book an Institutional Demo"
                >
                  <span>Book Demo</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            )}

            <button
              type="button"
              className="es-mobile-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <div className="nx-scroll-progress-track" aria-hidden="true">
          <div className="nx-scroll-progress-fill" style={{ width: `${scrollPct.toFixed(1)}%` }} />
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="es-mobile-drawer-portal" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="es-mobile-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="es-mobile-drawer">
            <div className="es-mobile-drawer-header">
              <Link to="/" className="es-navbar-brand" onClick={() => setMobileMenuOpen(false)}>
                <img src={logoImg} alt="Nexify Examina" className="es-brand-logo-img" />
                <span className="es-brand-name">
                  Nexify <span className="es-brand-accent">Examina</span>
                </span>
              </Link>
              <button
                type="button"
                className="es-drawer-close-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="es-mobile-drawer-nav" aria-label="Mobile menu navigation">
              <div className="es-drawer-section-label">PLATFORM</div>
              <ul className="es-mobile-nav-list" role="list">
                {allMobileNavItems.map((item) => (
                  <li key={item.label} role="listitem">
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `es-mobile-nav-link ${isActive ? 'active' : ''}`
                      }
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>

              <div className="es-drawer-section-label" style={{ marginTop: '24px' }}>
                PORTALS
              </div>
              <div className="es-mobile-portals-stack">
                <Link
                  to={studentPortalTarget}
                  className="es-mobile-portal-card"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <GraduationCap size={18} className="es-portal-card-icon student" />
                  <div>
                    <strong>Student Exam Portal</strong>
                    <span>Sign in via Roll No, ID, Email, or Exam Key</span>
                  </div>
                </Link>

                <Link
                  to={PORTAL_LINKS.collegeAdminLogin}
                  className="es-mobile-portal-card"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Building2 size={18} className="es-portal-card-icon admin" />
                  <div>
                    <strong>College Admin Console</strong>
                    <span>Manage exams, students, proctoring &amp; results</span>
                  </div>
                </Link>

                <Link
                  to={PORTAL_LINKS.registerInstitution}
                  className="es-mobile-portal-card highlight"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <ShieldCheck size={18} className="es-portal-card-icon register" />
                  <div>
                    <strong>Register Institution</strong>
                    <span>Launch your college assessment portal</span>
                  </div>
                </Link>

                <Link
                  to={PORTAL_LINKS.superAdminLogin}
                  className="es-mobile-portal-card"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Lock size={18} className="es-portal-card-icon super" />
                  <div>
                    <strong>Super Admin</strong>
                    <span>System governance &amp; tenant controls</span>
                  </div>
                </Link>

                <Link
                  to={PORTAL_LINKS.demoRequest}
                  className="es-btn es-btn-primary es-btn-full"
                  style={{ marginTop: '12px' }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>Book Institutional Demo</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
