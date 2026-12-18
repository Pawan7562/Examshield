import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, FileSpreadsheet, Video, ShieldCheck, Award } from 'lucide-react';
import { LIFECYCLE_STEPS, PORTAL_LINKS } from '../../../content/landingContent';
import { useRevealRef } from './LandingVisuals';

const STEP_ICONS = [FileSpreadsheet, Video, ShieldCheck, Award];

export default function WorkflowTimeline() {
  const [ref, visible] = useRevealRef(0.12);

  return (
    <section
      id="workflow"
      ref={ref}
      className={`es-section nx-workflow-section nx-reveal ${visible ? 'is-visible' : ''}`}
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
          {LIFECYCLE_STEPS.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            return (
              <article key={step.number} className="nx-stepper-item" role="listitem">
                <div className="nx-stepper-node-row">
                  <div className="nx-stepper-node" aria-hidden="true" title={`Step ${step.number}`}>
                    <Icon size={16} />
                  </div>
                  <span className="nx-stepper-phase">{step.number} · {step.phase}</span>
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
            );
          })}
        </div>

        <div className="nx-section-footer-cta">
          <Link to={PORTAL_LINKS.howItWorks} className="nx-inline-link">
            See complete exam workflow &amp; student check-in walkthrough{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
