'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { useSpatial } from '@/context/SpatialContext';

export function TunnelIntro() {
  const { lang } = usePortfolio();
  const { introKey, introActive, setIntroActive } = useSpatial();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [warping, setWarping] = useState<boolean>(false);

  useEffect(() => {
    if (!introActive) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rawHash = window.location.hash.replace('#', '');
    if (reduceMotion || (introKey === 0 && rawHash && rawHash !== 'hero')) {
      setIntroActive(false);
      return;
    }

    setWarping(false);
    setProgress(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIntroActive(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const canvas = canvasRef.current;
    if (!canvas) {
      window.removeEventListener('keydown', onKeyDown);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      window.removeEventListener('keydown', onKeyDown);
      return;
    }

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const TOTAL_MS = 2150;
    const WARP_START_MS = 1620;
    const startTs = performance.now();

    const RING_COUNT = 22;
    const rings = Array.from({ length: RING_COUNT }, (_, i) => ({
      z: (i + 1) / RING_COUNT,
      accent: i % 4 === 0,
    }));

    const STREAM_COUNT = 32;
    const streams = Array.from({ length: STREAM_COUNT }, (_, i) => {
      const side = i % 4;
      const t = ((i * 37) % 100) / 100 - 0.5;
      let sx = 0;
      let sy = 0;
      if (side === 0) {
        sx = t * 1.8;
        sy = -0.78;
      } else if (side === 1) {
        sx = t * 1.8;
        sy = 0.78;
      } else if (side === 2) {
        sx = -1.05;
        sy = t * 1.3;
      } else {
        sx = 1.05;
        sy = t * 1.3;
      }
      return { x: sx, y: sy, z: ((i * 19) % 100) / 100 + 0.08, amber: i % 5 === 0 };
    });

    let animId = 0;
    let lastPct = -1;
    let warped = false;

    const renderFrame = (now: number) => {
      const elapsed = now - startTs;
      const rawT = Math.min(1, elapsed / TOTAL_MS);

      const pct = Math.min(100, Math.round(rawT * 100));
      if (pct !== lastPct) {
        lastPct = pct;
        setProgress(pct);
      }

      if (elapsed >= WARP_START_MS && !warped) {
        warped = true;
        setWarping(true);
      }

      // Exponential acceleration during warp finale
      const speed = elapsed < WARP_START_MS ? 0.013 + rawT * 0.012 : 0.044;

      ctx.fillStyle = '#0B0C0E';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseW = Math.min(width * 0.92, 1180);
      const baseH = Math.min(height * 0.78, 680);

      // Subtle warm center core light inside the vault
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(width, height) * 0.42);
      glow.addColorStop(0, `rgba(240, 180, 41, ${0.14 + rawT * 0.16})`);
      glow.addColorStop(0.45, 'rgba(30, 34, 42, 0.16)');
      glow.addColorStop(1, 'rgba(11, 12, 14, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Longitudinal 3D tunnel perspective corner beams
      ctx.strokeStyle = 'rgba(237, 235, 228, 0.08)';
      ctx.lineWidth = 1;
      const corners: [number, number][] = [
        [0, 0],
        [width, 0],
        [0, height],
        [width, height],
        [width * 0.25, 0],
        [width * 0.75, 0],
        [width * 0.25, height],
        [width * 0.75, height],
      ];
      ctx.beginPath();
      for (const [x, y] of corners) {
        ctx.moveTo(x, y);
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();

      // Advance & draw 3D rectangular architectural tunnel portals (far -> near)
      rings.forEach((ring) => {
        ring.z -= speed;
        if (ring.z <= 0.03) {
          ring.z += 1.0;
        }
      });

      const sortedRings = [...rings].sort((a, b) => b.z - a.z);
      for (const ring of sortedRings) {
        const invZ = 1 / Math.max(0.06, ring.z * 2.4);
        const rw = baseW * invZ * 0.52;
        const rh = baseH * invZ * 0.52;
        const rx = cx - rw / 2;
        const ry = cy - rh / 2;

        const proximity = Math.max(0, Math.min(1, 1 - ring.z));
        const alpha = Math.pow(proximity, 1.45) * (ring.accent ? 0.85 : 0.34);

        ctx.strokeStyle = ring.accent
          ? `rgba(240, 180, 41, ${alpha.toFixed(3)})`
          : `rgba(237, 235, 228, ${alpha.toFixed(3)})`;
        ctx.lineWidth = ring.accent ? 1.5 : 1;
        ctx.strokeRect(rx, ry, rw, rh);

        // Tiny Figma corner tick brackets on highlighted amber portals
        if (ring.accent && proximity > 0.35) {
          const tick = Math.min(14, Math.max(5, rw * 0.02));
          ctx.fillStyle = `rgba(240, 180, 41, ${(alpha * 0.95).toFixed(3)})`;
          ctx.fillRect(rx - tick / 2, ry - tick / 2, tick, tick);
          ctx.fillRect(rx + rw - tick / 2, ry - tick / 2, tick, tick);
          ctx.fillRect(rx - tick / 2, ry + rh - tick / 2, tick, tick);
          ctx.fillRect(rx + rw - tick / 2, ry + rh - tick / 2, tick, tick);
        }
      }

      // High-speed 3D depth streaks flying past walls
      for (const s of streams) {
        const prevZ = s.z;
        s.z -= speed * 1.85;
        if (s.z <= 0.04) {
          s.z += 1.0;
          continue;
        }
        const scale1 = 1 / (prevZ * 2.1);
        const scale2 = 1 / (s.z * 2.1);
        const x1 = cx + s.x * baseW * 0.42 * scale1;
        const y1 = cy + s.y * baseH * 0.42 * scale1;
        const x2 = cx + s.x * baseW * 0.42 * scale2;
        const y2 = cy + s.y * baseH * 0.42 * scale2;

        const alpha = Math.max(0, Math.min(0.65, (1 - s.z) * 0.7));
        ctx.strokeStyle = s.amber
          ? `rgba(240, 180, 41, ${alpha.toFixed(3)})`
          : `rgba(237, 235, 228, ${(alpha * 0.5).toFixed(3)})`;
        ctx.lineWidth = s.amber ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      if (elapsed < TOTAL_MS) {
        animId = requestAnimationFrame(renderFrame);
      } else {
        setIntroActive(false);
      }
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [introKey, introActive, setIntroActive]);

  if (!introActive) return null;

  const isEn = lang === 'en';

  return (
    <div
      className={`tunnel-intro-overlay ${warping ? 'is-warping' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Entering studio tunnel' : 'Stüdyo tüneline giriş'}
    >
      <canvas ref={canvasRef} className="tunnel-intro-canvas" />

      <div className="tunnel-intro-hud">
        <div className="tunnel-intro-code tabular">
          STUDIO // EFE.DATA · Z-AXIS INIT · {String(progress).padStart(3, '0')}%
        </div>

        <div className="tunnel-intro-wordmark">
          <span>EFE FEVZİ</span>
          <span className="tunnel-intro-accent">TÜRKEL</span>
        </div>

        <div className="tunnel-intro-sub">
          {isEn
            ? 'Data Science · Relational SQL · Financial Risk Analytics'
            : 'Veri Bilimi · İlişkisel SQL · Finansal Risk Analitiği'}
        </div>

        <div className="tunnel-intro-bar" aria-hidden="true">
          <div className="tunnel-intro-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <button
        type="button"
        className="tunnel-skip-btn"
        onClick={() => {
          setIntroActive(false);
        }}
      >
        {isEn ? 'Skip Intro ↗' : 'Girişi Atla ↗'}
      </button>
    </div>
  );
}
