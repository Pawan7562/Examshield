// src/pages/student/Profile.js
import React, { useEffect, useState } from 'react';
import { studentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  User,
  Mail,
  Calendar,
  BookOpen,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Save,
  Building,
  GraduationCap,
  CheckCircle2,
  Fingerprint,
  Clock
} from 'lucide-react';
import './Profile.css';

export default function Profile() {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch (_) {
      return null;
    }
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(!profile);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfile = React.useCallback((showToast = false) => {
    if (showToast) setRefreshing(true);
    return studentAPI.getProfile()
      .then(r => {
        const studentProfile = r?.data?.profile || r?.data?.student || r?.profile || r?.student || r?.data || r;
        if (studentProfile && typeof studentProfile === 'object' && !studentProfile.success) {
          setProfile(prev => ({ ...(prev || {}), ...studentProfile }));
          if (showToast) toast.success('Candidate profile synced');
        } else if (studentProfile?.data && typeof studentProfile.data === 'object') {
          setProfile(prev => ({ ...(prev || {}), ...studentProfile.data }));
          if (showToast) toast.success('Candidate profile synced');
        }
      })
      .catch((err) => {
        console.error('Failed to load candidate profile:', err);
        if (showToast) toast.error('Unable to sync profile from server');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  useEffect(() => {
    fetchProfile(false);
  }, [fetchProfile]);

  const handlePwChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setPwLoading(true);
    try {
      await studentAPI.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      toast.success('Security password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="pf-container">
        <header className="es-page-header">
          <div style={{ flex: 1 }}>
            <div className="es-sk-bar" style={{ width: 170, height: 14, marginBottom: 14 }} />
            <div className="es-sk-bar" style={{ width: '44%', maxWidth: 340, height: 32, marginBottom: 10 }} />
            <div className="es-sk-bar" style={{ width: '58%', maxWidth: 460, height: 16 }} />
          </div>
          <div className="es-sk-bar" style={{ width: 220, height: 40, borderRadius: 10 }} />
        </header>
        <div className="pf-layout-grid">
          <div className="es-sk-bar" style={{ height: 420, borderRadius: 16 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="es-sk-bar" style={{ height: 240, borderRadius: 16 }} />
            <div className="es-sk-bar" style={{ height: 240, borderRadius: 16 }} />
          </div>
        </div>
      </div>
    );
  }

  const initial = (profile?.name || authUser?.name) ? (profile?.name || authUser?.name).charAt(0).toUpperCase() : 'S';

  return (
    <div className="pf-container">
      {/* Open Editorial Header */}
      <header className="es-page-header es-rise">
        <div>
          <div className="es-eyebrow">
            <span className="es-eyebrow-dot" />
            <span>Verified Candidate Identity</span>
          </div>
          <h1 className="es-page-title">Candidate Records &amp; Credentials</h1>
          <p className="es-page-subtitle">
            Institutional registration details, biometric verification clearance, and account access controls.
          </p>
        </div>

        <div className="es-page-actions">
          <button
            type="button"
            className="es-btn"
            onClick={() => fetchProfile(true)}
            disabled={refreshing}
          >
            <Clock size={15} />
            <span>{refreshing ? 'Syncing...' : 'Refresh Record'}</span>
          </button>
          <div className="pf-status-pill">
            <CheckCircle2 size={16} />
            <span>Active &amp; Authorized</span>
          </div>
        </div>
      </header>

      <div className="pf-layout-grid es-rise es-d1">
        {/* Left Column: Candidate ID Card */}
        <div className="pf-passport-card">
          <div className="pf-passport-header">
            <div className="pf-passport-shield">
              <Fingerprint size={14} /> Official ID Passport
            </div>
            <div className="pf-avatar-wrap">
              {initial}
              <div className="pf-avatar-verified" title="Biometrically Verified">
                <CheckCircle2 size={16} />
              </div>
            </div>
          </div>

          <div className="pf-passport-body">
            <h2 className="pf-candidate-name">{profile?.name || authUser?.name || 'Candidate'}</h2>
            <div className="pf-candidate-id">
              ID: {profile?.student_id || profile?.studentId || authUser?.studentId || authUser?.student_id || (profile?.id ? `EXM-${String(profile.id).slice(0, 8).toUpperCase()}` : 'Not assigned')}
            </div>
            <div className="pf-institution-name">
              {profile?.college_name || profile?.collegeName || authUser?.collegeName || authUser?.college_name || 'Not specified'}
            </div>

            <div className="pf-passport-list">
              <div className="pf-passport-item">
                <span>Roll / Reg No:</span>
                <span>{profile?.roll_no || profile?.rollNo || profile?.roll_number || authUser?.rollNo || authUser?.roll_no || 'Not assigned'}</span>
              </div>
              <div className="pf-passport-item">
                <span>Department:</span>
                <span>{profile?.department || authUser?.department || 'Not specified'}</span>
              </div>
              <div className="pf-passport-item">
                <span>Academic Semester:</span>
                <span>{profile?.semester ? `Semester ${profile.semester}` : 'Not specified'}</span>
              </div>
              <div className="pf-passport-item">
                <span>Graduation Batch:</span>
                <span>{profile?.batch || authUser?.batch || 'Not specified'}</span>
              </div>
            </div>

            <div className="pf-clearance-box">
              <ShieldCheck size={20} style={{ flexShrink: 0 }} />
              <div>
                <h5>Proctoring Clearance Active</h5>
                <p>Eligible for AI-proctored high-stakes online examinations with automated video and audio auditing.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Information & Security Form */}
        <div className="pf-right-column">
          {/* Institutional Information Card */}
          <div className="pf-section-card">
            <h2 className="pf-section-title">
              <GraduationCap size={18} />
              Academic &amp; Contact Profile
            </h2>
            <p className="pf-section-subtitle">
              Verified records provided during institutional onboarding.
            </p>

            <div className="pf-fields-grid">
              <div className="pf-field-item">
                <div className="pf-field-icon">
                  <User size={18} />
                </div>
                <div>
                  <div className="pf-field-label">Full Legal Name</div>
                  <div className="pf-field-val">{profile?.name || authUser?.name || 'Not specified'}</div>
                </div>
              </div>

              <div className="pf-field-item">
                <div className="pf-field-icon">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="pf-field-label">Institutional Email</div>
                  <div className="pf-field-val">{profile?.email || authUser?.email || 'Not specified'}</div>
                </div>
              </div>

              <div className="pf-field-item">
                <div className="pf-field-icon">
                  <Building size={18} />
                </div>
                <div>
                  <div className="pf-field-label">College / University</div>
                  <div className="pf-field-val">{profile?.college_name || profile?.collegeName || authUser?.collegeName || authUser?.college_name || 'Not specified'}</div>
                </div>
              </div>

              <div className="pf-field-item">
                <div className="pf-field-icon">
                  <BookOpen size={18} />
                </div>
                <div>
                  <div className="pf-field-label">Assigned Roll Number</div>
                  <div className="pf-field-val">{profile?.roll_no || profile?.rollNo || profile?.roll_number || authUser?.rollNo || authUser?.roll_no || 'Not assigned'}</div>
                </div>
              </div>

              <div className="pf-field-item">
                <div className="pf-field-icon">
                  <Calendar size={18} />
                </div>
                <div>
                  <div className="pf-field-label">Enrolled Batch</div>
                  <div className="pf-field-val">{profile?.batch || authUser?.batch || 'Not specified'}</div>
                </div>
              </div>

              <div className="pf-field-item">
                <div className="pf-field-icon">
                  <Clock size={18} />
                </div>
                <div>
                  <div className="pf-field-label">{profile?.phone ? 'Phone / Contact' : 'Registration Date'}</div>
                  <div className="pf-field-val">
                    {profile?.phone
                      ? profile.phone
                      : ((profile?.created_at || authUser?.created_at)
                        ? new Date(profile?.created_at || authUser?.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : 'Not specified')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Credentials Update */}
          <div className="pf-section-card">
            <h2 className="pf-section-title">
              <Lock size={18} />
              Account Security &amp; Access Key
            </h2>
            <p className="pf-section-subtitle">
              Update your account password to protect access to your assessments and transcripts.
            </p>

            <form onSubmit={handlePwChange}>
              <div className="pf-form-row">
                <label className="pf-input-label">Current Password</label>
                <div className="pf-input-wrapper">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    className="pf-input-field"
                    placeholder="Enter existing password"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    className="pf-input-toggle"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="pf-pwd-grid">
                <div>
                  <label className="pf-input-label">New Password</label>
                  <div className="pf-input-wrapper">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      className="pf-input-field"
                      placeholder="Minimum 6 characters"
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      className="pf-input-toggle"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="pf-input-label">Confirm New Password</label>
                  <div className="pf-input-wrapper">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      className="pf-input-field"
                      placeholder="Re-enter new password"
                      value={pwForm.confirm}
                      onChange={(e) => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      className="pf-input-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="es-btn es-btn-pri" disabled={pwLoading}>
                  <Save size={16} />
                  {pwLoading ? 'Securing Credentials...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
