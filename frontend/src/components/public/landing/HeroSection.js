import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  LockKeyhole,
  Play,
  X,
  GraduationCap,
  Code2,
  Monitor,
  Mic,
  Eye,
  Volume2,
  Sparkles,
  Wifi
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { PORTAL_LINKS } from '../../../content/landingContent';

const dashboardPathFor = (role) => {
  if (role === 'student') return '/student/dashboard';
  if (role === 'super_admin') return '/super-admin/dashboard';
  return '/admin/dashboard';
};

const PREVIEW_CANDIDATES = [
  { id: '2420512', initials: 'AS', name: 'Aarav Sharma', dept: 'CSE Sem 6', status: 'Face Verified', state: 'safe', audio: '18 dB' },
  { id: '2420534', initials: 'PN', name: 'Priya Nair', dept: 'AIML Sem 4', status: 'Tab Guard Active', state: 'safe', audio: '21 dB' },
  { id: '2420588', initials: 'RV', name: 'Rohan Verma', dept: 'ECE Sem 6', status: '1 Warning Issued', state: 'warn', audio: '39 dB' },
  { id: '2420601', initials: 'AI', name: 'Ananya Iyer', dept: 'IT Sem 8', status: 'Code Sandbox Active', state: 'safe', audio: '16 dB' },
];

export default function HeroSection() {
  const { user } = useAuth();
  const [previewMode, setPreviewMode] = useState('monitor'); // 'monitor' | 'coding' | 'exam'
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [demoVideoError, setDemoVideoError] = useState(false);

  const demoVideoRef = useRef(null);
  const demoTriggerRef = useRef(null);
  const modalCloseBtnRef = useRef(null);
  const modalRef = useRef(null);

  const dashboardPath = dashboardPathFor(user?.role);
  const primaryCtaTarget = user ? dashboardPath : PORTAL_LINKS.demoRequest;
  const primaryCtaLabel = user ? 'Open Dashboard' : 'Book Institutional Demo';
  const secondaryCtaTarget = user ? PORTAL_LINKS.features : PORTAL_LINKS.registerInstitution;
  const secondaryCtaLabel = user ? 'Explore Platform' : 'Register Institution';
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
      <div className="es-hero-bg-grid" aria-hidden="true" />
      <div className="es-container es-hero-container">
        {/* Left Column: Clear Positioning & Conversion Flow */}
        <div className="es-hero-copy">
          <div className="es-hero-eyebrow-wrapper">
            <span className="es-hero-eyebrow">
              <ShieldCheck size={14} className="es-eyebrow-icon" aria-hidden="true" />
              <span>AI-Proctored Examination &amp; Coding Platform</span>
            </span>
          </div>

          <h1 id="hero-heading" className="es-hero-heading">
            Run secure online exams{' '}
            <span className="es-heading-highlight">with zero student setup.</span>
          </h1>

          <p className="es-hero-description">
            Conduct MCQs, subjective exams, and multi-language coding practicals directly inside any modern browser—backed by MediaPipe face detection, fullscreen kiosk lockdown, and live faculty invigilation.
          </p>

          {/* Primary Action Buttons */}
          <div className="es-hero-cta-group" role="group" aria-label="Hero primary actions">
            <Link to={primaryCtaTarget} className="es-btn es-btn-primary es-btn-lg">
              <span>{primaryCtaLabel}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>

            <Link to={secondaryCtaTarget} className="es-btn es-btn-secondary es-btn-lg">
              <span>{secondaryCtaLabel}</span>
            </Link>
          </div>

          {/* Secondary Row: Student Portal Quick Access & Walkthrough */}
          <div className="es-hero-utility-row">
            <Link to={studentTarget} className="es-hero-student-link">
              <GraduationCap size={16} aria-hidden="true" />
              <span>Taking an exam? Enter Student Portal &rarr;</span>
            </Link>

            <span className="es-utility-divider" aria-hidden="true" />

            <button
              ref={demoTriggerRef}
              type="button"
              className="es-hero-demo-trigger"
              onClick={openDemoModal}
              aria-haspopup="dialog"
            >
              <span className="es-demo-trigger-icon" aria-hidden="true">
                <Play size={11} fill="currentColor" />
              </span>
              <span>Watch 90s overview</span>
            </button>
          </div>

          {/* Verified System Highlights Checklist */}
          <div className="es-hero-outcomes-list" role="list" aria-label="Core capabilities">
            <div className="es-outcome-item" role="listitem">
              <CheckCircle2 size={16} className="es-outcome-icon" aria-hidden="true" />
              <span>No desktop software or browser extensions required</span>
            </div>
            <div className="es-outcome-item" role="listitem">
              <CheckCircle2 size={16} className="es-outcome-icon" aria-hidden="true" />
              <span>Built-in C++, Python, Java &amp; JS compiler with hidden test cases</span>
            </div>
            <div className="es-outcome-item" role="listitem">
              <CheckCircle2 size={16} className="es-outcome-icon" aria-hidden="true" />
              <span>Tested for 2,000+ concurrent candidates with instant Redis auto-save</span>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Product UI Preview Window */}
        <div className="es-hero-preview-column">
          <div className="es-preview-window" role="region" aria-label="Nexify Examina interactive product preview">
            {/* Browser Top Chrome */}
            <div className="es-preview-chrome">
              <div className="es-window-controls" aria-hidden="true">
                <span className="es-win-dot red" />
                <span className="es-win-dot yellow" />
                <span className="es-win-dot green" />
              </div>

              <div className="es-preview-url-bar">
                <LockKeyhole size={11} aria-hidden="true" />
                <span>
                  exam.nexifyforge.in/
                  {previewMode === 'monitor'
                    ? 'admin/monitoring'
                    : previewMode === 'coding'
                    ? 'student/exam/coding'
                    : 'student/exam/preflight'}
                </span>
              </div>

              <div className="es-preview-live-pill">
                <span className="es-live-session-beacon" aria-hidden="true" />
                <span>LIVE</span>
              </div>
            </div>

            {/* Interactive Mode Switcher inside Product Card */}
            <div className="es-preview-mode-bar" role="tablist" aria-label="Preview modes">
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'monitor'}
                className={`es-preview-tab ${previewMode === 'monitor' ? 'active' : ''}`}
                onClick={() => setPreviewMode('monitor')}
              >
                <Monitor size={13} aria-hidden="true" />
                <span>Invigilator Monitor</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'coding'}
                className={`es-preview-tab ${previewMode === 'coding' ? 'active' : ''}`}
                onClick={() => setPreviewMode('coding')}
              >
                <Code2 size={13} aria-hidden="true" />
                <span>Coding Exam IDE</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'exam'}
                className={`es-preview-tab ${previewMode === 'exam' ? 'active' : ''}`}
                onClick={() => setPreviewMode('exam')}
              >
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Security Lock</span>
              </button>
            </div>

            {/* Mode 1: Invigilator Monitoring Preview */}
            {previewMode === 'monitor' && (
              <div className="es-preview-body" role="tabpanel">
                <div className="es-preview-top-bar">
                  <div>
                    <span className="es-preview-kicker">LIVE PROCTORING SESSION</span>
                    <h2 className="es-preview-subtitle">B.Tech CSE Mid-Semester Assessment</h2>
                  </div>
                  <div className="es-preview-badges">
                    <span className="es-pill-badge safe">142 Active</span>
                    <span className="es-pill-badge warn">1 Flagged</span>
                  </div>
                </div>

                <div className="es-preview-cand-grid">
                  {PREVIEW_CANDIDATES.map((cand) => (
                    <div key={cand.id} className={`es-preview-cand-card ${cand.state}`}>
                      <div className="es-cand-card-head">
                        <div className={`es-cand-avatar ${cand.state}`}>{cand.initials}</div>
                        <div className="es-cand-meta">
                          <strong>{cand.name}</strong>
                          <span>{cand.id} · {cand.dept}</span>
                        </div>
                        <span className={`es-cand-dot ${cand.state}`} aria-hidden="true" />
                      </div>
                      <div className="es-cand-status-bar">
                        <span className={`es-cand-state-text ${cand.state}`}>{cand.status}</span>
                        <span className="es-cand-audio">
                          <Volume2 size={11} aria-hidden="true" /> {cand.audio}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="es-preview-telemetry-strip">
                  <div className="es-telemetry-item">
                    <Eye size={13} className="es-tel-icon" aria-hidden="true" />
                    <span>MediaPipe Face AI: Active</span>
                  </div>
                  <div className="es-telemetry-item">
                    <LockKeyhole size={13} className="es-tel-icon" aria-hidden="true" />
                    <span>Fullscreen Lock Enforced</span>
                  </div>
                  <div className="es-telemetry-item">
                    <Wifi size={13} className="es-tel-icon" aria-hidden="true" />
                    <span>Auto-Save Synced</span>
                  </div>
                </div>
              </div>
            )}

            {/* Mode 2: Coding IDE Preview */}
            {previewMode === 'coding' && (
              <div className="es-preview-body" role="tabpanel">
                <div className="es-preview-top-bar">
                  <div>
                    <span className="es-preview-kicker">SANDBOXED COMPILER • PYTHON 3</span>
                    <h2 className="es-preview-subtitle">Problem 2: Valid Parentheses Balanced Check</h2>
                  </div>
                  <span className="es-pill-badge safe">3 / 3 Passed</span>
                </div>

                <div className="es-preview-code-box">
                  <pre className="es-preview-code-pre">
                    <code>{`def isValid(s: str) -> bool:
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in pairs.values():
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack`}</code>
                  </pre>
                </div>

                <div className="es-preview-testcases-row">
                  <div className="es-tc-chip passed">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    <span>Sample 1: 11ms</span>
                  </div>
                  <div className="es-tc-chip passed">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    <span>Sample 2: 14ms</span>
                  </div>
                  <div className="es-tc-chip passed">
                    <LockKeyhole size={12} aria-hidden="true" />
                    <span>Hidden Cases: Passed</span>
                  </div>
                </div>
              </div>
            )}

            {/* Mode 3: Browser Kiosk Security Check Preview */}
            {previewMode === 'exam' && (
              <div className="es-preview-body" role="tabpanel">
                <div className="es-preview-top-bar">
                  <div>
                    <span className="es-preview-kicker">4-STEP CANDIDATE PREFLIGHT</span>
                    <h2 className="es-preview-subtitle">Zero-Plugin Environment Readiness</h2>
                  </div>
                  <span className="es-pill-badge safe">Ready to Start</span>
                </div>

                <div className="es-preflight-checklist">
                  <div className="es-pf-row passed">
                    <div className="es-pf-left">
                      <Eye size={15} aria-hidden="true" />
                      <div>
                        <strong>Webcam &amp; Face Presence Verified</strong>
                        <span>Single candidate matched with lighting check</span>
                      </div>
                    </div>
                    <span className="es-pf-badge">Passed</span>
                  </div>
                  <div className="es-pf-row passed">
                    <div className="es-pf-left">
                      <Mic size={15} aria-hidden="true" />
                      <div>
                        <strong>Microphone Acoustic Signal Active</strong>
                        <span>Continuous background decibel monitoring ready</span>
                      </div>
                    </div>
                    <span className="es-pf-badge">Passed</span>
                  </div>
                  <div className="es-pf-row passed">
                    <div className="es-pf-left">
                      <Monitor size={15} aria-hidden="true" />
                      <div>
                        <strong>Entire-Screen Share &amp; Kiosk Lock</strong>
                        <span>Copy-paste disabled, 3-strike tab guard armed</span>
                      </div>
                    </div>
                    <span className="es-pf-badge">Armed</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grounded Technical Standards Strip */}
      <div className="es-hero-trust-strip">
        <div className="es-container">
          <div className="es-trust-strip-row">
            <span className="es-trust-strip-label">BUILT FOR INSTITUTIONAL RELIABILITY:</span>
            <div className="es-trust-strip-chips" role="list">
              <span className="es-trust-chip" role="listitem">
                <CheckCircle2 size={13} aria-hidden="true" /> Chrome, Edge, Safari &amp; Firefox
              </span>
              <span className="es-trust-chip" role="listitem">
                <ShieldCheck size={13} aria-hidden="true" /> MediaPipe On-Device Face AI
              </span>
              <span className="es-trust-chip" role="listitem">
                <Code2 size={13} aria-hidden="true" /> C++ / Python / Java / JS Sandbox
              </span>
              <span className="es-trust-chip" role="listitem">
                <Sparkles size={13} aria-hidden="true" /> AI Question Generator + CSV Import
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible 90s Overview Modal */}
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
