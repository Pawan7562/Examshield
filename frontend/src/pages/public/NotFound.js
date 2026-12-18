import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={styles.wrapper}>
      <div style={styles.ambientGlow} />

      <div style={styles.card}>
        <div style={styles.brandRow}>
          <div style={styles.brandIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span style={styles.brandTitle}>Nexify Examina</span>
        </div>

        <div style={styles.errorCode}>404</div>
        <div style={styles.statusPill}>Page Not Found</div>

        <h1 style={styles.heading}>Destination Unreachable</h1>
        <p style={styles.subtext}>
          The examination resource, assessment room, or dashboard page you requested does not exist or has been relocated.
        </p>

        <div style={styles.quickLinksGrid}>
          <Link to="/student/login" style={styles.quickLink}>
            <span>Student Login</span>
            <span style={{ color: '#1d4ed8' }}>&rarr;</span>
          </Link>
          <Link to="/login" style={styles.quickLink}>
            <span>College Login</span>
            <span style={{ color: '#1d4ed8' }}>&rarr;</span>
          </Link>
          <Link to="/book-demo" style={styles.quickLink}>
            <span>Book Demo</span>
            <span style={{ color: '#1d4ed8' }}>&rarr;</span>
          </Link>
          <Link to="/" style={styles.quickLink}>
            <span>Platform Home</span>
            <span style={{ color: '#1d4ed8' }}>&rarr;</span>
          </Link>
        </div>

        <Link to="/" style={styles.primaryBtn}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Return to Main Portal
        </Link>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    position: 'relative',
    overflow: 'hidden',
    color: '#0f172a',
  },
  ambientGlow: {
    display: 'none',
  },
  card: {
    maxWidth: '500px',
    width: '100%',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '44px 36px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    position: 'relative',
    zIndex: 10,
  },
  brandRow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '22px',
  },
  brandIcon: {
    width: '34px',
    height: '34px',
    backgroundColor: '#eff6ff',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: '16px',
    fontWeight: 800,
    color: '#0b1329',
    letterSpacing: '-0.02em',
  },
  errorCode: {
    fontSize: '72px',
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    color: '#0b1329',
    marginBottom: '10px',
  },
  statusPill: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    border: '1px solid #dbeafe',
    color: '#1d4ed8',
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    padding: '4px 10px',
    borderRadius: '6px',
    marginBottom: '16px',
  },
  heading: {
    fontSize: '21px',
    fontWeight: 700,
    color: '#0b1329',
    marginBottom: '8px',
  },
  subtext: {
    fontSize: '14px',
    color: '#475569',
    lineHeight: 1.6,
    marginBottom: '24px',
  },
  quickLinksGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
    marginBottom: '22px',
  },
  quickLink: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '11px 14px',
    textDecoration: 'none',
    color: '#0f172a',
    fontSize: '13px',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    transition: 'all 0.15s',
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '11px',
    borderRadius: '6px',
    backgroundColor: '#1d4ed8',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 600,
    textDecoration: 'none',
    border: '1px solid #1d4ed8',
    cursor: 'pointer',
  },
};
