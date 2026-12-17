import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ScanFace,
  MonitorCheck,
  FileCheck2,
  Check,
  ArrowRight,
  Layers
} from 'lucide-react';
import { LIFECYCLE_STEPS, PORTAL_LINKS } from '../../../content/landingContent';

const getStepIcon = (idx) => {
  switch (idx) {
    case 0:
      return <Calendar size={20} aria-hidden="true" />;
    case 1:
      return <ScanFace size={20} aria-hidden="true" />;
    case 2:
      return <MonitorCheck size={20} aria-hidden="true" />;
    case 3:
    default:
      return <FileCheck2 size={20} aria-hidden="true" />;
  }
};

export default function WorkflowTimeline() {
  return (
    <section id="workflow" className="es-section es-workflow-section" aria-labelledby="workflow-heading">
      <div className="es-container">
        <div className="es-section-header">
          <div className="es-section-eyebrow">
            <Layers size={14} aria-hidden="true" />
            <span>HOW IT WORKS</span>
          </div>
          <h2 id="workflow-heading" className="es-section-title">
            From roster upload to published results in 4 steps
          </h2>
          <p className="es-section-desc">
            Streamlined workflows save faculty preparation hours while ensuring candidates experience zero technical friction.
          </p>
        </div>

        <div className="es-workflow-grid" role="list">
          {LIFECYCLE_STEPS.map((step, idx) => (
            <article key={step.number} className="es-workflow-card" role="listitem">
              <div className="es-wf-top">
                <div className="es-wf-icon-bubble" aria-hidden="true">
                  {getStepIcon(idx)}
                </div>
                <span className="es-wf-step-num">STEP {step.number}</span>
              </div>

              <span className="es-wf-phase">{step.phase}</span>
              <h3 className="es-wf-title">{step.title}</h3>
              <p className="es-wf-desc">{step.description}</p>

              <ul className="es-wf-checklist" role="list">
                {step.details.map((detail) => (
                  <li key={detail} className="es-wf-check-item">
                    <Check size={13} className="es-check-bullet" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="es-section-action-center">
          <Link to={PORTAL_LINKS.howItWorks} className="es-link-inline-cta">
            <span>Read the step-by-step campus deployment guide</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
