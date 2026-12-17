// src/pages/admin/ExamQuestions.js — Enterprise Assessment Question Bank View
import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Trash2,
  Code,
  HelpCircle,
  FileText,
  Sparkles,
  CheckCircle,
  Clock,
  Award,
  BookOpen,
  Eye,
  Loader2,
  Terminal
} from 'lucide-react';
import './ExamCenter.css';

export default function ExamQuestions() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getExamQuestions(id);

      const raw = response?.data || response;
      const qList =
        raw?.questions ||
        response?.questions ||
        (Array.isArray(raw) ? raw : []) ||
        (Array.isArray(raw?.data) ? raw.data : []);

      setQuestions(qList || []);

      const examData = raw?.exam || response?.exam || raw?.data?.exam;
      if (examData) {
        setExam(examData);
      }
    } catch (error) {
      toast.error('Failed to load exam questions');
      console.error('Load questions error:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      try {
        await adminAPI.deleteQuestion(id, questionId);
        toast.success('Question deleted successfully');
        setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      } catch (error) {
        console.error('Delete question error:', error);
        toast.error('Failed to delete question');
      }
    }
  };

  const renderOptions = (question) => {
    if (!question.options) return null;

    try {
      const options = typeof question.options === 'string' ? JSON.parse(question.options) : question.options;
      if (!Array.isArray(options) || options.length === 0) return null;

      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 10,
            marginTop: 14
          }}
        >
          {options.map((opt, index) => {
            const optText = typeof opt === 'object' && opt !== null ? (opt.text || opt.label || '') : String(opt);
            const optLetter = (opt?.id ? String(opt.id) : String.fromCharCode(65 + index)).toUpperCase();
            const correctStr = String(question.correct_answer ?? '').trim();
            const isCorrect =
              correctStr.toUpperCase() === optLetter ||
              correctStr === String(index) ||
              (optText && correctStr.toLowerCase() === optText.trim().toLowerCase());

            return (
              <div
                key={opt?.id || index}
                style={{
                  fontSize: '0.86rem',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: isCorrect ? 'var(--goods, #ecfdf5)' : 'var(--s2, #f1f5f9)',
                  color: isCorrect ? 'var(--good, #047857)' : 'var(--tx, #0f172a)',
                  border: `1.5px solid ${isCorrect ? 'var(--good, #047857)' : 'var(--bd, #e2e8f0)'}`,
                  fontWeight: isCorrect ? 700 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8
                }}
              >
                <span>
                  <strong style={{ marginRight: 6 }}>{optLetter}.</strong>
                  {optText}
                </span>
                {isCorrect && <CheckCircle size={15} style={{ flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>
      );
    } catch (error) {
      console.error('Error parsing options:', error);
      return null;
    }
  };

  const getQuestionTypeBadge = (type) => {
    const t = (type || 'mcq').toLowerCase();
    if (t === 'coding') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--prs, #eff6ff)', color: 'var(--c1, #1d4ed8)', padding: '3px 9px', borderRadius: 6, fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
          <Code size={12} /> Coding
        </span>
      );
    }
    if (t === 'subjective') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--golds, #e0f2fe)', color: 'var(--gold, #0284c7)', padding: '3px 9px', borderRadius: 6, fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
          <FileText size={12} /> Subjective
        </span>
      );
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--goods, #ecfdf5)', color: 'var(--good, #047857)', padding: '3px 9px', borderRadius: 6, fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
        <HelpCircle size={12} /> MCQ
      </span>
    );
  };

  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 1), 0);

  return (
    <div className="ec-container">
      {/* Header */}
      <div className="ec-header">
        <div className="ec-header-left">
          <div className="ec-eyebrow">
            <span className="ec-eyebrow-dot" />
            <span>Examination Question Bank</span>
          </div>
          <h1 className="ec-title">{exam ? exam.title || exam.name : 'Exam Questions'}</h1>
          <p className="ec-subtitle">
            <span>
              {questions.length} {questions.length === 1 ? 'question' : 'questions'} configured &bull; Total Weightage: {totalMarks} marks
            </span>
          </p>
        </div>

        <div className="ec-header-actions">
          <button
            type="button"
            className="ec-btn ec-btn-secondary"
            onClick={() => navigate('/admin/exams')}
          >
            <ArrowLeft size={16} />
            <span>Back to Exams</span>
          </button>
          <button
            type="button"
            className="ec-btn ec-btn-primary"
            onClick={() => navigate('/admin/ai-questions')}
          >
            <Sparkles size={16} />
            <span>Generate AI Questions</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          background: 'var(--sf, #ffffff)',
          border: '1px solid var(--bd, #e2e8f0)',
          borderRadius: 16,
          padding: 24,
          boxShadow: 'var(--sh)'
        }}
      >
        {loading ? (
          <div style={{ padding: '64px 20px', textAlign: 'center', color: 'var(--mu, #475569)' }}>
            <Loader2 size={28} className="spin" style={{ margin: '0 auto 12px', display: 'block', color: 'var(--c1, #1d4ed8)' }} />
            <div style={{ fontWeight: 600 }}>Loading assessment questions...</div>
          </div>
        ) : questions.length === 0 ? (
          <div style={{ padding: '56px 20px', textAlign: 'center' }}>
            <BookOpen size={44} style={{ color: 'var(--mu, #64748b)', margin: '0 auto 16px', display: 'block' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--tx, #0f172a)', margin: '0 0 8px' }}>
              No questions found for this exam
            </h3>
            <p style={{ color: 'var(--mu, #475569)', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.55 }}>
              Generate curriculum-aligned MCQs or coding problems with AI Studio, or edit this exam schedule to attach questions.
            </p>
            <button
              type="button"
              className="ec-btn ec-btn-primary"
              onClick={() => navigate('/admin/ai-questions')}
            >
              <Sparkles size={16} />
              <span>Generate Questions with AI</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {questions.map((q, i) => (
              <div
                key={q.id || i}
                style={{
                  background: 'var(--sf, #ffffff)',
                  border: '1px solid var(--bd, #e2e8f0)',
                  borderRadius: 14,
                  padding: '20px 22px',
                  boxShadow: 'var(--sh)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        minWidth: 32,
                        height: 30,
                        padding: '0 8px',
                        borderRadius: 8,
                        background: 'var(--pr, #0b1329)',
                        color: 'var(--onpr, #ffffff)',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      Q{i + 1}
                    </span>
                    {getQuestionTypeBadge(q.type)}
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: 'var(--mu, #475569)',
                        background: 'var(--s2, #f1f5f9)',
                        padding: '3px 9px',
                        borderRadius: 6
                      }}
                    >
                      <Award size={12} />
                      {q.marks || 1} {q.marks === 1 ? 'Mark' : 'Marks'}
                    </span>
                    {q.time_limit && (
                      <span style={{ fontSize: '0.78rem', color: 'var(--mu, #475569)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {q.time_limit}s
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/exams/${id}/questions/${q.id}`)}
                      style={{
                        background: 'var(--s2, #f1f5f9)',
                        border: '1px solid var(--bd, #e2e8f0)',
                        color: 'var(--tx, #0f172a)',
                        padding: '6px 11px',
                        borderRadius: 8,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5
                      }}
                      title="Inspect Question Details"
                    >
                      <Eye size={13} /> Inspect
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      style={{
                        background: 'var(--bads, #fef2f2)',
                        border: '1px solid rgba(220, 38, 38, 0.25)',
                        color: 'var(--bad, #dc2626)',
                        padding: '6px 11px',
                        borderRadius: 8,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5
                      }}
                      title="Delete Question"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>

                <p
                  style={{
                    fontSize: '0.98rem',
                    color: 'var(--tx, #0f172a)',
                    lineHeight: 1.6,
                    fontWeight: 600,
                    margin: '0 0 8px 0'
                  }}
                >
                  {q.question_text}
                </p>

                {renderOptions(q)}

                {q.code_template && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.74rem', fontWeight: 700, color: 'var(--c1, #1d4ed8)', textTransform: 'uppercase', marginBottom: 6 }}>
                      <Terminal size={13} /> Starter Code Template
                    </div>
                    <pre
                      style={{
                        margin: 0,
                        background: '#0b1329',
                        color: '#e2e8f0',
                        padding: '14px 16px',
                        borderRadius: 10,
                        fontSize: '0.84rem',
                        overflow: 'auto',
                        maxHeight: '220px',
                        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      {q.code_template}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
