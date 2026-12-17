import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Monitor,
  Building2,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Send,
  Sparkles,
  Code2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { PLATFORM_WORKSPACES, PORTAL_LINKS } from '../../../content/landingContent';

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

export default function PlatformShowcase() {
  const [activeTabId, setActiveTabId] = useState('admin');
  const [simNotice, setSimNotice] = useState('');

  const activeWorkspace =
    PLATFORM_WORKSPACES.find((w) => w.id === activeTabId) || PLATFORM_WORKSPACES[0];

  const triggerNotice = (msg) => {
    setSimNotice(msg);
    setTimeout(() => setSimNotice(''), 3200);
  };

  return (
    <section id="workspace" className="es-section es-showcase-section" aria-labelledby="showcase-heading">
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
                    <span className="es-mock-kicker">EXAM MONITOR</span>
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

                <div className="es-mock-cand-list">
                  {activeWorkspace.mockData.candidates.map((cand) => (
                    <div key={cand.roll} className={`es-mock-cand-row ${cand.risk}`}>
                      <div className="es-mock-cand-info">
                        <strong>{cand.name}</strong>
                        <span>Roll #{cand.roll} · {cand.info}</span>
                      </div>
                      <div className="es-mock-cand-right">
                        <span className={`es-mock-status ${cand.risk}`}>
                          {cand.risk === 'alert' && <AlertTriangle size={12} aria-hidden="true" />}
                          {cand.status}
                        </span>
                        {cand.risk !== 'safe' && (
                          <button
                            type="button"
                            className="es-mock-warn-btn"
                            onClick={() => triggerNotice(`Warning notice sent to ${cand.name} (${cand.roll}).`)}
                          >
                            Warn
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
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

                {/* Submission Completion Telemetry Bar */}
                <div className="nx-admin-throughput-card">
                  <div className="nx-admin-tp-head">
                    <span><TrendingUp size={13} aria-hidden="true" /> Live Examination Completion</span>
                    <strong>Automated Grading Active</strong>
                  </div>
                  <div className="nx-admin-tp-bars" aria-hidden="true">
                    <span style={{ width: '48%' }} className="tp-b1" />
                    <span style={{ width: '32%' }} className="tp-b2" />
                    <span style={{ width: '20%' }} className="tp-b3" />
                  </div>
                  <div className="nx-admin-tp-legend">
                    <span>MCQ Scored Instantly</span>
                    <span>Coding Sandbox Queued</span>
                    <span>Admin Moderation</span>
                  </div>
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
                    <span className="es-mock-kicker">{activeWorkspace.mockData.questionNum}</span>
                    <h4>{activeWorkspace.mockData.questionTitle}</h4>
                  </div>
                  <span className="es-pill-badge safe">
                    <Code2 size={12} aria-hidden="true" /> {activeWorkspace.mockData.language}
                  </span>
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
