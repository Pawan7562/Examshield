import React, { useState } from 'react';
import {
  Laptop,
  Shield,
  Server,
  Zap,
  Database,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { TelemetryAreaChart, useRevealRef } from './LandingVisuals';

const PIPELINE_STAGES = [
  {
    id: 'clients',
    label: 'Student Browsers',
    tag: '2,000+ Live',
    shortDesc: 'Zero-install Chrome, Edge, Safari & Firefox with client-side MediaPipe vision.',
    icon: Laptop,
    title: 'Browser-Native Candidate Tier',
    details: [
      'MediaPipe face & gaze checks execute locally on student hardware — keeping campus uplink minimal.',
      'Fullscreen kiosk enforcement, clipboard/context-menu lock, and ambient audio threshold checks.',
      'Automatic retry queue buffers unsent answers locally during momentary Wi-Fi drops.',
    ],
    metrics: [
      { value: '0 MB', label: 'Client Install Size' },
      { value: '30 fps', label: 'Local Face Inference' },
    ],
  },
  {
    id: 'gateway',
    label: 'Nginx TLS & LB',
    tag: 'HTTP/2 + WS',
    shortDesc: 'Encrypted edge termination with WebSocket upgrade and automated failover routing.',
    icon: Shield,
    title: 'Edge Load Balancer & Failover Gateway',
    details: [
      'Terminates TLS 1.3 and distributes HTTP REST & Socket.IO streams across all worker nodes.',
      'Dedicated rate-limit buckets protect auth, coding runs, and payment flows during burst logins.',
      'Zero-downtime rolling reloads keep active student exam rooms connected seamlessly.',
    ],
    metrics: [
      { value: 'TLS 1.3', label: 'Transport Security' },
      { value: 'WS Sticky', label: 'Live Proctoring Sync' },
    ],
  },
  {
    id: 'workers',
    label: '16 Node Workers',
    tag: 'Horizontal',
    shortDesc: 'Stateless API pool handling synchronized exam starts, proctoring events, and grading.',
    icon: Server,
    title: '16-Node ExamShield Application Cluster',
    details: [
      '16 horizontally scaled Node.js worker containers distribute exam-start login spikes evenly.',
      'Strict tenant isolation ensures each college or university accesses only its own scoped data.',
      'Sandboxed code execution isolates untrusted C++, Python, Java, and JS submissions.',
    ],
    metrics: [
      { value: '16 Nodes', label: 'Active Worker Pool' },
      { value: '8+ Langs', label: 'Sandboxed Runtimes' },
    ],
  },
  {
    id: 'redis',
    label: 'Redis Queue',
    tag: '~18 ms Avg',
    shortDesc: 'Write-behind answer buffer, platform governance cache, and WebSocket pub/sub.',
    icon: Zap,
    title: 'Redis Auto-Save & Pub/Sub Bus',
    details: [
      'Absorbs thousands of concurrent answer saves per second before batch-flushing to PostgreSQL.',
      'Coordinates real-time invigilator warnings, announcements, and pause/resume events.',
      'Caches active exam blueprints and session tokens so candidate navigation stays instantaneous.',
    ],
    metrics: [
      { value: '18 ms', label: 'Avg Auto-Save Ack' },
      { value: 'Zero Loss', label: 'Write-Behind Buffer' },
    ],
  },
  {
    id: 'postgres',
    label: 'PostgreSQL 18',
    tag: 'ACID Store',
    shortDesc: 'Dedicated relational persistence for results, audit timelines, and official transcripts.',
    icon: Database,
    title: 'PostgreSQL 18 Primary Data Store',
    details: [
      'Stores finalized exam submissions, immutable violation audit logs, and grading moderation history.',
      'Connection-pooled access prevents exhaustion during synchronized end-of-exam submissions.',
      'Results stay strictly locked at the database query layer until College Admin publishes.',
    ],
    metrics: [
      { value: 'PG 18', label: 'Dedicated VPS Engine' },
      { value: 'Locked', label: 'Pre-Publish Results' },
    ],
  },
];

const LOAD_PROFILE_DATA = [
  { t: '00m', students: 0, latency: 11, checks: 120 },
  { t: '05m', students: 620, latency: 14, checks: 1840 },
  { t: '10m', students: 1380, latency: 16, checks: 3920 },
  { t: '15m', students: 1890, latency: 19, checks: 5410 },
  { t: '20m', students: 2040, latency: 21, checks: 5980 },
  { t: '30m', students: 2025, latency: 18, checks: 5910 },
  { t: '40m', students: 1995, latency: 17, checks: 5830 },
  { t: '50m', students: 1950, latency: 19, checks: 5710 },
  { t: '55m', students: 1880, latency: 24, checks: 5480 },
  { t: '60m', students: 1820, latency: 16, checks: 5120 },
];

const SERIES_META = [
  {
    key: 'students',
    label: 'Concurrent Students',
    color: '#58a6ff',
    max: 2400,
    format: (v) => `${v.toLocaleString('en-IN')} active`,
  },
  {
    key: 'latency',
    label: 'Auto-Save Latency',
    color: '#3fb950',
    max: 40,
    format: (v) => `${v} ms`,
  },
  {
    key: 'checks',
    label: 'Integrity Events/min',
    color: '#d29922',
    max: 6800,
    dashed: true,
    format: (v) => `${v.toLocaleString('en-IN')}/min`,
  },
];

export default function ClusterArchitectureSection() {
  const [activeStageId, setActiveStageId] = useState('workers');
  const [enabledKeys, setEnabledKeys] = useState(['students', 'latency']);
  const [ref, visible] = useRevealRef(0.12);

  const activeStage = PIPELINE_STAGES.find((s) => s.id === activeStageId) || PIPELINE_STAGES[2];

  const toggleSeries = (key) => {
    setEnabledKeys((prev) => {
      if (prev.includes(key)) {
        return prev.length === 1 ? prev : prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const activeSeries = SERIES_META.filter((s) => enabledKeys.includes(s.key));

  return (
    <section
      id="cluster-architecture"
      ref={ref}
      className={`es-section nx-arch-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="arch-heading"
    >
      <div className="nx-arch-grid-bg" aria-hidden="true" />
      <div className="es-container nx-arch-inner">
        <div className="nx-arch-head">
          <div className="nx-arch-head-copy">
            <span className="nx-arch-eyebrow">
              <Activity size={13} aria-hidden="true" />
              ARCHITECTURE &amp; CONCURRENCY
            </span>
            <h2 id="arch-heading" className="nx-arch-title">
              Engineered for synchronized campus-wide exam starts
            </h2>
            <p className="nx-arch-desc">
              Explore every tier of the Nexify Examina cluster — from browser-native MediaPipe proctoring to Redis write-behind answer buffering and dedicated PostgreSQL 18 storage.
            </p>
          </div>

          <div className="nx-arch-kpi-pills" aria-label="Cluster architecture specifications">
            <div className="nx-arch-pill">
              <strong>16</strong>
              <span>Node.js Workers</span>
            </div>
            <div className="nx-arch-pill">
              <strong>2,000+</strong>
              <span>Concurrent Seats</span>
            </div>
            <div className="nx-arch-pill">
              <strong>18 ms</strong>
              <span>Auto-Save Avg</span>
            </div>
          </div>
        </div>

        {/* Interactive 5-Stage Request Pipeline */}
        <div className="nx-arch-pipeline" role="tablist" aria-label="Cluster architecture stages">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = stage.id === activeStageId;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`nx-arch-node ${isActive ? 'active' : ''}`}
                onClick={() => setActiveStageId(stage.id)}
              >
                <div className="nx-arch-node-top">
                  <span className="nx-arch-node-icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <span className="nx-arch-node-tag">{stage.tag}</span>
                </div>
                <h3>
                  {idx + 1}. {stage.label}
                </h3>
                <p>{stage.shortDesc}</p>
              </button>
            );
          })}
        </div>

        {/* Telemetry Chart + Active Stage Spec Detail */}
        <div className="nx-arch-detail-grid">
          <div className="nx-arch-chart-card">
            <div className="nx-arch-card-head">
              <div>
                <h3>60-minute synchronized exam load-profile telemetry</h3>
                <span>Hover chart to inspect concurrent sessions, write-behind latency &amp; event throughput</span>
              </div>
              <div className="nx-series-toggles" role="group" aria-label="Toggle telemetry series">
                {SERIES_META.map((s) => {
                  const isOn = enabledKeys.includes(s.key);
                  return (
                    <button
                      key={s.key}
                      type="button"
                      className={`nx-series-btn ${isOn ? 'active' : ''}`}
                      onClick={() => toggleSeries(s.key)}
                      aria-pressed={isOn}
                    >
                      <i style={{ background: s.color }} aria-hidden="true" />
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <TelemetryAreaChart
              data={LOAD_PROFILE_DATA}
              xKey="t"
              series={activeSeries}
              height={215}
              theme="dark"
              ariaLabel="60-minute synchronized exam load-profile telemetry chart"
            />
          </div>

          <div className="nx-arch-spec-card" role="tabpanel" aria-label={`${activeStage.title} details`}>
            <div className="nx-arch-card-head" style={{ marginBottom: 6 }}>
              <div>
                <span style={{ color: '#8b949e', fontWeight: 600, letterSpacing: '0.08em', fontSize: '0.68rem', textTransform: 'uppercase', fontFamily: 'var(--es-font-mono)' }}>
                  Stage Detail
                </span>
                <h3>{activeStage.title}</h3>
              </div>
            </div>

            <ul className="nx-arch-spec-list">
              {activeStage.details.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="nx-arch-node-metrics">
              {activeStage.metrics.map((m) => (
                <div key={m.label} className="nx-arch-nm-box">
                  <strong>{m.value}</strong>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
