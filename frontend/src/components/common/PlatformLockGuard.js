import React, { useState, useEffect, useCallback } from 'react';
import { Lock, AlertTriangle, RefreshCw, LogOut, Bell, X } from 'lucide-react';
import { publicAPI } from '../../services/api';

const DEFAULT_QUIET_NOTICE = 'Nexify Examina cluster operating normally across all availability zones.';

/**
 * Queries live public governance status (`maintenance_mode`,
 * `allow_college_self_registration`, `default_trial_days`, `system_notice`)
 * and listens for real-time 403 MAINTENANCE_MODE rejections.
 */
export function usePlatformStatus({ pollMs = 0 } = {}) {
  const [status, setStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  const refreshStatus = useCallback(async () => {
    setChecking(true);
    try {
      const res = await publicAPI.getPlatformStatus();
      const payload = res?.data || res;
      if (payload && typeof payload.maintenance_mode === 'boolean') {
        setStatus(payload);
        return payload;
      }
    } catch (_) {
      // Fail open on transient status probe errors; backend enforces lock natively
    } finally {
      setChecking(false);
    }
    return null;
  }, []);

  useEffect(() => {
    refreshStatus();

    const handleLockEvent = (ev) => {
      const detail = ev?.detail || {};
      setStatus((prev) => ({
        ...(prev || {}),
        maintenance_mode: true,
        system_notice: detail.system_notice || prev?.system_notice || 'Platform maintenance is currently active.',
      }));
    };

    window.addEventListener('nexify-maintenance-lock', handleLockEvent);
    let intervalId = null;
    if (pollMs > 0) {
      intervalId = setInterval(refreshStatus, pollMs);
    }

    return () => {
      window.removeEventListener('nexify-maintenance-lock', handleLockEvent);
      if (intervalId) clearInterval(intervalId);
    };
  }, [pollMs, refreshStatus]);

  return { status, checking, refreshStatus };
}

/**
 * Inline alert banner shown on Auth screens (Login / Register) when Maintenance Lock
 * or Registration Lock is enabled by Super Admin Governance.
 */
export function AuthGovernanceNotice({ status, mode = 'login' }) {
  if (!status) return null;

  const isMaintenance = status.maintenance_mode === true;
  const isRegBlocked = mode === 'register' && status.allow_college_self_registration === false;

  if (!isMaintenance && !isRegBlocked) return null;

  const title = isMaintenance
    ? 'Platform Maintenance Lock Active'
    : 'Public Institution Self-Registration Paused';

  const body = isMaintenance
    ? (status.system_notice || 'Scheduled system maintenance is underway. Only Super Administrators can sign in.')
    : 'Public university self-registration is currently disabled by Platform Governance. Contact our institutional onboarding team to request provisioning.';

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        background: isMaintenance ? '#fef2f2' : '#fffbeb',
        border: `1.5px solid ${isMaintenance ? '#fecaca' : '#fde68a'}`,
        borderLeft: `4px solid ${isMaintenance ? '#dc2626' : '#d97706'}`,
        borderRadius: '12px',
        padding: '13px 16px',
        marginBottom: '18px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        color: isMaintenance ? '#991b1b' : '#92400e',
      }}
    >
      <div
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          background: isMaintenance ? '#fee2e2' : '#fef3c7',
          color: isMaintenance ? '#dc2626' : '#d97706',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '1px',
        }}
      >
        {isMaintenance ? <Lock size={17} /> : <AlertTriangle size={17} />}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: '0.88rem', marginBottom: '3px' }}>
          {title}
        </div>
        <div style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{body}</div>
      </div>
    </div>
  );
}

/**
 * Slim Operational Broadcast Strip rendered at the top of College Admin console
 * whenever Super Admin configures a custom system notice.
 */
export function OperationalBroadcastBar({ status }) {
  const [dismissedNotice, setDismissedNotice] = useState(() => {
    try {
      return sessionStorage.getItem('nx_dismissed_notice') || '';
    } catch (_) {
      return '';
    }
  });

  const notice = (status?.system_notice || '').trim();
  if (!notice || notice === DEFAULT_QUIET_NOTICE || dismissedNotice === notice) {
    return null;
  }

  const isMaintenance = status?.maintenance_mode === true;

  const handleDismiss = () => {
    setDismissedNotice(notice);
    try {
      sessionStorage.setItem('nx_dismissed_notice', notice);
    } catch (_) {}
  };

  return (
    <div
      role="status"
      style={{
        background: isMaintenance
          ? 'linear-gradient(90deg, #991b1b, #b91c1c)'
          : 'linear-gradient(90deg, #0f172a, #1e293b)',
        color: '#f8fafc',
        padding: '9px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        fontSize: '0.82rem',
        fontWeight: 500,
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
        <Bell size={15} style={{ color: isMaintenance ? '#fca5a5' : '#60a5fa', flexShrink: 0 }} />
        <span style={{ fontWeight: 700, letterSpacing: '0.02em', color: isMaintenance ? '#fecaca' : '#93c5fd', flexShrink: 0 }}>
          PLATFORM NOTICE:
        </span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{notice}</span>
      </div>

      {!isMaintenance && (
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss platform notice"
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: 'none',
            borderRadius: '6px',
            color: '#e2e8f0',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}

/**
 * Full-viewport console lock overlay for College Admin & Student dashboards when
 * Super Admin enables Emergency Platform Maintenance Lock.
 */
export function MaintenanceLockOverlay({ status, checking, onRecheck, onLogout }) {
  if (!status?.maintenance_mode) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nx-maint-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.86)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          background: '#ffffff',
          color: '#0f172a',
          borderRadius: '20px',
          padding: '34px 30px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
          textAlign: 'center',
          border: '1px solid #e2e8f0',
        }}
      >
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '16px',
            background: '#fef2f2',
            color: '#dc2626',
            border: '1px solid #fecaca',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px',
          }}
        >
          <Lock size={28} />
        </div>

        <div
          style={{
            display: 'inline-block',
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#dc2626',
            background: '#fef2f2',
            padding: '4px 10px',
            borderRadius: '999px',
            marginBottom: '12px',
          }}
        >
          Platform Maintenance Lock
        </div>

        <h2
          id="nx-maint-title"
          style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 10px', color: '#0f172a' }}
        >
          System Maintenance Underway
        </h2>

        <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.6, margin: '0 0 16px' }}>
          {status.system_notice || 'Access to institution and student portals is temporarily paused while platform maintenance is carried out.'}
        </p>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '10px 14px',
            fontSize: '0.8rem',
            color: '#64748b',
            marginBottom: '22px',
          }}
        >
          Active exam submissions remain protected. All dashboard access will automatically resume once Super Admin clears the maintenance lock.
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onRecheck}
            disabled={checking}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#0a74da',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: checking ? 'not-allowed' : 'pointer',
              opacity: checking ? 0.7 : 1,
            }}
          >
            <RefreshCw size={15} style={checking ? { animation: 'spin 0.8s linear infinite' } : undefined} />
            <span>{checking ? 'Checking...' : 'Check Status Again'}</span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontWeight: 600,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
