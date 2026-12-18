import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Monitor,
  Building2,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Send,
  Sparkles,
  Code2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { PLATFORM_WORKSPACES, PORTAL_LINKS } from '../../../content/landingContent';
import { DonutGauge, LiveWaveformBars, MiniHistogram, useRevealRef } from './LandingVisuals';

const getTabIcon = (id) => {
  switch (id) {
    case 'invigilator':
      return <Monitor size={16} aria-hidden="true" />;
    case 'admin':
      return <Building2 size={16} aria-hidden="true" />;
    case 'student':
    default:
      return <GraduationCap size={16} aria-hidden="true" />;
  }
};

const PALETTE_QUESTIONS = [
  { num: 1, state: 'answered', prompt: 'Array Rotation Time Complexity — O(n) in-place reversal' },
  { num: 2, state: 'answered', prompt: 'Binary Tree Level Order Traversal — BFS queue' },
  { num: 3, state: 'flagged', prompt: 'Dijkstra Shortest Path — Priority Queue edge cases' },
  { num: 4, state: 'active', prompt: 'Two Sum — Optimal Hash Map Solution (Current)' },
  { num: 5, state: 'answered', prompt: 'Valid Parentheses — Stack matching logic' },
  { num: 6, state: 'unvisited', prompt: 'Merge Two Sorted Lists — Linked list pointers' },
  { num: 7, state: 'flagged', prompt: 'Dynamic Programming — 0/1 Knapsack optimization' },
  { num: 8, state: 'unvisited', prompt: 'LRU Cache — Doubly linked list + HashMap' },
  { num: 9, state: 'answered', prompt: 'Cycle Detection — Floyd tortoise & hare' },
  { num: 10, state: 'unvisited', prompt: 'Topological Sort — Kahn BFS degree queue' },
];

function VectorSilhouette({ tone }) {
  const stroke = tone === 'alert' ? '#f87171' : tone === 'warn' ? '#fbbf24' : '#93c5fd';
  return (
    <svg viewBox="0 0 64 58" width="44" height="40" fill="none" aria-hidden="true">
      <circle cx="32" cy="20" r="10" stroke={stroke} strokeWidth="2" opacity="0.85" />
      <path d="M12 52C14 39 22 34 32 34C42 34 50 39 52 52" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export default function PlatformShowcase() {
  const [activeTabId, setActiveTabId] = useState('invigilator');
  const [simNotice, setSimNotice] = useState('');
  const [selectedQ, setSelectedQ] = useState(4);
  const timerRef = useRef(null);
  const [ref, visible] = useRevealRef(0.12);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const activeWorkspace =
    PLATFORM_WORKSPACES.find((w) => w.id === activeTabId) || PLATFORM_WORKSPACES[0];

  const triggerNotice = (msg) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSimNotice(msg);
    timerRef.current = setTimeout(() => setSimNotice(''), 3200);
  };

  const activeQObj = PALETTE_QUESTIONS.find((q) => q.num === selectedQ) || PALETTE_QUESTIONS[3];

  return (
    <section
      id="workspace"
      ref={ref}
      className={`es-section es-showcase-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="showcase-heading"
    >
      <div className="es-container">
        <div className="es-section-header">
          <div className="es-section-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            <span>UNIFIED MULTI-ROLE ARCHITECTURE</span>
          </div>
          <h2 id="showcase-heading" className="es-section-title">
            Designed cleanly for every portal user
          </h2>
          <p className="es-section-desc">
            Switch views to explore how college administrators orchestrate schedules and results, how invigilators supervise live rooms, and how students write exams.
          </p>
        </div>

        {/* Workspace Role Segmented Tabs */}
        <div className="es-showcase-tabs" role="tablist" aria-label="Platform workspace views">
          {PLATFORM_WORKSPACES.map((ws) => {
            const isActive = activeTabId === ws.id;
            return (
              <button
                key={ws.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`es-showcase-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTabId(ws.id);
                  setSimNotice('');
                }}
              >
                {getTabIcon(ws.id)}
                <span>{ws.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Main Split Showcase Panel */}
        <div className="es-showcase-panel" role="tabpanel">
          <div className="es-showcase-copy">
            <div className="es-showcase-meta-row">
              <span className="es-showcase-eyebrow">{activeWorkspace.eyebrow}</span>
              <code className="es-route-pill">{activeWorkspace.routeBadge}</code>
            </div>

            <h3 className="es-showcase-title">{activeWorkspace.title}</h3>
            <p className="es-showcase-desc">{activeWorkspace.description}</p>

            <ul className="es-showcase-bullets" role="list">
              {activeWorkspace.bullets.map((b) => (
                <li key={b} className="es-showcase-bullet-item">
                  <CheckCircle2 size={16} className="es-bullet-check" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="es-showcase-actions">
              <Link
                to={
                  activeWorkspace.id === 'student'
                    ? PORTAL_LINKS.studentLogin
                    : PORTAL_LINKS.registerInstitution
                }
                className="es-btn es-btn-primary es-btn-md"
              >
                <span>
                  {activeWorkspace.id === 'student'
                    ? 'Open Student Portal'
                    : 'Start Institutional Trial'}
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to={PORTAL_LINKS.demoRequest} className="es-btn es-btn-secondary es-btn-md">
                <span>Book Live Demo</span>
              </Link>
            </div>
          </div>

          <div className="es-showcase-visual">
            {simNotice && (
              <div className="es-sim-toast" role="status" aria-live="polite">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{simNotice}</span>
              </div>
            )}

            {activeWorkspace.id === 'invigilator' && (
              <div className="es-mock-console">
                <div className="es-mock-header">
                  <div>
                    <span className="es-mock-kicker">LIVE WEBCAM GRID (SAMPLE)</span>
                    <h4>{activeWorkspace.mockData.examTitle}</h4>
                  </div>
                  <button
                    type="button"
                    className="es-mock-action-btn"
                    onClick={() => triggerNotice('Broadcast dispatched: "30 minutes remaining in current section."')}
                  >
                    <Send size={12} aria-hidden="true" />
                    <span>Broadcast All</span>
                  </button>
                </div>

                {/* 2x2 Vector Webcam Tiles */}
                <div className="nx-cam-grid">
                  {activeWorkspace.mockData.candidates.map((cand) => (
                    <div key={cand.roll} className={`nx-cam-tile ${cand.risk}`}>
                      <div className="nx-cam-feed-box">
                        <span className="nx-cam-live-chip">
                          <i
                            style={{
                              background: cand.risk === 'alert' ? '#f87171' : cand.risk === 'warn' ? '#fbbf24' : '#34d399',
                            }}
                          />
                          LIVE
                        </span>
                        <div className="nx-cam-reticle" aria-hidden="true" />
                        <VectorSilhouette tone={cand.risk} />
                        <div className="nx-cam-wave-pos">
                          <LiveWaveformBars
                            bars={5}
                            tone={cand.risk === 'alert' ? 'amber' : 'emerald'}
                            height={11}
                          />
                        </div>
                      </div>
                      <div className="nx-cam-meta">
                        <div>
                          <strong>{cand.name}</strong>
                          <span>#{cand.roll} · {cand.status}</span>
                        </div>
                        {cand.risk !== 'safe' && (
                          <button
                            type="button"
                            className="es-mock-warn-btn"
                            onClick={() => triggerNotice(`Warning notice sent to ${cand.name} (${cand.roll}).`)}
                          >
                            {cand.risk === 'alert' ? 'Review' : 'Warn'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Compact Risk Breakdown Donut */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                  <DonutGauge
                    size={58}
                    strokeWidth={7}
                    centerValue="142"
                    centerLabel="Seats"
                    segments={[
                      { label: 'Clear', value: 140, color: '#059669' },
                      { label: 'Warn', value: 1, color: '#d97706' },
                      { label: 'Alert', value: 1, color: '#dc2626' },
                    ]}
                  />
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: '0.78rem', color: '#0b1329' }}>
                      Session Risk Distribution
                    </strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.7rem', color: '#475569', marginTop: 2 }}>
                      <span><b style={{ color: '#047857' }}>140</b> Clear</span>
                      <span><b style={{ color: '#b45309' }}>1</b> Warning</span>
                      <span><b style={{ color: '#b91c1c' }}>1</b> Flagged</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeWorkspace.id === 'admin' && (
              <div className="es-mock-console">
                <div className="es-mock-header">
                  <div>
                    <span className="es-mock-kicker">COLLEGE ADMIN OPERATIONS</span>
                    <h4>{activeWorkspace.mockData.collegeName}</h4>
                  </div>
                  <span className="es-pill-badge safe">Active Cycle</span>
                </div>

                <div className="es-mock-stats-row">
                  {activeWorkspace.mockData.stats.map((st) => (
                    <div key={st.label} className="es-mock-stat-card">
                      <span>{st.label}</span>
                      <strong>{st.value}</strong>
                      <small>{st.note}</small>
                    </div>
                  ))}
                </div>

                {/* Cohort Score Distribution Histogram */}
                <div className="nx-admin-throughput-card" style={{ marginBottom: 12 }}>
                  <div className="nx-admin-tp-head" style={{ marginBottom: 8 }}>
                    <span><TrendingUp size={13} aria-hidden="true" /> Cohort Score Distribution (Sample)</span>
                    <strong>Pending Release</strong>
                  </div>
                  <MiniHistogram
                    height={88}
                    highlightColor="#1d4ed8"
                    baseColor="#93c5fd"
                    bars={[
                      { label: '<45', value: 14, displayValue: '14' },
                      { label: '45-59', value: 38, displayValue: '38' },
                      { label: '60-74', value: 64, displayValue: '64', highlight: true },
                      { label: '75-89', value: 52, displayValue: '52' },
                      { label: '90+', value: 24, displayValue: '24' },
                    ]}
                  />
                </div>

                <div className="es-mock-cand-list">
                  {activeWorkspace.mockData.recentActions.map((act) => (
                    <div key={act.action} className="es-mock-cand-row safe">
                      <div className="es-mock-cand-info">
                        <strong>{act.action}</strong>
                        <span>{act.detail}</span>
                      </div>
                      <ShieldCheck size={16} className="es-mock-check-icon" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeWorkspace.id === 'student' && (
              <div className="es-mock-console">
                <div className="es-mock-header">
                  <div>
                    <span className="es-mock-kicker">Question {String(activeQObj.num).padStart(2, '0')} · Coding IDE</span>
                    <h4>{activeQObj.prompt}</h4>
                  </div>
                  <span className="es-pill-badge safe">
                    <Code2 size={12} aria-hidden="true" /> Python 3
                  </span>
                </div>

                {/* Interactive Question Palette */}
                <div style={{ marginBottom: 6 }}>
                  <div className="nx-quota-row" style={{ marginBottom: 5 }}>
                    <span>Interactive Question Palette (click a tile)</span>
                    <span style={{ display: 'inline-flex', gap: 8 }}>
                      <b style={{ color: '#047857' }}>● Answered</b>
                      <b style={{ color: '#b45309' }}>● Flagged</b>
                    </span>
                  </div>
                  <div className="nx-palette-grid" role="group" aria-label="Exam question palette">
                    {PALETTE_QUESTIONS.map((q) => {
                      const cls = q.num === selectedQ ? 'active' : q.state;
                      return (
                        <button
                          key={q.num}
                          type="button"
                          className={`nx-pal-btn ${cls}`}
                          onClick={() => setSelectedQ(q.num)}
                          aria-label={`Question ${q.num} (${q.state})`}
                        >
                          Q{q.num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="es-preview-code-box" style={{ marginBottom: '12px' }}>
                  <pre className="es-preview-code-pre">
                    <code>{activeWorkspace.mockData.codeSnippet}</code>
                  </pre>
                </div>

                <div className="es-preview-testcases-row">
                  {activeWorkspace.mockData.testCases.map((tc) => (
                    <div key={tc.name} className="es-tc-chip passed">
                      <CheckCircle2 size={12} aria-hidden="true" />
                      <span>{tc.name}: {tc.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
