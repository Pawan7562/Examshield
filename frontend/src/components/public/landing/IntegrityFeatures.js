import React from 'react';
import { Link } from 'react-router-dom';
import {
  ScanFace,
  LockKeyhole,
  ShieldAlert,
  Mic,
  MonitorCheck,
  DatabaseZap,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { PROCTORING_LAYERS, PORTAL_LINKS } from '../../../content/landingContent';

function getLayerIcon(iconName) {
  switch (iconName) {
    case 'ScanFace':
      return <ScanFace size={20} aria-hidden="true" />;
    case 'LockKeyhole':
      return <LockKeyhole size={20} aria-hidden="true" />;
    case 'ShieldAlert':
      return <ShieldAlert size={20} aria-hidden="true" />;
    case 'Mic':
      return <Mic size={20} aria-hidden="true" />;
    case 'MonitorCheck':
      return <MonitorCheck size={20} aria-hidden="true" />;
    case 'DatabaseZap':
      return <DatabaseZap size={20} aria-hidden="true" />;
    default:
      return <ScanFace size={20} aria-hidden="true" />;
  }
}

export default function IntegrityFeatures() {
  return (
    <section
      id="integrity-layers"
      className="es-section nx-editorial-section"
      aria-labelledby="engines-heading"
    >
      <div className="es-container">
        <div className="nx-editorial-split">
          {/* Sticky Editorial Summary Column with Live Telemetry HUD */}
          <div className="nx-editorial-sidebar">
            <span className="nx-eyebrow-pill">6-LAYER AI PROCTORING &amp; LOCKDOWN</span>
            <h2 id="engines-heading" className="nx-section-title">
              Defend exam credibility on any campus network
            </h2>
            <p className="nx-section-desc">
              Real-time browser vision and kiosk lockdown execute directly on student devices via MediaPipe, keeping bandwidth low while giving proctors verified audit logs.
            </p>

            {/* Navy Telemetry HUD Card */}
            <div className="nx-proc-hud-card" role="region" aria-label="On-device MediaPipe telemetry example">
              <div className="nx-hud-top">
                <div className="nx-hud-title-wrap">
                  <span className="nx-hud-dot" aria-hidden="true" />
                  <span>ON-DEVICE MEDIAPIPE MONITOR</span>
                </div>
                <span className="nx-hud-badge">0ms Server Lag</span>
              </div>

              <div className="nx-hud-body">
                <div className="nx-hud-reticle" aria-hidden="true">
                  <svg viewBox="0 0 80 80" width="64" height="64" fill="none">
                    <path d="M8 22V10H20M60 10H72V22M8 58V70H20M60 70H72V58" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="40" cy="34" r="11" stroke="#93c5fd" strokeWidth="2" />
                    <path d="M24 58C26 49 32 46 40 46C48 46 54 49 56 58" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>

                <div className="nx-hud-meters">
                  <div className="nx-hud-meter-row">
                    <div>
                      <span>Single Face Verified</span>
                      <strong>100%</strong>
                    </div>
                    <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
                  </div>
                  <div className="nx-hud-meter-row">
                    <div>
                      <span>Kiosk Tab Guard</span>
                      <strong>0 / 3 Strikes</strong>
                    </div>
                    <div className="nx-hud-bar blue"><span style={{ width: '92%' }} /></div>
                  </div>
                  <div className="nx-hud-meter-row">
                    <div>
                      <span>Ambient Acoustic Level</span>
                      <strong>19 dB Clear</strong>
                    </div>
                    <div className="nx-hud-bar blue"><span style={{ width: '24%' }} /></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="nx-editorial-callout">
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>On-device face &amp; gaze tracking with zero video lag</span>
              </div>
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Automated violation scoring and configurable auto-submit</span>
              </div>
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Zero desktop extensions or third-party installs needed</span>
              </div>
            </div>

            <Link to={PORTAL_LINKS.features} className="es-btn es-btn-secondary es-btn-md">
              Explore all proctoring capabilities <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {/* Right Column: Clean 2x3 Borderless Feature Grid */}
          <div className="nx-layers-list" role="list">
            {PROCTORING_LAYERS.map((layer) => (
              <article key={layer.id} className="nx-layer-item" role="listitem">
                <div className="nx-layer-icon-box" aria-hidden="true">
                  {getLayerIcon(layer.iconName)}
                </div>
                <div className="nx-layer-content">
                  <div className="nx-layer-title-row">
                    <h3>{layer.title}</h3>
                    <span className="nx-layer-badge">{layer.badge}</span>
                  </div>
                  <p className="nx-layer-desc">{layer.description}</p>
                  <div className="nx-layer-tags" role="list">
                    {layer.tags.map((tag) => (
                      <span key={tag} className="nx-layer-tag" role="listitem">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
