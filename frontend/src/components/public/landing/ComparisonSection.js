import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, X, ArrowRight } from 'lucide-react';
import { PORTAL_LINKS } from '../../../content/landingContent';
import { useRevealRef } from './LandingVisuals';

const COMPARISON_ROWS = [
  {
    feature: 'Candidate software installation',
    paper: 'N/A (physical hall)',
    forms: 'Browser + separate video app',
    nexify: 'Zero install — browser-native',
    paperState: 'neutral',
    formsState: 'warn',
  },
  {
    feature: 'Browser kiosk & tab-switch lock',
    paper: 'Manual supervision only',
    forms: 'Not enforced',
    nexify: 'Fullscreen + 3-strike auto-submit',
    paperState: 'no',
    formsState: 'no',
  },
  {
    feature: 'Face & ambient voice monitoring',
    paper: 'In-person invigilator only',
    forms: 'Unstructured video grid',
    nexify: 'On-device MediaPipe + audio alerts',
    paperState: 'neutral',
    formsState: 'warn',
  },
  {
    feature: 'Multi-language coding compiler',
    paper: 'Handwritten pseudocode',
    forms: 'Not supported',
    nexify: '8+ languages + hidden test cases',
    paperState: 'no',
    formsState: 'no',
  },
  {
    feature: 'Wi-Fi / power outage recovery',
    paper: 'Unaffected',
    forms: 'Risk of lost unsubmitted work',
    nexify: 'Redis auto-save + session resume',
    paperState: 'neutral',
    formsState: 'no',
  },
  {
    feature: 'Concurrent university exam scale',
    paper: 'Limited by hall capacity',
    forms: 'No exam-grade queue control',
    nexify: '16-node cluster (2,000+ seats)',
    paperState: 'warn',
    formsState: 'no',
  },
  {
    feature: 'Result approval & PDF slips',
    paper: '2–4 weeks manual grading',
    forms: 'Immediate sheet export only',
    nexify: 'Locked until Admin publishes',
    paperState: 'warn',
    formsState: 'warn',
  },
  {
    feature: 'Violation timeline audit logs',
    paper: 'Handwritten incident slips',
    forms: 'None',
    nexify: 'Timestamped immutable logs',
    paperState: 'warn',
    formsState: 'no',
  },
];

function StatusMark({ state }) {
  if (state === 'no') return <X size={14} className="nx-cmp-ico no" aria-hidden="true" />;
  return <Minus size={14} className="nx-cmp-ico warn" aria-hidden="true" />;
}

export default function ComparisonSection() {
  const [ref, visible] = useRevealRef(0.12);

  return (
    <section
      id="comparison"
      ref={ref}
      className={`es-section nx-cmp-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="comparison-heading"
    >
      <div className="es-container">
        <div className="nx-centered-header">
          <span className="nx-eyebrow-pill">PLATFORM COMPARISON</span>
          <h2 id="comparison-heading" className="nx-section-title">
            Why institutions move beyond paper and generic form tools
          </h2>
          <p className="nx-section-desc">
            A factual side-by-side comparison across exam security, coding labs, operational scale, and result governance.
          </p>
        </div>

        <div className="nx-compare-table-wrap">
          <table className="nx-compare-table nx-versus-table">
            <thead>
              <tr>
                <th>Evaluation Criteria</th>
                <th>Paper-Based Exams</th>
                <th>Forms + Video Call</th>
                <th className="is-featured">
                  <span>Purpose-Built</span>
                  <strong>Nexify Examina</strong>
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="nx-cmp-feature">{row.feature}</td>
                  <td className="nx-versus-cell">
                    <StatusMark state={row.paperState} />
                    <span>{row.paper}</span>
                  </td>
                  <td className="nx-versus-cell">
                    <StatusMark state={row.formsState} />
                    <span>{row.forms}</span>
                  </td>
                  <td className="nx-versus-cell is-featured">
                    <Check size={15} className="nx-cmp-ico yes" aria-hidden="true" />
                    <strong>{row.nexify}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="nx-section-footer-cta">
          <Link to={PORTAL_LINKS.demoRequest} className="nx-inline-link">
            See this workflow live with your department&apos;s paper{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
