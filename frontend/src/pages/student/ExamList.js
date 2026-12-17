// src/pages/student/ExamList.js — Professional Examination Schedule & Catalog
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import { formatIST, isExamStartable, isExamEnded } from '../../utils/timezone';
import { getFriendlyErrorMessage } from '../../utils/errorHandler';
import toast from 'react-hot-toast';
import { 
  Calendar, 
  Clock, 
  Play,
  FileText,
  Search,
  KeyRound,
  Shield,
  Copy,
  Award,
  CheckCircle2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import './ExamList.css';

export default function ExamList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all' | 'live' | 'upcoming' | 'completed'
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('q') || '';
    } catch (_) {
      return '';
    }
  });

  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search).get('q') || '';
      setSearchQuery(q);
    } catch (_) {}
  }, [location.search]);

  const loadExams = useCallback(() => {
    setLoading(true);
    setErrorMessage(null);
    studentAPI.getExams()
      .then(r => setExams(r.data?.exams || []))
      .catch(err => {
        const cleanMsg = getFriendlyErrorMessage(err, 'Unable to load examination schedule. Please verify your connection.');
        setErrorMessage(cleanMsg);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  // Determine whether an exam is startable right now in IST (never true if expired)
  const isStartable = (exam) => {
    return isExamStartable(exam) && !isExamEnded(exam);
  };

  const isCompletedExam = (exam) => {
    if (exam.date_time) {
      return isExamEnded(exam) || exam.session_status === 'submitted' || exam.session_status === 'terminated';
    }
    return isExamEnded(exam) || exam.session_status === 'submitted' || exam.status === 'completed';
  };

  const copyKey = (e, key) => {
    e.stopPropagation();
    navigator.clipboard.writeText(key);
    toast.success(`Copied key "${key}" to clipboard!`);
  };

  // Filtered exams
  const filteredExams = useMemo(() => {
    return exams.filter(exam => {
      const completed = isCompletedExam(exam);
      const startable = isStartable(exam);
      const isUpcoming = !completed && !startable;

      // Category filter
      if (filter === 'live' && !startable) return false;
      if (filter === 'upcoming' && !isUpcoming) return false;
      if (filter === 'completed' && !completed) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (exam.title || exam.name || '').toLowerCase().includes(q);
        const subjectMatch = (exam.subject || '').toLowerCase().includes(q);
        const codeMatch = (exam.exam_code || exam.exam_key || '').toLowerCase().includes(q);
        if (!titleMatch && !subjectMatch && !codeMatch) return false;
      }

      return true;
    });
  }, [exams, filter, searchQuery]);

  // Counts
  const counts = useMemo(() => {
    const live = exams.filter(e => isStartable(e)).length;
    const completed = exams.filter(e => isCompletedExam(e)).length;
    return { total: exams.length, live, completed };
  }, [exams]);

  if (loading) {
    return (
      <div className="el-container">
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--es-text-muted, #64748b)' }}>
          <div style={{
            width: 40, height: 40, border: '3px solid var(--es-border, #e2e8f0)', borderTopColor: '#1d4ed8',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px'
          }} />
          <p style={{ fontWeight: 600 }}>Loading Assigned Examinations...</p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="el-container">
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 24px', 
          maxWidth: 480, 
          margin: '40px auto',
          background: 'var(--es-surface, #ffffff)',
          borderRadius: '16px',
          border: '1px solid var(--es-border, #e2e8f0)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
        }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--es-danger-50, #fef2f2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
            <AlertCircle size={24} color="#ef4444" />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--es-text-primary, #0f172a)', margin: '0 0 8px' }}>
            Unable to Load Examination Schedule
          </h3>
          <p style={{ color: 'var(--es-text-muted, #64748b)', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 20px' }}>
            {errorMessage}
          </p>
          <button 
            onClick={loadExams} 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              borderRadius: '10px',
              background: '#1d4ed8',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="el-container">
      {/* ── Header Banner ── */}
      <div className="el-header-banner">
        <div className="el-header-left">
          <h1>My Assigned Examinations</h1>
          <p>View your scheduled institutional assessments, access keys, and proctoring requirements.</p>
        </div>

        <div className="el-stats-pills">
          <div className="el-stat-chip">
            <span>Total Enrolled:</span>
            <span className="el-stat-num">{counts.total}</span>
          </div>
          <div className="el-stat-chip" style={{ background: counts.live > 0 ? '#fef2f2' : undefined, borderColor: counts.live > 0 ? '#fecaca' : undefined }}>
            <span style={{ color: counts.live > 0 ? '#dc2626' : undefined }}>Live Now:</span>
            <span className="el-stat-num" style={{ color: counts.live > 0 ? '#dc2626' : undefined }}>{counts.live}</span>
          </div>
          <div className="el-stat-chip">
            <span>Completed:</span>
            <span className="el-stat-num" style={{ color: '#10b981' }}>{counts.completed}</span>
          </div>
        </div>
      </div>

      {/* ── Search & Filter Controls ── */}
      <div className="el-controls-bar">
        <div className="el-search-input-wrap">
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search by title, subject, or key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="el-filter-tabs">
          <button
            onClick={() => setFilter('all')}
            className={`el-filter-btn ${filter === 'all' ? 'active' : ''}`}
          >
            All ({counts.total})
          </button>
          <button
            onClick={() => setFilter('live')}
            className={`el-filter-btn ${filter === 'live' ? 'active' : ''}`}
          >
            Live Today ({counts.live})
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`el-filter-btn ${filter === 'upcoming' ? 'active' : ''}`}
          >
            Upcoming Schedule
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`el-filter-btn ${filter === 'completed' ? 'active' : ''}`}
          >
            Completed ({counts.completed})
          </button>
        </div>
      </div>

      {/* ── Examinations Cards Grid ── */}
      {filteredExams.length === 0 ? (
        <div className="el-empty-box">
          <div className="el-empty-icon">
            <FileText size={30} />
          </div>
          <h3>No Examinations Match Your Filter</h3>
          <p>
            {searchQuery
              ? `No assessments found matching "${searchQuery}".`
              : 'There are no assessments in this category at this moment.'}
          </p>
        </div>
      ) : (
        <div className="el-cards-grid">
          {filteredExams.map(exam => {
            const startable = isStartable(exam);
            const isCompleted = isCompletedExam(exam);
            const examCode = exam.exam_code || exam.exam_key;

            return (
              <div key={exam.id} className="el-card">
                <div>
                  <div className="el-card-top-bar">
                    <span className="el-subject-pill">
                      {exam.subject || 'General Academic'}
                    </span>

                    {startable ? (
                      <span className="el-status-pill status-live">
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#dc2626' }} />
                        Live Now
                      </span>
                    ) : isCompleted ? (
                      <span className="el-status-pill status-completed">
                        {exam.session_status === 'submitted' ? 'Completed' : 'Ended'}
                      </span>
                    ) : (
                      <span className="el-status-pill status-upcoming">
                        Scheduled
                      </span>
                    )}
                  </div>

                  <h2 className="el-card-title">
                    {exam.title || exam.name || 'Assessment'}
                  </h2>

                  {examCode && (
                    <div
                      className="el-key-chip"
                      onClick={(e) => copyKey(e, examCode)}
                      title="Click to copy access key"
                    >
                      <KeyRound size={13} />
                      <span>Key: {examCode}</span>
                      <Copy size={11} style={{ marginLeft: 2 }} />
                    </div>
                  )}

                  {(() => {
                    const totalMarks = exam.total_marks || 100;
                    const rawPass = exam.passing_marks;
                    let passMarks;
                    if (rawPass !== undefined && rawPass !== null && !isNaN(rawPass) && Number(rawPass) > 0) {
                      const num = Number(rawPass);
                      if (num <= totalMarks) {
                        passMarks = num;
                      } else if (num <= 100) {
                        passMarks = Math.round((totalMarks * num) / 100);
                      } else {
                        passMarks = Math.round(totalMarks * 0.4);
                      }
                    } else {
                      passMarks = Math.round(totalMarks * 0.4);
                    }

                    return (
                      <div className="el-card-meta-grid">
                        <div className="el-meta-item">
                          <Calendar size={14} />
                          <span>{exam.date_time ? formatIST(exam.date_time, 'full') : 'Flexible Window'}</span>
                        </div>
                        <div className="el-meta-item">
                          <Clock size={14} />
                          <span>{exam.duration || 60} Minutes</span>
                        </div>
                        <div className="el-meta-item">
                          <Award size={14} />
                          <span>{totalMarks} Total Marks</span>
                        </div>
                        <div className="el-meta-item">
                          <CheckCircle2 size={14} />
                          <span>Pass: {passMarks} Marks</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="el-card-footer">
                  <div className="el-proctor-notice">
                    <Shield size={14} />
                    <span>AI Proctoring Secured</span>
                  </div>

                  {startable ? (
                    <button
                      onClick={() => navigate(`/student/exams/${exam.id}`)}
                      className="el-btn-launch"
                    >
                      <Play size={14} fill="currentColor" />
                      <span>Launch Room</span>
                    </button>
                  ) : isCompleted ? (
                    <button
                      onClick={() => navigate(exam.session_status === 'submitted' ? '/student/results' : `/student/exams/${exam.id}`)}
                      className="el-btn-secondary"
                    >
                      <span>{exam.session_status === 'submitted' ? 'View Transcript' : 'Exam Ended'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate(`/student/exams/${exam.id}`)}
                      className="el-btn-secondary"
                    >
                      <span>Instructions & Room</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
