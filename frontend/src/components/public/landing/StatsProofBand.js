import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, School, Building2, BookOpen } from 'lucide-react';
import { VERIFIED_METRICS, INSTITUTION_SEGMENTS } from '../../../content/landingContent';

const SEGMENT_ICONS = {
  colleges: GraduationCap,
  schools: School,
  universities: Building2,
  coaching: BookOpen,
};

export default function StatsProofBand() {
  return (
    <section
      className="nx-proof-band"
      aria-label="Platform capabilities and institutional segments"
    >
      <div className="es-container">
        {/* Clean Typographic KPI Strip — no heavy card chrome */}
        <div className="nx-kpi-strip" role="list">
          {VERIFIED_METRICS.map((metric) => (
            <div key={metric.label} className="nx-kpi-item" role="listitem">
              <div className="nx-kpi-value">{metric.value}</div>
              <h3 className="nx-kpi-label">{metric.label}</h3>
              <p className="nx-kpi-caption">{metric.caption}</p>
            </div>
          ))}
        </div>

        {/* Institutional Segment Matrix */}
        <div id="solutions" className="nx-segments-block">
          <div className="nx-segments-head">
            <div>
              <span className="nx-eyebrow-plain">INSTITUTIONAL DEPLOYMENTS</span>
              <h2 className="nx-subhead-lg">
                Purpose-built for every Indian educational institution
              </h2>
            </div>
            <p className="nx-subhead-desc">
              Configure strict semester proctoring, automated board testing, or coding labs from a single dedicated tenant workspace.
            </p>
          </div>

          <div className="nx-segments-matrix" role="list">
            {INSTITUTION_SEGMENTS.map((seg) => {
              const IconComp = SEGMENT_ICONS[seg.id] || Building2;
              return (
                <Link
                  key={seg.id}
                  to={seg.link}
                  className="nx-segment-cell"
                  role="listitem"
                >
                  <div className="nx-segment-meta">
                    <span className="nx-segment-icon-chip" aria-hidden="true">
                      <IconComp size={16} />
                    </span>
                    <span className="nx-segment-kicker">{seg.tag}</span>
                  </div>
                  <h3 className="nx-segment-name">{seg.title}</h3>
                  <p className="nx-segment-copy">{seg.description}</p>
                  <span className="nx-segment-cta">
                    Explore solution <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
