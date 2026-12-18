import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={styles.wrapper}>
      <div style={styles.ambientGlow} />

      <div style={styles.card}>
        <div style={styles.brandRow}>
          <div style={styles.brandIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4338ca" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
            <span style={{ color: '#4338ca' }}>&rarr;</span>
          </Link>
          <Link to="/login" style={styles.quickLink}>
            <span>College Login</span>
            <span style={{ color: '#4338ca' }}>&rarr;</span>
          </Link>
          <Link to="/book-demo" style={styles.quickLink}>
            <span>Book Demo</span>
            <span style={{ color: '#4338ca' }}>&rarr;</span>
          </Link>
          <Link to="/" style={styles.quickLink}>
            <span>Platform Home</span>
            <span style={{ color: '#4338ca' }}>&rarr;</span>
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
    backgroundColor: '#fafaf9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    position: 'relative',
    overflow: 'hidden',
    color: '#0b0f19',
  },
  ambientGlow: {
    position: 'absolute',
    top: '-120px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '620px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, rgba(20, 184, 166, 0.06) 45%, rgba(250, 250, 249, 0) 72%)',
    pointerEvents: 'none',
  },
  card: {
    maxWidth: '520px',
    width: '100%',
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '18px',
    padding: '44px 36px',
    textAlign: 'center',
    boxShadow: '0 24px 56px -18px rgba(9, 13, 22, 0.14)',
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
    backgroundColor: '#eef2ff',
    border: '1px solid #c7d2fe',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: '16px',
    fontWeight: 800,
    color: '#090d16',
    letterSpacing: '-0.02em',
  },
  errorCode: {
    fontSize: '72px',
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    color: '#090d16',
    marginBottom: '10px',
  },
  statusPill: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: '#eef2ff',
    border: '1px solid #c7d2fe',
    color: '#4338ca',
    fontSize: '12px',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '4px 12px',
    borderRadius: '9999px',
    marginBottom: '16px',
  },
  heading: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#090d16',
    marginBottom: '10px',
  },
  subtext: {
    fontSize: '14px',
    color: '#424b5f',
    lineHeight: 1.6,
    marginBottom: '24px',
  },
  quickLinksGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    marginBottom: '22px',
  },
  quickLink: {
    backgroundColor: '#fafaf9',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    padding: '12px 14px',
    textDecoration: 'none',
    color: '#0b0f19',
    fontSize: '13px',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    transition: 'all 0.2s',
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '12px',
    borderRadius: '9px',
    background: 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 600,
    textDecoration: 'none',
    boxShadow: '0 8px 20px -6px rgba(67, 56, 202, 0.5)',
    border: 'none',
    cursor: 'pointer',
  },
};
