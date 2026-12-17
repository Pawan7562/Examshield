import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Code2,
  FileText,
  Sparkles,
  Check,
  ArrowRight,
  Terminal,
  Clock,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { ASSESSMENT_FORMATS } from '../../../content/landingContent';

const SUPPORTED_LANGUAGES = [
  'C++',
  'Python 3',
  'Java',
  'JavaScript',
  'C',
  'TypeScript',
  'Go',
  'Rust',
];

function getFormatIcon(iconName) {
  switch (iconName) {
    case 'Code2':
      return <Code2 size={18} aria-hidden="true" />;
    case 'FileText':
      return <FileText size={18} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles size={18} aria-hidden="true" />;
    case 'CheckSquare':
    default:
      return <CheckSquare size={18} aria-hidden="true" />;
  }
}

function FormatPreviewPanel({ activeFormat, index }) {
  if (index === 1) {
    return (
      <div className="nx-sandbox-frame">
        <div className="nx-sandbox-topbar">
          <div className="nx-sandbox-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="nx-sandbox-title">
            <Terminal size={13} aria-hidden="true" /> compiler-sandbox • solution.py
          </span>
          <span className="nx-pill-verified">Accepted • 8/8</span>
        </div>

        <div className="nx-sandbox-code">
          <div className="nx-code-meta-bar">
            <span>Python 3.11</span>
            <span>Time Limit: 2.0s</span>
            <span>Memory: 512 MB</span>
          </div>
          <pre className="nx-code-block">
{`def max_subarray_sum(nums: list[int]) -> int:
    best = current = nums[0]
    for value in nums[1:]:
        current = max(value, current + value)
        best = max(best, current)
    return best`}
          </pre>
        </div>

        <div className="nx-sandbox-results">
          <div className="nx-test-row passed">
            <span><CheckCircle2 size={14} aria-hidden="true" /> Sample Case 1 — Standard array</span>
            <strong>14 ms • Passed</strong>
          </div>
          <div className="nx-test-row passed">
            <span><CheckCircle2 size={14} aria-hidden="true" /> Sample Case 2 — All negative integers</span>
            <strong>12 ms • Passed</strong>
          </div>
          <div className="nx-test-row passed">
            <span><ShieldCheck size={14} aria-hidden="true" /> Hidden Institutional Suite (6 cases)</span>
            <strong>6 / 6 Passed</strong>
          </div>
        </div>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="nx-sandbox-frame">
        <div className="nx-sandbox-topbar">
          <div className="nx-sandbox-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="nx-sandbox-title">
            <FileText size={13} aria-hidden="true" /> subjective-grader • CS304 Theory
          </span>
          <span className="nx-pill-verified">Rubric Locked</span>
        </div>
        <div className="nx-sandbox-card-inner">
          <div className="nx-mock-q-meta">
            <span>Section B • Long Answer</span>
            <span>Max Marks: 10</span>
          </div>
          <p className="nx-mock-q-title">
            Explain B+ Tree indexing structure and why database engines prefer it over binary search trees for disk storage.
          </p>
          <div className="nx-mock-answer-box">
            Each internal node stores routing keys while all record pointers live in linked leaf pages, minimizing disk I/O depth and enabling fast range scans...
          </div>
          <div className="nx-mock-rubric-bar">
            <div>
              <span>Faculty Evaluation Queue</span>
              <strong>Manual + Rubric Review Ready</strong>
            </div>
            <span className="nx-rubric-score">9 / 10</span>
          </div>
        </div>
      </div>
    );
  }

  if (index === 3) {
    return (
      <div className="nx-sandbox-frame">
        <div className="nx-sandbox-topbar">
          <div className="nx-sandbox-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="nx-sandbox-title">
            <Sparkles size={13} aria-hidden="true" /> hybrid-blueprint • Placement Drive 2026
          </span>
          <span className="nx-pill-verified">Auto-Sequenced</span>
        </div>
        <div className="nx-sandbox-card-inner">
          <div className="nx-hybrid-rows">
            <div className="nx-hybrid-row">
              <div>
                <strong>Section 1 — Aptitude & Core CS MCQs</strong>
                <span>30 Questions • +4 / -1 Marking • Shuffled Order</span>
              </div>
              <span className="nx-hybrid-time"><Clock size={12} /> 30m</span>
            </div>
            <div className="nx-hybrid-row">
              <div>
                <strong>Section 2 — DSA Coding Assessment</strong>
                <span>2 Problems • Isolated C++ / Python / Java Sandbox</span>
              </div>
              <span className="nx-hybrid-time"><Clock size={12} /> 45m</span>
            </div>
            <div className="nx-hybrid-row">
              <div>
                <strong>Section 3 — System Design Response</strong>
                <span>1 Architecture Essay • Faculty Rubric Scoring</span>
              </div>
              <span className="nx-hybrid-time"><Clock size={12} /> 15m</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="nx-sandbox-frame">
      <div className="nx-sandbox-topbar">
        <div className="nx-sandbox-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="nx-sandbox-title">
          <CheckSquare size={13} aria-hidden="true" /> objective-engine • Randomized Pool
        </span>
        <span className="nx-pill-verified">Instant Scoring</span>
      </div>
      <div className="nx-sandbox-card-inner">
        <div className="nx-mock-q-meta">
          <span>Question 14 of 50 • Randomized</span>
          <span>+2.0 / -0.5 Marks</span>
        </div>
        <p className="nx-mock-q-title">
          Which scheduling policy prevents starvation by gradually increasing priority of processes waiting in the ready queue?
        </p>
        <div className="nx-mock-options">
          <div className="nx-mock-opt">A. Strict Non-Preemptive SJF</div>
          <div className="nx-mock-opt selected">
            <span>B. Multi-Level Feedback Queue with Aging</span>
            <Check size={14} aria-hidden="true" />
          </div>
          <div className="nx-mock-opt">C. First-Come First-Served Batch</div>
        </div>
        <div className="nx-mock-rubric-bar">
          <span>Auto-saved 2s ago to encrypted session log</span>
          <span className="nx-pill-blue">Option Order Shuffled</span>
        </div>
      </div>
    </div>
  );
}

export default function ExamFormatsSection() {
  const [activeIdx, setActiveIdx] = useState(1);
  const activeFormat = ASSESSMENT_FORMATS[activeIdx] || ASSESSMENT_FORMATS[0];

  return (
    <section
      id="exam-formats"
      className="es-section nx-formats-section"
      aria-labelledby="formats-heading"
    >
      <div className="es-container">
        <div className="nx-split-layout">
          {/* Left Column — Header + Interactive Format Selector + Language Pills */}
          <div className="nx-split-left">
            <span className="nx-eyebrow-pill">VERSATILE ASSESSMENT ENGINE</span>
            <h2 id="formats-heading" className="nx-section-title">
              One unified platform for MCQs, coding tests, and subjective exams
            </h2>
            <p className="nx-section-desc">
              Run large objective entrance tests, hands-on programming labs with hidden test suites, and structured theory assessments without switching tools.
            </p>

            <div className="nx-format-tabs" role="tablist" aria-label="Assessment formats">
              {ASSESSMENT_FORMATS.map((item, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`nx-format-tab-item ${isSelected ? 'active' : ''}`}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <div className="nx-format-tab-head">
                      <span className="nx-format-tab-icon">{getFormatIcon(item.iconName)}</span>
                      <div className="nx-format-tab-titles">
                        <h3>{item.title}</h3>
                        <span className="nx-format-tab-badge">{item.badge}</span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="nx-format-tab-body">
                        <p>{item.description}</p>
                        <ul className="nx-format-mini-checks">
                          {item.highlights.map((pt) => (
                            <li key={pt}>
                              <Check size={13} aria-hidden="true" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column — Authentic Live Engine Preview + Supported Languages */}
          <div className="nx-split-right">
            <FormatPreviewPanel activeFormat={activeFormat} index={activeIdx} />

            <div className="nx-lang-strip-card">
              <div className="nx-lang-strip-top">
                <span className="nx-lang-strip-label">
                  <Code2 size={16} aria-hidden="true" /> 8+ Sandboxed Programming Languages
                </span>
                <Link to="/coding-assessment-platform" className="nx-inline-link">
                  Coding assessment details <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
              <div className="nx-lang-pills-wrap" role="list" aria-label="Supported programming languages">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <span key={lang} className="nx-lang-chip" role="listitem">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
