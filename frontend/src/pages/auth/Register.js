import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  User,
  Mail,
  Phone,
  Lock,
  Globe,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  X,
  Loader2,
  Video,
  FileCheck,
  LockKeyhole,
  GraduationCap,
  Clock,
  CreditCard,
  Zap
} from 'lucide-react';
import { authAPI, subscriptionAPI } from '../../services/api';
import { openRazorpayCheckout } from '../../utils/razorpay';
import RazorpaySandboxModal from '../../components/common/RazorpaySandboxModal';
import toast from 'react-hot-toast';
import PublicLayout from '../../components/public/PublicLayout';
import ApplicationStatusModal from '../../components/auth/ApplicationStatusModal';
import { usePlatformStatus, AuthGovernanceNotice } from '../../components/common/PlatformLockGuard';
import './Register.css';

const REG_PLANS_FALLBACK = {
  monthly: {
    basic: { id: 'basic', name: 'Basic Quota', price: 999, annualTotal: 999, maxStudents: 50, maxExams: 10, duration: 30 },
    standard: { id: 'standard', name: 'Standard Quota', price: 2999, annualTotal: 2999, maxStudents: 200, maxExams: 50, duration: 30, popular: true },
    premium: { id: 'premium', name: 'Premium Enterprise', price: 7999, annualTotal: 7999, maxStudents: null, maxExams: null, duration: 30 },
  },
  annually: {
    basic: { id: 'basic', name: 'Basic Quota', price: 799, annualTotal: 9588, maxStudents: 50, maxExams: 10, duration: 365 },
    standard: { id: 'standard', name: 'Standard Quota', price: 2399, annualTotal: 28788, maxStudents: 200, maxExams: 50, duration: 365, popular: true },
    premium: { id: 'premium', name: 'Premium Enterprise', price: 6399, annualTotal: 76788, maxStudents: null, maxExams: null, duration: 365 },
  },
};

export default function Register() {
  const location = useLocation();
  const urlParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialPlanParam = urlParams.get('plan');
  const initialBillingParam = urlParams.get('billing');
  const validInitialPlan = ['basic', 'standard', 'premium'].includes((initialPlanParam || '').toLowerCase())
    ? initialPlanParam.toLowerCase()
    : 'standard';
  const validInitialBilling = (initialBillingParam || '').toLowerCase() === 'annually' ? 'annually' : 'monthly';

  const [form, setForm] = useState({
    collegeName: '',
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    website: '',
  });

  const [step, setStep] = useState(1);
  const [activationMode, setActivationMode] = useState('paid'); // 'paid' | 'trial'
  const [selectedPlan, setSelectedPlan] = useState(validInitialPlan);
  const [billingCycle, setBillingCycle] = useState(validInitialBilling);
  const [plansCatalog, setPlansCatalog] = useState(REG_PLANS_FALLBACK);
  const [sandboxOrder, setSandboxOrder] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submittedCollege, setSubmittedCollege] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);

  const navigate = useNavigate();
  const { status: platformStatus, refreshStatus } = usePlatformStatus();
  const trialDays = platformStatus?.default_trial_days ?? 14;
  const razorpayEnabled = platformStatus?.razorpay_enabled !== false;

  useEffect(() => {
    subscriptionAPI.getPlans()
      .then((res) => {
        const all = res?.data?.allPlans || res?.allPlans;
        if (all?.monthly && all?.annually) {
          setPlansCatalog(all);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!razorpayEnabled && activationMode === 'paid') {
      setActivationMode('trial');
    }
  }, [razorpayEnabled, activationMode]);

  const currentCyclePlans = plansCatalog[billingCycle] || plansCatalog.monthly;
  const activePlanObj = currentCyclePlans[selectedPlan] || currentCyclePlans.standard;
  const payableAmountInr = billingCycle === 'annually'
    ? (activePlanObj?.annualTotal || activePlanObj?.price || 28788)
    : (activePlanObj?.price || 2999);

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errorMessage) setErrorMessage('');
  };

  // Password strength calculation
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: 'Not entered', colorClass: '' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    switch (score) {
      case 1:
        return { score: 1, label: 'Weak (needs numbers & symbols)', colorClass: 'active-weak' };
      case 2:
        return { score: 2, label: 'Fair (add capital letter or symbol)', colorClass: 'active-fair' };
      case 3:
        return { score: 3, label: 'Good (add special characters)', colorClass: 'active-good' };
      case 4:
        return { score: 4, label: 'Strong & secure password', colorClass: 'active-strong' };
      default:
        return { score: 0, label: 'Too short (min 8 chars)', colorClass: 'active-weak' };
    }
  };

  const pwdStrength = getPasswordStrength(form.password);

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!form.collegeName.trim()) {
      setErrorMessage('Please enter your college or institution name.');
      return;
    }
    setErrorMessage('');
    setStep(2);
  };

  const validateStep2 = () => {
    if (!form.name.trim()) {
      setErrorMessage('Please enter the administrator full name.');
      return false;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setErrorMessage('Please enter a valid institutional email address.');
      return false;
    }
    if (form.password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return false;
    }
    if (!agreeTerms) {
      setErrorMessage('Please accept the Terms of Service & Privacy Policy to proceed.');
      return false;
    }
    return true;
  };

  const handleNextToPlanStep = (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!validateStep2()) return;
    setStep(3);
  };

  const finalizePaidRegistration = async (paymentPayload) => {
    const res = await authAPI.completePaidRegistration({
      ...form,
      plan: selectedPlan,
      billingCycle,
      ...paymentPayload,
    });
    setSubmittedCollege({
      collegeName: form.collegeName,
      name: form.name,
      email: form.email,
      paidPlan: `${activePlanObj?.name || selectedPlan} (${billingCycle === 'annually' ? 'Annual' : 'Monthly'})`,
      paidAmount: payableAmountInr,
      paymentId: paymentPayload?.razorpayPaymentId || res?.data?.subscription?.payment_id,
    });
    setSubmittedSuccess(true);
    toast.success(res?.message || 'Payment verified! Your registration is pending Super Admin approval.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (platformStatus?.maintenance_mode) {
      const msg = platformStatus.system_notice || 'Platform maintenance is active. Institution onboarding is temporarily paused.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (platformStatus?.allow_college_self_registration === false) {
      const msg = 'Public institution self-registration is currently disabled by Platform Governance.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!form.collegeName.trim()) {
      setStep(1);
      setErrorMessage('Please enter your college or institution name.');
      return;
    }

    if (!validateStep2()) {
      setStep(2);
      return;
    }

    if (activationMode === 'trial') {
      setLoading(true);
      try {
        const res = await authAPI.collegeRegister(form);
        setSubmittedCollege({
          collegeName: form.collegeName,
          name: form.name,
          email: form.email,
        });
        setSubmittedSuccess(true);
        toast.success(res?.message || res?.data?.message || 'Registration submitted for Super Admin approval!');
      } catch (err) {
        const code = err.response?.data?.code || err?.code;
        if (code === 'MAINTENANCE_MODE' || code === 'SELF_REGISTRATION_DISABLED') {
          refreshStatus();
        }
        const msg = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
        setErrorMessage(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const orderRes = await authAPI.createRegistrationOrder({
        collegeName: form.collegeName,
        name: form.name,
        email: form.email,
        plan: selectedPlan,
        billingCycle,
      });

      const orderData = orderRes?.data || orderRes;
      if (orderData?.isSandbox) {
        setSandboxOrder(orderData);
        return;
      }

      const paymentPayload = await openRazorpayCheckout({
        keyId: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        orderId: orderData.orderId,
        name: 'Nexify Examina Enterprise',
        description: `${orderData.planDetails?.name || selectedPlan} (${billingCycle.toUpperCase()})`,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone || '',
        },
        notes: {
          collegeName: form.collegeName,
          plan: selectedPlan,
          billingCycle,
        },
      });

      await finalizePaidRegistration(paymentPayload);
    } catch (err) {
      if (err?.cancelled) {
        toast('Checkout cancelled. Account was not created.', { icon: 'ℹ️' });
      } else {
        const code = err.response?.data?.code || err?.code;
        if (code === 'MAINTENANCE_MODE' || code === 'SELF_REGISTRATION_DISABLED') {
          refreshStatus();
        }
        const msg = err?.response?.data?.message || err?.message || 'Online payment checkout failed. Please try again.';
        setErrorMessage(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout className="exam-landing-theme">
      <section className="public-shell register-page-section" aria-labelledby="register-heading">
        <div className="register-container">
          {/* Header */}
          <div className="register-page-header">
            <div className="register-eyebrow-pill">
              <Sparkles size={14} aria-hidden="true" />
              <span>{trialDays}-Day Free Pilot or Instant Plan Selection • Super Admin Verified</span>
            </div>

            <h1 id="register-heading" className="register-page-title">
              Register Your <span>Institution</span>
            </h1>
            <p className="register-page-subtitle">
              Join 120+ leading universities and certification bodies deploying enterprise AI proctoring,
              automated exam key dispatch, and anti-cheating monitoring.
            </p>
          </div>

          {/* Two-Column Grid */}
          <div className="register-grid">
            {/* Left Column: Value Proposition & Trust Badges */}
            <div className="register-value-card">
              <div className="register-value-badge">
                <CheckCircle2 size={13} />
                <span>Enterprise Assessment Platform</span>
              </div>

              <h2 className="register-value-title">Everything you need to run secure online examinations</h2>
              <p className="register-value-desc">
                Setup takes under 2 minutes. Empower your faculty with turnkey AI proctoring, instant candidate enrollment, and automated grading.
              </p>

              <div className="register-benefits-list">
                <div className="register-benefit-item">
                  <div className="register-benefit-icon">
                    <Video size={18} />
                  </div>
                  <div className="register-benefit-text">
                    <h4>Multi-Modal AI Proctoring</h4>
                    <p>Real-time face detection, tab-switch interception, multiple-person warnings, and automated audio anomaly alerts.</p>
                  </div>
                </div>

                <div className="register-benefit-item">
                  <div className="register-benefit-icon">
                    <FileCheck size={18} />
                  </div>
                  <div className="register-benefit-text">
                    <h4>Automated Exam Keys & Credentials</h4>
                    <p>Enrolled candidates automatically receive unique Student IDs, secure passwords, and exam access keys directly via email.</p>
                  </div>
                </div>

                <div className="register-benefit-item">
                  <div className="register-benefit-icon">
                    <LockKeyhole size={18} />
                  </div>
                  <div className="register-benefit-text">
                    <h4>Bank-Grade Cloud Security</h4>
                    <p>Full SSL encryption, branch-isolated PostgreSQL storage, granular role-based permissions, and immutable audit logs.</p>
                  </div>
                </div>

                <div className="register-benefit-item">
                  <div className="register-benefit-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="register-benefit-text">
                    <h4>Live Candidate Command Center</h4>
                    <p>Observe student progress in real-time with continuous telemetry, violation counter, and instant termination controls.</p>
                  </div>
                </div>
              </div>

              {/* Trial Guarantee Banner */}
              <div className="register-trial-guarantee">
                <Sparkles size={20} className="register-trial-icon" />
                <div className="register-trial-text">
                  <h5>No Credit Card Required</h5>
                  <p>{trialDays} days of unrestricted access. Easily upgrade to a dedicated plan anytime.</p>
                </div>
              </div>
            </div>

            {/* Right Column: Registration Card */}
            <div className="register-card">
              {submittedSuccess ? (
                <div style={{ padding: '24px 16px', textAlign: 'center' }}>
                  <div style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    background: 'rgba(245, 158, 11, 0.12)',
                    color: '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                    border: '1px solid rgba(245, 158, 11, 0.25)'
                  }}>
                    <Clock size={34} />
                  </div>

                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(245, 158, 11, 0.15)',
                    color: '#d97706',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    marginBottom: '16px'
                  }}>
                    <Clock size={13} />
                    {submittedCollege?.paidPlan ? 'Payment Received · Pending Super Admin Approval' : 'Pending Super Admin Approval'}
                  </span>

                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
                    {submittedCollege?.paidPlan ? 'Payment Verified & Registration Submitted!' : 'Registration Submitted!'}
                  </h2>

                  <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.6, margin: '0 0 24px' }}>
                    Thank you for registering <strong>{submittedCollege?.collegeName}</strong>. To maintain the highest standard of security and academic integrity, every new institution account must be reviewed and approved by the Super Admin before dashboard access is granted.
                  </p>

                  {/* Summary Details Box */}
                  <div style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '16px 20px',
                    textAlign: 'left',
                    marginBottom: '24px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
                      <span style={{ color: '#64748b' }}>Institution:</span>
                      <strong style={{ color: '#0f172a' }}>{submittedCollege?.collegeName}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
                      <span style={{ color: '#64748b' }}>Administrator:</span>
                      <strong style={{ color: '#0f172a' }}>{submittedCollege?.name}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: submittedCollege?.paidPlan ? '1px solid #e2e8f0' : 'none', fontSize: '0.88rem' }}>
                      <span style={{ color: '#64748b' }}>Institutional Email:</span>
                      <strong style={{ color: '#0f172a' }}>{submittedCollege?.email}</strong>
                    </div>
                    {submittedCollege?.paidPlan && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0 0', fontSize: '0.88rem' }}>
                        <span style={{ color: '#64748b' }}>Paid License Reserved:</span>
                        <strong style={{ color: '#047857' }}>
                          {submittedCollege.paidPlan} · &#8377;{Number(submittedCollege.paidAmount || 0).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    )}
                  </div>

                  <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '12px 16px', textAlign: 'left', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <ShieldCheck size={18} style={{ color: '#2563eb', flexShrink: 0, marginTop: '2px' }} />
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#1e40af', lineHeight: 1.5 }}>
                      Once approved by the Super Admin, you will be able to log in with your institutional credentials and immediately manage exams, candidate keys, and AI proctoring sessions.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowStatusModal(true)}
                    style={{
                      background: '#0f172a',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 20px',
                      fontSize: '0.92rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      width: '100%',
                      marginBottom: '10px',
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.25)'
                    }}
                  >
                    <Clock size={16} color="#f59e0b" />
                    <span>Track Live Application Status</span>
                  </button>

                  <Link
                    to="/admin/login"
                    className="register-submit-btn"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}
                  >
                    <span>Proceed to College Sign In</span>
                    <ArrowRight size={18} />
                  </Link>
                </div>
              ) : (
                <>
                  <AuthGovernanceNotice status={platformStatus} mode="register" />

                  {/* Stepper Tabs */}
                  <div className="register-stepper" role="navigation" aria-label="Registration steps">
                    <button
                      type="button"
                      className={`register-step-item ${step === 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}
                      onClick={() => setStep(1)}
                    >
                      <div className="register-step-circle">
                        {step > 1 ? <CheckCircle2 size={18} /> : '1'}
                      </div>
                      <div className="register-step-info">
                        <span className="register-step-num">Step 1</span>
                        <span className="register-step-name">Institution Details</span>
                      </div>
                    </button>

                    <div className="register-step-connector">
                      <div
                        className="register-step-connector-fill"
                        style={{ width: step > 1 ? '100%' : '0%' }}
                      />
                    </div>

                    <button
                      type="button"
                      className={`register-step-item ${step === 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}
                      onClick={() => {
                        if (form.collegeName.trim()) setStep(2);
                      }}
                    >
                      <div className="register-step-circle">
                        {step > 2 ? <CheckCircle2 size={18} /> : '2'}
                      </div>
                      <div className="register-step-info">
                        <span className="register-step-num">Step 2</span>
                        <span className="register-step-name">Admin Account</span>
                      </div>
                    </button>

                    <div className="register-step-connector">
                      <div
                        className="register-step-connector-fill"
                        style={{ width: step > 2 ? '100%' : '0%' }}
                      />
                    </div>

                    <button
                      type="button"
                      className={`register-step-item ${step === 3 ? 'active' : ''}`}
                      onClick={() => {
                        if (form.collegeName.trim() && validateStep2()) setStep(3);
                      }}
                    >
                      <div className="register-step-circle">3</div>
                      <div className="register-step-info">
                        <span className="register-step-num">Step 3</span>
                        <span className="register-step-name">Plan &amp; Pay</span>
                      </div>
                    </button>
                  </div>

                  {/* Error Banner */}
                  {errorMessage && (
                    <div className="register-error-banner" role="alert">
                      <div className="register-error-icon-box">
                        <AlertCircle size={18} />
                      </div>
                      <div className="register-error-content">
                        <div className="register-error-title">Registration Incomplete</div>
                        <div className="register-error-desc">{errorMessage}</div>
                      </div>
                      <button
                        type="button"
                        className="register-error-close"
                        onClick={() => setErrorMessage('')}
                        title="Dismiss"
                        aria-label="Dismiss error"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}

                  {/* Registration Form */}
                  <form
                    onSubmit={
                      step === 1
                        ? handleNextStep
                        : step === 2
                        ? handleNextToPlanStep
                        : handleSubmit
                    }
                    className="register-form"
                    noValidate
                  >
                    {step === 1 ? (
                      <>
                        <div className="register-field-group">
                          <label htmlFor="reg-college-name" className="register-field-label">
                            <span>College / University Name <span className="required-star">*</span></span>
                          </label>
                          <div className="register-input-wrap">
                            <input
                              id="reg-college-name"
                              type="text"
                              className="register-input"
                              value={form.collegeName}
                              onChange={handleChange('collegeName')}
                              placeholder="e.g. Indian Institute of Technology / Harvard University"
                              required
                              autoFocus
                            />
                            <div className="register-input-icon">
                              <Building2 size={18} />
                            </div>
                          </div>
                        </div>

                        <div className="register-field-row">
                          <div className="register-field-group">
                            <label htmlFor="reg-website" className="register-field-label">
                              <span>Institutional Website</span>
                              <span className="register-field-optional">Optional</span>
                            </label>
                            <div className="register-input-wrap">
                              <input
                                id="reg-website"
                                type="url"
                                className="register-input"
                                value={form.website}
                                onChange={handleChange('website')}
                                placeholder="https://college.edu"
                              />
                              <div className="register-input-icon">
                                <Globe size={18} />
                              </div>
                            </div>
                          </div>

                          <div className="register-field-group">
                            <label htmlFor="reg-address" className="register-field-label">
                              <span>Campus Location / City</span>
                              <span className="register-field-optional">Optional</span>
                            </label>
                            <div className="register-input-wrap">
                              <input
                                id="reg-address"
                                type="text"
                                className="register-input"
                                value={form.address}
                                onChange={handleChange('address')}
                                placeholder="City, State, Country"
                              />
                              <div className="register-input-icon">
                                <MapPin size={18} />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="register-btn-row">
                          <button type="submit" className="register-btn-primary">
                            <span>Continue to Admin Setup</span>
                            <ArrowRight size={18} />
                          </button>
                        </div>
                      </>
                    ) : step === 2 ? (
                      <>
                        <div className="register-field-row">
                          <div className="register-field-group">
                            <label htmlFor="reg-admin-name" className="register-field-label">
                              <span>Administrator Name <span className="required-star">*</span></span>
                            </label>
                            <div className="register-input-wrap">
                              <input
                                id="reg-admin-name"
                                type="text"
                                className="register-input"
                                value={form.name}
                                onChange={handleChange('name')}
                                placeholder="Dr. Rajesh Kumar"
                                required
                                autoFocus
                              />
                              <div className="register-input-icon">
                                <User size={18} />
                              </div>
                            </div>
                          </div>

                          <div className="register-field-group">
                            <label htmlFor="reg-admin-phone" className="register-field-label">
                              <span>Phone Number</span>
                              <span className="register-field-optional">Optional</span>
                            </label>
                            <div className="register-input-wrap">
                              <input
                                id="reg-admin-phone"
                                type="tel"
                                className="register-input"
                                value={form.phone}
                                onChange={handleChange('phone')}
                                placeholder="+91 98765 43210"
                              />
                              <div className="register-input-icon">
                                <Phone size={18} />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="register-field-group">
                          <label htmlFor="reg-admin-email" className="register-field-label">
                            <span>Work / Institutional Email <span className="required-star">*</span></span>
                          </label>
                          <div className="register-input-wrap">
                            <input
                              id="reg-admin-email"
                              type="email"
                              className="register-input"
                              value={form.email}
                              onChange={handleChange('email')}
                              placeholder="admin@college.edu.in"
                              required
                            />
                            <div className="register-input-icon">
                              <Mail size={18} />
                            </div>
                          </div>
                        </div>

                        <div className="register-field-group">
                          <label htmlFor="reg-admin-password" className="register-field-label">
                            <span>Account Password <span className="required-star">*</span></span>
                            <span className="register-field-optional">Min. 8 characters</span>
                          </label>
                          <div className="register-input-wrap">
                            <input
                              id="reg-admin-password"
                              type={showPassword ? 'text' : 'password'}
                              className="register-input"
                              value={form.password}
                              onChange={handleChange('password')}
                              placeholder="Create a strong password"
                              required
                            />
                            <div className="register-input-icon">
                              <Lock size={18} />
                            </div>
                            <button
                              type="button"
                              className="register-input-toggle"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </div>

                          {/* Password strength visualizer */}
                          {form.password && (
                            <div className="password-meter">
                              <div className="password-meter-bars">
                                <div className={`password-meter-bar ${pwdStrength.score >= 1 ? pwdStrength.colorClass : ''}`} />
                                <div className={`password-meter-bar ${pwdStrength.score >= 2 ? pwdStrength.colorClass : ''}`} />
                                <div className={`password-meter-bar ${pwdStrength.score >= 3 ? pwdStrength.colorClass : ''}`} />
                                <div className={`password-meter-bar ${pwdStrength.score >= 4 ? pwdStrength.colorClass : ''}`} />
                              </div>
                              <div className="password-meter-label">
                                <span>Strength: {pwdStrength.label}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Terms Checkbox */}
                        <label className="register-terms-label">
                          <input
                            type="checkbox"
                            className="register-terms-checkbox"
                            checked={agreeTerms}
                            onChange={(e) => setAgreeTerms(e.target.checked)}
                          />
                          <span>
                            I agree to the <Link to="/contact" target="_blank">Terms of Service</Link> &amp;{' '}
                            <Link to="/contact" target="_blank">Privacy Policy</Link>, and acknowledge the {trialDays}-day free trial.
                          </span>
                        </label>

                        {/* Action Buttons */}
                        <div className="register-btn-row">
                          <button
                            type="button"
                            className="register-btn-back"
                            onClick={() => setStep(1)}
                            disabled={loading}
                          >
                            <ArrowLeft size={16} />
                            <span>Back</span>
                          </button>

                          <button type="submit" className="register-btn-primary">
                            <span>Select Plan &amp; Checkout</span>
                            <ArrowRight size={18} />
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {razorpayEnabled && (
                          <div className="reg-mode-tabs" role="tablist" aria-label="Onboarding Activation Option">
                            <button
                              type="button"
                              role="tab"
                              aria-selected={activationMode === 'paid'}
                              className={`reg-mode-tab ${activationMode === 'paid' ? 'active' : ''}`}
                              onClick={() => setActivationMode('paid')}
                            >
                              <Zap size={15} />
                              <span>Pay Online &amp; Submit</span>
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={activationMode === 'trial'}
                              className={`reg-mode-tab ${activationMode === 'trial' ? 'active' : ''}`}
                              onClick={() => setActivationMode('trial')}
                            >
                              <Clock size={15} />
                              <span>{trialDays}-Day Free Trial</span>
                            </button>
                          </div>
                        )}

                        {activationMode === 'paid' && razorpayEnabled ? (
                          <>
                            <div className="reg-billing-bar">
                              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0b1329' }}>
                                Choose Institutional License
                              </span>
                              <div className="reg-billing-toggle">
                                <button
                                  type="button"
                                  className={`reg-billing-pill ${billingCycle === 'monthly' ? 'active' : ''}`}
                                  onClick={() => setBillingCycle('monthly')}
                                >
                                  Monthly
                                </button>
                                <button
                                  type="button"
                                  className={`reg-billing-pill ${billingCycle === 'annually' ? 'active' : ''}`}
                                  onClick={() => setBillingCycle('annually')}
                                >
                                  <span>Annual</span>
                                  <span className="reg-save-chip">-20%</span>
                                </button>
                              </div>
                            </div>

                            <div className="reg-plan-list">
                              {['basic', 'standard', 'premium'].map((planKey) => {
                                const p = currentCyclePlans[planKey];
                                if (!p) return null;
                                const isSel = selectedPlan === planKey;
                                const totalPay = billingCycle === 'annually' ? p.annualTotal : p.price;
                                return (
                                  <button
                                    key={planKey}
                                    type="button"
                                    className={`reg-plan-card ${isSel ? 'selected' : ''}`}
                                    onClick={() => setSelectedPlan(planKey)}
                                  >
                                    <div>
                                      <div className="reg-plan-name-row">
                                        <span className="reg-plan-name">{p.name}</span>
                                        {p.popular && <span className="reg-plan-badge">Popular</span>}
                                      </div>
                                      <div className="reg-plan-quotas">
                                        {p.maxStudents ? `${p.maxStudents} Students` : 'Unlimited Students'} ·{' '}
                                        {p.maxExams ? `${p.maxExams} Exams/mo` : 'Unlimited Exams'}
                                      </div>
                                    </div>

                                    <div className="reg-plan-price-col">
                                      <div className="reg-plan-amount">&#8377;{totalPay.toLocaleString('en-IN')}</div>
                                      <div className="reg-plan-period">
                                        {billingCycle === 'annually'
                                          ? `₹${p.price.toLocaleString('en-IN')}/mo · billed yearly`
                                          : 'per 30 days'}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="reg-checkout-summary">
                              <div className="reg-checkout-row">
                                <span>Institution</span>
                                <strong style={{ color: '#0b1329' }}>{form.collegeName}</strong>
                              </div>
                              <div className="reg-checkout-row">
                                <span>Selected License</span>
                                <strong>{activePlanObj?.name} ({billingCycle})</strong>
                              </div>
                              <div className="reg-checkout-row reg-checkout-total">
                                <span>Total Payable Today</span>
                                <span>&#8377;{payableAmountInr.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div
                            style={{
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '14px',
                              padding: '16px',
                              marginBottom: '12px',
                            }}
                          >
                            <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#0b1329', marginBottom: '4px' }}>
                              {trialDays}-Day Institutional Free Pilot
                            </div>
                            <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>
                              No online payment required now. Your institutional request for{' '}
                              <strong>{form.collegeName}</strong> will be queued for Super Admin approval before dashboard access is enabled.
                            </p>
                          </div>
                        )}

                        <div className="register-btn-row">
                          <button
                            type="button"
                            className="register-btn-back"
                            onClick={() => setStep(2)}
                            disabled={loading}
                          >
                            <ArrowLeft size={16} />
                            <span>Back</span>
                          </button>

                          <button
                            type="submit"
                            className="register-btn-primary"
                            disabled={loading || platformStatus?.maintenance_mode || platformStatus?.allow_college_self_registration === false}
                          >
                            {loading ? (
                              <>
                                <Loader2 size={18} className="animate-spin" />
                                <span>
                                  {activationMode === 'paid' && razorpayEnabled
                                    ? 'Preparing Checkout...'
                                    : 'Submitting Application...'}
                                </span>
                              </>
                            ) : activationMode === 'paid' && razorpayEnabled ? (
                              <>
                                <CreditCard size={17} />
                                <span>Pay &#8377;{payableAmountInr.toLocaleString('en-IN')} &amp; Submit</span>
                              </>
                            ) : (
                              <>
                                <span>Submit Free Trial Request</span>
                                <ArrowRight size={18} />
                              </>
                            )}
                          </button>
                        </div>

                        {activationMode === 'paid' && razorpayEnabled && (
                          <div className="reg-rzp-trust">
                            <Lock size={12} />
                            <span>UPI · Cards · NetBanking · Access unlocks upon Super Admin approval</span>
                          </div>
                        )}
                      </>
                    )}
                  </form>

                  {/* Card Meta & Navigation */}
                  <div className="register-card-meta">
                    <div>
                      Already have an institutional account?{' '}
                      <Link to="/admin/login">Sign in to College Admin</Link>
                    </div>

                    <div>
                      <Link to="/student/login" className="register-meta-student-pill">
                        <GraduationCap size={15} />
                        <span>Are you a student? Take an exam via Student Portal &rarr;</span>
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* College Registration Application Status Modal */}
      <ApplicationStatusModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        initialEmail={submittedCollege?.email || form.email}
        onProceedLogin={(approvedEmail) => {
          navigate(`/admin/login?email=${encodeURIComponent(approvedEmail)}`);
        }}
      />

      {/* Sandbox Checkout Modal when live/test Razorpay API keys aren't set yet */}
      <RazorpaySandboxModal
        isOpen={Boolean(sandboxOrder)}
        order={sandboxOrder}
        institutionName={form.collegeName}
        email={form.email}
        onConfirm={async (paymentPayload) => {
          setLoading(true);
          try {
            await finalizePaidRegistration(paymentPayload);
            setSandboxOrder(null);
          } catch (err) {
            const msg = err?.response?.data?.message || err?.message || 'Verification failed';
            setErrorMessage(msg);
            toast.error(msg);
          } finally {
            setLoading(false);
          }
        }}
        onCancel={() => {
          setSandboxOrder(null);
          setLoading(false);
          toast('Payment cancelled. Account was not created.', { icon: 'ℹ️' });
        }}
      />
    </PublicLayout>
  );
}
