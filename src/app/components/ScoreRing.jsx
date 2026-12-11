'use client';

import { useEffect, useId, useState } from 'react';

export default function ScoreRing({ value, label, size = 72, showLabel = true }) {
  const numeric =
    value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))
      ? Math.max(0, Math.min(100, Number(value)))
      : null;

  const rawId = useId();
  const gradientId = `score-grad-${rawId.replace(/:/g, '')}`;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const [mounted, setMounted] = useState(false);
  const [displayValue, setDisplayValue] = useState(numeric == null ? null : 0);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (numeric == null) {
      setDisplayValue(null);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplayValue(Math.round(numeric));
      return;
    }

    let frame = 0;
    const duration = 700;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(numeric * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [numeric]);

  const targetOffset = numeric == null ? circumference : circumference * (1 - numeric / 100);
  const offset = mounted ? targetOffset : circumference;

  return (
    <span
      className="score-ring-wrap"
      style={{ width: size }}
      title={label ? `${label}: ${numeric ?? 'Not scored'}${numeric == null ? '' : '/100'}` : undefined}
    >
      <svg
        className="score-ring"
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label={`${label || 'Score'}: ${numeric == null ? 'not scored' : `${Math.round(numeric)} out of 100`}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <circle className="score-ring-track" cx="50" cy="50" r={radius} />
        <circle
          className="score-ring-value"
          cx="50"
          cy="50"
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <text className="score-ring-number" x="50" y="55" textAnchor="middle">
          {displayValue == null ? '—' : displayValue}
        </text>
      </svg>
      {showLabel && label && <small className="score-ring-label">{label}</small>}
    </span>
  );
}
