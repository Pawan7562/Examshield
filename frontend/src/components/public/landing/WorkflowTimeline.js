import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { LIFECYCLE_STEPS, PORTAL_LINKS } from '../../../content/landingContent';

export default function WorkflowTimeline() {
  return (
    <section
      id="workflow"
      className="es-section nx-workflow-section"
      aria-labelledby="workflow-heading"
    >
      <div className="es-container">
        <div className="nx-centered-header">
          <span className="nx-eyebrow-pill">INSTITUTIONAL WORKFLOW</span>
          <h2 id="workflow-heading" className="nx-section-title">
            From exam setup to verified transcripts in 4 clear steps
          </h2>
          <p className="nx-section-desc">
            Standardize online tests across every academic department with zero IT bottlenecks.
          </p>
        </div>

        {/* Minimalist Connected Horizontal Stepper */}
        <div className="nx-stepper-grid" role="list">
          {LIFECYCLE_STEPS.map((step) => (
            <article key={step.number} className="nx-stepper-item" role="listitem">
              <div className="nx-stepper-node-row">
                <div className="nx-stepper-node" aria-hidden="true">
                  {step.number}
                </div>
                <span className="nx-stepper-phase">{step.phase}</span>
              </div>

              <h3 className="nx-stepper-title">{step.title}</h3>
              <p className="nx-stepper-desc">{step.description}</p>

              <ul className="nx-stepper-list" role="list">
                {step.details.map((detail) => (
                  <li key={detail} className="nx-stepper-bullet">
                    <Check size={13} aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="nx-section-footer-cta">
          <Link to={PORTAL_LINKS.howItWorks} className="nx-inline-link">
            See complete exam workflow & student check-in walkthrough{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
