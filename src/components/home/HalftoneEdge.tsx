'use client';

import React, { useEffect, useRef } from 'react';
import { drawHalftone, NIGHT, PAPER } from './halftone';

interface HalftoneEdgeProps {
  to: 'paper' | 'night';
  seed: number;
  className?: string;
}

/** Wavy halftone strip where a dark section turns into a light one, or the other way round. */
export function HalftoneEdge({ to, seed, className = '' }: HalftoneEdgeProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let visible = false;
    let last = '';

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const motion = !reduce.matches;
      const key = `${progress.toFixed(4)}|${rect.width}|${rect.height}`;
      // The wave only follows the scroll; between scrolls just the sparks keep flickering
      if (motion || key !== last) {
        last = key;
        drawHalftone(canvas, {
          shape: 'edge',
          fill: to === 'paper' ? PAPER : NIGHT,
          progress,
          time: now / 1000,
          motion,
          seed,
        });
      }
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      },
      { rootMargin: '10% 0px' }
    );
    io.observe(canvas);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, seed]);

  return (
    <div className={`tsl-edge tsl-edge--${to} ${className}`} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
