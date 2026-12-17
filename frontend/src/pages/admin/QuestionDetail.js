// src/pages/admin/QuestionDetail.js — Enterprise Question Inspector
import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Code2,
  FileText,
  HelpCircle,
  Layers,
  Loader2,
  Terminal
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import './ExamCenter.css';

export default function QuestionDetail() {
  const { id, questionId } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchQuestion = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getExamQuestions(id);
      const raw = response?.data || response;
      const questions =
        raw?.questions ||
        response?.questions ||
        (Array.isArray(raw) ? raw : []) ||
        (Array.isArray(raw?.data) ? raw.data : []);
      const foundQuestion = (questions || []).find((q) => String(q.id) === String(questionId));

      if (foundQuestion) {
        setQuestion(foundQuestion);
      } else {
        toast.error('Question not found');
        navigate(`/admin/exams/${id}/questions`);
      }
    } catch (error) {
      console.error('Load question error:', error);
      toast.error('Failed to load question details');
      navigate(`/admin/exams/${id}/questions`);
    } finally {
      setLoading(false);
    }
  }, [id, questionId, navigate]);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  const renderOptions = (q) => {
    if (!q.options) return null;

    try {
      const options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
      if (!Array.isArray(options) || options.length === 0) return null;

      return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginTop: 18 }}>
          {options.map((opt, index) => {
            const optText = typeof opt === 'object' && opt !== null ? (opt.text || opt.label || '') : String(opt);
            const optLetter = (opt?.id ? String(opt.id) : String.fromCharCode(65 + index)).toUpperCase();
            const correctStr = String(q.correct_answer ?? '').trim();
            const isCorrect =
              correctStr.toUpperCase() === optLetter ||
              correctStr === String(index) ||
              (optText && correctStr.toLowerCase() === optText.trim().toLowerCase());

            return (
              <div
                key={opt?.id || index}
                style={{
                  padding: '12px 16px',
                  borderRadius: 10,
                  background: isCorrect ? 'var(--goods, #ecfdf5)' : 'var(--s2, #f1f5f9)',
                  border: `1.5px solid ${isCorrect ? 'var(--good, #047857)' : 'var(--bd, #e2e8f0)'}`,
                  color: isCorrect ? 'var(--good, #047857)' : 'var(--tx, #0f172a)',
                  fontWeight: isCorrect ? 700 : 500,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10
                }}
              >
                <span>
                  <strong style={{ marginRight: 6 }}>{optLetter}.</strong>
                  {optText}
                </span>
                {isCorrect && <CheckCircle2 size={17} style={{ flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>
      );
    } catch (error) {
      console.error('Error parsing options:', error);
      return (
        <div style={{ color: 'var(--bad, #dc2626)', fontSize: '0.88rem', marginTop: 12 }}>
          Unable to parse question options format.
        </div>
      );
    }
  };

  if (loading) {
    return (
      <div className="ec-container">
        <div
          style={{
            background: 'var(--sf, #ffffff)',
            border: '1px solid var(--bd, #e2e8f0)',
            borderRadius: 16,
            padding: '72px 24px',
            textAlign: 'center',
            color: 'var(--mu, #475569)'
          }}
        >
          <Loader2 size={28} className="spin" style={{ margin: '0 auto 12px', display: 'block', color: 'var(--c1, #1d4ed8)' }} />
          <div style={{ fontWeight: 600 }}>Loading question inspector...</div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="ec-container">
        <div
          style={{
            background: 'var(--sf, #ffffff)',
            border: '1px solid var(--bd, #e2e8f0)',
            borderRadius: 16,
            padding: '64px 24px',
            textAlign: 'center'
          }}
        >
          <HelpCircle size={38} style={{ color: 'var(--mu, #64748b)', margin: '0 auto 12px', display: 'block' }} />
          <h2 style={{ margin: '0 0 8px', color: 'var(--tx, #0f172a)' }}>Question Not Found</h2>
          <p style={{ margin: '0 auto 18px', color: 'var(--mu, #475569)' }}>
            This item is unavailable or was removed from the assessment repository.
          </p>
          <button
            type="button"
            className="ec-btn ec-btn-primary"
            onClick={() => navigate(`/admin/exams/${id}/questions`)}
          >
            <ArrowLeft size={16} /> Back to Questions
          </button>
        </div>
      </div>
    );
  }

  const qType = (question.type || 'mcq').toLowerCase();

  return (
    <div className="ec-container">
      {/* Header */}
      <div className="ec-header">
        <div className="ec-header-left">
          <div className="ec-eyebrow">
            <span className="ec-eyebrow-dot" />
            <span>Assessment Repository Item</span>
          </div>
          <h1 className="ec-title">Question Inspector</h1>
          <p className="ec-subtitle">
            <span>Reference ID: #{String(question.id).slice(0, 8)}</span>
          </p>
        </div>

        <div className="ec-header-actions">
          <button
            type="button"
            className="ec-btn ec-btn-secondary"
            onClick={() => navigate(`/admin/exams/${id}/questions`)}
          >
            <ArrowLeft size={16} />
            <span>Back to Questions</span>
          </button>
        </div>
      </div>

      {/* Main Inspector Card */}
      <div
        style={{
          background: 'var(--sf, #ffffff)',
          border: '1px solid var(--bd, #e2e8f0)',
          borderRadius: 16,
          padding: 28,
          boxShadow: 'var(--sh)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              background: 'var(--prs, #eff6ff)',
              color: 'var(--c1, #1d4ed8)'
            }}
          >
            {qType === 'coding' ? <Code2 size={13} /> : qType === 'subjective' ? <FileText size={13} /> : <HelpCircle size={13} />}
            {qType}
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: '0.78rem',
              fontWeight: 600,
              background: 'var(--s2, #f1f5f9)',
              color: 'var(--tx, #0f172a)'
            }}
          >
            <Award size={13} style={{ color: 'var(--c1, #1d4ed8)' }} />
            {question.marks || 1} {question.marks === 1 ? 'Mark' : 'Marks'}
          </span>

          {question.time_limit && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 8,
                fontSize: '0.78rem',
                fontWeight: 600,
                background: 'var(--s2, #f1f5f9)',
                color: 'var(--mu, #475569)'
              }}
            >
              <Clock size={13} />
              {question.time_limit}s limit
            </span>
          )}
        </div>

        {/* Question Prompt */}
        <div
          style={{
            padding: '18px 20px',
            borderRadius: 12,
            background: 'var(--s2, #f8fafc)',
            border: '1px solid var(--bd, #e2e8f0)',
            color: 'var(--tx, #0f172a)',
            fontSize: '1.02rem',
            lineHeight: 1.65,
            fontWeight: 500
          }}
        >
          {question.question_text}
        </div>

        {/* Options */}
        {renderOptions(question)}

        {/* Code Template */}
        {question.code_template && (
          <div style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--c1, #1d4ed8)', marginBottom: 8 }}>
              <Terminal size={14} /> Starter Code Template
            </div>
            <pre
              style={{
                margin: 0,
                background: '#0b1329',
                color: '#e2e8f0',
                padding: '16px 18px',
                borderRadius: 12,
                fontSize: '0.86rem',
                lineHeight: 1.6,
                overflow: 'auto',
                maxHeight: 320,
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              {question.code_template}
            </pre>
          </div>
        )}

        {/* Metadata Footer Grid */}
        <div
          style={{
            marginTop: 24,
            paddingTop: 20,
            borderTop: '1px solid var(--bd, #e2e8f0)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 14
          }}
        >
          <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--s2, #f8fafc)', border: '1px solid var(--bd, #e2e8f0)' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--mu, #64748b)', textTransform: 'uppercase', marginBottom: 4 }}>Question Type</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--tx, #0f172a)' }}>{qType.toUpperCase()}</div>
          </div>

          <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--s2, #f8fafc)', border: '1px solid var(--bd, #e2e8f0)' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--mu, #64748b)', textTransform: 'uppercase', marginBottom: 4 }}>Weightage</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--tx, #0f172a)' }}>{question.marks || 1} Marks</div>
          </div>

          <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--s2, #f8fafc)', border: '1px solid var(--bd, #e2e8f0)' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--mu, #64748b)', textTransform: 'uppercase', marginBottom: 4 }}>Sequence Index</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--tx, #0f172a)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Layers size={14} style={{ color: 'var(--c1)' }} /> #{question.order_index ?? 1}
            </div>
          </div>

          {question.time_limit && (
            <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--s2, #f8fafc)', border: '1px solid var(--bd, #e2e8f0)' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--mu, #64748b)', textTransform: 'uppercase', marginBottom: 4 }}>Time Limit</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--tx, #0f172a)' }}>{question.time_limit} seconds</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
