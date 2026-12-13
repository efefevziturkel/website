'use client';

import React, { useEffect, useRef, useState } from 'react';
import { SPATIAL_BREAKPOINT_PX, roomDwellProgress } from '@/context/SpatialContext';
import type { PillAccent, ScrubWordToken } from '@/data/siteContent';

interface ScrubTextRevealProps {
  tokens: readonly ScrubWordToken[];
  /** Z-Room index (0..5) to bind word-by-word scrub directly to 3D Z-flight depth */
  roomIndex: number;
  size?: 'xl' | 'md';
  hintText?: string;
}

interface WordCoord {
  cx: number;
  topY: number;
}

export function ScrubTextReveal({
  tokens,
  roomIndex,
  size = 'xl',
  hintText,
}: ScrubTextRevealProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stickerRef = useRef<HTMLDivElement | null>(null);
  const stickerTextRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const innerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pillBgRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pillOverlayRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [isStaticFallback, setIsStaticFallback] = useState<boolean>(false);

  useEffect(() => {
    const checkFallback = () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile =
        window.innerWidth <= SPATIAL_BREAKPOINT_PX ||
        window.matchMedia('(pointer: coarse)').matches;
      setIsStaticFallback(reduce || mobile);
    };
    checkFallback();
    window.addEventListener('resize', checkFallback, { passive: true });
    return () => window.removeEventListener('resize', checkFallback);
  }, []);

  useEffect(() => {
    if (isStaticFallback) return;

    const stage = stageRef.current;
    const sticker = stickerRef.current;
    const stickerLabel = stickerTextRef.current;
    if (!stage) return;

    let coords: WordCoord[] = [];
    let stageWidth = 1;

    const measure = () => {
      // Measure unscaled local coordinates using offsetLeft/offsetTop so parent 3D Z-scale never skews offsets!
      stageWidth = Math.max(1, stage.offsetWidth);
      coords = tokens.map((_, idx) => {
        const el = slotRefs.current[idx];
        if (!el) return { cx: 40, topY: 52 };
        return {
          cx: el.offsetLeft + el.offsetWidth * 0.5,
          topY: el.offsetTop,
        };
      });
    };

    measure();
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    const stickerLookup: { text: string; color: PillAccent }[] = [];
    let currentSticker = {
      text: tokens.find((t) => t.sticker)?.sticker || 'AI + Mühendislik',
      color: (tokens.find((t) => t.stickerColor)?.stickerColor || 'blue') as PillAccent,
    };
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].sticker) {
        currentSticker = {
          text: tokens[i].sticker as string,
          color: (tokens[i].stickerColor || tokens[i].pill || 'blue') as PillAccent,
        };
      }
      stickerLookup.push(currentSticker);
    }

    let smoothP = 0;
    let stickerX = coords[0]?.cx ?? 60;
    let stickerY = (coords[0]?.topY ?? 52) - 38;
    let lastStickerText = '';
    let lastStickerColor = '';
    let animId = 0;

    const tick = () => {
      animId = requestAnimationFrame(tick);

      const rawDepth =
        (window as unknown as { __bonanzaRawDepth?: number }).__bonanzaRawDepth ?? 0;

      // Skip DOM updates when camera is far away from this room
      if (rawDepth < roomIndex - 1 || rawDepth > roomIndex + 1) return;

      // Scrub fills word by word only while the room is parked (dwell window)
      const targetP = roomDwellProgress(rawDepth, roomIndex, 0.9);

      smoothP += (targetP - smoothP) * 0.12;
      if (Math.abs(targetP - smoothP) < 0.0005) {
        smoothP = targetP;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${smoothP.toFixed(4)})`;
      }

      const count = tokens.length;
      const scaled = smoothP * count;

      for (let i = 0; i < count; i++) {
        const wP = Math.max(0, Math.min(1, (scaled - i * 0.9) / 1.1));
        const inner = innerRefs.current[i];
        const pillBg = pillBgRefs.current[i];
        const pillOverlay = pillOverlayRefs.current[i];
        const tok = tokens[i];

        if (inner) {
          const lift = (1 - wP) * 4;
          if (tok.pill === 'blue') {
            inner.style.opacity = (0.2 * (1 - wP)).toFixed(3);
            inner.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
          } else {
            inner.style.opacity = (0.2 + 0.8 * wP).toFixed(3);
            inner.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
          }
        }

        if (pillBg) {
          const s = 0.88 + 0.12 * wP;
          pillBg.style.opacity = wP.toFixed(3);
          pillBg.style.transform = `scale(${s.toFixed(3)})`;
        }

        if (pillOverlay) {
          const lift = (1 - wP) * 4;
          pillOverlay.style.opacity = wP.toFixed(3);
          pillOverlay.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
        }
      }

      if (sticker && stickerLabel && coords.length > 0) {
        const activeFloat = Math.max(0, Math.min(count - 1, smoothP * (count - 1)));
        const i0 = Math.floor(activeFloat);
        const i1 = Math.min(count - 1, i0 + 1);
        const frac = activeFloat - i0;

        const c0 = coords[i0] || coords[0];
        const c1 = coords[i1] || c0;

        const rawTargetX = c0.cx + (c1.cx - c0.cx) * frac;
        // Always ride above the first line so the sticker never covers words
        const rawTargetY = coords[0].topY - 38;

        const sw = sticker.offsetWidth || 140;
        const clampedX = Math.max(
          sw * 0.5,
          Math.min(stageWidth - sw * 0.5, rawTargetX)
        );

        stickerX += (clampedX - stickerX) * 0.25;
        stickerY += (rawTargetY - stickerY) * 0.25;

        const stickerMeta =
          stickerLookup[Math.round(activeFloat)] || stickerLookup[0];
        if (stickerMeta.text !== lastStickerText) {
          lastStickerText = stickerMeta.text;
          stickerLabel.textContent = stickerMeta.text;
        }
        if (stickerMeta.color !== lastStickerColor) {
          lastStickerColor = stickerMeta.color;
          sticker.setAttribute('data-accent', stickerMeta.color);
        }

        const tilt = -2.2 + Math.sin(activeFloat * 1.4) * 2.0;
        sticker.style.opacity = '1';
        sticker.style.transform = `translate3d(${(stickerX - sw * 0.5).toFixed(1)}px, ${stickerY.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [isStaticFallback, roomIndex, tokens]);

  if (isStaticFallback) {
    return (
      <div className="scrub-static-inline">
        <p className={`scrub-sentence scrub-sentence-${size} is-static`}>
          {tokens.map((tok, idx) => (
            <React.Fragment key={`${tok.text}-${idx}`}>
              <span
                className={`scrub-word-slot ${tok.pill ? `is-pill pill-${tok.pill}` : ''}`}
              >
                <span className="scrub-word-static">{tok.text}</span>
              </span>{' '}
            </React.Fragment>
          ))}
        </p>
      </div>
    );
  }

  return (
    <div className="scrub-z-wrapper">
      <div ref={stageRef} className="scrub-sentence-stage">
        <div
          ref={stickerRef}
          className="scrub-floating-sticker"
          data-accent="blue"
          aria-hidden="true"
        >
          <span className="scrub-sticker-dot" />
          <span ref={stickerTextRef}>
            {tokens.find((t) => t.sticker)?.sticker || ''}
          </span>
        </div>

        <p className={`scrub-sentence scrub-sentence-${size}`}>
          {tokens.map((tok, idx) => (
            <React.Fragment key={`${tok.text}-${idx}`}>
              <span
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className={`scrub-word-slot ${tok.pill ? 'has-pill' : ''}`}
              >
                {tok.pill && (
                  <span
                    ref={(el) => {
                      pillBgRefs.current[idx] = el;
                    }}
                    className={`scrub-pill-bg pill-bg-${tok.pill}`}
                    aria-hidden="true"
                  />
                )}
                <span
                  ref={(el) => {
                    innerRefs.current[idx] = el;
                  }}
                  className="scrub-word-inner"
                >
                  {tok.text}
                </span>
                {tok.pill && (
                  <span
                    ref={(el) => {
                      pillOverlayRefs.current[idx] = el;
                    }}
                    className={`scrub-word-overlay-light ${tok.pill === 'blue' ? '' : 'is-ink'}`}
                    aria-hidden="true"
                  >
                    {tok.text}
                  </span>
                )}
              </span>{' '}
            </React.Fragment>
          ))}
        </p>
      </div>

      {hintText && (
        <div className="scrub-meta-bar" aria-hidden="true">
          <div className="scrub-mini-rail">
            <div ref={progressBarRef} className="scrub-mini-fill" />
          </div>
          <span className="scrub-hint-label">{hintText}</span>
        </div>
      )}
    </div>
  );
}
