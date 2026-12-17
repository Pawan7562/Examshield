import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2 } from 'lucide-react';
import { VERIFIED_METRICS, INSTITUTION_SEGMENTS } from '../../../content/landingContent';

export default function StatsProofBand() {
  return (
    <section className="es-metrics-band-section" aria-label="Platform capabilities and institutional segments">
      <div className="es-container">
        {/* Clean 4-Metric Architecture Row */}
        <div className="es-metrics-grid-clean" role="list">
          {VERIFIED_METRICS.map((metric) => (
            <div key={metric.label} className="es-metric-card-clean" role="listitem">
              <div className="es-metric-val-clean">{metric.value}</div>
              <h3 className="es-metric-label-clean">{metric.label}</h3>
              <p className="es-metric-caption-clean">{metric.caption}</p>
            </div>
          ))}
        </div>

        {/* Institutional Segments Directory */}
        <div id="solutions" className="es-segments-wrap">
          <div className="es-segments-header">
            <span className="es-segments-kicker">WHO USES NEXIFY EXAMINA</span>
            <h2 className="es-segments-title">Purpose-built for every Indian educational institution</h2>
          </div>

          <div className="es-segments-grid" role="list">
            {INSTITUTION_SEGMENTS.map((seg) => (
              <Link key={seg.id} to={seg.link} className="es-segment-card" role="listitem">
                <div className="es-segment-top">
                  <span className="es-segment-icon-box" aria-hidden="true">
                    <Building2 size={18} />
                  </span>
                  <span className="es-segment-tag">{seg.tag}</span>
                </div>
                <h3 className="es-segment-title">{seg.title}</h3>
                <p className="es-segment-desc">{seg.description}</p>
                <span className="es-segment-link">
                  <span>Explore solution</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
