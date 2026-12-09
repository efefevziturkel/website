'use client';

import React, { useEffect, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { useSpatial } from '@/context/SpatialContext';
import { SITE_COPY } from '@/data/siteContent';
import { WebGLTunnelCanvas } from './WebGLTunnelCanvas';
import { LedMatrixDisplay } from './LedMatrixDisplay';

export function BonanzaIntro() {
  const { lang } = usePortfolio();
  const { introActive, introKey, setIntroActive } = useSpatial();
  const copy = SITE_COPY[lang];

  const [pct, setPct] = useState<number>(0);
  const [warpingOut, setWarpingOut] = useState<boolean>(false);

  useEffect(() => {
    if (!introActive) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rawHash = window.location.hash.replace('#', '');
    if (reduceMotion || (introKey === 0 && rawHash && rawHash !== 'hero')) {
      setIntroActive(false);
      return;
    }

    setPct(0);
    setWarpingOut(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIntroActive(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const TOTAL_MS = 1900;
    const WARP_MS = 1420;
    const startTs = performance.now();
    let animId = 0;
    let lastPct = -1;
    let didWarp = false;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const t = Math.min(1, elapsed / TOTAL_MS);
      // Smooth ease-out counter curve
      const eased = 1 - Math.pow(1 - t, 2.2);
      const nextPct = Math.min(100, Math.round(eased * 100));

      if (nextPct !== lastPct) {
        lastPct = nextPct;
        setPct(nextPct);
      }

      if (elapsed >= WARP_MS && !didWarp) {
        didWarp = true;
        setWarpingOut(true);
      }

      if (elapsed < TOTAL_MS) {
        animId = requestAnimationFrame(tick);
      } else {
        setIntroActive(false);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [introActive, introKey, setIntroActive]);

  if (!introActive) return null;

  return (
    <div
      className={`bonanza-intro-overlay ${warpingOut ? 'is-warping-out' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'Entering 3D studio' : '3B stüdyoya giriş'}
    >
      <WebGLTunnelCanvas introMode />

      <div className="bonanza-intro-center">
        <LedMatrixDisplay
          text={`PORTAL // ${String(pct).padStart(3, '0')}%`}
          tone="dark"
          accent="lime"
        />

        <div className="bonanza-intro-brand">
          <span>{copy.brandPre}</span>
          <span className="intro-lime-char">{copy.brandLimeChar}</span>
          <span>{copy.brandPost}</span>
        </div>

        <div className="bonanza-intro-rail" aria-hidden="true">
          <div
            className="bonanza-intro-rail-fill"
            style={{ transform: `scaleX(${(pct / 100).toFixed(3)})` }}
          />
        </div>
      </div>

      <button
        type="button"
        className="bonanza-intro-skip"
        onClick={() => setIntroActive(false)}
      >
        {lang === 'en' ? 'Skip · ESC' : 'Atla · ESC'}
      </button>
    </div>
  );
}
