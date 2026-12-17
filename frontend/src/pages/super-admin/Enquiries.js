import React, { useEffect, useState, useCallback } from 'react';
import {
  Inbox,
  Search,
  RefreshCw,
  Mail,
  Phone,
  CheckCircle2,
  Trash2,
  Edit2,
  X,
  FileText,
  Sparkles,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './SuperAdmin.css';

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 25, totalPages: 1 });

  const handleStatusFilterChange = (nextStatus) => {
    setPage(1);
    setStatusFilter(nextStatus);
  };

  const handleSearchChange = (nextSearch) => {
    setPage(1);
    setSearch(nextSearch);
  };

  // Modal State
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getEnquiries({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search || undefined,
        page,
        limit: 25,
      });

      const data = Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.data) ? res.data.data : (Array.isArray(res) ? res : null));
      if (Array.isArray(data)) {
        setEnquiries(data);
        const pag = res?.pagination || res?.data?.pagination;
        if (pag) {
          setPagination(pag);
        }
      } else {
        setEnquiries([]);
      }
    } catch (err) {
      console.error('Failed to load enquiries:', err);
      toast.error('Failed to load institutional enquiries');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setUpdating(true);
    try {
      await superAdminAPI.updateEnquiryStatus(selectedEnquiry.id, {
        status: editStatus,
        notes: editNotes,
      });
      toast.success('Inquiry updated successfully');
      setSelectedEnquiry(null);
      fetchEnquiries();
    } catch (err) {
      toast.error('Failed to update enquiry status');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this enquiry?')) return;
    try {
      await superAdminAPI.deleteEnquiry(id);
      toast.success('Enquiry removed');
      fetchEnquiries();
    } catch (err) {
      toast.error('Failed to delete enquiry');
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      new: { label: 'New Lead', cls: 'sa-plan-standard' },
      contacted: { label: 'Contacted', cls: 'sa-badge-pending' },
      demo_scheduled: { label: 'Demo Scheduled', cls: 'sa-plan-premium' },
      demo_completed: { label: 'Demo Completed', cls: 'sa-plan-standard' },
      pilot_started: { label: 'Campus Pilot Active', cls: 'sa-badge-active' },
      converted: { label: 'Converted Client', cls: 'sa-badge-active' },
      not_interested: { label: 'Closed', cls: 'sa-plan-basic' },
    };
    const c = config[status] || { label: status || 'New', cls: 'sa-plan-basic' };
    return <span className={`sa-badge ${c.cls}`}>{c.label}</span>;
  };

  const metrics = {
    total: pagination.total || enquiries.length,
    newCount: enquiries.filter((e) => e.status === 'new').length,
    demoScheduled: enquiries.filter((e) => e.status === 'demo_scheduled' || e.status === 'pilot_started').length,
    converted: enquiries.filter((e) => e.status === 'converted').length,
  };

  return (
    <>
      {/* ──── OPEN EDITORIAL HEADER ──── */}
      <header className="sa-page-header sa-rise">
        <div>
          <div className="sa-eyebrow">
            <span className="sa-eyebrow-dot" />
            <span>Institutional CRM Pipeline</span>
          </div>
          <h1 className="sa-page-title">Institutional Inquiries &amp; Demo Leads</h1>
          <p className="sa-page-subtitle">
            Manage incoming demo requests, campus inquiries, and conversion stages from public landing pages.
          </p>
        </div>

        <div className="sa-page-actions">
          <button
            type="button"
            className="sa-action-btn sa-btn-secondary"
            onClick={fetchEnquiries}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'sa-spin' : ''} />
            <span>{loading ? 'Refreshing...' : 'Refresh Leads'}</span>
          </button>
        </div>
      </header>

      {/* ──── METRICS KPI STRIP ──── */}
      <section className="sa-stats-grid sa-rise sa-d1">
        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon">
              <Inbox size={20} />
            </div>
            <span className="sa-stat-badge">All Pages</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">{metrics.total}</div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 18 L15 15 L29 13 L42 10 L53 7 L62 4" fill="none" stroke="var(--sa-c1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Total Inquiries</div>
        </div>

        <div
          className="sa-stat-card is-clickable"
          onClick={() => handleStatusFilterChange('new')}
          title="Filter new leads"
        >
          <div className="sa-stat-top">
            <div className="sa-metric-icon gold">
              <Sparkles size={20} />
            </div>
            <span className="sa-stat-badge is-gold">Action Needed</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val" style={{ color: 'var(--sa-gold)' }}>{metrics.newCount}</div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 16 L17 12 L31 14 L46 8 L62 5" fill="none" stroke="var(--sa-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">New Inquiries</div>
        </div>

        <div
          className="sa-stat-card is-clickable"
          onClick={() => handleStatusFilterChange('demo_scheduled')}
          title="Filter scheduled demos"
        >
          <div className="sa-stat-top">
            <div className="sa-metric-icon violet">
              <CalendarClock size={20} />
            </div>
            <span className="sa-stat-badge">Active</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val" style={{ color: 'var(--sa-violet)' }}>{metrics.demoScheduled}</div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 19 L18 14 L34 11 L49 9 L62 4" fill="none" stroke="var(--sa-violet)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Demos &amp; Campus Pilots</div>
        </div>

        <div
          className="sa-stat-card is-clickable"
          onClick={() => handleStatusFilterChange('converted')}
          title="Filter converted clients"
        >
          <div className="sa-stat-top">
            <div className="sa-metric-icon good">
              <CheckCircle2 size={20} />
            </div>
            <span className="sa-stat-badge is-good">Signed</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val" style={{ color: 'var(--sa-good)' }}>{metrics.converted}</div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 20 L16 15 L31 12 L46 7 L62 3" fill="none" stroke="var(--sa-good)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Converted Institutions</div>
        </div>
      </section>

      {/* ──── FILTER TOOLBAR + LEADS TABLE ──── */}
      <div className="sa-card sa-rise sa-d2" style={{ padding: '20px' }}>
        <div className="sa-table-controls">
          <div className="sa-search-wrap">
            <Search className="sa-search-icon" size={16} />
            <input
              type="text"
              className="sa-search-input"
              placeholder="Search by college, contact person, email, or phone..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          <div style={{ minWidth: 210 }}>
            <select
              className="sa-form-select"
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              aria-label="Filter leads by status"
            >
              <option value="all">All Pipeline Statuses</option>
              <option value="new">New Inquiries</option>
              <option value="contacted">Contacted</option>
              <option value="demo_scheduled">Demo Scheduled</option>
              <option value="demo_completed">Demo Completed</option>
              <option value="pilot_started">Campus Pilot Active</option>
              <option value="converted">Converted Client</option>
              <option value="not_interested">Not Interested / Closed</option>
            </select>
          </div>
        </div>

        <div className="sa-table-wrapper">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Institution &amp; Type</th>
                <th>Contact Person</th>
                <th>Contact Details</th>
                <th>Student Scope</th>
                <th>Lead Source</th>
                <th>Status &amp; Notes</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3].map((r) => (
                  <tr key={r}>
                    <td colSpan={7} style={{ padding: '14px 16px' }}>
                      <div className="sa-sk-bar" style={{ height: 34, width: '100%' }} />
                    </td>
                  </tr>
                ))
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '44px', color: 'var(--sa-mu)' }}>
                    No inquiries found matching your filters.
                  </td>
                </tr>
              ) : (
                enquiries.map((enq) => (
                  <tr key={enq.id}>
                    <td>
                      <div className="sa-college-name">{enq.institution_name}</div>
                      <div className="sa-college-email">{enq.institution_type || 'Educational Institution'}</div>
                    </td>

                    <td>
                      <div style={{ color: 'var(--sa-tx)', fontWeight: 600 }}>{enq.contact_person}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--sa-faint)' }}>
                        {enq.created_at
                          ? new Date(enq.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </div>
                    </td>

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem' }}>
                        <Mail size={13} style={{ color: 'var(--sa-c1)', flexShrink: 0 }} />
                        <a href={`mailto:${enq.email}`} style={{ color: 'var(--sa-c1)', textDecoration: 'none', fontWeight: 500 }}>
                          {enq.email}
                        </a>
                      </div>
                      {enq.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.79rem', marginTop: '3px', color: 'var(--sa-mu)' }}>
                          <Phone size={12} style={{ color: 'var(--sa-good)', flexShrink: 0 }} />
                          <a href={`tel:${enq.phone}`} style={{ color: 'var(--sa-mu)', textDecoration: 'none' }}>
                            {enq.phone}
                          </a>
                        </div>
                      )}
                    </td>

                    <td>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--sa-tx)' }}>
                        {enq.student_count || 'Flexible'}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--sa-faint)' }}>
                        {enq.exam_frequency || 'Semester'}
                      </div>
                    </td>

                    <td>
                      <span className="sa-mono" style={{ fontSize: '0.74rem', background: 'var(--sa-sf-subtle)', border: '1px solid var(--sa-bd)', padding: '3px 8px', borderRadius: '6px', color: 'var(--sa-mu)' }}>
                        {enq.source_page || '/'}
                      </span>
                    </td>

                    <td>
                      {getStatusBadge(enq.status)}
                      {enq.notes && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.74rem', color: 'var(--sa-mu)', marginTop: '5px', maxWidth: '175px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <FileText size={11} style={{ flexShrink: 0 }} />
                          <span>{enq.notes}</span>
                        </div>
                      )}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div className="sa-action-btn-group">
                        <button
                          type="button"
                          className="sa-icon-btn"
                          style={{ padding: '6px 11px', gap: 5, fontSize: '0.76rem', fontWeight: 600 }}
                          title="Update Status & Notes"
                          onClick={() => {
                            setSelectedEnquiry(enq);
                            setEditStatus(enq.status || 'new');
                            setEditNotes(enq.notes || '');
                          }}
                        >
                          <Edit2 size={13} />
                          <span>Update</span>
                        </button>
                        <button
                          type="button"
                          className="sa-icon-btn sa-icon-btn-danger"
                          title="Delete Lead"
                          onClick={() => handleDelete(enq.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {(pagination.total > 0 || page > 1) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: '1px solid var(--sa-bd)',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--sa-mu)', fontWeight: 500 }}>
              Showing page <strong style={{ color: 'var(--sa-tx)' }}>{pagination.page || page}</strong> of{' '}
              <strong style={{ color: 'var(--sa-tx)' }}>{pagination.totalPages || 1}</strong> ·{' '}
              <span>{pagination.total || enquiries.length} total inquiries</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className="sa-action-btn sa-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                disabled={loading || page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="sa-action-btn sa-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                disabled={loading || page >= (pagination.totalPages || 1)}
                onClick={() => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ──── UPDATE LEAD MODAL ──── */}
      {selectedEnquiry && (
        <div className="sa-modal-backdrop" onClick={() => setSelectedEnquiry(null)}>
          <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sa-modal-header">
              <div>
                <h3 className="sa-modal-title">
                  <Edit2 size={18} style={{ color: 'var(--sa-c1)' }} />
                  Manage Inquiry: {selectedEnquiry.institution_name}
                </h3>
                <p className="sa-modal-subtitle">
                  Track institutional sales progress, walkthroughs, and onboarding notes.
                </p>
              </div>
              <button type="button" className="sa-modal-close" onClick={() => setSelectedEnquiry(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus}>
              <div className="sa-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: 'var(--sa-sf-subtle)', border: '1px solid var(--sa-bd)', borderRadius: '10px', padding: '12px 14px', fontSize: '0.84rem', color: 'var(--sa-tx2)' }}>
                  <div>
                    Contact: <strong style={{ color: 'var(--sa-tx)' }}>{selectedEnquiry.contact_person}</strong> ({selectedEnquiry.email}{selectedEnquiry.phone ? ` · ${selectedEnquiry.phone}` : ''})
                  </div>
                  {selectedEnquiry.requirements && (
                    <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--sa-bd)', fontSize: '0.8rem', color: 'var(--sa-mu)' }}>
                      <strong style={{ color: 'var(--sa-tx)' }}>Requirements:</strong> {selectedEnquiry.requirements}
                    </div>
                  )}
                </div>

                <div className="sa-form-group">
                  <label className="sa-form-label">Lead Status</label>
                  <select
                    className="sa-form-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    <option value="new">New Lead</option>
                    <option value="contacted">Contacted (Call / Email Sent)</option>
                    <option value="demo_scheduled">Demo Scheduled</option>
                    <option value="demo_completed">Demo Completed</option>
                    <option value="pilot_started">Campus Pilot Active</option>
                    <option value="converted">Converted Client (Signed / Subscribed)</option>
                    <option value="not_interested">Not Interested / Closed</option>
                  </select>
                </div>

                <div className="sa-form-group">
                  <label className="sa-form-label">Internal Notes / Meeting Log</label>
                  <textarea
                    rows={4}
                    className="sa-form-textarea"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="e.g. Conducted Google Meet demo with HOD and Dean. They want 1,200 students tested for semester coding exams starting next month."
                  />
                </div>
              </div>

              <div className="sa-modal-footer">
                <button
                  type="button"
                  className="sa-action-btn sa-btn-secondary"
                  onClick={() => setSelectedEnquiry(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="sa-action-btn sa-btn-primary"
                  disabled={updating}
                >
                  {updating ? 'Saving...' : 'Save Lead Updates'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
