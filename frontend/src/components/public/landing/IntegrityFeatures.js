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
  ShieldCheck
} from 'lucide-react';
import { PROCTORING_LAYERS, PORTAL_LINKS } from '../../../content/landingContent';

const getLayerIcon = (iconName) => {
  switch (iconName) {
    case 'ScanFace':
      return <ScanFace size={22} aria-hidden="true" />;
    case 'LockKeyhole':
      return <LockKeyhole size={22} aria-hidden="true" />;
    case 'ShieldAlert':
      return <ShieldAlert size={22} aria-hidden="true" />;
    case 'Mic':
      return <Mic size={22} aria-hidden="true" />;
    case 'MonitorCheck':
      return <MonitorCheck size={22} aria-hidden="true" />;
    case 'DatabaseZap':
    default:
      return <DatabaseZap size={22} aria-hidden="true" />;
  }
};

export default function IntegrityFeatures() {
  return (
    <section id="integrity-layers" className="es-section es-features-section" aria-labelledby="engines-heading">
      <div className="es-container">
        <div className="es-section-header">
          <div className="es-section-eyebrow">
            <ShieldCheck size={14} aria-hidden="true" />
            <span>SIX-LAYER EXAM SECURITY</span>
          </div>
          <h2 id="engines-heading" className="es-section-title">
            Proctoring built for fairness, privacy &amp; browser speed
          </h2>
          <p className="es-section-desc">
            Prevent cheating without forcing students to install heavy monitoring software. Every protection runs securely inside modern web standards.
          </p>
        </div>

        <div className="es-proctoring-grid" role="list">
          {PROCTORING_LAYERS.map((layer) => (
            <article key={layer.id} className="es-proctoring-card" role="listitem">
              <div className="es-proc-top">
                <div className="es-proc-icon-box">
                  {getLayerIcon(layer.iconName)}
                </div>
                <span className="es-proc-badge">{layer.badge}</span>
              </div>

              <h3 className="es-proc-title">{layer.title}</h3>
              <p className="es-proc-desc">{layer.description}</p>

              <div className="es-proc-tags" role="list">
                {layer.tags.map((tag) => (
                  <span key={tag} className="es-proc-tag-chip" role="listitem">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="es-section-action-center">
          <Link to={PORTAL_LINKS.features} className="es-link-inline-cta">
            <span>View complete security &amp; feature specifications</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
