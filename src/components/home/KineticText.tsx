'use client';

import React, { useRef } from 'react';
import { useScrollProgress } from './useScrollProgress';

export interface KineticPart {
  text: string;
  /** Puts the words in a tilted, coloured pill */
  color?: 'blue' | 'lime' | 'pink';
  /** Starts on its own line */
  line?: boolean;
}

interface KineticTextProps {
  parts: readonly KineticPart[];
  /**
   * scroll: letters follow the page scroll
   * load: letters play once when mounted
   * manual: the parent drives --kt-p (0..1) on the .kt element
   * still: finished text, no effect
   */
  mode?: 'scroll' | 'load' | 'manual' | 'still';
}

type Vars = React.CSSProperties & Record<`--${string}`, number>;

/** Letters slide up into place one by one; coloured parts tilt in with them. Styles: .kt in home.css */
export function KineticText({ parts, mode = 'scroll' }: KineticTextProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const fullText = parts.map((p) => p.text).join(' ');

  // Done while the heading is still in the lower part of the screen: it must never trail the text under it
  useScrollProgress(rootRef, { from: 0.94, to: 0.74, enabled: mode === 'scroll', key: fullText }, (el, p) =>
    el.style.setProperty('--kt-p', p.toFixed(4))
  );

  let index = 0;
  return (
    <>
      <span className="sr-only">{fullText}</span>
      <span
        key={fullText}
        ref={rootRef}
        className={`kt kt--${mode}`}
        style={{ '--kt-n': fullText.replace(/\s/g, '').length } as Vars}
        aria-hidden="true"
      >
        {parts.map((part, p) => {
          const start = index;
          const words = part.text.split(' ').map((word, w) => (
            <React.Fragment key={w}>
              {w > 0 && ' '}
              <span className="kt-word">
                {Array.from(word).map((ch, c) => (
                  <span key={c} className="kt-char" style={{ '--i': index++ } as Vars}>
                    {ch}
                  </span>
                ))}
              </span>
            </React.Fragment>
          ));
          const body = part.color ? (
            <span className={`kt-pill is-${part.color}`} style={{ '--i': start } as Vars}>
              {words}
            </span>
          ) : (
            words
          );
          return (
            <React.Fragment key={p}>
              {p > 0 && ' '}
              {part.line ? <span className="kt-line">{body}</span> : body}
            </React.Fragment>
          );
        })}
      </span>
    </>
  );
}
