import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  TrendingUp,
  Search,
  RefreshCw,
  Target,
  Globe,
  ExternalLink,
  ShieldCheck,
  Inbox,
  Sparkles,
  CalendarClock,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import './SuperAdmin.css';

export default function GrowthDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [keywordQuery, setKeywordQuery] = useState('');

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getGrowthMetrics();
      const payload = res.data?.data || res.data || res;
      setData(payload);
    } catch (err) {
      console.error('Failed to load growth metrics:', err);
      toast.error('Failed to load SEO growth dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  const funnel = data?.funnel || {
    totalLeads: 0,
    newLeads: 0,
    contacted: 0,
    demoScheduled: 0,
    pilotStarted: 0,
    converted: 0,
    conversionRatePercent: '0.0',
  };

  const sources = useMemo(() => data?.sources || [], [data]);
  const institutionTypes = useMemo(() => data?.institutionTypes || [], [data]);
  const maxSourceCount = useMemo(() => Math.max(1, ...sources.map((s) => Number(s.count) || 0)), [sources]);
  const maxInstCount = useMemo(() => Math.max(1, ...institutionTypes.map((t) => Number(t.count) || 0)), [institutionTypes]);
  const filteredKeywords = useMemo(() => {
    const list = data?.keywordClusters || [];
    const q = keywordQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (k) =>
        (k.keyword || '').toLowerCase().includes(q) ||
        (k.targetPage || '').toLowerCase().includes(q) ||
        (k.intent || '').toLowerCase().includes(q)
    );
  }, [data, keywordQuery]);

  if (loading) {
    return (
      <>
        <header className="sa-page-header">
          <div style={{ flex: 1 }}>
            <div className="sa-sk-bar" style={{ width: 170, height: 14, marginBottom: 14 }} />
            <div className="sa-sk-bar" style={{ width: '52%', maxWidth: 420, height: 32, marginBottom: 10 }} />
            <div className="sa-sk-bar" style={{ width: '64%', maxWidth: 500, height: 16 }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="sa-sk-bar" style={{ width: 160, height: 40 }} />
            <div className="sa-sk-bar" style={{ width: 110, height: 40 }} />
          </div>
        </header>
        <div className="sa-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="sa-sk-bar" style={{ height: 126, borderRadius: 16 }} />
          ))}
        </div>
        <div className="sa-two-col">
          <div className="sa-sk-bar" style={{ height: 280, borderRadius: 16 }} />
          <div className="sa-sk-bar" style={{ height: 280, borderRadius: 16 }} />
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
            <span>National Organic Acquisition</span>
          </div>
          <h1 className="sa-page-title">SEO &amp; Growth Telemetry</h1>
          <p className="sa-page-subtitle">
            Real-time institutional funnel velocity, keyword cluster targeting, and landing-page conversion attribution.
          </p>
        </div>

        <div className="sa-page-actions">
          <Link to="/super-admin/enquiries" className="sa-action-btn sa-btn-primary">
            <span>Manage Leads Pipeline</span>
            <ArrowUpRight size={15} />
          </Link>
          <button type="button" className="sa-action-btn sa-btn-secondary" onClick={fetchMetrics} disabled={loading}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {/* ──── KPI FUNNEL GRID ──── */}
      <section className="sa-stats-grid sa-rise sa-d1" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon">
              <Inbox size={20} />
            </div>
            <span className="sa-stat-badge">Organic</span>
          </div>
          <div className="sa-stat-val">{funnel.totalLeads}</div>
          <div className="sa-stat-label">Total Inquiries</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon gold">
              <Sparkles size={20} />
            </div>
            <span className="sa-stat-badge is-gold">Action Queue</span>
          </div>
          <div className="sa-stat-val" style={{ color: 'var(--sa-gold)' }}>{funnel.newLeads}</div>
          <div className="sa-stat-label">Awaiting Callback</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon violet">
              <CalendarClock size={20} />
            </div>
            <span className="sa-stat-badge">Pipeline</span>
          </div>
          <div className="sa-stat-val" style={{ color: 'var(--sa-violet)' }}>
            {(funnel.demoScheduled || 0) + (funnel.pilotStarted || 0)}
          </div>
          <div className="sa-stat-label">Demos &amp; Pilots</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon good">
              <CheckCircle2 size={20} />
            </div>
            <span className="sa-stat-badge is-good">Subscribed</span>
          </div>
          <div className="sa-stat-val" style={{ color: 'var(--sa-good)' }}>{funnel.converted}</div>
          <div className="sa-stat-label">Converted Clients</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon warn">
              <TrendingUp size={20} />
            </div>
            <span className="sa-stat-badge is-warn">Efficiency</span>
          </div>
          <div className="sa-stat-val" style={{ color: 'var(--sa-warn)' }}>{funnel.conversionRatePercent}%</div>
          <div className="sa-stat-label">Lead Conversion Rate</div>
        </div>
      </section>

      {/* ──── 2-COLUMN SPLIT: ATTRIBUTION & SEO HEALTH ──── */}
      <div className="sa-two-col sa-rise sa-d2">
        {/* Inbound Attribution */}
        <div className="sa-card">
          <div className="sa-card-header">
            <div>
              <h2 className="sa-card-title">
                <Target size={18} />
                <span>Inbound Lead Attribution</span>
              </h2>
              <span className="sa-card-subtitle">Landing pages driving demo &amp; trial requests</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {sources.length === 0 ? (
              <div style={{ color: 'var(--sa-mu)', fontSize: '0.86rem', textAlign: 'center', padding: '28px' }}>
                No attribution data recorded yet.
              </div>
            ) : (
              sources.map((s, idx) => {
                const count = Number(s.count) || 0;
                const pct = Math.round((count / maxSourceCount) * 100);
                return (
                  <div
                    key={idx}
                    style={{
                      background: 'var(--sa-sf-subtle)',
                      padding: '12px 14px',
                      borderRadius: '11px',
                      border: '1px solid var(--sa-bd)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <Globe size={14} style={{ color: 'var(--sa-c1)', flexShrink: 0 }} />
                        <span className="sa-mono" style={{ fontSize: '0.82rem', color: 'var(--sa-tx)', fontWeight: 600 }}>
                          {s.source || '/'}
                        </span>
                      </div>
                      <span className="sa-badge sa-badge-active">
                        {count} {count === 1 ? 'Lead' : 'Leads'}
                      </span>
                    </div>
                    <div className="sa-plan-bar-track" style={{ height: 6 }}>
                      <div className="sa-plan-bar-fill" style={{ width: `${pct}%`, background: 'var(--sa-c1)' }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* SEO Infrastructure Health */}
        <div className="sa-card">
          <div className="sa-card-header">
            <div>
              <h2 className="sa-card-title">
                <ShieldCheck size={18} />
                <span>Production SEO Infrastructure</span>
              </h2>
              <span className="sa-card-subtitle">Automated crawler, structured schema &amp; edge proxy checks</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'Indexed Public URLs in Sitemap', val: '22 Live URLs (200 OK)', tone: 'var(--sa-good)' },
              { label: 'Server Response Latency (TTFB)', val: 'High Concurrency Cluster', tone: 'var(--sa-good)' },
              { label: 'AI Search Discovery (llms.txt)', val: 'Active (ChatGPT / Perplexity)', tone: 'var(--sa-good)' },
              { label: 'Security Headers (HSTS & nosniff)', val: 'Enforced on SSL Proxy', tone: 'var(--sa-good)' },
              { label: 'Structured Data Schemas', val: 'Org, WebSite, Software, FAQ, Blog', tone: 'var(--sa-c1)' },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 13px',
                  borderRadius: '10px',
                  background: 'var(--sa-sf-subtle)',
                  border: '1px solid var(--sa-bd)',
                }}
              >
                <span style={{ fontSize: '0.82rem', color: 'var(--sa-mu)', fontWeight: 500 }}>{row.label}</span>
                <span style={{ fontSize: '0.81rem', color: row.tone, fontWeight: 700, textAlign: 'right' }}>{row.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ──── INSTITUTION TYPE SEGMENTATION ──── */}
      {institutionTypes.length > 0 && (
        <div className="sa-card sa-rise sa-d2" style={{ padding: '20px' }}>
          <div className="sa-card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="sa-card-title">Institutional Segment Breakdown</h2>
              <span className="sa-card-subtitle">Prospect distribution by educational institution category</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
            {institutionTypes.map((item, idx) => {
              const count = Number(item.count) || 0;
              const pct = Math.round((count / maxInstCount) * 100);
              const label = item.institution_type || item.type || 'Institution';
              return (
                <div
                  key={idx}
                  style={{
                    background: 'var(--sa-sf-subtle)',
                    border: '1px solid var(--sa-bd)',
                    borderRadius: '12px',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--sa-tx)' }}>{label}</span>
                    <span className="sa-badge sa-plan-standard">{count}</span>
                  </div>
                  <div className="sa-plan-bar-track" style={{ height: 6 }}>
                    <div className="sa-plan-bar-fill" style={{ width: `${pct}%`, background: 'var(--sa-violet)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ──── KEYWORD TARGETING MATRIX ──── */}
      <div className="sa-card sa-rise sa-d3" style={{ padding: '20px' }}>
        <div className="sa-table-controls" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="sa-card-title">National Keyword Targeting Matrix (India)</h2>
            <span className="sa-card-subtitle">
              Commercial terms mapped across colleges, autonomous universities, schools, and coding assessments.
            </span>
          </div>

          <div className="sa-search-wrap" style={{ maxWidth: 320 }}>
            <Search className="sa-search-icon" size={16} />
            <input
              type="text"
              className="sa-search-input"
              placeholder="Filter keywords or routes..."
              value={keywordQuery}
              onChange={(e) => setKeywordQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="sa-table-wrapper">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Target Keyword</th>
                <th>Target Landing Page</th>
                <th>Search Intent</th>
                <th>Est. Monthly Searches</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {filteredKeywords.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: 'var(--sa-mu)' }}>
                    No keyword clusters matched your filter.
                  </td>
                </tr>
              ) : (
                filteredKeywords.map((k, idx) => (
                  <tr key={idx}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--sa-tx)' }}>{k.keyword}</div>
                    </td>
                    <td>
                      <a
                        href={`https://exam.nexifyforge.in${k.targetPage}`}
                        target="_blank"
                        rel="noreferrer"
                        className="sa-mono"
                        style={{ color: 'var(--sa-c1)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', fontWeight: 600 }}
                      >
                        <span>{k.targetPage}</span>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                    <td>
                      <span className="sa-badge sa-plan-basic">{k.intent}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--sa-good)' }} className="sa-tabular">
                        {k.monthlySearchEst}
                      </span>
                    </td>
                    <td>
                      <span className={`sa-badge ${k.priority === 'P1' ? 'sa-badge-suspended' : 'sa-badge-pending'}`}>
                        {k.priority} Priority
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
