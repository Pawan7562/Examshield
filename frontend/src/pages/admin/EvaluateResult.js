// src/pages/admin/EvaluateResult.js — Manual Submission Evaluation Workspace
import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileText,
  HelpCircle,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import './Gradebook.css';

export default function EvaluateResult() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submission, setSubmission] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [editingMarks, setEditingMarks] = useState({});
  const [editingRemarks, setEditingRemarks] = useState({});
  const [savingAnswerId, setSavingAnswerId] = useState(null);
  const [reevaluating, setReevaluating] = useState(false);

  const loadSubmission = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getSubmission(id);
      const payload = res?.data?.data || res?.data || res;
      if (payload && (payload.questions || payload.result)) {
        const marksInit = {};
        const remarksInit = {};
        (payload.questions || []).forEach((q) => {
          if (q.answer?.id) {
            marksInit[q.answer.id] = q.answer.marks_obtained !== null && q.answer.marks_obtained !== undefined ? q.answer.marks_obtained : '';
            remarksInit[q.answer.id] = q.answer.evaluator_remarks || '';
          }
        });
        setSubmission(payload);
        setEditingMarks(marksInit);
        setEditingRemarks(remarksInit);
      } else {
        setSubmission(null);
      }
    } catch (error) {
      console.error('Load submission evaluation error:', error);
      toast.error('Failed to load candidate submission copy');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSubmission();
  }, [loadSubmission]);

  const handleSaveMarks = async (answerId) => {
    if (!answerId) return toast.error('No recorded answer ID available for this question');
    try {
      setSavingAnswerId(answerId);
      await adminAPI.evaluateResult(id, {
        evaluations: [
          {
            answerId,
            marksObtained: parseFloat(editingMarks[answerId]) || 0,
            remarks: editingRemarks[answerId] || ''
          }
        ]
      });
      toast.success('Marks and remarks saved successfully');
      await loadSubmission();
    } catch (error) {
      console.error('Save evaluation marks error:', error);
      toast.error(error?.response?.data?.message || 'Failed to update marks');
    } finally {
      setSavingAnswerId(null);
    }
  };

  const handleReevaluate = async () => {
    try {
      setReevaluating(true);
      await adminAPI.reevaluateResult(id);
      toast.success('Submission re-evaluated with updated marking keys');
      await loadSubmission();
    } catch (error) {
      console.error('Re-evaluate error:', error);
      toast.error(error?.response?.data?.message || 'Re-evaluation failed');
    } finally {
      setReevaluating(false);
    }
  };

  const result = submission?.result || {};
  const student = submission?.student || {};
  const exam = submission?.exam || {};
  const questions = submission?.questions || [];

  const obtained = parseFloat(result.marks_obtained ?? result.obtained_marks ?? 0) || 0;
  const total = parseFloat(result.total_marks ?? exam.total_marks ?? 100) || 100;
  const percentage = total > 0 ? (obtained / total) * 100 : 0;

  const filteredQuestions = questions.filter((q) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'mcq') return q.type === 'mcq' || q.type === 'true_false';
    if (activeTab === 'coding') return q.type === 'coding';
    return q.type !== 'mcq' && q.type !== 'true_false' && q.type !== 'coding';
  });

  return (
    <div className="gb-container">
      {/* Header */}
      <div className="gb-header">
        <div className="gb-header-left">
          <div className="gb-eyebrow">
            <span className="gb-eyebrow-dot" />
            <span>Manual Script Evaluation</span>
          </div>
          <h1 className="gb-title">
            {result.student_name || student.name || `Evaluation #${id?.slice(0, 8) || ''}`}
          </h1>
          <p className="gb-subtitle">
            <ClipboardCheck size={15} />
            <span>
              {result.exam_title || exam.title || 'Candidate Answer Script'} &bull; Roll:{' '}
              {result.roll_no || student.roll_no || 'N/A'}
            </span>
          </p>
        </div>

        <div className="gb-header-actions">
          <button
            type="button"
            className="gb-btn secondary"
            onClick={() => navigate('/admin/results')}
          >
            <ArrowLeft size={16} />
            <span>Back to Gradebook</span>
          </button>

          {submission && (
            <>
              <button
                type="button"
                className="gb-btn secondary"
                disabled={reevaluating}
                onClick={handleReevaluate}
              >
                <RotateCcw size={15} className={reevaluating ? 'spin' : ''} />
                <span>{reevaluating ? 'Re-evaluating...' : 'Re-evaluate Copy'}</span>
              </button>
              <button
                type="button"
                className="gb-btn primary"
                onClick={() => window.print()}
              >
                <Printer size={15} />
                <span>Print Dossier</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="gb-panel" style={{ padding: '64px 24px', textAlign: 'center', color: 'var(--mu, #475569)' }}>
          <RotateCcw size={26} className="spin" style={{ margin: '0 auto 12px', display: 'block', color: 'var(--c1, #1d4ed8)' }} />
          <p style={{ margin: 0, fontWeight: 600 }}>Loading candidate answer sheet and marking keys...</p>
        </div>
      ) : !submission ? (
        <div className="gb-panel" style={{ padding: '56px 24px', textAlign: 'center' }}>
          <FileText size={42} style={{ color: 'var(--mu, #64748b)', margin: '0 auto 14px', display: 'block' }} />
          <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: 'var(--tx, #0f172a)' }}>
            Submission Record Not Found
          </h2>
          <p style={{ margin: '0 auto 20px', maxWidth: 460, color: 'var(--mu, #475569)', fontSize: '0.92rem' }}>
            This evaluation record may have been removed or has no recorded response payload. Return to the gradebook to select another script.
          </p>
          <button
            type="button"
            className="gb-btn primary"
            onClick={() => navigate('/admin/results')}
          >
            <ArrowLeft size={16} />
            <span>Return to Gradebook</span>
          </button>
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <div className="gb-dossier-header">
            <div>
              <div className="gb-dossier-title">Candidate</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--tx)', marginTop: 4 }}>
                {result.student_name || student.name || 'Candidate'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--mu)', marginTop: 2 }}>
                {student.email || result.student_email || `Result ID: #${id?.slice(0, 8)}`}
              </div>
            </div>

            <div>
              <div className="gb-dossier-title">Current Score &amp; Grade</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--c1, #1d4ed8)', fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
                  {obtained}
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--mu)' }}>/ {total} marks</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--mu)', marginTop: 2 }}>
                Percentage: <strong>{percentage.toFixed(1)}%</strong> &bull; Grade: <strong>{result.grade || 'Pending'}</strong>
              </div>
            </div>

            <div>
              <div className="gb-dossier-title">Proctoring Telemetry</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: '0.86rem', color: 'var(--tx)' }}>
                <ShieldCheck size={16} color={(result.session_violation_count || 0) > 0 ? 'var(--bad, #dc2626)' : 'var(--good, #047857)'} />
                <span>Integrity Flags: <strong>{result.session_violation_count ?? 0}</strong></span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--mu)', marginTop: 4 }}>
                Items recorded: <strong>{questions.length}</strong>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          <div className="gb-panel" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid var(--bd, #e2e8f0)', paddingBottom: 14, marginBottom: 20 }}>
              {[
                { id: 'all', label: `All Responses (${questions.length})` },
                { id: 'mcq', label: `Objective / MCQ (${questions.filter((q) => q.type === 'mcq' || q.type === 'true_false').length})` },
                { id: 'coding', label: `Coding (${questions.filter((q) => q.type === 'coding').length})` },
                { id: 'subjective', label: `Subjective (${questions.filter((q) => q.type !== 'mcq' && q.type !== 'true_false' && q.type !== 'coding').length})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`gb-btn ${activeTab === tab.id ? 'primary' : 'secondary'}`}
                  style={{ height: 36, padding: '0 14px', fontSize: '0.83rem' }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {filteredQuestions.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--mu)' }}>
                  No questions match the selected category filter.
                </div>
              ) : (
                filteredQuestions.map((q, idx) => {
                  const ans = q.answer || {};
                  const isMCQ = q.type === 'mcq' || q.type === 'true_false';
                  const isCoding = q.type === 'coding';
                  const isCorrect = ans.is_correct === true;
                  const marksAwarded = ans.marks_obtained !== null && ans.marks_obtained !== undefined ? parseFloat(ans.marks_obtained) : 0;

                  return (
                    <div
                      key={q.question_id || idx}
                      className={`gb-question-card ${q.is_answered && isMCQ ? (isCorrect ? 'correct' : 'incorrect') : ''}`}
                    >
                      <div className="gb-question-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ background: 'var(--pr, #0b1329)', color: 'var(--onpr, #ffffff)', fontWeight: 700, fontSize: '0.78rem', padding: '3px 9px', borderRadius: 6 }}>
                            Q{q.order_index || idx + 1}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', padding: '3px 9px', borderRadius: 6, background: 'var(--prs, #eff6ff)', color: 'var(--c1, #1d4ed8)' }}>
                            {isCoding ? <Code2 size={12} /> : isMCQ ? <HelpCircle size={12} /> : <FileText size={12} />}
                            {q.type?.replace('_', ' ') || 'QUESTION'}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--mu)', fontWeight: 600 }}>
                            Max: {q.marks || 1} {q.marks === 1 ? 'mark' : 'marks'}
                          </span>
                        </div>

                        <div>
                          {!q.is_answered ? (
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, padding: '3px 10px', borderRadius: 6, background: 'var(--s2)', color: 'var(--mu)' }}>
                              Not Answered (0)
                            </span>
                          ) : isMCQ ? (
                            isCorrect ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', fontWeight: 700, padding: '3px 10px', borderRadius: 6, background: 'var(--goods, #ecfdf5)', color: 'var(--good, #047857)' }}>
                                <CheckCircle2 size={13} /> Correct (+{marksAwarded})
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', fontWeight: 700, padding: '3px 10px', borderRadius: 6, background: 'var(--bads, #fef2f2)', color: 'var(--bad, #dc2626)' }}>
                                <XCircle size={13} /> Incorrect (0)
                              </span>
                            )
                          ) : (
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, padding: '3px 10px', borderRadius: 6, background: 'var(--prs, #eff6ff)', color: 'var(--c1, #1d4ed8)' }}>
                              {ans.is_evaluated ? `Awarded: ${marksAwarded} / ${q.marks}` : 'Awaiting Review'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--tx)', lineHeight: 1.55 }}>
                        {q.question_text}
                      </div>

                      {isCoding ? (
                        <div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--mu)', marginBottom: 6 }}>
                            Candidate Code Submission {ans.selected_language ? `(${ans.selected_language})` : ''}:
                          </div>
                          <div className="gb-code-box">
                            {ans.code_submission || '// No code submitted by candidate'}
                          </div>
                        </div>
                      ) : !isMCQ ? (
                        <div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--mu)', marginBottom: 6 }}>
                            Candidate Written Response:
                          </div>
                          <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--s2)', border: '1px solid var(--bd)', fontSize: '0.9rem', color: 'var(--tx)', lineHeight: 1.55 }}>
                            {ans.answer_text || 'No written response submitted'}
                          </div>
                        </div>
                      ) : (
                        <div style={{ padding: '10px 14px', borderRadius: 10, background: 'var(--s2)', border: '1px solid var(--bd)', fontSize: '0.86rem', color: 'var(--tx)' }}>
                          Candidate selection: <strong>{ans.selected_option ?? 'Unanswered'}</strong> &bull; Expected Key:{' '}
                          <strong>{q.correct_answer ?? 'N/A'}</strong>
                        </div>
                      )}

                      <div style={{ marginTop: 6, paddingTop: 12, borderTop: '1px solid var(--bd)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: 1 }}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: 'var(--tx)' }}>
                            <span>Marks:</span>
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              max={q.marks}
                              disabled={!ans.id}
                              value={editingMarks[ans.id] !== undefined ? editingMarks[ans.id] : marksAwarded}
                              onChange={(e) => setEditingMarks((prev) => ({ ...prev, [ans.id]: e.target.value }))}
                              style={{ width: 76, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--bd)', background: 'var(--sf)', color: 'var(--tx)', fontWeight: 700, textAlign: 'center' }}
                            />
                            <span style={{ color: 'var(--mu)', fontWeight: 500 }}>/ {q.marks}</span>
                          </label>

                          <input
                            type="text"
                            disabled={!ans.id}
                            placeholder="Add evaluator remarks..."
                            value={editingRemarks[ans.id] !== undefined ? editingRemarks[ans.id] : (ans.evaluator_remarks || '')}
                            onChange={(e) => setEditingRemarks((prev) => ({ ...prev, [ans.id]: e.target.value }))}
                            style={{ flex: 1, minWidth: 220, padding: '7px 12px', borderRadius: 8, border: '1px solid var(--bd)', background: 'var(--sf)', color: 'var(--tx)', fontSize: '0.84rem' }}
                          />
                        </div>

                        {ans.id && (
                          <button
                            type="button"
                            className="gb-action-btn primary"
                            disabled={savingAnswerId === ans.id}
                            onClick={() => handleSaveMarks(ans.id)}
                          >
                            <Save size={14} />
                            <span>{savingAnswerId === ans.id ? 'Saving...' : 'Save Marks'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
