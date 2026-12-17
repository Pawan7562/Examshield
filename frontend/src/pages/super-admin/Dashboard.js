import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  FileText,
  IndianRupee,
  Activity,
  ArrowRight,
  RefreshCw,
  Database,
  Cpu,
  Zap,
  Inbox,
  TrendingUp,
  CreditCard,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './SuperAdmin.css';

function AnimatedNumber({ value, prefix = '', formatLocale = false, duration = 680 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(target * eased));
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return (
    <>
      {prefix}
      {formatLocale ? display.toLocaleString('en-IN') : display}
    </>
  );
}

export default function SuperAdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await superAdminAPI.getDashboard();
      setData(res.data);
      if (isRefresh) toast.success('Telemetry synchronized from cluster');
    } catch (err) {
      console.error('Failed to load super admin telemetry:', err);
      toast.error('Unable to fetch live platform metrics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const { stats, recentColleges = [], planDistribution = {} } = data || {};

  const totalColleges = stats?.totalColleges || 0;
  const activeColleges = stats?.activeColleges || 0;
  const totalStudents = stats?.totalStudents || 0;
  const totalExams = stats?.totalExams || 0;
  const totalRevenue = stats?.totalRevenue || 0;

  const basicCount = planDistribution?.basic || 0;
  const standardCount = planDistribution?.standard || 0;
  const premiumCount = planDistribution?.premium || 0;
  const totalPlans = basicCount + standardCount + premiumCount || 1;

  const basicPct = Math.round((basicCount / totalPlans) * 100);
  const standardPct = Math.round((standardCount / totalPlans) * 100);
  const premiumPct = Math.round((premiumCount / totalPlans) * 100);

  if (loading) {
    return (
      <>
        <header className="sa-page-header">
          <div style={{ flex: 1 }}>
            <div className="sa-sk-bar" style={{ width: 170, height: 14, marginBottom: 14 }} />
            <div className="sa-sk-bar" style={{ width: '48%', maxWidth: 380, height: 32, marginBottom: 10 }} />
            <div className="sa-sk-bar" style={{ width: '62%', maxWidth: 500, height: 16 }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="sa-sk-bar" style={{ width: 140, height: 40 }} />
            <div className="sa-sk-bar" style={{ width: 168, height: 40 }} />
          </div>
        </header>
        <div className="sa-stats-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="sa-sk-bar" style={{ height: 132, borderRadius: 16 }} />
          ))}
        </div>
        <div className="sa-split-row">
          <div className="sa-sk-bar" style={{ height: 360, borderRadius: 16 }} />
          <div className="sa-sk-bar" style={{ height: 360, borderRadius: 16 }} />
        </div>
      </>
    );
  }

  return (
    <>
      {/* ──── OPEN EDITORIAL HEADER (Executive v6) ──── */}
      <header className="sa-page-header sa-rise">
        <div>
          <div className="sa-eyebrow">
            <span className="sa-eyebrow-dot" />
            <span>Root Network Control</span>
          </div>
          <h1 className="sa-page-title">Platform Executive Command Center</h1>
          <p className="sa-page-subtitle">
            Live multi-tenant supervision, institution health metrics, billing velocity, and license controls.
          </p>
        </div>

        <div className="sa-page-actions">
          <button
            type="button"
            className="sa-action-btn sa-btn-secondary"
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'sa-spin' : ''} />
            <span>{refreshing ? 'Syncing...' : 'Refresh Telemetry'}</span>
          </button>

          <Link to="/super-admin/colleges" className="sa-action-btn sa-btn-primary">
            <span>Manage Colleges</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* ──── KPI STATS STRIP WITH SPARKLINES ──── */}
      <section className="sa-stats-grid sa-rise sa-d1">
        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon">
              <Building2 size={20} />
            </div>
            <span className="sa-stat-badge">
              {activeColleges} / {totalColleges} Active
            </span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">
              <AnimatedNumber value={totalColleges} />
            </div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 18 L15 15 L28 16 L40 10 L52 8 L62 4" fill="none" stroke="var(--sa-c1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Institutions Onboarded</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon good">
              <Users size={20} />
            </div>
            <span className="sa-stat-badge is-good">Multi-Campus</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">
              <AnimatedNumber value={totalStudents} formatLocale />
            </div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 20 L16 16 L29 12 L41 11 L52 6 L62 3" fill="none" stroke="var(--sa-good)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Enrolled Candidates</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon violet">
              <FileText size={20} />
            </div>
            <span className="sa-stat-badge">Zero Dispute</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">
              <AnimatedNumber value={totalExams} formatLocale />
            </div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 17 L15 14 L27 15 L40 9 L52 7 L62 5" fill="none" stroke="var(--sa-violet)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Monitored Exams</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon gold">
              <IndianRupee size={20} />
            </div>
            <span className="sa-stat-badge is-gold">SaaS Billing</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">
              <AnimatedNumber value={totalRevenue} prefix="₹" formatLocale />
            </div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 19 L14 16 L26 11 L39 10 L51 5 L62 3" fill="none" stroke="var(--sa-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Subscription Revenue</div>
        </div>
      </section>

      {/* ──── SPLIT SECTION: PLANS & RECENT REGISTRATIONS ──── */}
      <div className="sa-split-row sa-rise sa-d2">
        {/* Left: Plan Distribution & Infrastructure */}
        <div className="sa-card">
          <div className="sa-card-header">
            <div className="sa-card-title-group">
              <div>
                <h2 className="sa-card-title">
                  <Activity size={18} />
                  <span>Tenant License Distribution</span>
                </h2>
                <span className="sa-card-subtitle">Active SaaS tier breakdown across tenants</span>
              </div>
            </div>
          </div>

          <div className="sa-segmented-bar" role="presentation">
            <div style={{ width: `${Math.max(basicPct, basicCount ? 8 : 0)}%`, background: 'var(--sa-faint)' }} title={`Basic: ${basicCount}`} />
            <div style={{ width: `${Math.max(standardPct, standardCount ? 10 : 0)}%`, background: 'var(--sa-c1)' }} title={`Standard: ${standardCount}`} />
            <div style={{ width: `${Math.max(premiumPct, premiumCount ? 10 : 0)}%`, background: 'var(--sa-good)', flex: basicCount + standardCount + premiumCount === 0 ? 1 : undefined }} title={`Premium: ${premiumCount}`} />
          </div>

          <div className="sa-plan-list">
            <div className="sa-plan-item">
              <div className="sa-plan-row">
                <span>Basic (14-Day Trial)</span>
                <span className="es-tabular">{basicCount} ({basicPct}%)</span>
              </div>
              <div className="sa-plan-bar-track">
                <div className="sa-plan-bar-fill" style={{ width: `${basicPct}%`, background: 'var(--sa-faint)' }} />
              </div>
            </div>

            <div className="sa-plan-item">
              <div className="sa-plan-row">
                <span style={{ color: 'var(--sa-c1)' }}>Standard Campus Plan</span>
                <span className="es-tabular" style={{ color: 'var(--sa-c1)' }}>{standardCount} ({standardPct}%)</span>
              </div>
              <div className="sa-plan-bar-track">
                <div className="sa-plan-bar-fill" style={{ width: `${standardPct}%`, background: 'var(--sa-c1)' }} />
              </div>
            </div>

            <div className="sa-plan-item">
              <div className="sa-plan-row">
                <span style={{ color: 'var(--sa-good)' }}>Premium Enterprise</span>
                <span className="es-tabular" style={{ color: 'var(--sa-good)' }}>{premiumCount} ({premiumPct}%)</span>
              </div>
              <div className="sa-plan-bar-track">
                <div className="sa-plan-bar-fill" style={{ width: `${premiumPct}%`, background: 'var(--sa-good)' }} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid var(--sa-bd)' }}>
            <span className="sa-form-label" style={{ display: 'block', marginBottom: 4 }}>
              INFRASTRUCTURE TELEMETRY
            </span>

            <div className="sa-health-strip">
              <div className="sa-health-card">
                <Database size={18} style={{ color: 'var(--sa-good)', flexShrink: 0 }} />
                <div className="sa-health-card-text">
                  <span className="sa-health-card-label">PostgreSQL</span>
                  <span className="sa-health-card-val" style={{ color: 'var(--sa-good)' }}>Healthy</span>
                </div>
              </div>

              <div className="sa-health-card">
                <Cpu size={18} style={{ color: 'var(--sa-c1)', flexShrink: 0 }} />
                <div className="sa-health-card-text">
                  <span className="sa-health-card-label">AI Proctor</span>
                  <span className="sa-health-card-val" style={{ color: 'var(--sa-c1)' }}>1080p Mesh</span>
                </div>
              </div>

              <div className="sa-health-card">
                <Zap size={18} style={{ color: 'var(--sa-gold)', flexShrink: 0 }} />
                <div className="sa-health-card-text">
                  <span className="sa-health-card-label">Socket Edge</span>
                  <span className="sa-health-card-val" style={{ color: 'var(--sa-gold)' }}>Zero Lag</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Recent Registrations Table */}
        <div className="sa-card">
          <div className="sa-card-header">
            <div>
              <h2 className="sa-card-title">Recent Institutional Registrations</h2>
              <span className="sa-card-subtitle">Latest campuses onboarded onto Nexify Examina</span>
            </div>

            <Link to="/super-admin/colleges" className="sa-card-link">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="sa-table-wrapper">
            <table className="sa-table">
              <thead>
                <tr>
                  <th>Institution</th>
                  <th>Subscription</th>
                  <th>Onboarded</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentColleges.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '42px', color: 'var(--sa-mu)' }}>
                      No recent registrations recorded.
                    </td>
                  </tr>
                ) : (
                  recentColleges.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div className="sa-college-cell">
                          <div className="sa-college-avatar">
                            {c.name ? c.name.charAt(0).toUpperCase() : 'C'}
                          </div>
                          <div>
                            <div className="sa-college-name">{c.name}</div>
                            <div className="sa-college-email">{c.email}</div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`sa-badge sa-plan-${c.subscription_plan || 'basic'}`}>
                          {(c.subscription_plan || 'basic').toUpperCase()}
                        </span>
                      </td>

                      <td style={{ fontSize: '0.82rem', color: 'var(--sa-mu)' }}>
                        {c.created_at
                          ? new Date(c.created_at).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>

                      <td>
                        {c.status === 'pending' ? (
                          <span className="sa-badge sa-badge-pending">Pending Approval</span>
                        ) : c.status === 'rejected' ? (
                          <span className="sa-badge sa-badge-suspended">Rejected</span>
                        ) : (
                          <span className={`sa-badge ${c.is_active ? 'sa-badge-active' : 'sa-badge-suspended'}`}>
                            {c.is_active ? 'Active' : 'Suspended'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ──── QUICK GOVERNANCE HUB ──── */}
      <section className="sa-hubs sa-rise sa-d3" aria-label="Super Admin workspaces">
        <Link to="/super-admin/colleges" className="sa-hub-card">
          <div className="sa-metric-icon">
            <Building2 size={20} />
          </div>
          <div className="sa-hub-text">
            <b>Tenant Directory</b>
            <span>Approvals, plans &amp; controls</span>
          </div>
          <ArrowRight size={16} className="sa-hub-arrow" />
        </Link>

        <Link to="/super-admin/enquiries" className="sa-hub-card">
          <div className="sa-metric-icon gold">
            <Inbox size={20} />
          </div>
          <div className="sa-hub-text">
            <b>Institutional CRM</b>
            <span>Track campus demo requests</span>
          </div>
          <ArrowRight size={16} className="sa-hub-arrow" />
        </Link>

        <Link to="/super-admin/growth" className="sa-hub-card">
          <div className="sa-metric-icon good">
            <TrendingUp size={20} />
          </div>
          <div className="sa-hub-text">
            <b>SEO &amp; Growth</b>
            <span>Organic acquisition &amp; rankings</span>
          </div>
          <ArrowRight size={16} className="sa-hub-arrow" />
        </Link>

        <Link to="/super-admin/payments" className="sa-hub-card">
          <div className="sa-metric-icon violet">
            <CreditCard size={20} />
          </div>
          <div className="sa-hub-text">
            <b>Revenue Ledger</b>
            <span>Subscriptions &amp; wire receipts</span>
          </div>
          <ArrowRight size={16} className="sa-hub-arrow" />
        </Link>
      </section>
    </>
  );
}
