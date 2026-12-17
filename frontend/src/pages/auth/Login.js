import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  X,
  CheckCircle2,
  Loader2,
  KeyRound,
  Send
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI, studentAPI } from '../../services/api';
import toast from 'react-hot-toast';
import PublicLayout from '../../components/public/PublicLayout';
import ApplicationStatusModal from '../../components/auth/ApplicationStatusModal';
import { usePlatformStatus, AuthGovernanceNotice } from '../../components/common/PlatformLockGuard';
import './Login.css';

const REMEMBER_KEY = 'examshield_saved_identifier';
const REMEMBER_ROLE_KEY = 'examshield_saved_role';

const Login = ({ role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { status: platformStatus, refreshStatus } = usePlatformStatus();

  // Determine initial role: prop role > path check > saved role > default 'admin'
  const getInitialRole = () => {
    if (role === 'student' || location.pathname.includes('/student')) return 'student';
    if (role === 'admin' || location.pathname.includes('/admin')) return 'admin';
    const savedRole = localStorage.getItem(REMEMBER_ROLE_KEY);
    return savedRole === 'student' ? 'student' : 'admin';
  };

  const [activeRole, setActiveRole] = useState(getInitialRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorVariant, setErrorVariant] = useState('error'); // 'error' | 'pending' | 'rejected'

  // College Admin Forgot Password Modal
  const [showAdminForgotModal, setShowAdminForgotModal] = useState(false);
  const [adminForgotStep, setAdminForgotStep] = useState('request'); // 'request' | 'reset'
  const [adminForgotEmail, setAdminForgotEmail] = useState('');
  const [adminResetToken, setAdminResetToken] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminShowNewPassword, setAdminShowNewPassword] = useState(false);
  const [adminShowConfirmPassword, setAdminShowConfirmPassword] = useState(false);
  const [adminForgotLoading, setAdminForgotLoading] = useState(false);
  const [adminForgotMsg, setAdminForgotMsg] = useState('');

  // Student Assistance Modal
  const [showStudentHelpModal, setShowStudentHelpModal] = useState(false);
  const [studentHelpIdentifier, setStudentHelpIdentifier] = useState('');
  const [studentHelpReason, setStudentHelpReason] = useState('Forgot account password');
  const [studentHelpNotes, setStudentHelpNotes] = useState('');
  const [studentHelpLoading, setStudentHelpLoading] = useState(false);
  const [studentHelpSuccess, setStudentHelpSuccess] = useState(null);

  // College Application Status Tracking Modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusTrackingEmail, setStatusTrackingEmail] = useState('');

  const handleAdminForgotSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = adminForgotEmail.trim();
    if (!cleanEmail) {
      toast.error('Please enter your institutional email');
      return;
    }
    try {
      setAdminForgotLoading(true);
      setAdminForgotMsg('');
      const res = await authAPI.collegeForgotPassword({ email: cleanEmail });

      const isSuccess = (res && typeof res.success === 'boolean') ? res.success : (res?.data?.success ?? true);
      const message = res?.message || res?.data?.message || 'Password reset instructions dispatched to your email.';
      const payload = res?.data || res || {};
      const token = payload.resetToken || res?.resetToken || res?.data?.resetToken;

      if (isSuccess) {
        toast.success(message);
        setAdminForgotMsg(message);
        setTimeout(() => {
          setAdminForgotStep('reset');
        }, 1200);
      } else {
        toast.error(message);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to send reset link. Please verify your email.';
      toast.error(msg);
    } finally {
      setAdminForgotLoading(false);
    }
  };

  const handleAdminResetSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = adminResetToken.trim();
    if (!cleanCode) {
      toast.error('Please enter the 6-digit verification code or token');
      return;
    }
    if (adminNewPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    if (adminNewPassword !== adminConfirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setAdminForgotLoading(true);
      const res = await authAPI.collegeResetPassword({
        email: adminForgotEmail.trim(),
        token: cleanCode,
        newPassword: adminNewPassword
      });

      const isSuccess = (res && typeof res.success === 'boolean') ? res.success : (res?.data?.success ?? false);
      const message = res?.message || res?.data?.message || 'Admin password reset successfully! You can now log in.';

      if (isSuccess) {
        toast.success(message);
        setShowAdminForgotModal(false);
        setPassword('');
        if (adminForgotEmail) setIdentifier(adminForgotEmail.trim());
        setAdminResetToken('');
        setAdminNewPassword('');
        setAdminConfirmPassword('');
        setAdminForgotMsg('');
      } else {
        toast.error(message);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to reset password. Please check your verification code.';
      toast.error(msg);
    } finally {
      setAdminForgotLoading(false);
    }
  };

  const handleStudentHelpSubmit = async (e) => {
    e.preventDefault();
    const cleanId = (studentHelpIdentifier || identifier).trim();
    if (!cleanId) {
      toast.error('Please enter your Student ID, Roll No, or registered email');
      return;
    }
    try {
      setStudentHelpLoading(true);
      const res = await studentAPI.requestPasswordAssistance({
        studentIdOrEmail: cleanId,
        reason: `${studentHelpReason}${studentHelpNotes ? ' - ' + studentHelpNotes : ''}`
      });
      if (res.data?.success) {
        setStudentHelpSuccess(res.data);
        toast.success('Password assistance request sent to your College Administration');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to submit assistance request';
      toast.error(msg);
    } finally {
      setStudentHelpLoading(false);
    }
  };

  // Update activeRole if prop changes
  useEffect(() => {
    if (role) {
      setActiveRole(role);
    }
  }, [role]);

  // Load saved credentials on mount, role switch, or email link query params
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const emailParam = searchParams.get('email') || searchParams.get('identifier') || searchParams.get('studentId');
    const examKeyParam = searchParams.get('examKey') || searchParams.get('key');
    if (examKeyParam) {
      sessionStorage.setItem('pendingExamKey', examKeyParam);
    }

    if (emailParam) {
      setIdentifier(emailParam.trim());
      setRememberMe(true);
    } else {
      const saved = localStorage.getItem(`${REMEMBER_KEY}_${activeRole}`);
      if (saved) {
        setIdentifier(saved);
        setRememberMe(true);
      } else {
        setIdentifier('');
        setRememberMe(false);
      }
    }

    if (searchParams.get('track') === 'true' || searchParams.get('status') === 'true') {
      const trackEmail = searchParams.get('email') || emailParam || '';
      if (trackEmail) setStatusTrackingEmail(trackEmail.trim());
      setShowStatusModal(true);
    }

    setErrorMessage('');
  }, [activeRole, location.search]);

  // Switch role handler
  const handleRoleChange = (newRole) => {
    if (newRole === activeRole) return;
    setActiveRole(newRole);
    setErrorMessage('');
    if (newRole === 'student' && location.pathname === '/admin/login') {
      navigate('/student/login', { replace: true });
    } else if (newRole === 'admin' && location.pathname === '/student/login') {
      navigate('/admin/login', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier || !password) {
      const msg = 'Please enter both your login identifier and password.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);

    try {
      const isStudent = activeRole === 'student';
      const pendingKey = (sessionStorage.getItem('pendingExamKey') || new URLSearchParams(location.search).get('examKey') || '').trim();
      const res = isStudent
        ? await authAPI.studentLogin({ 
            email: cleanIdentifier, 
            password,
            ...(pendingKey ? { examKey: pendingKey } : {})
          })
        : await authAPI.collegeLogin({ email: cleanIdentifier, password });

      // Save or clear rememberMe
      if (rememberMe) {
        localStorage.setItem(`${REMEMBER_KEY}_${activeRole}`, cleanIdentifier);
        localStorage.setItem(REMEMBER_ROLE_KEY, activeRole);
      } else {
        localStorage.removeItem(`${REMEMBER_KEY}_${activeRole}`);
      }

      // Check payload structure
      const payloadUser = res?.data?.user || res?.user;
      const payloadTokens = {
        accessToken: res?.data?.accessToken || res?.accessToken,
        refreshToken: res?.data?.refreshToken || res?.refreshToken,
      };

      if (!payloadTokens.accessToken) {
        throw new Error('Authentication succeeded but session token was missing. Please contact support.');
      }

      login(payloadUser, payloadTokens);

      toast.success(`Welcome back, ${payloadUser?.name || 'Administrator'}!`);
      if (isStudent && pendingKey) {
        navigate(`/student/dashboard?joinExamKey=${encodeURIComponent(pendingKey)}`);
      } else {
        navigate(isStudent ? '/student/dashboard' : '/admin/dashboard');
      }
    } catch (err) {
      console.error('Login error details:', err);
      const resCode = err?.response?.data?.code || err?.data?.code || err?.code;
      const suggestedRole = err?.response?.data?.suggestedRole || err?.data?.suggestedRole;
      const rawMsg =
        err?.response?.data?.message ||
        err?.data?.message ||
        err?.message ||
        (typeof err === 'string' ? err : 'Unable to sign in. Please verify your credentials.');

      if (resCode === 'ACCOUNT_PENDING_APPROVAL') {
        setErrorVariant('pending');
        const pendingMsg = rawMsg || 'Your registration request is pending approval by the Super Admin. You will be able to access your dashboard once approved.';
        setErrorMessage(pendingMsg);
        toast('Your institution account is pending Super Admin approval.', {
          icon: '⏳',
          duration: 6000,
        });
        setStatusTrackingEmail(cleanIdentifier);
        setShowStatusModal(true);
        return;
      }

      if (resCode === 'ACCOUNT_REJECTED') {
        setErrorVariant('rejected');
        setErrorMessage(rawMsg || 'Your institution registration request was declined.');
        toast.error('Your registration request was declined.');
        setStatusTrackingEmail(cleanIdentifier);
        setShowStatusModal(true);
        return;
      }

      setErrorVariant('error');

      // Intelligent Auto-Switching between Student & College Admin
      if (resCode === 'COLLEGE_ADMIN_ACCOUNT' || suggestedRole === 'admin') {
        setActiveRole('admin');
        if (location.pathname.includes('/student')) {
          navigate('/admin/login', { replace: true });
        }
        toast('Detected College Administrator account. Switched to College Admin tab.', {
          icon: '🏫',
          duration: 6000,
        });
        setErrorMessage('Detected College Administrator account. Please enter your administrator password to sign in.');
        return;
      }

      if (resCode === 'STUDENT_ACCOUNT' || suggestedRole === 'student') {
        setActiveRole('student');
        if (location.pathname.includes('/admin')) {
          navigate('/student/login', { replace: true });
        }
        toast('Detected Student account. Switched to Student Portal tab.', {
          icon: '🎓',
          duration: 6000,
        });
        setErrorMessage('Detected Student candidate credentials. Please enter your student password to sign in.');
        return;
      }

      if (resCode === 'SUPER_ADMIN_ACCOUNT') {
        setErrorMessage('This email is registered as a Super Administrator. Please sign in via the Super Admin portal at /super-admin/login.');
        toast.error('Please visit /super-admin/login to sign in.');
        return;
      }

      if (resCode === 'MAINTENANCE_MODE' || err?.code === 'MAINTENANCE_MODE') {
        refreshStatus();
        setErrorMessage(rawMsg || 'Platform maintenance is currently active. Only Super Administrators can sign in.');
        toast.error(rawMsg || 'Platform maintenance lock is currently active.');
        return;
      }

      let displayMsg = typeof rawMsg === 'string' ? rawMsg : 'Unable to sign in. Please verify your credentials.';
      const lowerMsg = typeof rawMsg === 'string' ? rawMsg.toLowerCase() : '';
      if (
        lowerMsg.includes('invalid') ||
        lowerMsg.includes('password') ||
        lowerMsg.includes('credential') ||
        lowerMsg.includes('not match') ||
        lowerMsg.includes('unauthorized')
      ) {
        displayMsg = isStudent
          ? 'The Student ID, Roll Number, or password does not match our records. Please verify your credentials or contact your college exam department.'
          : 'The institutional email or password does not match our records. Please verify your credentials or use the password reset link below.';
      }

      setErrorMessage(displayMsg);

      // If college account is pending approval or rejected, auto-open status tracker!
      if (resCode === 'ACCOUNT_PENDING_APPROVAL' || resCode === 'ACCOUNT_REJECTED') {
        setStatusTrackingEmail(cleanIdentifier);
        setShowStatusModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const isStudent = activeRole === 'student';

  return (
    <PublicLayout className="exam-landing-theme">
      <section className="public-shell login-page-section" aria-labelledby="login-heading">
        <div className="login-shell-centered">
          {/* Eyebrow Pill */}
          <div className="login-eyebrow-pill">
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Secure Examination &amp; Admin Access</span>
          </div>

          {/* Heading */}
          <div className="login-page-header">
            <h1 id="login-heading" className="login-page-title">
              {isStudent ? (
                <>
                  Student <span>Exam Portal</span>
                </>
              ) : (
                <>
                  Institution <span>Admin Sign In</span>
                </>
              )}
            </h1>
            <p className="login-page-subtitle">
              {isStudent
                ? 'Sign in with your Student ID or institutional email to access scheduled proctored exams.'
                : 'Access your college administrative console to orchestrate exams, monitor live candidates, and review AI proctoring logs.'}
            </p>
          </div>

          {/* Main Card */}
          <div className="login-card">
            {/* Role Tabs */}
            <div className="login-role-tabs" role="tablist" aria-label="Sign in role options">
              <button
                type="button"
                role="tab"
                aria-selected={!isStudent}
                className={`login-role-tab ${!isStudent ? 'active admin-active' : ''}`}
                onClick={() => handleRoleChange('admin')}
              >
                <Building2 size={16} aria-hidden="true" />
                <span>College Admin</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={isStudent}
                className={`login-role-tab ${isStudent ? 'active student-active' : ''}`}
                onClick={() => handleRoleChange('student')}
              >
                <GraduationCap size={16} aria-hidden="true" />
                <span>Student Portal</span>
              </button>
            </div>

            {/* Governance Maintenance Lock Notice */}
            <AuthGovernanceNotice status={platformStatus} mode="login" />

            {/* Error / Pending Approval Banner */}
            {errorMessage && (
              <div
                className="login-error-banner"
                role="alert"
                style={
                  errorVariant === 'pending'
                    ? {
                        background: '#fffbeb',
                        borderColor: '#fde68a',
                        borderLeft: '4px solid #f59e0b',
                        color: '#92400e',
                      }
                    : undefined
                }
              >
                <div
                  className="login-error-icon-box"
                  style={
                    errorVariant === 'pending'
                      ? { background: '#fef3c7', color: '#d97706' }
                      : undefined
                  }
                >
                  <AlertCircle size={18} />
                </div>
                <div className="login-error-content">
                  <div
                    className="login-error-title"
                    style={errorVariant === 'pending' ? { color: '#92400e' } : undefined}
                  >
                    {errorVariant === 'pending'
                      ? 'Pending Super Admin Approval'
                      : errorVariant === 'rejected'
                      ? 'Registration Request Declined'
                      : isStudent
                      ? 'Candidate Authentication Failed'
                      : 'Authentication Failed'}
                  </div>
                  <div
                    className="login-error-desc"
                    style={errorVariant === 'pending' ? { color: '#78350f' } : undefined}
                  >
                    {errorMessage}
                    {errorVariant === 'pending' && !isStudent && (
                      <div style={{ marginTop: '8px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (identifier) setStatusTrackingEmail(identifier.trim());
                            setShowStatusModal(true);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            color: '#b45309',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            textDecoration: 'underline',
                            cursor: 'pointer',
                          }}
                        >
                          Track Application Approval Status →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="login-error-close"
                  onClick={() => {
                    setErrorMessage('');
                    setErrorVariant('error');
                  }}
                  title="Dismiss error"
                  aria-label="Dismiss"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {/* Exam Invitation Alert Banner */}
            {isStudent && (new URLSearchParams(location.search).get('examKey') || sessionStorage.getItem('pendingExamKey')) && (
              <div style={{
                background: '#eff6ff',
                border: '1.5px solid #bfdbfe',
                borderRadius: '12px',
                padding: '12px 16px',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.08)'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#dbeafe',
                  color: '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <KeyRound size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1e3a8a', marginBottom: '2px' }}>
                    Scheduled Examination Access
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#1e40af', lineHeight: 1.5 }}>
                    Exam Key: <code style={{ background: '#dbeafe', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.5px' }}>{new URLSearchParams(location.search).get('examKey') || sessionStorage.getItem('pendingExamKey')}</code>. You can sign in using your account password or this Exam Key.
                  </div>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="login-form" noValidate>
              <div className="login-field-group">
                <label htmlFor="login-identifier" className="login-field-label">
                  {isStudent ? 'Student ID / Roll No / Email' : 'Institutional Work Email'}
                </label>

                <div className="login-input-wrap">
                  <input
                    id="login-identifier"
                    type={isStudent ? 'text' : 'email'}
                    className="login-input"
                    placeholder={
                      isStudent
                        ? 'e.g. ES-2026-431532, 24205200, or student@mail.edu'
                        : 'admin@university.edu'
                    }
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    autoFocus
                    autoComplete={isStudent ? 'username' : 'email'}
                    required
                  />
                  <span className="login-input-icon" aria-hidden="true">
                    {isStudent ? <GraduationCap size={18} /> : <Mail size={18} />}
                  </span>
                </div>
                <span className="login-field-helper">
                  {isStudent
                    ? 'Accepted: Nexify Examina Student ID, University Roll Number, or registered email.'
                    : 'Enter the registered administrator email for your college.'}
                </span>
              </div>

              <div className="login-field-group">
                <div className="login-label-row">
                  <label htmlFor="login-password" className="login-field-label">
                    Password
                  </label>

                  {isStudent ? (
                    <button
                      type="button"
                      id="student-assistance-button"
                      onClick={() => {
                        setStudentHelpIdentifier(identifier);
                        setStudentHelpSuccess(null);
                        setShowStudentHelpModal(true);
                      }}
                      className="login-forgot-link"
                      title="Request assistance from College Administration"
                    >
                      Need Login Help?
                    </button>
                  ) : (
                    <button
                      type="button"
                      id="admin-forgot-password-button"
                      onClick={() => {
                        setAdminForgotEmail(identifier && identifier.includes('@') ? identifier : '');
                        setAdminForgotStep('request');
                        setAdminForgotMsg('');
                        setShowAdminForgotModal(true);
                      }}
                      className="login-forgot-link"
                      title="Reset your administrator password"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>

                <div className="login-input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input"
                    placeholder="Enter your secret account password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    autoComplete="current-password"
                    required
                  />
                  <span className="login-input-icon" aria-hidden="true">
                    <Lock size={18} />
                  </span>
                  <button
                    type="button"
                    className="login-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="login-options-row">
                <label className="login-checkbox-label">
                  <input
                    type="checkbox"
                    className="login-checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember my {isStudent ? 'Student ID' : 'email'}</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="login-submit-button"
                id="login-submit-button"
              >
                {loading ? (
                  <>
                    <Loader2 className="login-spin" size={19} />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In as {isStudent ? 'Student' : 'College Admin'}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {/* Trust Footer */}
            <div className="login-card-trust">
              <div className="login-card-trust-item">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Anti-Cheating Kiosk Active</span>
              </div>
              <div className="login-card-trust-item">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>ISO 27001 Certified</span>
              </div>
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="login-meta-nav">
            {!isStudent && (
              <>
                <p className="login-meta-text">
                  Looking to deploy Nexify Examina for your institution?{' '}
                  <Link to="/admin/register">Register your college (14-day free trial)</Link>
                </p>
                <p className="login-meta-text" style={{ marginTop: '8px' }}>
                  Submitted a registration request?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setStatusTrackingEmail(identifier.trim());
                      setShowStatusModal(true);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#10b981',
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: 0,
                      textDecoration: 'underline',
                      fontSize: 'inherit',
                      fontFamily: 'inherit'
                    }}
                  >
                    Track Application Status &rarr;
                  </button>
                </p>
              </>
            )}

            {isStudent && (
              <p className="login-meta-text">
                First time taking an exam? Your credentials were emailed by your college examination controller.
              </p>
            )}

            <div className="login-quick-links">
              <Link to="/">← Back to Homepage</Link>
              <span className="login-dot">•</span>
              <Link to="/super-admin/login">Super Admin Console</Link>
              <span className="login-dot">•</span>
              <Link to="/contact">Need Support?</Link>
            </div>
          </div>
        </div>
      </section>

      {/* College Admin Password Reset Modal */}
      {showAdminForgotModal && (
        <div className="login-modal-overlay" onClick={() => setShowAdminForgotModal(false)}>
          <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="login-modal-header">
              <div className="login-modal-title">
                <Building2 size={20} color="#1d4ed8" />
                <span>College Admin Password Reset</span>
              </div>
              <button
                type="button"
                className="login-modal-close"
                onClick={() => setShowAdminForgotModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="login-modal-body">
              <div className="login-modal-tabs">
                <button
                  type="button"
                  className={`login-modal-tab ${adminForgotStep === 'request' ? 'active' : ''}`}
                  onClick={() => setAdminForgotStep('request')}
                >
                  1. Request Code
                </button>
                <button
                  type="button"
                  className={`login-modal-tab ${adminForgotStep === 'reset' ? 'active' : ''}`}
                  onClick={() => setAdminForgotStep('reset')}
                >
                  2. Enter 6-Digit Code
                </button>
              </div>

              {adminForgotStep === 'request' ? (
                <form onSubmit={handleAdminForgotSubmit}>
                  <p style={{ fontSize: '0.86rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 16px' }}>
                    Enter your registered college administrator email. We will generate a 6-digit verification code and a secure 1-click link to restore your institutional access.
                  </p>

                  <div className="login-field-group" style={{ marginBottom: '16px' }}>
                    <label className="login-field-label">Institutional Email</label>
                    <div className="login-input-wrap">
                      <input
                        type="email"
                        className="login-input"
                        placeholder="admin@college.edu"
                        value={adminForgotEmail}
                        onChange={(e) => setAdminForgotEmail(e.target.value)}
                        required
                        autoFocus
                      />
                      <span className="login-input-icon">
                        <Mail size={18} />
                      </span>
                    </div>
                  </div>

                  {adminForgotMsg && (
                    <div style={{
                      padding: '12px 14px',
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      borderRadius: '8px',
                      fontSize: '0.84rem',
                      color: '#065f46',
                      marginBottom: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <CheckCircle2 size={16} color="#059669" />
                      <span>{adminForgotMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={adminForgotLoading}
                    className="login-submit-button"
                    style={{ width: '100%', marginBottom: '10px' }}
                  >
                    {adminForgotLoading ? 'Sending Verification Code...' : 'Send Password Reset Code'}
                  </button>

                  <div style={{ textAlign: 'center', marginTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setAdminForgotStep('reset')}
                      style={{ background: 'none', border: 'none', color: '#1d4ed8', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Already have a 6-digit code? Enter code →
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleAdminResetSubmit}>
                  <p style={{ fontSize: '0.86rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 16px' }}>
                    Enter the 6-digit verification code sent to <strong>{adminForgotEmail || 'your email'}</strong>, then set your new password.
                  </p>

                  <div className="login-field-group" style={{ marginBottom: '14px' }}>
                    <label className="login-field-label">6-Digit Verification Code</label>
                    <div className="login-input-wrap">
                      <input
                        type="text"
                        className="login-input"
                        placeholder="e.g. 582914"
                        value={adminResetToken}
                        maxLength={64}
                        onChange={(e) => {
                          let val = e.target.value.trim();
                          if (val.includes('token=')) {
                            const match = val.match(/[?&]token=([^&#]+)/);
                            if (match && match[1]) val = decodeURIComponent(match[1]);
                          }
                          setAdminResetToken(val);
                        }}
                        required
                        autoFocus
                        style={{ letterSpacing: '4px', fontSize: '1.2rem', fontWeight: 700, fontFamily: 'monospace' }}
                      />
                      <span className="login-input-icon">
                        <KeyRound size={18} />
                      </span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '4px' }}>
                      💡 Check your inbox &amp; spam folder for the 6-digit code. Valid for 15 minutes.
                    </div>
                  </div>

                  <div className="login-field-group" style={{ marginBottom: '12px' }}>
                    <label className="login-field-label">New Password (min 8 characters)</label>
                    <div className="login-input-wrap">
                      <input
                        type={adminShowNewPassword ? 'text' : 'password'}
                        className="login-input"
                        placeholder="Enter new administrator password"
                        value={adminNewPassword}
                        onChange={(e) => setAdminNewPassword(e.target.value)}
                        required
                        minLength={8}
                      />
                      <span className="login-input-icon">
                        <Lock size={18} />
                      </span>
                      <button
                        type="button"
                        className="login-toggle-btn"
                        onClick={() => setAdminShowNewPassword((p) => !p)}
                        tabIndex={-1}
                        aria-label={adminShowNewPassword ? 'Hide password' : 'Show password'}
                      >
                        {adminShowNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="login-field-group" style={{ marginBottom: '18px' }}>
                    <label className="login-field-label">Confirm New Password</label>
                    <div className="login-input-wrap">
                      <input
                        type={adminShowConfirmPassword ? 'text' : 'password'}
                        className="login-input"
                        placeholder="Re-enter new administrator password"
                        value={adminConfirmPassword}
                        onChange={(e) => setAdminConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                      />
                      <span className="login-input-icon">
                        <Lock size={18} />
                      </span>
                      <button
                        type="button"
                        className="login-toggle-btn"
                        onClick={() => setAdminShowConfirmPassword((p) => !p)}
                        tabIndex={-1}
                        aria-label={adminShowConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {adminShowConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={adminForgotLoading}
                    className="login-submit-button"
                    style={{ width: '100%', marginBottom: '10px' }}
                  >
                    {adminForgotLoading ? 'Updating Password...' : 'Save New Password & Log In'}
                  </button>

                  <div style={{ textAlign: 'center', marginTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setAdminForgotStep('request')}
                      style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.84rem', cursor: 'pointer' }}
                    >
                      ← Back to Email Request
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Assistance Request Modal */}
      {showStudentHelpModal && (
        <div className="login-modal-overlay" onClick={() => setShowStudentHelpModal(false)}>
          <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="login-modal-header">
              <div className="login-modal-title">
                <GraduationCap size={22} color="#1d4ed8" />
                <span>Student Login &amp; Password Assistance</span>
              </div>
              <button
                type="button"
                className="login-modal-close"
                onClick={() => setShowStudentHelpModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="login-modal-body">
              {studentHelpSuccess ? (
                <div style={{ textAlign: 'center', padding: '12px 6px' }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: '#ecfdf5',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px'
                  }}>
                    <CheckCircle2 size={34} />
                  </div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>
                    Assistance Request Logged
                  </h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 20px' }}>
                    {studentHelpSuccess.message || 'Your College Administration has received your password reset assistance request. They can securely reset your credentials and dispatch new login details to your official email.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowStudentHelpModal(false);
                      setStudentHelpSuccess(null);
                    }}
                    className="login-submit-button"
                    style={{ width: '100%' }}
                  >
                    Got It, Return to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleStudentHelpSubmit}>
                  <div style={{
                    padding: '12px 14px',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '10px',
                    fontSize: '0.84rem',
                    color: '#1e40af',
                    lineHeight: 1.5,
                    marginBottom: '18px'
                  }}>
                    🛡️ <strong>Exam Integrity Policy:</strong> Student password resets are centrally managed by your college examination controller to prevent unauthorized exam access. Request assistance below if you are locked out.
                  </div>

                  <div className="login-field-group" style={{ marginBottom: '14px' }}>
                    <label className="login-field-label">Student ID, University Roll No, or Email *</label>
                    <div className="login-input-wrap">
                      <input
                        type="text"
                        className="login-input"
                        placeholder="e.g. ES-2026-431532, 24205200, or student@mail.edu"
                        value={studentHelpIdentifier}
                        onChange={(e) => setStudentHelpIdentifier(e.target.value)}
                        required
                        autoFocus
                      />
                      <span className="login-input-icon">
                        <GraduationCap size={18} />
                      </span>
                    </div>
                  </div>

                  <div className="login-field-group" style={{ marginBottom: '14px' }}>
                    <label className="login-field-label">Reason for Assistance</label>
                    <select
                      className="login-input"
                      style={{ paddingLeft: '14px', paddingRight: '14px' }}
                      value={studentHelpReason}
                      onChange={(e) => setStudentHelpReason(e.target.value)}
                    >
                      <option value="Forgot account password">Forgot account password</option>
                      <option value="Device changed or locked out">Device changed or locked out</option>
                      <option value="Never received initial credentials">Never received initial credentials</option>
                      <option value="Suspected unauthorized account access">Suspected unauthorized account access</option>
                      <option value="Other login assistance">Other login issue</option>
                    </select>
                  </div>

                  <div className="login-field-group" style={{ marginBottom: '20px' }}>
                    <label className="login-field-label">Additional Note / Phone (Optional)</label>
                    <input
                      type="text"
                      className="login-input"
                      style={{ paddingLeft: '14px' }}
                      placeholder="e.g. Phone number or urgent exam scheduled today"
                      value={studentHelpNotes}
                      onChange={(e) => setStudentHelpNotes(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={studentHelpLoading}
                    className="login-submit-button"
                    style={{ width: '100%', marginBottom: '10px' }}
                  >
                    {studentHelpLoading ? (
                      <>
                        <Loader2 className="login-spin" size={18} />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        <span>Submit Request to College Admin</span>
                      </>
                    )}
                  </button>

                  <div style={{ textAlign: 'center', marginTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setShowStudentHelpModal(false)}
                      style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.84rem', cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* College Registration Application Status Modal */}
      <ApplicationStatusModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        initialEmail={statusTrackingEmail}
        onProceedLogin={(approvedEmail) => {
          setActiveRole('admin');
          setIdentifier(approvedEmail);
          setShowStatusModal(false);
          toast.success('Your account is approved! Enter your password to sign in.');
        }}
      />
    </PublicLayout>
  );
};

export default Login;
