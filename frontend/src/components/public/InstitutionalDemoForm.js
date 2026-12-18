import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2, ShieldCheck, Building2, User, Mail, Phone, Users, AlertCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function InstitutionalDemoForm({
  sourcePage = '/',
  title = 'Request Institutional Demo & Proposal',
  subtitle = 'Get a live personalized walkthrough and 14-day campus pilot trial.'
}) {
  const [formData, setFormData] = useState({
    institution_name: '',
    institution_type: 'College',
    contact_person: '',
    email: '',
    phone: '',
    student_count: '500 - 2,000 Students',
    exam_frequency: 'Semester & Internal Exams',
    requirements: ''
  });

  const [consentChecked, setConsentChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.institution_name.trim() || !formData.contact_person.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMsg('Please fill in all required fields (Institution name, your name, email, and phone).');
      return;
    }

    if (!consentChecked) {
      setErrorMsg('Please confirm consent to our Privacy Policy and Data Usage Notice before submitting.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        source_page: sourcePage,
        consent_accepted: true
      };

      const res = await axios.post('/api/public/enquiries', payload);
      if (res.data?.success) {
        setSubmitted(true);
        toast.success('Inquiry submitted! Our academic specialist will contact you.');
      } else {
        throw new Error(res.data?.message || 'Failed to submit inquiry');
      }
    } catch (err) {
      console.error('Demo inquiry submission error:', err);
      const msg = err.response?.data?.message || err.message || 'Unable to submit enquiry. Please try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="es-demo-form-card submitted-state">
        <div className="es-demo-submitted-icon">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="es-demo-submitted-title">Demo Request Confirmed</h3>
        <p className="es-demo-submitted-desc">
          Thank you, <strong>{formData.contact_person}</strong>. Your request for{' '}
          <strong>{formData.institution_name}</strong> has been logged. An examination specialist will contact you at{' '}
          <strong>{formData.email}</strong> within 24 hours.
        </p>
        <div className="es-demo-submitted-pill">
          <ShieldCheck size={15} />
          <span>14-day campus pilot priority queued</span>
        </div>
      </div>
    );
  }

  return (
    <div className="es-demo-form-card">
      <div className="es-demo-form-header">
        <div className="es-demo-form-pill">
          <ShieldCheck size={13} />
          <span>Institution Demo &amp; Proposal</span>
        </div>
        <h3 className="es-demo-form-title">{title}</h3>
        <p className="es-demo-form-subtitle">{subtitle}</p>
      </div>

      {errorMsg && (
        <div className="es-demo-form-error" role="alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="es-demo-form-body">
        <div className="es-demo-form-grid">
          <div className="es-demo-field">
            <label htmlFor="demo-inst-name">Institution Name *</label>
            <div className="es-demo-input-wrap">
              <Building2 size={15} className="es-demo-field-icon" aria-hidden="true" />
              <input
                id="demo-inst-name"
                type="text"
                name="institution_name"
                value={formData.institution_name}
                onChange={handleChange}
                placeholder="e.g. Apex Institute of Engineering"
                required
                className="es-demo-input has-icon"
              />
            </div>
          </div>

          <div className="es-demo-field">
            <label htmlFor="demo-inst-type">Institution Type *</label>
            <select
              id="demo-inst-type"
              name="institution_type"
              value={formData.institution_type}
              onChange={handleChange}
              className="es-demo-input"
            >
              <option value="College">Engineering / Degree College</option>
              <option value="University">State / Deemed / Private University</option>
              <option value="School">K-12 School (CBSE / ICSE / State)</option>
              <option value="Coaching Institute">Coaching Institute (JEE/NEET/Competitive)</option>
              <option value="Certification Board">Examination / Certification Board</option>
              <option value="Corporate">Corporate / Recruitment Academy</option>
            </select>
          </div>
        </div>

        <div className="es-demo-form-grid">
          <div className="es-demo-field">
            <label htmlFor="demo-contact-person">Your Name &amp; Designation *</label>
            <div className="es-demo-input-wrap">
              <User size={15} className="es-demo-field-icon" aria-hidden="true" />
              <input
                id="demo-contact-person"
                type="text"
                name="contact_person"
                value={formData.contact_person}
                onChange={handleChange}
                placeholder="Dr. Rajesh Sharma, Exam Controller"
                required
                className="es-demo-input has-icon"
              />
            </div>
          </div>

          <div className="es-demo-field">
            <label htmlFor="demo-email">Official Email *</label>
            <div className="es-demo-input-wrap">
              <Mail size={15} className="es-demo-field-icon" aria-hidden="true" />
              <input
                id="demo-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="dean.exams@college.edu.in"
                required
                className="es-demo-input has-icon"
              />
            </div>
          </div>
        </div>

        <div className="es-demo-form-grid">
          <div className="es-demo-field">
            <label htmlFor="demo-phone">Direct Phone / WhatsApp *</label>
            <div className="es-demo-input-wrap">
              <Phone size={15} className="es-demo-field-icon" aria-hidden="true" />
              <input
                id="demo-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                required
                className="es-demo-input has-icon"
              />
            </div>
          </div>

          <div className="es-demo-field">
            <label htmlFor="demo-student-count">Student Cohort Size</label>
            <div className="es-demo-input-wrap">
              <Users size={15} className="es-demo-field-icon" aria-hidden="true" />
              <select
                id="demo-student-count"
                name="student_count"
                value={formData.student_count}
                onChange={handleChange}
                className="es-demo-input has-icon"
              >
                <option value="Under 200 Students">Under 200 Students</option>
                <option value="200 - 500 Students">200 - 500 Students</option>
                <option value="500 - 2,000 Students">500 - 2,000 Students</option>
                <option value="2,000 - 10,000 Students">2,000 - 10,000 Students</option>
                <option value="10,000+ Students">10,000+ Students (University Scale)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="es-demo-field">
          <label htmlFor="demo-requirements">Examination Requirements (Optional)</label>
          <textarea
            id="demo-requirements"
            name="requirements"
            value={formData.requirements}
            onChange={handleChange}
            rows={2}
            placeholder="e.g. Semester exams, campus placement coding tests, AI proctoring"
            className="es-demo-input"
          />
        </div>

        {/* Explicit Unchecked Affirmative Consent (E-Commerce Rules 2020 & DPDP Readiness) */}
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '9px',
            margin: '4px 0 14px',
            fontSize: '0.78rem',
            lineHeight: 1.5,
            color: '#475569',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => {
              setConsentChecked(e.target.checked);
              if (errorMsg) setErrorMsg('');
            }}
            required
            style={{ marginTop: '3px', width: '15px', height: '15px', accentColor: '#1d4ed8', flexShrink: 0 }}
          />
          <span>
            I agree to Nexify Forge processing my contact details strictly to respond to this demo enquiry, per the{' '}
            <Link to="/privacy" style={{ color: '#1d4ed8', fontWeight: 600 }}>Privacy Policy</Link>,{' '}
            <Link to="/data-notice" style={{ color: '#1d4ed8', fontWeight: 600 }}>Data Usage Notice</Link>, and{' '}
            <Link to="/terms" style={{ color: '#1d4ed8', fontWeight: 600 }}>Terms</Link>.
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="es-btn es-btn-primary es-btn-full es-btn-lg"
        >
          <span>{loading ? 'Submitting Request...' : 'Request Live Demo & Campus Pilot'}</span>
          {!loading && <Send size={15} aria-hidden="true" />}
        </button>

        <p className="es-demo-form-note">
          No client software installation required · Direct onboarding support from Mohali HQ
        </p>
      </form>
    </div>
  );
}
