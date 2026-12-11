'use client';

import React from 'react';

interface LedMatrixDisplayProps {
  text: string;
  tone?: 'dark' | 'light';
  accent?: 'lime' | 'blue' | 'pink';
}

const LED_PATTERN = [
  1, 0, 1, 1, 0, 1, 0, 1,
  0, 1, 1, 0, 1, 1, 1, 0,
  1, 1, 0, 1, 0, 1, 0, 1,
];

export function LedMatrixDisplay({
  text,
  tone = 'dark',
  accent = 'lime',
}: LedMatrixDisplayProps) {
  return (
    <div className={`led-badge led-tone-${tone} led-accent-${accent}`}>
      <span className="led-dot-grid" aria-hidden="true">
        {LED_PATTERN.map((lit, i) => (
          <span
            key={i}
            className={`led-pixel ${lit ? 'is-lit' : ''}`}
            style={{ animationDelay: `${(i % 8) * 0.14}s` }}
          />
        ))}
      </span>
      <span className="led-badge-text">{text}</span>
    </div>
  );
}
