import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Code2,
  FileText,
  SlidersHorizontal,
  Check,
  ArrowRight,
  Terminal,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Play,
  Loader2,
} from 'lucide-react';
import { ASSESSMENT_FORMATS } from '../../../content/landingContent';
import { MiniHistogram, useRevealRef } from './LandingVisuals';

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

const LANG_SNIPPETS = {
  python: {
    label: 'Python 3',
    file: 'solution.py',
    runtime: 'Python 3.11',
    timeLimit: '2.0s',
    memory: '512 MB',
    msBase: 14,
    lines: [
      [<span key="1" className="tok-kw">def</span>, ' ', <span key="2" className="tok-fn">max_subarray_sum</span>, '(', <span key="3" className="tok-var">nums</span>, ': ', <span key="4" className="tok-type">list</span>, '[', <span key="5" className="tok-type">int</span>, ']) -> ', <span key="6" className="tok-type">int</span>, ':'],
      ['    best = current = nums[', <span key="1" className="tok-num">0</span>, ']'],
      ['    ', <span key="1" className="tok-kw">for</span>, ' value ', <span key="2" className="tok-kw">in</span>, ' nums[', <span key="3" className="tok-num">1</span>, ':]:'],
      ['        current = ', <span key="1" className="tok-fn">max</span>, '(value, current + value)'],
      ['        best = ', <span key="1" className="tok-fn">max</span>, '(best, current)'],
      ['    ', <span key="1" className="tok-kw">return</span>, ' best'],
    ],
  },
  cpp: {
    label: 'C++20',
    file: 'solution.cpp',
    runtime: 'g++ 13 · O2',
    timeLimit: '1.0s',
    memory: '256 MB',
    msBase: 4,
    lines: [
      [<span key="1" className="tok-type">int</span>, ' ', <span key="2" className="tok-fn">maxSubarraySum</span>, '(', <span key="3" className="tok-kw">const</span>, ' ', <span key="4" className="tok-type">vector</span>, '<', <span key="5" className="tok-type">int</span>, '>& nums) {'],
      ['    ', <span key="1" className="tok-type">int</span>, ' best = nums[', <span key="2" className="tok-num">0</span>, '], cur = nums[', <span key="3" className="tok-num">0</span>, '];'],
      ['    ', <span key="1" className="tok-kw">for</span>, ' (', <span key="2" className="tok-type">size_t</span>, ' i = ', <span key="3" className="tok-num">1</span>, '; i < nums.', <span key="4" className="tok-fn">size</span>, '(); ++i) {'],
      ['        cur = ', <span key="1" className="tok-fn">max</span>, '(nums[i], cur + nums[i]);'],
      ['        best = ', <span key="1" className="tok-fn">max</span>, '(best, cur);'],
      ['    } ', <span key="1" className="tok-kw">return</span>, ' best; }'],
    ],
  },
  java: {
    label: 'Java 21',
    file: 'Solution.java',
    runtime: 'OpenJDK 21',
    timeLimit: '2.0s',
    memory: '512 MB',
    msBase: 21,
    lines: [
      [<span key="1" className="tok-kw">public int</span>, ' ', <span key="2" className="tok-fn">maxSubarraySum</span>, '(', <span key="3" className="tok-type">int</span>, '[] nums) {'],
      ['    ', <span key="1" className="tok-type">int</span>, ' best = nums[', <span key="2" className="tok-num">0</span>, '], cur = nums[', <span key="3" className="tok-num">0</span>, '];'],
      ['    ', <span key="1" className="tok-kw">for</span>, ' (', <span key="2" className="tok-type">int</span>, ' i = ', <span key="3" className="tok-num">1</span>, '; i < nums.length; i++) {'],
      ['        cur = Math.', <span key="1" className="tok-fn">max</span>, '(nums[i], cur + nums[i]);'],
      ['        best = Math.', <span key="1" className="tok-fn">max</span>, '(best, cur);'],
      ['    } ', <span key="1" className="tok-kw">return</span>, ' best; }'],
    ],
  },
  js: {
    label: 'JavaScript',
    file: 'solution.js',
    runtime: 'Node.js 20',
    timeLimit: '2.0s',
    memory: '512 MB',
    msBase: 17,
    lines: [
      [<span key="1" className="tok-kw">function</span>, ' ', <span key="2" className="tok-fn">maxSubarraySum</span>, '(', <span key="3" className="tok-var">nums</span>, ') {'],
      ['  ', <span key="1" className="tok-kw">let</span>, ' best = nums[', <span key="2" className="tok-num">0</span>, '], cur = nums[', <span key="3" className="tok-num">0</span>, '];'],
      ['  ', <span key="1" className="tok-kw">for</span>, ' (', <span key="2" className="tok-kw">let</span>, ' i = ', <span key="3" className="tok-num">1</span>, '; i < nums.length; i++) {'],
      ['    cur = Math.', <span key="1" className="tok-fn">max</span>, '(nums[i], cur + nums[i]);'],
      ['    best = Math.', <span key="1" className="tok-fn">max</span>, '(best, cur);'],
      ['  } ', <span key="1" className="tok-kw">return</span>, ' best; }'],
    ],
  },
};

function getFormatIcon(iconName) {
  switch (iconName) {
    case 'Code2':
      return <Code2 size={18} aria-hidden="true" />;
    case 'FileText':
      return <FileText size={18} aria-hidden="true" />;
    case 'Sparkles':
      return <SlidersHorizontal size={18} aria-hidden="true" />;
    case 'CheckSquare':
    default:
      return <CheckSquare size={18} aria-hidden="true" />;
  }
}

function FormatPreviewPanel({ index, lang, onSelectLang, runStep, runCount, onRunTests }) {
  const snip = LANG_SNIPPETS[lang] || LANG_SNIPPETS.python;
  const progressPct = runStep === 0 ? 100 : runStep === 1 ? 35 : runStep === 2 ? 70 : 100;
  const isRunning = runStep === 1 || runStep === 2;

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
            <Terminal size={13} aria-hidden="true" /> compiler-sandbox • {snip.file}
          </span>
          <div className="nx-sandbox-actions">
            <button
              type="button"
              className="nx-sandbox-run-btn"
              onClick={onRunTests}
              disabled={isRunning}
            >
              {isRunning ? (
                <Loader2 size={11} className="es-spin" aria-hidden="true" />
              ) : (
                <Play size={11} fill="currentColor" aria-hidden="true" />
              )}
              <span>{isRunning ? 'Running…' : 'Run Suite'}</span>
            </button>
            <span className="nx-pill-verified">
              {isRunning ? `Testing ${runStep}/3` : 'Accepted • 8/8'}
            </span>
          </div>
        </div>

        {/* Interactive Language Switcher */}
        <div className="nx-lang-switch-bar" role="tablist" aria-label="Coding sandbox languages">
          {Object.entries(LANG_SNIPPETS).map(([key, meta]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={lang === key}
              className={`nx-lang-tab-btn ${lang === key ? 'active' : ''}`}
              onClick={() => onSelectLang(key)}
            >
              {meta.label}
            </button>
          ))}
        </div>

        <div className="nx-sandbox-code">
          <div className="nx-code-meta-bar">
            <span>{snip.runtime}</span>
            <span>Time Limit: {snip.timeLimit}</span>
            <span>Memory: {snip.memory}</span>
          </div>
          <div className="nx-syntax-editor" role="region" aria-label={`${snip.label} code editor preview`}>
            {snip.lines.map((tokens, i) => (
              <div key={i} className="nx-syntax-line">
                <span className="nx-ln">{i + 1}</span>
                <span>{tokens}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="nx-run-progress" aria-hidden="true">
          <span style={{ width: `${progressPct}%` }} />
        </div>

        <div className="nx-sandbox-results">
          <div className={`nx-test-row ${runStep === 1 ? '' : 'passed'}`}>
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> Sample Case 1 — Standard array
            </span>
            <strong>{runStep === 1 ? 'Evaluating…' : `${snip.msBase + (runCount % 3)} ms • Passed`}</strong>
          </div>
          <div className={`nx-test-row ${runStep === 1 || runStep === 2 ? '' : 'passed'}`}>
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> Sample Case 2 — All negative integers
            </span>
            <strong>{runStep === 1 || runStep === 2 ? 'Queued…' : `${Math.max(2, snip.msBase - 3) + (runCount % 2)} ms • Passed`}</strong>
          </div>
          <div className={`nx-test-row ${isRunning ? '' : 'passed'}`}>
            <span>
              <ShieldCheck size={14} aria-hidden="true" /> Hidden Institutional Suite (6 cases)
            </span>
            <strong>{isRunning ? 'Pending…' : '6 / 6 Passed'}</strong>
          </div>
        </div>
      </div>
    );
  }

  if (index === 2) {
    const rubricItems = [
      { label: 'B+ Tree Leaf Pointer Structure', score: '3 / 3', pct: 100 },
      { label: 'Disk I/O & Branching Factor Depth', score: '4 / 4', pct: 100 },
      { label: 'Time Complexity Comparison', score: '2 / 3', pct: 67 },
    ];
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
            Each internal node stores routing keys while all record pointers live in linked leaf pages, minimizing disk I/O depth and enabling fast range scans across contiguous blocks...
          </div>

          <div className="nx-quota-bars" style={{ marginTop: 12, marginBottom: 12 }}>
            {rubricItems.map((r) => (
              <div key={r.label}>
                <div className="nx-quota-row">
                  <span>{r.label}</span>
                  <strong>{r.score}</strong>
                </div>
                <div className="nx-quota-track">
                  <div className="nx-quota-fill" style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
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
            <SlidersHorizontal size={13} aria-hidden="true" /> question-studio • Generator
          </span>
          <span className="nx-pill-verified">Blueprint Ready</span>
        </div>
        <div className="nx-sandbox-card-inner">
          <div style={{ marginBottom: 14 }}>
            <div className="nx-quota-row" style={{ marginBottom: 6 }}>
              <span>Paper Difficulty Mix (Sample 50-Question Blueprint)</span>
              <strong>30% / 50% / 20%</strong>
            </div>
            <div style={{ display: 'flex', height: 9, borderRadius: 999, overflow: 'hidden', gap: 2 }}>
              <span style={{ width: '30%', background: '#10b981' }} title="Easy 30%" />
              <span style={{ width: '50%', background: '#1d4ed8' }} title="Medium 50%" />
              <span style={{ width: '20%', background: '#f59e0b' }} title="Hard 20%" />
            </div>
            <div style={{ display: 'flex', gap: 14, marginTop: 6, fontSize: '0.68rem', color: '#475569', fontWeight: 600 }}>
              <span><b style={{ color: '#059669' }}>●</b> Easy (15)</span>
              <span><b style={{ color: '#1d4ed8' }}>●</b> Medium (25)</span>
              <span><b style={{ color: '#d97706' }}>●</b> Hard (10)</span>
            </div>
          </div>

          <div className="nx-hybrid-rows">
            <div className="nx-hybrid-row">
              <div>
                <strong>Unit 1 — Core Operating Systems MCQs</strong>
                <span>30 Questions generated • Balanced Easy / Medium / Hard</span>
              </div>
              <span className="nx-hybrid-time"><Clock size={12} /> Ready</span>
            </div>
            <div className="nx-hybrid-row">
              <div>
                <strong>Unit 2 — Graph Traversal Coding Challenge</strong>
                <span>C++ / Python / Java boilerplate + 6 hidden test cases</span>
              </div>
              <span className="nx-hybrid-time"><Clock size={12} /> Sandbox</span>
            </div>
            <div className="nx-hybrid-row">
              <div>
                <strong>Unit 3 — CSV / Excel Bank Import</strong>
                <span>Instant department question validation &amp; randomization</span>
              </div>
              <span className="nx-hybrid-time"><Clock size={12} /> Synced</span>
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
          <div className="nx-mock-opt">A. Strict Non-Preemptive Shortest Job First</div>
          <div className="nx-mock-opt selected">
            <span>B. Multi-Level Feedback Queue with Aging</span>
            <Check size={14} aria-hidden="true" />
          </div>
          <div className="nx-mock-opt">C. First-Come First-Served Strict Batch</div>
        </div>

        <div style={{ margin: '14px 0 12px', padding: '12px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
          <div className="nx-quota-row" style={{ marginBottom: 8 }}>
            <span>Sample Response Distribution (Faculty Insight)</span>
            <strong style={{ color: '#047857' }}>74% Correct</strong>
          </div>
          <MiniHistogram
            height={92}
            highlightColor="#059669"
            baseColor="#cbd5e1"
            bars={[
              { label: 'Opt A', value: 12, displayValue: '12%' },
              { label: 'Opt B ✓', value: 74, displayValue: '74%', highlight: true },
              { label: 'Opt C', value: 9, displayValue: '9%' },
              { label: 'Skipped', value: 5, displayValue: '5%' },
            ]}
          />
        </div>

        <div className="nx-mock-rubric-bar">
          <span>Auto-saved 2s ago to Redis exam session</span>
          <span className="nx-pill-blue">Option Order Shuffled</span>
        </div>
      </div>
    </div>
  );
}

export default function ExamFormatsSection() {
  const [activeIdx, setActiveIdx] = useState(1);
  const [lang, setLang] = useState('python');
  const [runStep, setRunStep] = useState(0);
  const [runCount, setRunCount] = useState(0);
  const timersRef = useRef([]);
  const [ref, visible] = useRevealRef(0.12);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleRunTests = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    setRunStep(1);
    timersRef.current.push(setTimeout(() => setRunStep(2), 380));
    timersRef.current.push(
      setTimeout(() => {
        setRunStep(0);
        setRunCount((c) => c + 1);
      }, 820)
    );
  };

  return (
    <section
      id="exam-formats"
      ref={ref}
      className={`es-section nx-formats-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="formats-heading"
    >
      <div className="es-container">
        <div className="nx-split-layout">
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

          <div className="nx-split-right">
            <FormatPreviewPanel
              index={activeIdx}
              lang={lang}
              onSelectLang={(nextLang) => {
                setLang(nextLang);
                setRunStep(0);
              }}
              runStep={runStep}
              runCount={runCount}
              onRunTests={handleRunTests}
            />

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
                {SUPPORTED_LANGUAGES.map((l) => (
                  <span key={l} className="nx-lang-chip" role="listitem">
                    {l}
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
