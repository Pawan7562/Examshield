import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Code2,
  FileText,
  Sparkles,
  Check,
  ArrowRight,
  Terminal
} from 'lucide-react';
import { ASSESSMENT_FORMATS } from '../../../content/landingContent';

const getFormatIcon = (iconName) => {
  switch (iconName) {
    case 'Code2':
      return <Code2 size={22} aria-hidden="true" />;
    case 'FileText':
      return <FileText size={22} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles size={22} aria-hidden="true" />;
    case 'CheckSquare':
    default:
      return <CheckSquare size={22} aria-hidden="true" />;
  }
};

const SUPPORTED_LANGUAGES = ['C++', 'Python 3', 'Java', 'JavaScript', 'C', 'TypeScript', 'Go', 'Rust'];

export default function ExamFormatsSection() {
  return (
    <section id="exam-formats" className="es-section es-formats-section" aria-labelledby="formats-heading">
      <div className="es-container">
        <div className="es-section-header">
          <div className="es-section-eyebrow">
            <Terminal size={14} aria-hidden="true" />
            <span>COMPLETE ASSESSMENT ENGINE</span>
          </div>
          <h2 id="formats-heading" className="es-section-title">
            Conduct MCQs, theory papers &amp; coding tests in one unified suite
          </h2>
          <p className="es-section-desc">
            Replace disconnected quiz forms and separate coding judges. Author, schedule, proctor, and evaluate every examination format from a single institutional portal.
          </p>
        </div>

        <div className="es-formats-grid" role="list">
          {ASSESSMENT_FORMATS.map((item) => (
            <article key={item.id} className="es-format-card" role="listitem">
              <div className="es-format-top">
                <div className="es-format-icon-box">{getFormatIcon(item.iconName)}</div>
                <span className="es-format-badge">{item.badge}</span>
              </div>
              <h3 className="es-format-title">{item.title}</h3>
              <p className="es-format-desc">{item.description}</p>
              <ul className="es-format-highlights" role="list">
                {item.highlights.map((pt) => (
                  <li key={pt} className="es-format-highlight-item">
                    <Check size={14} className="es-check-icon" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Coding Languages Bar */}
        <div className="es-languages-strip">
          <div className="es-lang-left">
            <Code2 size={18} className="es-lang-icon" aria-hidden="true" />
            <div>
              <strong>Built-In Coding Assessment Sandbox</strong>
              <span>Run sample test cases and auto-grade hidden test suites cleanly in browser</span>
            </div>
          </div>

          <div className="es-lang-pills" role="list" aria-label="Supported programming languages">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <span key={lang} className="es-lang-pill" role="listitem">{lang}</span>
            ))}
          </div>

          <Link to="/coding-assessment-platform" className="es-btn es-btn-secondary es-btn-sm">
            <span>Coding Platform</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
