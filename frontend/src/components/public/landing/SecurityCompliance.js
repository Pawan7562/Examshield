import React from 'react';
import {
  ShieldCheck,
  Laptop,
  Server,
  CheckCircle2,
  LockKeyhole
} from 'lucide-react';
import { SECURITY_PILLARS } from '../../../content/landingContent';

const getSecurityIcon = (iconName) => {
  switch (iconName) {
    case 'Laptop':
      return <Laptop size={22} aria-hidden="true" />;
    case 'Server':
      return <Server size={22} aria-hidden="true" />;
    case 'CheckCircle2':
      return <CheckCircle2 size={22} aria-hidden="true" />;
    case 'ShieldCheck':
    default:
      return <ShieldCheck size={22} aria-hidden="true" />;
  }
};

export default function SecurityCompliance() {
  return (
    <section id="security" className="es-section es-security-section" aria-labelledby="security-heading">
      <div className="es-container">
        <div className="es-section-header">
          <div className="es-section-eyebrow">
            <LockKeyhole size={14} aria-hidden="true" />
            <span>SECURITY &amp; RELIABILITY ARCHITECTURE</span>
          </div>
          <h2 id="security-heading" className="es-section-title">
            Engineered for institutional privacy &amp; peak load uptime
          </h2>
          <p className="es-section-desc">
            Every layer from multi-tenant database isolation to zero-driver browser proctoring is built to protect student devices and college records.
          </p>
        </div>

        <div className="es-security-grid-clean" role="list">
          {SECURITY_PILLARS.map((pillar) => (
            <article key={pillar.id} className="es-security-card-clean" role="listitem">
              <div className="es-sec-card-top">
                <div className="es-sec-icon-box" aria-hidden="true">
                  {getSecurityIcon(pillar.iconName)}
                </div>
                <span className="es-sec-badge">{pillar.badge}</span>
              </div>
              <h3 className="es-sec-title">{pillar.title}</h3>
              <p className="es-sec-desc">{pillar.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
