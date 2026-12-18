import React, { useState, useEffect, useRef } from 'react';

/**
 * Lightweight IntersectionObserver hook for subtle scroll-reveal choreography.
 * Automatically renders visible when prefers-reduced-motion is enabled.
 */
export function useRevealRef(threshold = 0.14) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (visible) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, threshold]);

  return [ref, visible];
}

/**
 * Smooth SVG Area/Line Telemetry Chart with interactive hover crosshair & tooltip.
 */
export function TelemetryAreaChart({
  data,
  xKey = 't',
  series = [],
  height = 170,
  theme = 'light',
  ariaLabel = 'Telemetry chart',
  unit = '',
}) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const svgW = 520;
  const svgH = height;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const chartW = svgW - padL - padR;
  const chartH = svgH - padT - padB;

  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.07)';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  const maxVals = series.map((s) => s.max || Math.max(...data.map((d) => Number(d[s.key]) || 0), 1));
  const primaryMax = maxVals[0] || 100;

  const getX = (i) => padL + (data.length <= 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
  const getY = (val, sIdx) => {
    const mx = maxVals[sIdx] || primaryMax;
    const ratio = Math.max(0, Math.min(1, Number(val) / mx));
    return padT + chartH - ratio * chartH;
  };

  const buildPath = (s, sIdx) => {
    if (!data.length) return '';
    return data
      .map((d, i) => `${i === 0 ? 'M' : 'L'}${getX(i).toFixed(1)},${getY(d[s.key], sIdx).toFixed(1)}`)
      .join(' ');
  };

  const buildArea = (s, sIdx) => {
    if (!data.length) return '';
    const line = buildPath(s, sIdx);
    const lastX = getX(data.length - 1).toFixed(1);
    const firstX = getX(0).toFixed(1);
    const baseY = (padT + chartH).toFixed(1);
    return `${line} L${lastX},${baseY} L${firstX},${baseY} Z`;
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * svgW;
    const clamped = Math.max(padL, Math.min(svgW - padR, relX));
    const idx = Math.round(((clamped - padL) / chartW) * (data.length - 1));
    setHoverIdx(Math.max(0, Math.min(data.length - 1, idx)));
  };

  const activePoint = hoverIdx !== null ? data[hoverIdx] : null;
  const activeX = hoverIdx !== null ? getX(hoverIdx) : 0;

  return (
    <div className={`nx-viz-chart-wrap ${isDark ? 'is-dark' : ''}`}>
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="nx-viz-svg"
        role="img"
        aria-label={ariaLabel}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          {series.map((s, idx) => (
            <linearGradient key={s.key} id={`nxGrad-${theme}-${s.key}-${idx}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={isDark ? '0.32' : '0.22'} />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
            </linearGradient>
          ))}
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = padT + chartH - tick * chartH;
          const tickVal = Math.round(primaryMax * tick);
          return (
            <g key={tick}>
              <line x1={padL} x2={svgW - padR} y1={y} y2={y} stroke={gridColor} strokeDasharray={tick === 0 ? undefined : '3 4'} />
              <text x={padL - 7} y={y + 3.5} textAnchor="end" fontSize="9.5" fill={labelColor} fontFamily="JetBrains Mono, monospace">
                {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(tickVal % 1000 === 0 ? 0 : 1)}k` : `${tickVal}${unit}`}
              </text>
            </g>
          );
        })}

        {/* Areas + strokes */}
        {series.map((s, sIdx) => (
          <g key={s.key}>
            <path d={buildArea(s, sIdx)} fill={`url(#nxGrad-${theme}-${s.key}-${sIdx})`} />
            <path
              d={buildPath(s, sIdx)}
              fill="none"
              stroke={s.color}
              strokeWidth={sIdx === 0 ? '2.2' : '1.9'}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? '4 4' : undefined}
            />
          </g>
        ))}

        {/* X axis ticks */}
        {data.map((d, i) => {
          const step = Math.max(1, Math.floor((data.length - 1) / 5));
          if (i !== 0 && i !== data.length - 1 && i % step !== 0) return null;
          return (
            <text
              key={`${d[xKey]}-${i}`}
              x={getX(i)}
              y={svgH - 7}
              textAnchor="middle"
              fontSize="9.5"
              fill={labelColor}
              fontFamily="JetBrains Mono, monospace"
            >
              {d[xKey]}
            </text>
          );
        })}

        {/* Hover crosshair */}
        {hoverIdx !== null && (
          <g>
            <line
              x1={activeX}
              x2={activeX}
              y1={padT}
              y2={padT + chartH}
              stroke={isDark ? 'rgba(129,140,248,0.55)' : 'rgba(67,56,202,0.4)'}
              strokeDasharray="3 3"
            />
            {series.map((s, sIdx) => (
              <circle
                key={s.key}
                cx={activeX}
                cy={getY(activePoint[s.key], sIdx)}
                r="4"
                fill={s.color}
                stroke={isDark ? '#090d16' : '#ffffff'}
                strokeWidth="2"
              />
            ))}
          </g>
        )}
      </svg>

      {activePoint && (
        <div
          className={`nx-viz-tooltip ${isDark ? 'is-dark' : ''}`}
          style={{
            left: `${Math.min(72, Math.max(14, (activeX / svgW) * 100))}%`,
          }}
        >
          <span className="nx-viz-tt-time">{activePoint[xKey]}</span>
          {series.map((s) => (
            <div key={s.key} className="nx-viz-tt-row">
              <span className="nx-viz-tt-dot" style={{ background: s.color }} />
              <span>{s.label}:</span>
              <strong>{s.format ? s.format(activePoint[s.key]) : activePoint[s.key]}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Multi-segment SVG Donut / Ring Gauge.
 */
export function DonutGauge({
  segments = [],
  size = 96,
  strokeWidth = 10,
  centerValue = '',
  centerLabel = '',
  theme = 'light',
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + (Number(s.value) || 0), 0) || 1;
  let cumulative = 0;

  return (
    <div className="nx-donut-wrap" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={theme === 'dark' ? 'rgba(148,163,184,0.16)' : '#e2e8f0'}
          strokeWidth={strokeWidth}
        />
        {segments.map((seg, i) => {
          const frac = (Number(seg.value) || 0) / total;
          const dashLen = frac * circumference;
          const offset = -(cumulative * circumference);
          cumulative += frac;
          return (
            <circle
              key={`${seg.label}-${i}`}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dashLen} ${circumference}`}
              strokeDashoffset={offset}
              strokeLinecap={segments.length === 1 ? 'round' : 'butt'}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          );
        })}
      </svg>
      <div className={`nx-donut-center ${theme === 'dark' ? 'is-dark' : ''}`}>
        <strong>{centerValue}</strong>
        {centerLabel && <span>{centerLabel}</span>}
      </div>
    </div>
  );
}

/**
 * Pure-CSS animated ambient audio waveform equalizer.
 */
export function LiveWaveformBars({ bars = 12, tone = 'emerald', height = 22 }) {
  const heights = [38, 62, 46, 84, 52, 72, 34, 90, 58, 42, 76, 48, 66, 40, 82, 54];
  return (
    <div
      className={`nx-wave-bars tone-${tone}`}
      style={{ height }}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, idx) => (
        <span
          key={idx}
          style={{
            height: `${heights[idx % heights.length]}%`,
            animationDelay: `${(idx * 0.09).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Clean Bar Histogram SVG for Score / Response Distributions.
 */
export function MiniHistogram({
  bars = [],
  height = 96,
  highlightColor = '#1d4ed8',
  baseColor = '#cbd5e1',
  theme = 'light',
}) {
  const maxVal = Math.max(...bars.map((b) => Number(b.value) || 0), 1);
  const labelColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const valColor = theme === 'dark' ? '#f8fafc' : '#0b1329';

  return (
    <div className="nx-histo-grid" style={{ minHeight: height }}>
      {bars.map((b) => {
        const pct = Math.max(8, Math.round(((Number(b.value) || 0) / maxVal) * 100));
        return (
          <div key={b.label} className="nx-histo-col">
            <span className="nx-histo-val" style={{ color: valColor }}>
              {b.displayValue || b.value}
            </span>
            <div className="nx-histo-track">
              <div
                className="nx-histo-fill"
                style={{
                  height: `${pct}%`,
                  background: b.highlight ? highlightColor : (b.color || baseColor),
                }}
              />
            </div>
            <span className="nx-histo-lbl" style={{ color: labelColor }}>
              {b.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
