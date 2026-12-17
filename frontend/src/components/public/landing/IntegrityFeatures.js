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
          {/* Sticky Editorial Summary Column */}
          <div className="nx-editorial-sidebar">
            <span className="nx-eyebrow-pill">6-LAYER AI PROCTORING & LOCKDOWN</span>
            <h2 id="engines-heading" className="nx-section-title">
              Defend exam credibility on any campus network
            </h2>
            <p className="nx-section-desc">
              Real-time browser vision and kiosk lockdown execute directly on student devices via MediaPipe, keeping bandwidth low while giving proctors verified audit logs.
            </p>

            <div className="nx-editorial-callout">
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>On-device face & gaze tracking with zero video lag</span>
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
