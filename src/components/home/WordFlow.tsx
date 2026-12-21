'use client';

import React, { useRef } from 'react';
import type { KineticPart } from './KineticText';
import { useScrollProgress } from './useScrollProgress';

type Vars = React.CSSProperties & Record<`--${string}`, number>;

/** A long paragraph whose words light up as it scrolls past; coloured parts become pills. Styles: .ws-word in home.css */
export function WordFlow({ parts, className = '' }: { parts: readonly KineticPart[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const text = parts.map((p) => p.text).join(' ');
  // A coloured part stays one piece, so its pill never splits
  const words = parts.flatMap((p) => (p.color ? [p] : p.text.split(' ').map((w): KineticPart => ({ text: w }))));

  // Done while the paragraph is still in the lower half, so reading never waits for the scroll
  useScrollProgress(ref, { from: 0.96, to: 0.68, key: text }, (el, p) => el.style.setProperty('--ws-p', p.toFixed(4)));

  return (
    <p className={`ws-flow ${className}`} ref={ref} style={{ '--ws-n': words.length } as Vars}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          <span className={w.color ? `ws-word is-${w.color}` : 'ws-word'} style={{ '--i': i } as Vars}>
            {w.text}
          </span>
        </React.Fragment>
      ))}
    </p>
  );
}
