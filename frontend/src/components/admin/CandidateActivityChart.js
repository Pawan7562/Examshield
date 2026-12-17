import React, { useState, useRef, useCallback, useMemo } from 'react';
import { formatIST, isExamEnded, isExamStartable } from '../../utils/timezone';
import { NexifyIcon } from './NexifyIcons';

const W = 640;
const H = 240;
const L = 40;
const B = 32;
const T = 14;

const curve = (pts) =>
  pts.reduce((a, p, i, r) => {
    if (!i) return `M${p[0]} ${p[1]}`;
    const q = r[i - 1];
    const c = (p[0] - q[0]) / 2;
    return a + ` C${q[0] + c} ${q[1]} ${p[0] - c} ${p[1]} ${p[0]} ${p[1]}`;
  }, '');

export default function CandidateActivityChart({
  stats,
  upcomingExams = [],
  loading = false,
  onCreateExam
}) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'upcoming' | 'completed'
  const [tipState, setTipState] = useState({ visible: false, text: '', left: 0, top: 0 });
  const [cursorState, setCursorState] = useState({ visible: false, x: 0, y1: 0, y2: 0 });
  const svgRef = useRef(null);

  const seriesData = useMemo(() => {
    const list = Array.isArray(upcomingExams) ? [...upcomingExams] : [];
    const filtered = list.filter((exam) => {
      const ended = isExamEnded(exam) || exam.status === 'completed';
      if (filterMode === 'upcoming') return !ended;
      if (filterMode === 'completed') return ended;
      return true;
    });

    const ordered = filtered
      .sort((a, b) => new Date(a.date_time || 0) - new Date(b.date_time || 0))
      .slice(-10);

    if (ordered.length === 1) {
      const e = ordered[0];
      const count = Number(e.student_count ?? stats?.totalStudents ?? 0);
      const dur = Number(e.duration ?? 60);
      return [
        { label: 'Baseline', title: 'Pre-Schedule Baseline', count: 0, duration: 0 },
        {
          label: e.date_time ? formatIST(e.date_time, 'shortDate') || 'Exam 1' : 'Exam 1',
          title: e.title || e.name || 'Scheduled Assessment',
          count,
          duration: dur,
          isLive: isExamStartable(e) && !isExamEnded(e)
        }
      ];
    }

    return ordered.map((e, idx) => ({
      label: e.date_time ? (e.title || e.name || `E${idx + 1}`).slice(0, 10) : `Exam ${idx + 1}`,
      title: e.title || e.name || `Examination ${idx + 1}`,
      count: Number(e.student_count ?? stats?.totalStudents ?? 0),
      duration: Number(e.duration ?? 60),
      isLive: isExamStartable(e) && !isExamEnded(e)
    }));
  }, [upcomingExams, filterMode, stats]);

  const maxVal = useMemo(() => {
    if (!seriesData.length) return 100;
    const rawMax = Math.max(
      ...seriesData.map((d) => Math.max(d.count, d.duration)),
      20
    );
    return Math.ceil(rawMax / 20) * 20;
  }, [seriesData]);

  const getX = useCallback(
    (i) => (seriesData.length <= 1 ? L : L + (i * (W - L - 16)) / (seriesData.length - 1)),
    [seriesData.length]
  );

  const getY = useCallback(
    (v) => T + (H - T - B) * (1 - v / maxVal),
    [maxVal]
  );

  const handlePointerMove = (e) => {
    const svg = svgRef.current;
    if (!svg || seriesData.length === 0) return;
    const rc = svg.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const px = ((clientX - rc.left) / rc.width) * W;

    const idx = Math.max(
      0,
      Math.min(
        seriesData.length - 1,
        Math.round(((px - L) / Math.max(1, W - L - 16)) * (seriesData.length - 1))
      )
    );

    const item = seriesData[idx];
    const xVal = getX(idx);
    const yValA = getY(item.count);
    const yValB = getY(item.duration);

    setCursorState({ visible: true, x: xVal, y1: yValA, y2: yValB });
    setTipState({
      visible: true,
      text: `${item.title}: ${item.count} candidates · ${item.duration}m`,
      left: (xVal / W) * rc.width,
      top: Math.max(24, (Math.min(yValA, yValB) / H) * rc.height)
    });
  };

  const handlePointerLeave = () => {
    setTipState((s) => ({ ...s, visible: false }));
    setCursorState((s) => ({ ...s, visible: false }));
  };

  const ptsA = seriesData.map((d, i) => [getX(i), getY(d.count)]);
  const ptsB = seriesData.map((d, i) => [getX(i), getY(d.duration)]);
  const baseY = getY(0);

  const pathA = ptsA.length ? curve(ptsA) : '';
  const pathB = ptsB.length ? curve(ptsB) : '';
  const areaA = ptsA.length
    ? `${pathA} L${ptsA[ptsA.length - 1][0]} ${baseY} L${ptsA[0][0]} ${baseY}Z`
    : '';

  const yTicks = [0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal];

  return (
    <article className="card pad rise" style={{ '--d': 2 }}>
      <div className="ph">
        <div>
          <h2>Examination throughput &amp; schedule</h2>
          <p>Assigned candidates and session durations across recent assessments</p>
        </div>
        <div className="seg" id="seg">
          <button
            type="button"
            className={filterMode === 'all' ? 'on' : ''}
            onClick={() => setFilterMode('all')}
          >
            All ({upcomingExams?.length ?? 0})
          </button>
          <button
            type="button"
            className={filterMode === 'upcoming' ? 'on' : ''}
            onClick={() => setFilterMode('upcoming')}
          >
            Upcoming
          </button>
          <button
            type="button"
            className={filterMode === 'completed' ? 'on' : ''}
            onClick={() => setFilterMode('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      {seriesData.length > 0 ? (
        <>
          <div className="lg">
            <span>
              <i style={{ background: 'var(--c1)' }}></i>Assigned Candidates
            </span>
            <span>
              <i style={{ background: 'var(--gold)' }}></i>Duration (mins)
            </span>
          </div>

          <div className="cw">
            <svg
              id="chart"
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Examination activity and duration chart"
              onMouseMove={handlePointerMove}
              onTouchMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              onTouchEnd={handlePointerLeave}
            >
              <defs>
                <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--c1)" stopOpacity="0.18" />
                  <stop offset="1" stopColor="var(--c1)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {yTicks.map((v) => (
                <g key={v}>
                  <line
                    x1={L}
                    x2={W - 8}
                    y1={getY(v)}
                    y2={getY(v)}
                    stroke="var(--bd)"
                    strokeDasharray="2 5"
                  />
                  <text x="4" y={getY(v) + 4} fill="var(--mu)" fontSize="11">
                    {v}
                  </text>
                </g>
              ))}

              {seriesData.map((d, i) => {
                if (seriesData.length <= 6 || i % Math.ceil(seriesData.length / 5) === 0) {
                  return (
                    <text
                      key={i}
                      x={getX(i)}
                      y={H - 8}
                      fill="var(--mu)"
                      fontSize="10.5"
                      textAnchor="middle"
                    >
                      {d.label}
                    </text>
                  );
                }
                return null;
              })}

              <path d={areaA} fill="url(#ga)" />

              <path
                d={pathA}
                fill="none"
                stroke="var(--c1)"
                strokeWidth="2.4"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset="1"
                style={{ animation: 'draw 1s cubic-bezier(0.22, 0.61, 0.36, 1) forwards' }}
              />

              <path
                d={pathB}
                fill="none"
                stroke="var(--gold)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray="5 4"
              />

              {ptsA.map((pt, i) => (
                <circle
                  key={`pt-a-${i}`}
                  cx={pt[0]}
                  cy={pt[1]}
                  r="3.5"
                  fill="var(--sf)"
                  stroke="var(--c1)"
                  strokeWidth="2"
                />
              ))}

              <line
                y1={T}
                y2={H - B}
                x1={cursorState.x}
                x2={cursorState.x}
                stroke="var(--mu)"
                strokeDasharray="3 4"
                opacity={cursorState.visible ? 1 : 0}
                style={{ transition: 'opacity 0.15s' }}
              />

              <circle
                cx={cursorState.x}
                cy={cursorState.y1}
                r="5"
                fill="var(--sf)"
                stroke="var(--c1)"
                strokeWidth="2.4"
                opacity={cursorState.visible ? 1 : 0}
              />

              <circle
                cx={cursorState.x}
                cy={cursorState.y2}
                r="5"
                fill="var(--sf)"
                stroke="var(--gold)"
                strokeWidth="2.4"
                opacity={cursorState.visible ? 1 : 0}
              />
            </svg>

            <div
              className="tip"
              id="tip"
              style={{
                left: `${tipState.left}px`,
                top: `${tipState.top}px`,
                opacity: tipState.visible ? 1 : 0
              }}
            >
              {tipState.text}
            </div>
          </div>
        </>
      ) : (
        <div
          style={{
            marginTop: '18px',
            padding: '44px 20px',
            borderRadius: '12px',
            background: 'var(--s2)',
            border: '1px dashed var(--bd2)',
            textAlign: 'center'
          }}
        >
          <p style={{ margin: '0 0 14px', fontSize: '13.5px', color: 'var(--mu)' }}>
            {loading
              ? 'Loading institutional assessment telemetry...'
              : filterMode === 'all'
              ? `Ready with ${stats?.totalStudents ?? 0} enrolled candidate(s) and ${stats?.totalResults ?? 0} graded script(s). Schedule an exam to populate timeline curves.`
              : `No ${filterMode} examinations recorded in this view.`}
          </p>
          {!loading && onCreateExam && filterMode === 'all' && (
            <button type="button" className="btn pri" onClick={onCreateExam}>
              <NexifyIcon name="plus" />
              <span>Schedule Examination</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}
