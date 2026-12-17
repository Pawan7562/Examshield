import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  Clock,
  Terminal,
  Copy,
  X,
  Eye,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { formatIST } from '../../utils/timezone';
import './SuperAdmin.css';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getAuditLogs({
        action: actionFilter !== 'all' ? actionFilter : undefined,
      });
      setLogs(res?.logs || res?.data?.logs || []);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [actionFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((log) => {
      const detailsStr = typeof log.details === 'string' ? log.details : JSON.stringify(log.details || {});
      return (
        (log.action || '').toLowerCase().includes(q) ||
        (log.resource_type || '').toLowerCase().includes(q) ||
        (log.resource_id || '').toLowerCase().includes(q) ||
        (log.ip_address || '').toLowerCase().includes(q) ||
        detailsStr.toLowerCase().includes(q)
      );
    });
  }, [logs, searchQuery]);

  const getActionBadgeClass = (action = '') => {
    if (action.includes('ONBOARD') || action.includes('ACTIVATED') || action.includes('APPROVED')) return 'sa-badge-active';
    if (action.includes('DELETED') || action.includes('SUSPENDED') || action.includes('REJECTED')) return 'sa-badge-suspended';
    if (action.includes('PAYMENT') || action.includes('SUBSCRIPTION')) return 'sa-plan-standard';
    return 'sa-plan-basic';
  };

  const parseDetails = (details) => {
    if (!details) return null;
    try {
      return typeof details === 'string' ? JSON.parse(details) : details;
    } catch (_) {
      return details;
    }
  };

  return (
    <>
      {/* ──── OPEN EDITORIAL HEADER ──── */}
      <header className="sa-page-header sa-rise">
        <div>
          <div className="sa-eyebrow">
            <span className="sa-eyebrow-dot" />
            <span>Security Telemetry Stream</span>
          </div>
          <h1 className="sa-page-title">System Audit &amp; Compliance Logs</h1>
          <p className="sa-page-subtitle">
            Immutable security event ledger of root actions, tenancy overrides, credential resets, and billing audits.
          </p>
        </div>

        <div className="sa-page-actions">
          <button
            type="button"
            className="sa-action-btn sa-btn-secondary"
            onClick={fetchLogs}
            disabled={loading}
            title="Reload audit logs"
          >
            <RefreshCw size={14} className={loading ? 'sa-spin' : ''} />
            <span>Refresh Feed</span>
          </button>
        </div>
      </header>

      {/* ──── SEARCH & EVENT FILTER BAR ──── */}
      <div className="sa-card sa-rise sa-d1" style={{ padding: '18px 20px', gap: 14 }}>
        <div className="sa-table-controls" style={{ marginBottom: 0 }}>
          <div className="sa-search-wrap" style={{ maxWidth: 360 }}>
            <Search className="sa-search-icon" size={16} />
            <input
              type="text"
              className="sa-search-input"
              placeholder="Search action, IP origin, resource ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sa-filter-pills">
            {[
              { id: 'all', label: 'All Events' },
              { id: 'COLLEGE_ONBOARDED', label: 'Onboardings' },
              { id: 'COLLEGE_APPROVED', label: 'Approvals' },
              { id: 'COLLEGE_REJECTED', label: 'Rejections' },
              { id: 'COLLEGE_UPDATED', label: 'Edits' },
              { id: 'SUBSCRIPTION_OVERRIDDEN', label: 'Plan Overrides' },
              { id: 'PAYMENT_RECORDED_MANUALLY', label: 'Transactions' },
              { id: 'COLLEGE_PASSWORD_RESET', label: 'Credentials' },
              { id: 'COLLEGE_ACTIVATED', label: 'Activations' },
              { id: 'COLLEGE_SUSPENDED', label: 'Suspensions' },
              { id: 'COLLEGE_DELETED', label: 'Deletions' },
              { id: 'PLATFORM_SETTINGS_UPDATED', label: 'Settings' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`sa-filter-pill ${actionFilter === pill.id ? 'active' : ''}`}
                onClick={() => setActionFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ──── LOGS TABLE ──── */}
      <div className="sa-card sa-card-flush sa-rise sa-d2">
        <div className="sa-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="sa-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Security Action</th>
                <th>Target Resource</th>
                <th>Details / Payload</th>
                <th>Origin IP</th>
                <th style={{ textAlign: 'right' }}>Inspect</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3, 4].map((row) => (
                  <tr key={row}>
                    <td colSpan={6} style={{ padding: '14px 16px' }}>
                      <div className="sa-sk-bar" style={{ height: 30, width: '100%' }} />
                    </td>
                  </tr>
                ))
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: 'var(--sa-mu)' }}>
                    No audit records registered for the current filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const parsedDetails = parseDetails(log.details);

                  return (
                    <tr
                      key={log.id}
                      className="is-clickable-row"
                      onClick={() => setSelectedLog({ ...log, parsedDetails })}
                    >
                      <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--sa-mu)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={12} style={{ color: 'var(--sa-c1)' }} />
                          <span>{log.created_at ? formatIST(log.created_at, 'dateTime') : '—'}</span>
                        </div>
                      </td>

                      <td>
                        <span className={`sa-badge ${getActionBadgeClass(log.action)}`}>
                          {log.action}
                        </span>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--sa-tx)' }}>
                          {log.resource_type ? log.resource_type.toUpperCase() : 'SYSTEM'}
                          {log.resource_id && (
                            <span className="sa-mono" style={{ fontSize: '0.72rem', color: 'var(--sa-faint)', display: 'block' }}>
                              {String(log.resource_id).substring(0, 14)}...
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div style={{ maxWidth: '340px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--sa-tx2)' }}>
                          {parsedDetails ? (
                            <code className="sa-mono">{JSON.stringify(parsedDetails)}</code>
                          ) : (
                            <span style={{ color: 'var(--sa-faint)' }}>No extra payload</span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span className="sa-mono" style={{ fontSize: '0.76rem', color: 'var(--sa-mu)' }}>
                          {log.ip_address || '127.0.0.1'}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="sa-icon-btn"
                          title="Inspect Event Payload"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLog({ ...log, parsedDetails });
                          }}
                        >
                          <Eye size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ──── AUDIT EVENT PAYLOAD INSPECTOR MODAL ──── */}
      {selectedLog && (
        <div className="sa-modal-backdrop" onClick={() => setSelectedLog(null)}>
          <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sa-modal-header">
              <div>
                <h3 className="sa-modal-title">
                  <Terminal size={18} style={{ color: 'var(--sa-c1)' }} />
                  Audit Event Inspector
                </h3>
                <p className="sa-modal-subtitle">
                  {selectedLog.created_at ? formatIST(selectedLog.created_at, 'dateTime') : 'System Event'} · {selectedLog.ip_address || '127.0.0.1'}
                </p>
              </div>
              <button type="button" className="sa-modal-close" onClick={() => setSelectedLog(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="sa-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <span className={`sa-badge ${getActionBadgeClass(selectedLog.action)}`}>{selectedLog.action}</span>
                <span className="sa-mono" style={{ fontSize: '0.75rem', color: 'var(--sa-mu)' }}>
                  Resource: {(selectedLog.resource_type || 'SYSTEM').toUpperCase()} {selectedLog.resource_id ? `(${selectedLog.resource_id})` : ''}
                </span>
              </div>

              <div>
                <label className="sa-form-label" style={{ display: 'block', marginBottom: 6 }}>
                  Recorded Event Payload
                </label>
                <pre
                  className="sa-mono"
                  style={{
                    margin: 0,
                    padding: '14px',
                    borderRadius: '11px',
                    background: 'var(--sa-sf-subtle)',
                    border: '1px solid var(--sa-bd)',
                    color: 'var(--sa-tx)',
                    fontSize: '0.78rem',
                    lineHeight: 1.55,
                    overflowX: 'auto',
                    maxHeight: '300px',
                  }}
                >
                  {JSON.stringify(selectedLog.parsedDetails || {}, null, 2)}
                </pre>
              </div>
            </div>

            <div className="sa-modal-footer">
              <button
                type="button"
                className="sa-action-btn sa-btn-secondary"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(selectedLog, null, 2));
                  toast.success('Event JSON copied to clipboard');
                }}
              >
                <Copy size={14} />
                <span>Copy JSON</span>
              </button>
              <button
                type="button"
                className="sa-action-btn sa-btn-primary"
                onClick={() => setSelectedLog(null)}
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
