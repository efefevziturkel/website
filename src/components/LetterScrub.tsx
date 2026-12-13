'use client';

import React, { useEffect, useRef } from 'react';
import { SPATIAL_BREAKPOINT_PX, roomDwellProgress } from '@/context/SpatialContext';
import type { LetterScrubSegment } from '@/data/siteContent';

interface LetterScrubProps {
  segments: readonly LetterScrubSegment[];
  /** Z-Room index (0..5) whose dwell window drives the reveal in 3D mode */
  roomIndex: number;
  /** Share of the room's dwell the reveal takes */
  span?: number;
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** Letters slide up into place one by one, driven by scroll (3D depth or page position). */
export function LetterScrub({ segments, roomIndex, span = 0.9 }: LetterScrubProps) {
  const rootRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>('.letter-scrub-char'));
    const count = letters.length;
    const pills = Array.from(root.querySelectorAll<HTMLElement>('.letter-scrub-pill')).map(
      (el) => ({ el, start: letters.indexOf(el.querySelector('.letter-scrub-char') as HTMLElement) })
    );
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseMq = window.matchMedia('(pointer: coarse)');

    /** How many letters are mid-slide at any moment */
    const WAVE = 14;
    let smooth = 0;
    let applied = -1;
    let animId = 0;

    const target = (): number | null => {
      if (reduceMq.matches) return 1;
      if (window.innerWidth <= SPATIAL_BREAKPOINT_PX || coarseMq.matches) {
        const r = root.getBoundingClientRect();
        const vh = window.innerHeight;
        // Starts as the text enters the screen, done once its end reaches 70% height
        return clamp01((vh * 0.92 - r.top) / (vh * 0.22 + r.height));
      }
      const depth =
        (window as unknown as { __bonanzaRawDepth?: number }).__bonanzaRawDepth ?? 0;
      if (depth < roomIndex - 1 || depth > roomIndex + 1) return null;
      return roomDwellProgress(depth, roomIndex, span);
    };

    const tick = () => {
      animId = requestAnimationFrame(tick);
      const t = target();
      if (t === null) return;
      smooth += (t - smooth) * 0.14;
      if (Math.abs(t - smooth) < 0.0005) smooth = t;
      if (smooth === applied) return;

      const head = smooth * (count + WAVE);
      const prevHead = applied < 0 ? null : applied * (count + WAVE);
      const from = prevHead === null ? 0 : Math.floor(Math.min(head, prevHead)) - WAVE - 1;
      const to = prevHead === null ? count - 1 : Math.ceil(Math.max(head, prevHead)) + 1;
      applied = smooth;

      for (let i = Math.max(0, from); i <= Math.min(count - 1, to); i++) {
        const p = clamp01((head - i) / WAVE);
        const eased = 1 - (1 - p) ** 3;
        letters[i].style.opacity = (0.14 + 0.86 * eased).toFixed(3);
        letters[i].style.transform =
          p >= 1 ? 'none' : `translate3d(0, ${((1 - eased) * 0.6).toFixed(3)}em, 0)`;
      }

      // Pills tilt into place as their first letters arrive
      for (const { el, start } of pills) {
        el.style.setProperty('--pill-in', clamp01((head - start) / WAVE).toFixed(3));
      }
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [segments, roomIndex, span]);

  const fullText = segments.map((s) => s.text).join(' ');

  return (
    <div className="letter-scrub">
      <p className="letter-scrub-sr">{fullText}</p>
      <p ref={rootRef} key={fullText} className="letter-scrub-text" aria-hidden="true">
        {segments.map((seg, sIdx) => {
          const words = seg.text.split(' ').map((word, wIdx) => (
            <React.Fragment key={wIdx}>
              {wIdx > 0 && ' '}
              <span className="letter-scrub-word">
                {Array.from(word).map((ch, cIdx) => (
                  <span key={cIdx} className="letter-scrub-char">
                    {ch}
                  </span>
                ))}
              </span>
            </React.Fragment>
          ));
          return (
            <React.Fragment key={sIdx}>
              {seg.color ? (
                <span className={`letter-scrub-pill is-${seg.color}`}>{words}</span>
              ) : (
                words
              )}{' '}
            </React.Fragment>
          );
        })}
      </p>
    </div>
  );
}
