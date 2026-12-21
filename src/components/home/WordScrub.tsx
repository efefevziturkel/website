'use client';

import React, { useMemo, useRef } from 'react';
import type { ScrubWordToken } from '@/data/siteContent';
import { useScrollProgress } from './useScrollProgress';

type Vars = React.CSSProperties & Record<`--${string}`, number>;

/**
 * Words light up one after another with the scroll while a small label rides above them.
 * The sentence stays pinned along .ws-track so there is time to read it. Styles: .ws in home.css
 */
export function WordScrub({ tokens }: { tokens: readonly ScrubWordToken[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const stickerRef = useRef<HTMLSpanElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const text = tokens.map((t) => t.text).join(' ');

  /** The label shown while each word is active */
  const labels = useMemo(() => {
    let current = tokens.find((t) => t.sticker) ?? tokens[0];
    return tokens.map((t) => (t.sticker ? (current = t) : current));
  }, [tokens]);

  // Ends while the sentence is still pinned, before the cards under it come into view
  useScrollProgress(trackRef, { from: 0.8, to: 0.88, key: text }, (track, p) => {
    track.style.setProperty('--ws-p', p.toFixed(4));

    const box = boxRef.current;
    const sticker = stickerRef.current;
    const at = p * (tokens.length - 1);
    const a = wordRefs.current[Math.floor(at)];
    const b = wordRefs.current[Math.ceil(at)];
    if (!box || !sticker || !a || !b) return;

    const label = labels[Math.round(at)];
    if (sticker.textContent !== label.sticker) sticker.textContent = label.sticker ?? '';
    sticker.dataset.color = label.stickerColor ?? 'blue';

    // The label sits on the top edge of the word, on whichever line that word wrapped to
    const t = at % 1;
    const centre = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2;
    const x = centre(a) + (centre(b) - centre(a)) * t - sticker.offsetWidth / 2;
    const y = a.offsetTop + (b.offsetTop - a.offsetTop) * t - sticker.offsetHeight * 0.5;
    const max = box.offsetWidth - sticker.offsetWidth;
    const tilt = -2.2 + Math.sin(at * 1.4) * 2;
    sticker.style.transform = `translate3d(${Math.max(0, Math.min(max, x)).toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
  });

  return (
    <div className="ws-track" ref={trackRef} style={{ '--ws-n': tokens.length } as Vars}>
      <div className="ws" ref={boxRef}>
        <span className="ws-sticker" ref={stickerRef} data-color={labels[0].stickerColor} aria-hidden="true">
          {labels[0].sticker}
        </span>
        <p>
          {tokens.map((t, i) => (
            <React.Fragment key={i}>
              {i > 0 && ' '}
              <span
                className={t.pill ? `ws-word is-${t.pill}` : 'ws-word'}
                style={{ '--i': i } as Vars}
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
              >
                {t.text}
              </span>
            </React.Fragment>
          ))}
        </p>
      </div>
    </div>
  );
}
