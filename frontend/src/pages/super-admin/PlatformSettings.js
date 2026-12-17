import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Save,
  RefreshCw,
  Cpu,
  Lock,
  Bell,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './SuperAdmin.css';

export default function PlatformSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    maintenance_mode: false,
    allow_college_self_registration: true,
    ai_proctoring_strictness: 'medium',
    face_detection_threshold: 85,
    tab_switch_limit: 3,
    default_trial_days: 14,
    system_notice: 'Nexify Examina cluster operating normally across all availability zones.',
  });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getSettings();
      const s = res?.settings || res?.data?.settings;
      if (s) setSettings(s);
    } catch (err) {
      console.error('Error fetching settings:', err);
      toast.error('Failed to load system settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await superAdminAPI.updateSettings(settings);
      const updated = res?.settings || res?.data?.settings;
      if (updated) setSettings(updated);
      toast.success(res?.message || res?.data?.message || 'Platform governance settings updated!');
    } catch (err) {
      console.error('Error saving settings:', err);
      toast.error(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <header className="sa-page-header">
          <div style={{ flex: 1 }}>
            <div className="sa-sk-bar" style={{ width: 170, height: 14, marginBottom: 14 }} />
            <div className="sa-sk-bar" style={{ width: '52%', maxWidth: 440, height: 32, marginBottom: 10 }} />
            <div className="sa-sk-bar" style={{ width: '64%', maxWidth: 520, height: 16 }} />
          </div>
          <div className="sa-sk-bar" style={{ width: 140, height: 40 }} />
        </header>
        <div className="sa-settings-grid">
          <div className="sa-sk-bar" style={{ height: 290, borderRadius: 16 }} />
          <div className="sa-sk-bar" style={{ height: 290, borderRadius: 16 }} />
          <div className="sa-sk-bar sa-settings-span-2" style={{ height: 180, borderRadius: 16 }} />
        </div>
      </>
    );
  }

  return (
    <>
      {/* ──── OPEN EDITORIAL HEADER ──── */}
      <header className="sa-page-header sa-rise">
        <div>
          <div className="sa-eyebrow">
            <span className="sa-eyebrow-dot" />
            <span>Global Policy Engine</span>
          </div>
          <h1 className="sa-page-title">Platform Governance &amp; Configuration</h1>
          <p className="sa-page-subtitle">
            Master control parameters for AI Proctoring thresholds, tenant self-onboarding rules, and maintenance locks.
          </p>
        </div>

        <div className="sa-page-actions">
          <button
            type="button"
            className="sa-action-btn sa-btn-secondary"
            onClick={fetchSettings}
            disabled={loading || saving}
          >
            <RefreshCw size={14} />
            <span>Reload Config</span>
          </button>
        </div>
      </header>

      {settings.maintenance_mode && (
        <div
          className="sa-rise"
          style={{
            background: 'var(--sa-bads)',
            border: '1px solid color-mix(in srgb, var(--sa-bad) 32%, transparent)',
            borderLeft: '4px solid var(--sa-bad)',
            borderRadius: '14px',
            padding: '15px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: 'var(--sa-bad)',
          }}
        >
          <AlertTriangle size={22} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>EMERGENCY MAINTENANCE MODE ACTIVE</div>
            <div style={{ fontSize: '0.82rem' }}>All non-admin tenant logins and new exam launches are temporarily paused.</div>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="sa-rise sa-d1">
        <div className="sa-settings-grid">
          {/* Card 1: Multi-Tenant Access Control */}
          <div className="sa-card" style={{ padding: '24px' }}>
            <div className="sa-card-header">
              <div>
                <h2 className="sa-card-title">
                  <Lock size={18} />
                  <span>Access &amp; Onboarding Policies</span>
                </h2>
                <span className="sa-card-subtitle">Global login locks &amp; trial defaults</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="sa-switch-row">
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.87rem', color: 'var(--sa-tx)' }}>
                    Platform Maintenance Lock
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--sa-mu)' }}>
                    Restrict console access exclusively to Super Administrators.
                  </div>
                </div>
                <label className="sa-switch">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.maintenance_mode)}
                    onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
                  />
                  <span className="sa-switch-slider" />
                </label>
              </div>

              <div className="sa-switch-row">
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.87rem', color: 'var(--sa-tx)' }}>
                    University Self-Registration
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--sa-mu)' }}>
                    Allow accredited institutions to sign up via public portal.
                  </div>
                </div>
                <label className="sa-switch">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.allow_college_self_registration)}
                    onChange={(e) => setSettings({ ...settings, allow_college_self_registration: e.target.checked })}
                  />
                  <span className="sa-switch-slider" />
                </label>
              </div>

              <div className="sa-form-group" style={{ marginTop: 4 }}>
                <label className="sa-form-label">Default Trial Grace Period (Days)</label>
                <input
                  type="number"
                  min="0"
                  max="90"
                  className="sa-form-input"
                  value={settings.default_trial_days}
                  onChange={(e) => setSettings({ ...settings, default_trial_days: parseInt(e.target.value, 10) || 0 })}
                />
              </div>
            </div>
          </div>

          {/* Card 2: AI Proctoring Guardrails */}
          <div className="sa-card" style={{ padding: '24px' }}>
            <div className="sa-card-header">
              <div>
                <h2 className="sa-card-title">
                  <Cpu size={18} style={{ color: 'var(--sa-good)' }} />
                  <span>Proctoring &amp; AI Guardrails</span>
                </h2>
                <span className="sa-card-subtitle">Default exam room telemetry enforcement</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="sa-form-group">
                <label className="sa-form-label">Global AI Strictness Level</label>
                <select
                  className="sa-form-select"
                  value={settings.ai_proctoring_strictness}
                  onChange={(e) => setSettings({ ...settings, ai_proctoring_strictness: e.target.value })}
                >
                  <option value="lenient">Lenient (Higher tolerance for ambient variance)</option>
                  <option value="medium">Balanced / Recommended (Real-time 1080p face mesh)</option>
                  <option value="strict">Strict / Military (Zero tolerance, instant flag)</option>
                </select>
              </div>

              <div className="sa-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="sa-form-label">Face Verification Confidence Threshold</label>
                  <span className="sa-tabular" style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--sa-c1)' }}>
                    {settings.face_detection_threshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="99"
                  style={{ width: '100%', accentColor: 'var(--sa-c1)', cursor: 'pointer' }}
                  value={settings.face_detection_threshold}
                  onChange={(e) => setSettings({ ...settings, face_detection_threshold: parseInt(e.target.value, 10) })}
                />
              </div>

              <div className="sa-form-group">
                <label className="sa-form-label">Max Tab Switches Before Auto-Submit</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="sa-form-input"
                  value={settings.tab_switch_limit}
                  onChange={(e) => setSettings({ ...settings, tab_switch_limit: parseInt(e.target.value, 10) || 1 })}
                />
              </div>
            </div>
          </div>

          {/* Card 3: System-Wide Operational Broadcast */}
          <div className="sa-card sa-settings-span-2" style={{ padding: '24px' }}>
            <div className="sa-card-header">
              <div>
                <h2 className="sa-card-title">
                  <Bell size={18} style={{ color: 'var(--sa-warn)' }} />
                  <span>System-Wide Operational Broadcast</span>
                </h2>
                <span className="sa-card-subtitle">Displayed across tenant administration headers</span>
              </div>
            </div>

            <div className="sa-form-group">
              <label className="sa-form-label">Active Notification Banner for All Tenancy Dashboards</label>
              <input
                type="text"
                className="sa-form-input"
                placeholder="e.g. Scheduled cloud maintenance this Sunday between 02:00 - 04:00 UTC"
                value={settings.system_notice}
                onChange={(e) => setSettings({ ...settings, system_notice: e.target.value })}
              />
            </div>

            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="sa-action-btn sa-btn-primary"
                disabled={saving}
                id="sa-save-settings-btn"
              >
                <Save size={15} />
                <span>{saving ? 'Applying Policies...' : 'Save & Propagate Configuration'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
