// src/pages/student/Dashboard.js — Executive Candidate Examination Cockpit (v6 Admin Parity)
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studentAPI } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';
import { formatIST, isExamStartable, isExamEnded } from '../../utils/timezone';
import toast from 'react-hot-toast';
import {
  BookOpen,
  Trophy,
  TrendingUp,
  Calendar,
  Clock,
  Target,
  Award,
  Activity,
  ArrowRight,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Camera,
  Mic,
  Wifi,
  Monitor,
  Play,
  Copy,
  KeyRound,
  FileCheck,
  UserCheck,
  Sliders
} from 'lucide-react';
import './Dashboard.css';

function AnimatedNumber({ value, suffix = '', duration = 680 }) {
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
      {display}
      {suffix}
    </>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickExamKey, setQuickExamKey] = useState(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      return (searchParams.get('joinExamKey') || sessionStorage.getItem('pendingExamKey') || '').trim().toUpperCase();
    } catch (_) {
      return '';
    }
  });
  const [joiningKey, setJoiningKey] = useState(false);
  const [hwStatus, setHwStatus] = useState({
    camera: 'Checking...',
    mic: 'Checking...',
    fullscreen: 'Checking...',
    network: typeof navigator !== 'undefined' && navigator.onLine ? 'Online' : 'Offline',
    allReady: true,
    readinessScore: 100
  });

  // Detect real browser capabilities for Pre-Flight Readiness
  useEffect(() => {
    let active = true;
    const detectReadiness = async () => {
      const fullscreenOk = typeof document !== 'undefined' && Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
      const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
      const rtt = typeof navigator !== 'undefined' && navigator.connection?.rtt ? navigator.connection.rtt : null;
      let camStatus = 'Unavailable';
      let micStatus = 'Unavailable';

      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.enumerateDevices) {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const hasCam = devices.some(d => d.kind === 'videoinput');
          const hasMic = devices.some(d => d.kind === 'audioinput');
          camStatus = hasCam ? 'Device Ready' : 'Not Detected';
          micStatus = hasMic ? 'Device Ready' : 'Not Detected';

          if (navigator.permissions?.query) {
            try {
              const camPerm = await navigator.permissions.query({ name: 'camera' });
              if (camPerm.state === 'granted' && hasCam) camStatus = 'Permitted';
              else if (camPerm.state === 'denied') camStatus = 'Blocked';
            } catch (_) {}
            try {
              const micPerm = await navigator.permissions.query({ name: 'microphone' });
              if (micPerm.state === 'granted' && hasMic) micStatus = 'Permitted';
              else if (micPerm.state === 'denied') micStatus = 'Blocked';
            } catch (_) {}
          }
        } catch (_) {
          camStatus = 'Needs Check';
          micStatus = 'Needs Check';
        }
      }

      if (active) {
        const netLabel = isOnline ? (rtt ? `Online (${rtt}ms)` : 'Online') : 'Offline';
        let checksPassed = 0;
        if (camStatus !== 'Blocked' && camStatus !== 'Not Detected' && camStatus !== 'Unavailable') checksPassed += 1;
        if (micStatus !== 'Blocked' && micStatus !== 'Not Detected' && micStatus !== 'Unavailable') checksPassed += 1;
        if (fullscreenOk) checksPassed += 1;
        if (isOnline) checksPassed += 1;

        setHwStatus({
          camera: camStatus,
          mic: micStatus,
          fullscreen: fullscreenOk ? 'Supported' : 'Restricted',
          network: netLabel,
          allReady: isOnline && fullscreenOk && camStatus !== 'Blocked' && micStatus !== 'Blocked',
          readinessScore: Math.round((checksPassed / 4) * 100)
        });
      }
    };

    detectReadiness();
    window.addEventListener('online', detectReadiness);
    window.addEventListener('offline', detectReadiness);
    return () => {
      active = false;
      window.removeEventListener('online', detectReadiness);
      window.removeEventListener('offline', detectReadiness);
    };
  }, []);

  // Clear pending exam key once loaded
  useEffect(() => {
    try {
      sessionStorage.removeItem('pendingExamKey');
    } catch (_) {}
  }, []);

  // Fetch candidate exams and results
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [examsRes, resultsRes] = await Promise.all([
          studentAPI.getExams().catch(() => ({ data: { exams: [] } })),
          studentAPI.getResults().catch(() => ({ data: { results: [] } }))
        ]);

        if (isMounted) {
          setExams(examsRes.data?.exams || []);
          setResults(resultsRes.data?.results || []);
        }
      } catch (error) {
        console.error('Failed to load candidate metrics:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => { isMounted = false; };
  }, []);

  // Filter exams that are active or scheduled in the future
  const upcomingExams = useMemo(() => {
    return exams.filter(e => {
      const isEnded = isExamEnded(e);
      if (isEnded) return false;
      const isSubmitted = e.session_status === 'submitted' || e.session_status === 'terminated';
      if (isSubmitted) return false;
      return e.status === 'published' || e.status === 'active' || (!isEnded && !!e.date_time);
    });
  }, [exams]);

  // Check for any currently live / immediately startable exam
  const liveExam = useMemo(() => {
    return upcomingExams.find(exam => isExamStartable(exam) && !isExamEnded(exam));
  }, [upcomingExams]);

  // Statistics calculation
  const totalExams = exams.length;
  const completedExams = results.length;
  const averageScore = useMemo(() => {
    if (!results.length) return 0;
    const sum = results.reduce((acc, r) => acc + (Number(r.percentage) || 0), 0);
    return Math.round(sum / results.length);
  }, [results]);

  const passRate = useMemo(() => {
    if (!results.length) return 0;
    const passed = results.filter(r => r.status === 'pass' || (Number(r.percentage) >= 40)).length;
    return Math.round((passed / results.length) * 100);
  }, [results]);

  const completionRatio = useMemo(() => {
    if (!totalExams) return completedExams > 0 ? 100 : 0;
    return Math.min(100, Math.round((completedExams / totalExams) * 100));
  }, [totalExams, completedExams]);

  const isStartable = (exam) => isExamStartable(exam);

  // Quick Key Join handler
  const handleQuickJoin = (e) => {
    e.preventDefault();
    const key = quickExamKey.trim().toUpperCase();
    if (!key) {
      toast.error('Please enter an exam key to launch');
      return;
    }
    setJoiningKey(true);

    const matched = exams.find(ex =>
      (ex.exam_code && ex.exam_code.toUpperCase() === key) ||
      (ex.exam_key && ex.exam_key.toUpperCase() === key)
    );

    if (matched) {
      if (isExamEnded(matched)) {
        toast.error(`The scheduled time for "${matched.title || matched.name}" has expired. Entry is closed.`);
        setJoiningKey(false);
        return;
      }
      toast.success(`Exam identified: "${matched.title || matched.name}"`);
      navigate(`/student/exams/${matched.id}`);
    } else {
      toast.error(`Exam key "${key}" not found in your assigned tests.`);
    }
    setJoiningKey(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied key "${text}" to clipboard`);
  };

  if (loading) {
    return (
      <div className="sd-container">
        <div className="es-page-header">
          <div style={{ flex: 1 }}>
            <div className="es-sk-bar" style={{ width: 180, height: 14, marginBottom: 14 }} />
            <div className="es-sk-bar" style={{ width: '48%', maxWidth: 340, height: 32, marginBottom: 10 }} />
            <div className="es-sk-bar" style={{ width: '62%', maxWidth: 460, height: 16 }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="es-sk-bar" style={{ width: 120, height: 40, borderRadius: 10 }} />
            <div className="es-sk-bar" style={{ width: 148, height: 40, borderRadius: 10 }} />
          </div>
        </div>
        <div className="sd-stats-grid" style={{ padding: 20, gap: 18 }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="es-sk-bar" style={{ height: 96, borderRadius: 12 }} />
          ))}
        </div>
        <div className="sd-main-grid">
          <div className="es-sk-bar" style={{ height: 320, borderRadius: 14 }} />
          <div className="es-sk-bar" style={{ height: 320, borderRadius: 14 }} />
        </div>
      </div>
    );
  }

  const currentDateFormatted = formatIST(new Date(), 'longDate');
  const firstName = user?.name ? user.name.split(' ')[0] : 'Candidate';
  const rollLabel = user?.rollNo || user?.roll_no || user?.roll_number || user?.student_id || user?.studentId || 'EXM-STD';
  const collegeLabel = user?.college_name || user?.collegeName || 'Institutional Assessment Center';

  return (
    <div className="sd-container">
      {/* ═══════════════════════════════════════════════════════════
          1. OPEN EDITORIAL COMMAND HEADER (Admin v6 Parity)
          ═══════════════════════════════════════════════════════════ */}
      <header className="es-page-header es-rise">
        <div className="sd-header-main">
          <div className="es-eyebrow">
            <span className="es-eyebrow-dot" />
            <span>Candidate Command Center</span>
          </div>
          <h1 className="es-page-title">
            Welcome back, {firstName}
          </h1>
          <div className="sd-hero-meta-row">
            <span className="sd-hero-chip sd-hero-chip-verified">
              <ShieldCheck size={14} /> Verified Candidate
            </span>
            <span className="sd-hero-chip sd-hero-chip-id">
              ID: {rollLabel}
            </span>
            <span className="sd-hero-chip">
              <BookOpen size={14} /> {collegeLabel}
            </span>
            <span className="sd-hero-chip">
              <Calendar size={14} /> {currentDateFormatted}
            </span>
          </div>
        </div>

        <div className="es-page-actions">
          <button
            onClick={() => navigate('/student/results')}
            className="es-btn"
          >
            <Trophy size={16} />
            <span>Transcripts</span>
          </button>
          <button
            onClick={() => navigate('/student/exams')}
            className="es-btn es-btn-pri"
          >
            <BookOpen size={16} />
            <span>My Assessments</span>
          </button>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          2. LIVE ASSESSMENT ALERT (IF APPLICABLE)
          ═══════════════════════════════════════════════════════════ */}
      {liveExam && (
        <section className="sd-live-alert-card es-rise es-d1">
          <div className="sd-live-alert-content">
            <span className="sd-live-badge-pulse">
              <span className="sd-live-dot" /> Live Exam
            </span>
            <div className="sd-live-text">
              <h3>{liveExam.title || liveExam.name}</h3>
              <p>
                {liveExam.subject} · Scheduled for {formatIST(liveExam.date_time, 'time')} (IST) · {liveExam.duration} Minutes Duration
                {(liveExam.exam_code || liveExam.exam_key) && (
                  <code className="sd-live-key-tag">
                    Key: {liveExam.exam_code || liveExam.exam_key}
                  </code>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate(`/student/exams/${liveExam.id}`)}
            className="es-btn es-btn-pri"
          >
            <Play size={15} fill="currentColor" />
            <span>Enter Examination Room</span>
          </button>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════
          3. EXECUTIVE KPI STRIP WITH SPARKLINES & ANIMATED NUMBERS
          ═══════════════════════════════════════════════════════════ */}
      <section className="sd-stats-grid es-rise es-d1">
        {/* Metric 1 */}
        <div className="sd-stat-card">
          <div className="sd-stat-top">
            <div className="sd-stat-head-left">
              <div className="es-metric-icon" style={{ width: 34, height: 34, borderRadius: 9 }}>
                <BookOpen size={16} />
              </div>
              <span className="sd-stat-label">Assigned Exams</span>
            </div>
            <span className="sd-stat-pill">Schedule</span>
          </div>
          <div className="sd-stat-num-row">
            <span className="sd-stat-value es-tabular">
              <AnimatedNumber value={totalExams} />
            </span>
            <svg className="sd-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 18 L14 14 L26 16 L38 9 L50 11 L62 4" fill="none" stroke="var(--es-c1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="sd-stat-subtext">
            {upcomingExams.length} upcoming in active term
          </span>
        </div>

        {/* Metric 2 */}
        <div className="sd-stat-card">
          <div className="sd-stat-top">
            <div className="sd-stat-head-left">
              <div className="es-metric-icon good" style={{ width: 34, height: 34, borderRadius: 9 }}>
                <Award size={16} />
              </div>
              <span className="sd-stat-label">Completed Tests</span>
            </div>
            <span className="sd-stat-pill is-ok">Verified</span>
          </div>
          <div className="sd-stat-num-row">
            <span className="sd-stat-value es-tabular">
              <AnimatedNumber value={completedExams} />
            </span>
            <svg className="sd-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 20 L16 17 L28 12 L42 13 L52 7 L62 5" fill="none" stroke="var(--es-good)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="sd-stat-subtext">Submitted &amp; proctor-sealed</span>
        </div>

        {/* Metric 3 */}
        <div className="sd-stat-card">
          <div className="sd-stat-top">
            <div className="sd-stat-head-left">
              <div className="es-metric-icon gold" style={{ width: 34, height: 34, borderRadius: 9 }}>
                <TrendingUp size={16} />
              </div>
              <span className="sd-stat-label">Academic Average</span>
            </div>
            <span className="sd-stat-pill is-gold">Gradebook</span>
          </div>
          <div className="sd-stat-num-row">
            <span className="sd-stat-value es-tabular">
              <AnimatedNumber value={averageScore} suffix="%" />
            </span>
            <svg className="sd-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 15 L15 18 L27 11 L40 10 L51 6 L62 3" fill="none" stroke="var(--es-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="sd-stat-subtext">
            {averageScore >= 75 ? 'Distinction Tier' : averageScore >= 50 ? 'First Class Standing' : averageScore > 0 ? 'Passing Standing' : 'Pending Evaluation'}
          </span>
        </div>

        {/* Metric 4 */}
        <div className="sd-stat-card">
          <div className="sd-stat-top">
            <div className="sd-stat-head-left">
              <div className="es-metric-icon" style={{ width: 34, height: 34, borderRadius: 9 }}>
                <Target size={16} />
              </div>
              <span className="sd-stat-label">Success Rate</span>
            </div>
            <span className="sd-stat-pill">Integrity</span>
          </div>
          <div className="sd-stat-num-row">
            <span className="sd-stat-value es-tabular">
              <AnimatedNumber value={passRate} suffix="%" />
            </span>
            <svg className="sd-spark" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 17 L15 12 L27 13 L39 7 L51 8 L62 4" fill="none" stroke="var(--es-c1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="sd-stat-subtext">
            {results.filter(r => r.status === 'pass' || (Number(r.percentage) >= 40)).length} cleared evaluations
          </span>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          4. MAIN WORKSPACE SPLIT (EXAMS & TRANSCRIPTS | READINESS)
          ═══════════════════════════════════════════════════════════ */}
      <div className="sd-main-grid es-rise es-d2">
        {/* ── LEFT COLUMN: EXAMS & RESULTS ── */}
        <div className="sd-left-column">
          {/* Scheduled & Upcoming Assessments Card */}
          <div className="sd-card">
            <div className="sd-card-header">
              <h2 className="sd-card-title">
                <Calendar size={18} />
                <span>Scheduled Assessments</span>
              </h2>
              <button
                onClick={() => navigate('/student/exams')}
                className="sd-card-link"
                type="button"
              >
                <span>View Full Schedule</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <div className="sd-empty-state">
                <div className="sd-empty-icon">
                  <FileCheck size={24} />
                </div>
                <h4>All Caught Up</h4>
                <p>You have no pending or scheduled examinations at this time.</p>
              </div>
            ) : (
              <div>
                {upcomingExams.slice(0, 4).map(exam => {
                  const startable = isStartable(exam);
                  const examCode = exam.exam_code || exam.exam_key;

                  return (
                    <div key={exam.id} className="sd-exam-item">
                      <div className="sd-exam-info-col">
                        <div className="sd-exam-tag-row">
                          <span className="sd-subject-tag">
                            {exam.subject || 'General'}
                          </span>
                          {examCode && (
                            <span
                              className="sd-key-badge"
                              onClick={() => copyToClipboard(examCode)}
                              title="Click to copy key"
                              style={{ cursor: 'pointer' }}
                            >
                              <KeyRound size={12} /> Key: {examCode}
                              <Copy size={11} style={{ marginLeft: 2 }} />
                            </span>
                          )}
                          {exam.is_proctored !== false && (
                            <span className="sd-proctor-indicator">
                              <Shield size={12} /> Proctored
                            </span>
                          )}
                        </div>

                        <h3 className="sd-exam-title">
                          {exam.title || exam.name || 'Assessment'}
                        </h3>

                        <div className="sd-exam-meta-pills">
                          <span className="sd-exam-meta-pill">
                            <Clock size={13} />
                            {exam.date_time ? formatIST(exam.date_time, 'dateTime') : 'Flexible Schedule'}
                          </span>
                          <span>·</span>
                          <span className="sd-exam-meta-pill">
                            <Activity size={13} />
                            {exam.duration || 60} mins
                          </span>
                          <span>·</span>
                          <span className="sd-exam-meta-pill">
                            <Award size={13} />
                            {exam.total_marks || 100} Marks
                          </span>
                        </div>
                      </div>

                      <div>
                        {startable ? (
                          <button
                            onClick={() => navigate(`/student/exams/${exam.id}`)}
                            className="sd-btn-take-exam"
                          >
                            <Play size={14} fill="currentColor" />
                            <span>Launch Room</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate(`/student/exams/${exam.id}`)}
                            className="sd-btn-exam-outline"
                          >
                            <span>View Details</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Academic Readiness & Progress Telemetry (Admin Integrity Card Parity) */}
          <div className="sd-card">
            <div className="sd-card-header">
              <h2 className="sd-card-title">
                <Activity size={18} />
                <span>Candidate Progress &amp; Integrity Telemetry</span>
              </h2>
              <span className="sd-stat-pill is-gold">Term Standing</span>
            </div>

            <div className="sd-segmented-bar" role="presentation">
              <div
                className="sd-seg-completed"
                style={{ width: `${Math.max(completionRatio, totalExams ? 10 : 0)}%` }}
                title={`Completed: ${completedExams}`}
              />
              <div
                className="sd-seg-upcoming"
                style={{ width: `${Math.max(totalExams ? Math.round((upcomingExams.length / totalExams) * 100) : 0, upcomingExams.length ? 12 : 0)}%` }}
                title={`Scheduled: ${upcomingExams.length}`}
              />
              <div
                className="sd-seg-remaining"
                style={{ flex: 1 }}
              />
            </div>

            <div className="sd-seg-legend">
              <span><i style={{ background: 'var(--es-good)' }} /> Evaluated ({completedExams})</span>
              <span><i style={{ background: 'var(--es-gold)' }} /> Scheduled ({upcomingExams.length})</span>
              <span><i style={{ background: 'var(--es-border-strong)' }} /> Unattempted ({Math.max(0, totalExams - completedExams - upcomingExams.length)})</span>
            </div>

            <div className="sd-metric-bars-grid">
              <div>
                <div className="sd-metric-label-row">
                  <span>Assessment Completion Rate</span>
                  <b className="es-tabular">{completionRatio}%</b>
                </div>
                <div className="sd-metric-track">
                  <div className="sd-metric-fill" style={{ width: `${completionRatio}%` }} />
                </div>
              </div>
              <div>
                <div className="sd-metric-label-row">
                  <span>Workstation Readiness Score</span>
                  <b className="es-tabular">{hwStatus.readinessScore}%</b>
                </div>
                <div className="sd-metric-track">
                  <div
                    className="sd-metric-fill is-good"
                    style={{ width: `${hwStatus.readinessScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Performance & Results */}
          <div className="sd-card">
            <div className="sd-card-header">
              <h2 className="sd-card-title">
                <Trophy size={18} />
                <span>Recent Results &amp; Transcripts</span>
              </h2>
              <button
                onClick={() => navigate('/student/results')}
                className="sd-card-link"
                type="button"
              >
                <span>All Results</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {results.length === 0 ? (
              <div className="sd-empty-state">
                <div className="sd-empty-icon">
                  <Trophy size={24} />
                </div>
                <h4>No Examination History Yet</h4>
                <p>Complete your first online assessment to view sealed scores and AI proctoring telemetry.</p>
              </div>
            ) : (
              <div>
                {results.slice(0, 3).map((resItem, idx) => {
                  const pct = Number(resItem.percentage) || 0;
                  const isUnpublished = resItem.is_published === false;
                  const isPassed = resItem.status === 'pass' || pct >= 40;

                  return (
                    <div
                      key={resItem.id || idx}
                      className="sd-result-item"
                      onClick={() => navigate(`/student/results?examId=${encodeURIComponent(resItem.exam_id || resItem.id || '')}`)}
                    >
                      <div className="sd-exam-info-col">
                        <div className="sd-exam-tag-row">
                          <span className="sd-subject-tag">
                            {resItem.subject || 'Academic Result'}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: 'var(--es-text-muted)' }}>
                            {resItem.completed_at || resItem.submitted_at
                              ? formatDistanceToNow(new Date(resItem.completed_at || resItem.submitted_at)) + ' ago'
                              : isUnpublished ? 'Pending Release' : 'Graded Paper'}
                          </span>
                        </div>
                        <h4 className="sd-exam-title">
                          {resItem.exam_title || resItem.title || 'Completed Assessment'}
                        </h4>
                      </div>

                      <div className="sd-result-score-block">
                        {isUnpublished ? (
                          <>
                            <span className="sd-score-num" style={{ color: 'var(--es-warn)', fontSize: '0.88rem' }}>
                              Locked
                            </span>
                            <span className="sd-badge-eval">Awaiting Release</span>
                          </>
                        ) : (
                          <>
                            <span className="sd-score-num" style={{ color: isPassed ? 'var(--es-good)' : 'var(--es-warn)' }}>
                              {resItem.score !== undefined ? resItem.score : resItem.marks_obtained ?? '—'} / {resItem.total_marks || resItem.totalMarks || 100}
                            </span>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                              <span className={isPassed ? 'sd-badge-pass' : 'sd-badge-eval'}>
                                {resItem.status === 'pending' ? 'Evaluating' : isPassed ? 'PASSED' : 'COMPLETED'}
                              </span>
                              <span className="es-tabular" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--es-text-muted)' }}>
                                ({pct}%)
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN: FAST JOIN & PRE-FLIGHT READINESS ── */}
        <div className="sd-right-column">
          {/* Quick Exam Key Join Card */}
          <div className="sd-join-box">
            <h3 className="sd-join-title">
              <KeyRound size={18} />
              <span>Direct Exam Key Entry</span>
            </h3>
            <p className="sd-join-desc">
              Have an exam key provided by your institutional invigilator? Enter below to launch directly.
            </p>
            <form onSubmit={handleQuickJoin}>
              <div className="sd-join-input-group">
                <input
                  type="text"
                  value={quickExamKey}
                  onChange={(e) => setQuickExamKey(e.target.value.toUpperCase())}
                  placeholder="e.g. EXAM2026"
                  className="sd-join-input"
                  maxLength={20}
                />
                <button
                  type="submit"
                  disabled={joiningKey || !quickExamKey.trim()}
                  className="es-btn es-btn-pri"
                  style={{ width: '100%' }}
                >
                  <span>Join Assessment</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </div>

          {/* Pre-Exam Hardware & Readiness Check Widget */}
          <div className="sd-readiness-box">
            <div className="sd-readiness-header">
              <div className="sd-readiness-title">
                <ShieldCheck size={17} />
                <span>Pre-Flight Readiness</span>
              </div>
              <span className={`sd-readiness-tag ${hwStatus.allReady ? '' : 'is-warn'}`}>
                <CheckCircle2 size={12} /> {hwStatus.allReady ? 'System Ready' : 'Action Needed'}
              </span>
            </div>

            <div className="sd-check-list">
              <div className="sd-check-item">
                <div className="sd-check-left">
                  <Camera size={15} />
                  <span>WebCam &amp; AI Vision</span>
                </div>
                <span className={`sd-check-status ${hwStatus.camera === 'Blocked' || hwStatus.camera === 'Not Detected' ? 'is-warn' : ''}`}>
                  {hwStatus.camera}
                </span>
              </div>

              <div className="sd-check-item">
                <div className="sd-check-left">
                  <Mic size={15} />
                  <span>Audio &amp; Microphone</span>
                </div>
                <span className={`sd-check-status ${hwStatus.mic === 'Blocked' || hwStatus.mic === 'Not Detected' ? 'is-warn' : ''}`}>
                  {hwStatus.mic}
                </span>
              </div>

              <div className="sd-check-item">
                <div className="sd-check-left">
                  <Monitor size={15} />
                  <span>Fullscreen Security</span>
                </div>
                <span className={`sd-check-status ${hwStatus.fullscreen === 'Restricted' ? 'is-warn' : ''}`}>
                  {hwStatus.fullscreen}
                </span>
              </div>

              <div className="sd-check-item">
                <div className="sd-check-left">
                  <Wifi size={15} />
                  <span>Network Connection</span>
                </div>
                <span className={`sd-check-status ${hwStatus.network === 'Offline' ? 'is-warn' : ''}`}>
                  {hwStatus.network}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="sd-readiness-diag-btn"
              onClick={() => navigate('/student/settings')}
            >
              <span>Run Diagnostics</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Examination Protocol Guidelines */}
          <div className="sd-rules-box">
            <div className="sd-rules-title">
              <AlertCircle size={15} />
              <span>Assessment Protocol</span>
            </div>
            <div className="sd-rules-item">
              <span>•</span>
              <span>Keep your camera centered and well-lit throughout the exam session.</span>
            </div>
            <div className="sd-rules-item">
              <span>•</span>
              <span>A maximum of 3 tab/window switches is allowed before auto-submission.</span>
            </div>
            <div className="sd-rules-item">
              <span>•</span>
              <span>Keyboard shortcuts (copy, paste, refresh) are restricted during tests.</span>
            </div>
            <div className="sd-rules-item">
              <span>•</span>
              <span>All question answers are encrypted and auto-saved every 30 seconds.</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          5. QUICK PORTAL NAVIGATION HUB (Admin .hubs Parity)
          ═══════════════════════════════════════════════════════════ */}
      <section className="sd-hubs es-rise es-d3" aria-label="Quick navigation">
        <button type="button" className="sd-hub-card" onClick={() => navigate('/student/exams')}>
          <div className="es-metric-icon">
            <BookOpen size={20} />
          </div>
          <div className="sd-hub-text">
            <b>My Assessments</b>
            <span>View assigned &amp; live tests</span>
          </div>
          <ArrowRight size={16} className="sd-hub-arrow" />
        </button>

        <button type="button" className="sd-hub-card" onClick={() => navigate('/student/results')}>
          <div className="es-metric-icon good">
            <Trophy size={20} />
          </div>
          <div className="sd-hub-text">
            <b>Transcripts &amp; PDFs</b>
            <span>Inspect sealed grades</span>
          </div>
          <ArrowRight size={16} className="sd-hub-arrow" />
        </button>

        <button type="button" className="sd-hub-card" onClick={() => navigate('/student/profile')}>
          <div className="es-metric-icon gold">
            <UserCheck size={20} />
          </div>
          <div className="sd-hub-text">
            <b>Academic Passport</b>
            <span>Verified institutional ID</span>
          </div>
          <ArrowRight size={16} className="sd-hub-arrow" />
        </button>

        <button type="button" className="sd-hub-card" onClick={() => navigate('/student/settings')}>
          <div className="es-metric-icon warn">
            <Sliders size={20} />
          </div>
          <div className="sd-hub-text">
            <b>Hardware &amp; Security</b>
            <span>Run camera &amp; mic check</span>
          </div>
          <ArrowRight size={16} className="sd-hub-arrow" />
        </button>
      </section>
    </div>
  );
}
