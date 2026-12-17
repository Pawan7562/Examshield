import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Play,
  X,
  GraduationCap,
  Code2,
  LayoutDashboard,
  Users,
  FileCheck2,
  Settings,
  LockKeyhole,
  Eye,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { PORTAL_LINKS } from '../../../content/landingContent';

const dashboardPathFor = (role) => {
  if (role === 'student') return '/student/dashboard';
  if (role === 'super_admin') return '/super-admin/dashboard';
  return '/admin/dashboard';
};

const HERO_SESSION_ROWS = [
  {
    id: '2420512',
    initials: 'AS',
    name: 'Aarav Sharma',
    dept: 'B.Tech CSE · Sem 6',
    mode: 'Fullscreen Proctored',
    audio: '18 dB',
    status: 'Verified',
    tone: 'verified',
  },
  {
    id: '2420534',
    initials: 'PN',
    name: 'Priya Nair',
    dept: 'B.Tech AI & ML',
    mode: 'Python 3 Sandbox (8/8)',
    audio: '21 dB',
    status: 'Active IDE',
    tone: 'blue',
  },
  {
    id: '2420588',
    initials: 'RV',
    name: 'Rohan Verma',
    dept: 'ECE · Sem 6',
    mode: 'Tab Switch Recorded',
    audio: '34 dB',
    status: '1 Warning',
    tone: 'warn',
  },
  {
    id: '2420601',
    initials: 'AI',
    name: 'Ananya Iyer',
    dept: 'IT · Sem 8',
    mode: 'Descriptive Evaluation',
    audio: '16 dB',
    status: 'Auto-Saved',
    tone: 'verified',
  },
];

export default function HeroSection() {
  const { user } = useAuth();
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [demoVideoError, setDemoVideoError] = useState(false);

  const demoVideoRef = useRef(null);
  const demoTriggerRef = useRef(null);
  const modalCloseBtnRef = useRef(null);
  const modalRef = useRef(null);

  const dashboardPath = dashboardPathFor(user?.role);
  const primaryCtaTarget = user ? dashboardPath : PORTAL_LINKS.demoRequest;
  const primaryCtaLabel = user ? 'Open Dashboard' : 'Request Institutional Demo';
  const secondaryCtaTarget = user ? PORTAL_LINKS.features : PORTAL_LINKS.registerInstitution;
  const secondaryCtaLabel = user ? 'Explore Platform' : 'Start Free Institution';
  const studentTarget = user?.role === 'student' ? '/student/dashboard' : PORTAL_LINKS.studentLogin;

  const openDemoModal = () => setIsDemoOpen(true);

  const closeDemoModal = useCallback(() => {
    setIsDemoOpen(false);
    if (demoVideoRef.current) {
      demoVideoRef.current.pause();
      demoVideoRef.current.currentTime = 0;
    }
    setTimeout(() => demoTriggerRef.current?.focus(), 50);
  }, []);

  useEffect(() => {
    if (!isDemoOpen) return;
    setTimeout(() => modalCloseBtnRef.current?.focus(), 80);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDemoModal();
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), video'
        );
        if (focusable.length === 0) return;
        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isDemoOpen, closeDemoModal]);

  return (
    <section id="hero" className="es-hero-section" aria-labelledby="hero-heading">
      <div className="es-hero-ambient" aria-hidden="true" />
      <div className="es-hero-dots-mesh" aria-hidden="true" />

      <div className="es-container es-hero-container">
        {/* Left Column: Clear Positioning & Enterprise CTA */}
        <div className="es-hero-copy">
          <div className="es-hero-badge">
            <span className="es-hero-badge-dot" aria-hidden="true" />
            <span>Institutional Examination &amp; AI Proctoring Suite</span>
          </div>

          <h1 id="hero-heading" className="es-hero-heading">
            Online Examination Software{' '}
            <span className="es-heading-accent">Built for Institutional Trust.</span>
          </h1>

          <p className="es-hero-description">
            Conduct university semester exams, school assessments, and coding practicals directly in any modern browser—with on-device MediaPipe face tracking, kiosk lockdown, and instant faculty transcripts.
          </p>

          <div className="es-hero-cta-group" role="group" aria-label="Primary calls to action">
            <Link to={primaryCtaTarget} className="es-btn es-btn-primary es-btn-lg">
              <span>{primaryCtaLabel}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link to={secondaryCtaTarget} className="es-btn es-btn-secondary es-btn-lg">
              <span>{secondaryCtaLabel}</span>
            </Link>
          </div>

          <div className="es-hero-sub-actions">
            <Link to={studentTarget} className="es-hero-inline-link">
              <GraduationCap size={15} aria-hidden="true" />
              <span>Taking an exam? Student Portal</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>

            <span className="es-inline-sep" aria-hidden="true" />

            <button
              ref={demoTriggerRef}
              type="button"
              className="es-hero-watch-btn"
              onClick={openDemoModal}
              aria-haspopup="dialog"
            >
              <span className="es-watch-circle" aria-hidden="true">
                <Play size={10} fill="currentColor" />
              </span>
              <span>Watch 90s overview</span>
            </button>
          </div>

          <ul className="es-hero-checklist" role="list" aria-label="Core institutional advantages">
            <li>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Zero desktop downloads or browser extensions required</span>
            </li>
            <li>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>8+ language sandbox compiler with automated hidden test suites</span>
            </li>
            <li>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Cluster-tested for 2,000+ simultaneous candidate sessions</span>
            </li>
          </ul>
        </div>

        {/* Right Column: Rich App Shell Preview */}
        <div className="es-hero-visual">
          <div className="es-app-shell" role="region" aria-label="Nexify Examina live invigilation console preview">
            <div className="es-app-rail" aria-hidden="true">
              <div className="es-rail-logo">NE</div>
              <div className="es-rail-icons">
                <span className="es-rail-btn active"><LayoutDashboard size={15} /></span>
                <span className="es-rail-btn"><Eye size={15} /></span>
                <span className="es-rail-btn"><Users size={15} /></span>
                <span className="es-rail-btn"><FileCheck2 size={15} /></span>
              </div>
              <div className="es-rail-bottom">
                <span className="es-rail-btn"><Settings size={15} /></span>
              </div>
            </div>

            <div className="es-app-main">
              <div className="es-app-topbar">
                <div>
                  <span className="es-app-crumb">CSE Department / Active Examination</span>
                  <h2 className="es-app-title">CS-304 Data Structures &amp; Algorithms</h2>
                </div>
                <div className="es-app-status-group">
                  <span className="es-status-pill verified">
                    <span className="es-status-dot" aria-hidden="true" /> 142 Live
                  </span>
                  <span className="es-status-pill warn">1 Alert</span>
                </div>
              </div>

              {/* Clean Metric Cards with SVG Trend Sparklines */}
              <div className="es-app-kpi-row">
                <div className="es-app-kpi-box">
                  <div className="es-kpi-top-line">
                    <span>FACE PRESENCE AI</span>
                    <Activity size={12} className="es-kpi-mini-ico" aria-hidden="true" />
                  </div>
                  <strong>99.4%</strong>
                  <div className="es-kpi-bar-track"><span style={{ width: '99%' }} /></div>
                  <small>On-device MediaPipe</small>
                </div>
                <div className="es-app-kpi-box">
                  <div className="es-kpi-top-line">
                    <span>KIOSK LOCK</span>
                    <LockKeyhole size={12} className="es-kpi-mini-ico" aria-hidden="true" />
                  </div>
                  <strong>Strict</strong>
                  <div className="es-kpi-bar-track"><span style={{ width: '100%' }} /></div>
                  <small>3-Strike tab guard</small>
                </div>
                <div className="es-app-kpi-box">
                  <div className="es-kpi-top-line">
                    <span>AUTO-SAVE SYNC</span>
                    <svg width="34" height="12" viewBox="0 0 34 12" fill="none" aria-hidden="true">
                      <path d="M1 9L7 7L13 8L19 4L25 6L33 2" stroke="#1d4ed8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <strong>18 ms</strong>
                  <div className="es-kpi-bar-track"><span style={{ width: '94%' }} /></div>
                  <small>Redis write-behind</small>
                </div>
              </div>

              {/* Crisp Tabular Session Monitor */}
              <div className="es-app-table-card">
                <div className="es-app-table-head">
                  <span>Candidate</span>
                  <span>Session Telemetry</span>
                  <span>Integrity</span>
                </div>

                <div className="es-app-table-body">
                  {HERO_SESSION_ROWS.map((row) => (
                    <div key={row.id} className="es-app-table-row">
                      <div className="es-row-cand-wrap">
                        <span className={`es-cand-monogram ${row.tone}`} aria-hidden="true">
                          {row.initials}
                        </span>
                        <div className="es-row-cand">
                          <strong>{row.name}</strong>
                          <span>{row.id} · {row.dept}</span>
                        </div>
                      </div>
                      <div className="es-row-mode">
                        <span>{row.mode}</span>
                        <small>{row.audio}</small>
                      </div>
                      <div className="es-row-status">
                        <span className={`es-table-badge ${row.tone}`}>{row.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="es-app-footer-bar">
                <span>
                  <LockKeyhole size={12} aria-hidden="true" /> Tamper-proof audit logs · Results sealed until Admin publishes
                </span>
                <strong>IST Cluster Sync</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Crisp Standards Strip */}
      <div className="es-hero-trust-strip">
        <div className="es-container es-trust-strip-row">
          <span className="es-trust-strip-label">ENGINEERED FOR CAMPUS RELIABILITY</span>
          <div className="es-trust-strip-chips" role="list">
            <span className="es-trust-chip" role="listitem">
              <CheckCircle2 size={13} aria-hidden="true" /> Chrome, Edge, Safari &amp; Firefox
            </span>
            <span className="es-trust-chip" role="listitem">
              <ShieldCheck size={13} aria-hidden="true" /> Client-Side MediaPipe Vision
            </span>
            <span className="es-trust-chip" role="listitem">
              <Code2 size={13} aria-hidden="true" /> C++, Python, Java &amp; JS Sandbox
            </span>
            <span className="es-trust-chip" role="listitem">
              <LockKeyhole size={13} aria-hidden="true" /> Redis + PostgreSQL Persistence
            </span>
          </div>
        </div>
      </div>

      {/* Walkthrough Modal */}
      {isDemoOpen && (
        <div
          className="es-demo-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDemoModal();
          }}
          role="presentation"
        >
          <div
            ref={modalRef}
            className="es-demo-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
          >
            <div className="es-demo-modal-header">
              <div>
                <h2 id="demo-modal-title" className="es-demo-modal-title">
                  Nexify Examina — Platform Walkthrough
                </h2>
                <p className="es-demo-modal-desc">
                  Candidate check-in, fullscreen lockdown, coding compiler &amp; live invigilation cockpit.
                </p>
              </div>
              <button
                ref={modalCloseBtnRef}
                type="button"
                className="es-demo-modal-close-btn"
                onClick={closeDemoModal}
                aria-label="Close walkthrough modal"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="es-demo-modal-body">
              <div className="es-demo-player-container">
                <video
                  ref={demoVideoRef}
                  className="es-demo-video-tag"
                  controls
                  playsInline
                  preload="metadata"
                  poster="/images/demo-poster.jpg"
                  onError={() => setDemoVideoError(true)}
                >
                  <source src="/videos/demo.mp4" type="video/mp4" />
                  <track kind="captions" src="/videos/demo.vtt" srcLang="en" label="English" default />
                  Your browser does not support HTML5 video.
                </video>

                {demoVideoError && (
                  <div className="es-demo-fallback-slate" aria-live="polite">
                    <div className="es-demo-fallback-inner">
                      <h3>Request a Personalized Live Walkthrough</h3>
                      <p>
                        Want to test Nexify Examina with your own institution's questions and students? Book a live 15-minute walkthrough with our engineering team.
                      </p>
                      <Link
                        to="/book-demo"
                        className="es-btn es-btn-primary es-btn-md"
                        onClick={closeDemoModal}
                      >
                        <span>Book Live Demo</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
