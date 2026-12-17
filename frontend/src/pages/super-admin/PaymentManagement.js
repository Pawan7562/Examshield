import React, { useEffect, useState, useCallback } from 'react';
import {
  CreditCard,
  Search,
  RefreshCw,
  Plus,
  Building2,
  ArrowUpRight,
  Receipt,
  X,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { formatIST } from '../../utils/timezone';
import './SuperAdmin.css';

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [metrics, setMetrics] = useState({
    activeRevenue: 0,
    totalVolume: 0,
    activeCount: 0,
    expiredCount: 0,
    totalTransactions: 0,
  });
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'expired'
  const [planFilter, setPlanFilter] = useState('all'); // 'all', 'basic', 'standard', 'premium'

  // Modal State
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [recordData, setRecordData] = useState({
    college_id: '',
    plan: 'standard',
    amount: '2999',
    payment_gateway: 'bank_transfer',
    payment_id: '',
    duration_days: '30',
    notes: '',
  });

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getPayments({
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        plan: planFilter !== 'all' ? planFilter : undefined,
      });
      setPayments(res?.payments || res?.data?.payments || []);
      const serverMetrics = res?.metrics || res?.data?.metrics;
      if (serverMetrics) {
        setMetrics(serverMetrics);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
      toast.error('Failed to load financial records');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, planFilter]);

  const fetchCollegeList = async () => {
    try {
      const res = await superAdminAPI.getColleges({});
      setColleges(res?.colleges || res?.data?.colleges || []);
    } catch (err) {
      console.error('Error fetching colleges for payment dropdown:', err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchPayments, 250);
    return () => clearTimeout(timer);
  }, [fetchPayments]);

  useEffect(() => {
    fetchCollegeList();
  }, []);

  const openRecordModal = () => {
    setRecordData({
      college_id: colleges.length > 0 ? colleges[0].id : '',
      plan: 'standard',
      amount: '2999',
      payment_gateway: 'bank_transfer',
      payment_id: 'WIRE-' + Math.floor(100000 + Math.random() * 900000),
      duration_days: '30',
      notes: '',
    });
    setShowRecordModal(true);
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!recordData.college_id) {
      return toast.error('Please select an institution');
    }
    setSubmitting(true);
    try {
      const res = await superAdminAPI.recordManualPayment(recordData);
      toast.success(res?.message || res?.data?.message || 'Payment recorded successfully');
      setShowRecordModal(false);
      fetchPayments();
    } catch (err) {
      console.error('Record payment error:', err);
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ──── OPEN EDITORIAL HEADER ──── */}
      <header className="sa-page-header sa-rise">
        <div>
          <div className="sa-eyebrow">
            <span className="sa-eyebrow-dot" />
            <span>SaaS Revenue &amp; Billing</span>
          </div>
          <h1 className="sa-page-title">Payment &amp; Financial Ledger</h1>
          <p className="sa-page-subtitle">
            Audit multi-tenant revenue streams, track university subscription renewals, and log manual offline receipts.
          </p>
        </div>

        <div className="sa-page-actions">
          <button
            type="button"
            className="sa-action-btn sa-btn-secondary"
            onClick={fetchPayments}
            disabled={loading}
            title="Reload financial records"
          >
            <RefreshCw size={14} className={loading ? 'sa-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            className="sa-action-btn sa-btn-primary"
            onClick={openRecordModal}
            id="sa-record-payment-btn"
          >
            <Plus size={16} />
            <span>Record Offline Transaction</span>
          </button>
        </div>
      </header>

      {/* ──── METRICS KPI STRIP ──── */}
      <section className="sa-stats-grid sa-rise sa-d1">
        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon good">
              <CreditCard size={20} />
            </div>
            <span className="sa-stat-badge is-good">RECURRING</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val" style={{ color: 'var(--sa-good)' }}>
              ₹{(metrics.activeRevenue || 0).toLocaleString('en-IN')}
            </div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 19 L16 14 L30 11 L44 7 L62 3" fill="none" stroke="var(--sa-good)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Active Platform MRR</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon">
              <ArrowUpRight size={20} />
            </div>
            <span className="sa-stat-badge">Cumulative</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">
              ₹{(metrics.totalVolume || 0).toLocaleString('en-IN')}
            </div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 18 L15 15 L29 12 L42 9 L62 4" fill="none" stroke="var(--sa-c1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">All-Time Billed Volume</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon violet">
              <Building2 size={20} />
            </div>
            <span className="sa-stat-badge">Seats</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">{metrics.activeCount}</div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 16 L16 13 L30 14 L44 8 L62 5" fill="none" stroke="var(--sa-violet)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Active Licenses</div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-top">
            <div className="sa-metric-icon warn">
              <Receipt size={20} />
            </div>
            <span className="sa-stat-badge is-warn">Invoices</span>
          </div>
          <div className="sa-stat-num-row">
            <div className="sa-stat-val">{metrics.totalTransactions}</div>
            <svg className="sa-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 17 L18 12 L34 14 L49 8 L62 6" fill="none" stroke="var(--sa-warn)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sa-stat-label">Total Transactions</div>
        </div>
      </section>

      {/* ──── SEARCH AND FILTER CONTROLS ──── */}
      <div className="sa-card sa-rise sa-d2" style={{ padding: '20px' }}>
        <div className="sa-table-controls">
          <div className="sa-search-wrap">
            <Search className="sa-search-icon" size={17} />
            <input
              type="text"
              className="sa-search-input"
              placeholder="Search by reference ID, institution name, or billing email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="sa-filter-pills">
              <button
                type="button"
                className={`sa-filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All Status
              </button>
              <button
                type="button"
                className={`sa-filter-pill ${statusFilter === 'active' ? 'active' : ''}`}
                onClick={() => setStatusFilter('active')}
              >
                Active ({metrics.activeCount})
              </button>
              <button
                type="button"
                className={`sa-filter-pill ${statusFilter === 'expired' ? 'active' : ''}`}
                onClick={() => setStatusFilter('expired')}
              >
                Expired ({metrics.expiredCount})
              </button>
            </div>

            <select
              className="sa-form-select"
              style={{ width: 'auto', minWidth: 140, padding: '8px 12px' }}
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              aria-label="Filter by subscription tier"
            >
              <option value="all">All Tiers</option>
              <option value="basic">Basic</option>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        </div>

        {/* ──── DATA TABLE ──── */}
        <div className="sa-table-wrapper">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Payment Ref &amp; Gateway</th>
                <th>Institution</th>
                <th>Tier</th>
                <th>Amount Billed</th>
                <th>Validity Window</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Recorded On</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3].map((row) => (
                  <tr key={row}>
                    <td colSpan={7} style={{ padding: '14px 16px' }}>
                      <div className="sa-sk-bar" style={{ height: 34, width: '100%' }} />
                    </td>
                  </tr>
                ))
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--sa-mu)' }}>
                    No payment records matched your search parameters.
                  </td>
                </tr>
              ) : (
                payments.map((p) => {
                  const isActive = p.status === 'active';
                  const amount = parseFloat(p.amount) || 0;

                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span className="sa-mono" style={{ fontWeight: 700, color: 'var(--sa-tx)', fontSize: '0.84rem' }}>
                            {p.payment_id || String(p.id).substring(0, 13)}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--sa-faint)', textTransform: 'uppercase' }}>
                            {p.payment_gateway || 'Manual'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="sa-college-cell">
                          <div className="sa-college-avatar">
                            {p.college_name ? p.college_name.charAt(0).toUpperCase() : 'C'}
                          </div>
                          <div>
                            <div className="sa-college-name">{p.college_name || 'Direct Tenant'}</div>
                            <div className="sa-college-email">{p.college_email}</div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`sa-badge sa-plan-${p.plan || 'basic'}`}>
                          {(p.plan || 'basic').toUpperCase()}
                        </span>
                      </td>

                      <td>
                        <div className="sa-tabular" style={{ fontFamily: 'var(--sa-font-display)', fontWeight: 700, fontSize: '0.96rem', color: 'var(--sa-tx)' }}>
                          ₹{amount.toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.78rem', color: 'var(--sa-mu)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span>From: {p.start_date ? formatIST(p.start_date, 'dateOnly') : '—'}</span>
                          <span style={{ color: isActive ? 'var(--sa-good)' : 'var(--sa-bad)', fontWeight: 600 }}>
                            To: {p.end_date ? formatIST(p.end_date, 'dateOnly') : '—'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className={`sa-badge ${isActive ? 'sa-badge-active' : 'sa-badge-suspended'}`}>
                          {p.status ? p.status.toUpperCase() : 'ACTIVE'}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--sa-mu)' }}>
                        {p.created_at ? formatIST(p.created_at, 'dateTime') : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ──── MODAL: RECORD OFFLINE PAYMENT ──── */}
      {showRecordModal && (
        <div className="sa-modal-backdrop" onClick={() => setShowRecordModal(false)}>
          <div className="sa-modal sa-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="sa-modal-header">
              <div>
                <h3 className="sa-modal-title">
                  <Receipt size={20} style={{ color: 'var(--sa-c1)' }} />
                  Record Manual / Offline Transaction
                </h3>
                <p className="sa-modal-subtitle">
                  Manually register bank wires, university purchase orders, or direct institutional payments.
                </p>
              </div>
              <button type="button" className="sa-modal-close" onClick={() => setShowRecordModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRecordSubmit}>
              <div className="sa-modal-body">
                <div className="sa-form-grid">
                  <div className="sa-form-group sa-form-grid-full">
                    <label className="sa-form-label">Beneficiary Institution *</label>
                    <select
                      className="sa-form-select"
                      required
                      value={recordData.college_id}
                      onChange={(e) => setRecordData({ ...recordData, college_id: e.target.value })}
                    >
                      {colleges.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sa-form-group">
                    <label className="sa-form-label">Plan Tier *</label>
                    <select
                      className="sa-form-select"
                      value={recordData.plan}
                      onChange={(e) => {
                        const newPlan = e.target.value;
                        const prices = { basic: '999', standard: '2999', premium: '7999' };
                        setRecordData({
                          ...recordData,
                          plan: newPlan,
                          amount: prices[newPlan] || '2999',
                        });
                      }}
                    >
                      <option value="basic">Basic Tier (₹999)</option>
                      <option value="standard">Standard Tier (₹2,999)</option>
                      <option value="premium">Premium Enterprise (₹7,999)</option>
                    </select>
                  </div>

                  <div className="sa-form-group">
                    <label className="sa-form-label">Amount Received (₹ INR) *</label>
                    <input
                      type="number"
                      required
                      className="sa-form-input"
                      value={recordData.amount}
                      onChange={(e) => setRecordData({ ...recordData, amount: e.target.value })}
                    />
                  </div>

                  <div className="sa-form-group">
                    <label className="sa-form-label">Payment Channel / Gateway *</label>
                    <select
                      className="sa-form-select"
                      value={recordData.payment_gateway}
                      onChange={(e) => setRecordData({ ...recordData, payment_gateway: e.target.value })}
                    >
                      <option value="bank_transfer">Bank Wire / NEFT / RTGS</option>
                      <option value="cheque">Demand Draft / Cheque</option>
                      <option value="invoice">University Purchase Order / Invoice</option>
                      <option value="cash">Cash / Offline Cash Receipt</option>
                      <option value="razorpay">Razorpay Manual Entry</option>
                    </select>
                  </div>

                  <div className="sa-form-group">
                    <label className="sa-form-label">UTR / Transaction Reference ID *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. UTR-98218491823"
                      className="sa-form-input"
                      value={recordData.payment_id}
                      onChange={(e) => setRecordData({ ...recordData, payment_id: e.target.value })}
                    />
                  </div>

                  <div className="sa-form-group">
                    <label className="sa-form-label">License Duration (Days)</label>
                    <select
                      className="sa-form-select"
                      value={recordData.duration_days}
                      onChange={(e) => setRecordData({ ...recordData, duration_days: e.target.value })}
                    >
                      <option value="30">30 Days (1 Month)</option>
                      <option value="90">90 Days (Quarterly)</option>
                      <option value="180">180 Days (Semester)</option>
                      <option value="365">365 Days (1 Year)</option>
                    </select>
                  </div>

                  <div className="sa-form-group sa-form-grid-full">
                    <label className="sa-form-label">Administrative Ledger Notes</label>
                    <textarea
                      placeholder="e.g. Received via institutional NEFT, authorized by Finance Officer"
                      className="sa-form-textarea"
                      value={recordData.notes}
                      onChange={(e) => setRecordData({ ...recordData, notes: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="sa-modal-footer">
                <button
                  type="button"
                  className="sa-action-btn sa-btn-secondary"
                  onClick={() => setShowRecordModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="sa-action-btn sa-btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Recording...' : 'Record Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
