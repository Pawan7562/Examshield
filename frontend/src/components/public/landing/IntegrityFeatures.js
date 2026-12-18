import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanFace,
  LockKeyhole,
  ShieldAlert,
  Mic,
  MonitorCheck,
  DatabaseZap,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { PROCTORING_LAYERS, PORTAL_LINKS } from '../../../content/landingContent';
import { DonutGauge, LiveWaveformBars, useRevealRef } from './LandingVisuals';

function getLayerIcon(iconName) {
  switch (iconName) {
    case 'ScanFace':
      return <ScanFace size={20} aria-hidden="true" />;
    case 'LockKeyhole':
      return <LockKeyhole size={20} aria-hidden="true" />;
    case 'ShieldAlert':
      return <ShieldAlert size={20} aria-hidden="true" />;
    case 'Mic':
      return <Mic size={20} aria-hidden="true" />;
    case 'MonitorCheck':
      return <MonitorCheck size={20} aria-hidden="true" />;
    case 'DatabaseZap':
      return <DatabaseZap size={20} aria-hidden="true" />;
    default:
      return <ScanFace size={20} aria-hidden="true" />;
  }
}

function HudPreviewBody({ layerId }) {
  switch (layerId) {
    case 'kiosk-lock':
      return (
        <div className="nx-hud-body">
          <DonutGauge
            size={84}
            strokeWidth={9}
            theme="dark"
            centerValue="0/3"
            centerLabel="Strikes"
            segments={[
              { label: 'Headroom', value: 100, color: '#6366f1' },
            ]}
          />
          <div className="nx-hud-meters">
            <div className="nx-hud-meter-row">
              <div><span>Fullscreen Lock</span><strong>Enforced</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Window Focus State</span><strong>Active</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Auto-Submit Policy</span><strong>3 Tab Exits</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '66%' }} /></div>
            </div>
          </div>
        </div>
      );
    case 'clipboard-guard':
      return (
        <div className="nx-hud-body">
          <DonutGauge
            size={84}
            strokeWidth={9}
            theme="dark"
            centerValue="4/4"
            centerLabel="Blocked"
            segments={[
              { label: 'Protected', value: 100, color: '#14b8a6' },
            ]}
          />
          <div className="nx-hud-meters">
            <div className="nx-hud-meter-row">
              <div><span>Ctrl+C / Ctrl+V Copy</span><strong>Blocked</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Context Menu / Right-Click</span><strong>Locked</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Restricted Dev Shortcuts</span><strong>Intercepted</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '95%' }} /></div>
            </div>
          </div>
        </div>
      );
    case 'acoustic-monitor':
      return (
        <div className="nx-hud-body">
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 12,
              background: 'rgba(15,23,42,0.9)',
              border: '1px solid rgba(52,211,153,0.3)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              flexShrink: 0,
            }}
          >
            <LiveWaveformBars bars={10} tone="emerald" height={28} />
            <span style={{ fontSize: '0.62rem', color: '#6ee7b7', fontFamily: 'var(--es-font-mono)' }}>19 dB</span>
          </div>
          <div className="nx-hud-meters">
            <div className="nx-hud-meter-row">
              <div><span>Ambient Speech Level</span><strong>Quiet (19 dB)</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '24%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Alert Threshold</span><strong>52 dB Peak</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '65%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Mic Stream Continuity</span><strong>Live</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
          </div>
        </div>
      );
    case 'preflight':
      return (
        <div className="nx-hud-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 6,
              width: 88,
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            {['CAM', 'MIC', 'SCR', 'NET'].map((lbl) => (
              <div
                key={lbl}
                style={{
                  background: 'rgba(5,150,105,0.18)',
                  border: '1px solid rgba(52,211,153,0.45)',
                  color: '#6ee7b7',
                  borderRadius: 6,
                  padding: '8px 0',
                  textAlign: 'center',
                  fontSize: '0.64rem',
                  fontFamily: 'var(--es-font-mono)',
                  fontWeight: 700,
                }}
              >
                {lbl} ✓
              </div>
            ))}
          </div>
          <div className="nx-hud-meters">
            <div className="nx-hud-meter-row">
              <div><span>Webcam Feed Verified</span><strong>720p Ready</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Entire-Screen Share</span><strong>Granted</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Browser Extension Scan</span><strong>Not Needed</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '100%' }} /></div>
            </div>
          </div>
        </div>
      );
    case 'resilience':
      return (
        <div className="nx-hud-body">
          <DonutGauge
            size={84}
            strokeWidth={9}
            theme="dark"
            centerValue="18ms"
            centerLabel="Sync"
            segments={[
              { label: 'Synced', value: 98, color: '#14b8a6' },
              { label: 'Buffer', value: 2, color: '#6366f1' },
            ]}
          />
          <div className="nx-hud-meters">
            <div className="nx-hud-meter-row">
              <div><span>Redis Write-Behind</span><strong>Active</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>PostgreSQL Persistence</span><strong>Synced</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '98%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>IST Server Clock</span><strong>Aligned</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
          </div>
        </div>
      );
    case 'face-ai':
    default:
      return (
        <div className="nx-hud-body">
          <div className="nx-hud-reticle" aria-hidden="true">
            <svg viewBox="0 0 80 80" width="64" height="64" fill="none">
              <path d="M8 22V10H20M60 10H72V22M8 58V70H20M60 70H72V58" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="40" cy="34" r="11" stroke="#5eead4" strokeWidth="2" />
              <path d="M24 58C26 49 32 46 40 46C48 46 54 49 56 58" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="nx-hud-meters">
            <div className="nx-hud-meter-row">
              <div><span>Single Face Verified</span><strong>100%</strong></div>
              <div className="nx-hud-bar"><span style={{ width: '100%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Kiosk Tab Guard</span><strong>0 / 3 Strikes</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '92%' }} /></div>
            </div>
            <div className="nx-hud-meter-row">
              <div><span>Ambient Acoustic Level</span><strong>19 dB Clear</strong></div>
              <div className="nx-hud-bar blue"><span style={{ width: '24%' }} /></div>
            </div>
          </div>
        </div>
      );
  }
}

const HUD_BADGES = {
  'face-ai': { label: 'ON-DEVICE MEDIAPIPE MONITOR', chip: '0ms Server Lag' },
  'kiosk-lock': { label: 'FULLSCREEN KIOSK GUARD', chip: '3-Strike Policy' },
  'clipboard-guard': { label: 'CONTENT LEAKAGE SHIELD', chip: 'Hotkeys Locked' },
  'acoustic-monitor': { label: 'AMBIENT AUDIO TELEMETRY', chip: 'Mic Verified' },
  preflight: { label: '4-STEP HARDWARE PREFLIGHT', chip: 'Zero Plugins' },
  resilience: { label: 'REDIS + POSTGRES SYNC', chip: 'Session Safe' },
};

export default function IntegrityFeatures() {
  const [selectedLayerId, setSelectedLayerId] = useState('face-ai');
  const [ref, visible] = useRevealRef(0.12);
  const hudMeta = HUD_BADGES[selectedLayerId] || HUD_BADGES['face-ai'];

  return (
    <section
      id="integrity-layers"
      ref={ref}
      className={`es-section nx-editorial-section nx-reveal ${visible ? 'is-visible' : ''}`}
      aria-labelledby="engines-heading"
    >
      <div className="es-container">
        <div className="nx-editorial-split">
          {/* Sticky Editorial Summary Column with Interactive Layer Telemetry HUD */}
          <div className="nx-editorial-sidebar">
            <span className="nx-eyebrow-pill">6-LAYER AI PROCTORING &amp; LOCKDOWN</span>
            <h2 id="engines-heading" className="nx-section-title">
              Defend exam credibility on any campus network
            </h2>
            <p className="nx-section-desc">
              Select any integrity layer to preview its live browser telemetry. Vision and kiosk checks run client-side via MediaPipe, keeping bandwidth low while giving proctors verified audit logs.
            </p>

            {/* Navy Telemetry HUD Card */}
            <div className="nx-proc-hud-card" role="region" aria-label={`${hudMeta.label} preview`}>
              <div className="nx-hud-top">
                <div className="nx-hud-title-wrap">
                  <span className="nx-hud-dot" aria-hidden="true" />
                  <span>{hudMeta.label}</span>
                </div>
                <span className="nx-hud-badge">{hudMeta.chip}</span>
              </div>

              <HudPreviewBody layerId={selectedLayerId} />
            </div>

            <div className="nx-editorial-callout">
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>On-device face &amp; gaze tracking with zero video lag</span>
              </div>
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Automated violation scoring and configurable auto-submit</span>
              </div>
              <div className="nx-callout-row">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Zero desktop extensions or third-party installs needed</span>
              </div>
            </div>

            <Link to={PORTAL_LINKS.features} className="es-btn es-btn-secondary es-btn-md">
              Explore all proctoring capabilities <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {/* Right Column: Interactive 2x3 Proctoring Layer Selector Grid */}
          <div className="nx-layers-list" role="tablist" aria-label="6 proctoring integrity layers">
            {PROCTORING_LAYERS.map((layer) => {
              const isFocused = layer.id === selectedLayerId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={isFocused}
                  className={`nx-layer-item is-selectable ${isFocused ? 'is-focused' : ''}`}
                  onClick={() => setSelectedLayerId(layer.id)}
                  style={{ textAlign: 'left', width: '100%', fontFamily: 'inherit' }}
                >
                  <div className="nx-layer-icon-box" aria-hidden="true">
                    {getLayerIcon(layer.iconName)}
                  </div>
                  <div className="nx-layer-content">
                    <div className="nx-layer-title-row">
                      <h3>{layer.title}</h3>
                      <span className="nx-layer-badge">{layer.badge}</span>
                    </div>
                    <p className="nx-layer-desc">{layer.description}</p>
                    <div className="nx-layer-tags">
                      {layer.tags.map((tag) => (
                        <span key={tag} className="nx-layer-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
