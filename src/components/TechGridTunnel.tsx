'use client';

import React, { useEffect, useRef } from 'react';

interface TechGridTunnelProps {
  /**
   * 'hero' renders blue-lavender luminous dot matrix & glowing rounded tunnel frames over #111111 black hero ground.
   * 'lavender' renders crisp blue-lavender dot matrix & glowing rounded tunnel frames over open #E9E9FB / #FAFAF7 ground.
   */
  variant: 'hero' | 'lavender';
}

export function TechGridTunnel({ variant }: TechGridTunnelProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarseOrSmall =
      window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches;

    // On mobile or reduced-motion: rely on lightweight static CSS dot-grid fallback
    if (reduceMotion || isCoarseOrSmall) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          isVisible = entries[0].isIntersecting;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    let targetMx = 0;
    let targetMy = 0;
    let smoothMx = 0;
    let smoothMy = 0;
    let targetScrollDepth = 0;
    let smoothScrollDepth = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      const rect = wrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      targetMx = Math.max(-1, Math.min(1, nx));
      targetMy = Math.max(-1, Math.min(1, ny));
    };

    const onScroll = () => {
      if (!isVisible) return;
      const rect = wrap.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      const progress = (viewH - rect.top) / Math.max(1, rect.height + viewH);
      targetScrollDepth = Math.max(0, Math.min(2, progress * 2));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
      const radius = Math.max(2, Math.min(r, w * 0.2, h * 0.2));
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
    };

    let animId = 0;

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (!isVisible || width < 10 || height < 10) return;

      smoothMx += (targetMx - smoothMx) * 0.07;
      smoothMy += (targetMy - smoothMy) * 0.07;
      smoothScrollDepth += (targetScrollDepth - smoothScrollDepth) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const vpX = width * 0.5 + smoothMx * Math.min(68, width * 0.055);
      const vpY = height * 0.5 + smoothMy * Math.min(44, height * 0.05);

      const isHero = variant === 'hero';

      // 1. Soft blue-lavender core aura centered on vanishing point
      const maxDim = Math.max(width, height);
      const aura = ctx.createRadialGradient(vpX, vpY, 12, vpX, vpY, maxDim * 0.52);
      if (isHero) {
        aura.addColorStop(0, 'rgba(43, 59, 255, 0.24)');
        aura.addColorStop(0.42, 'rgba(233, 233, 251, 0.06)');
        aura.addColorStop(1, 'rgba(17, 17, 17, 0)');
      } else {
        aura.addColorStop(0, 'rgba(43, 59, 255, 0.13)');
        aura.addColorStop(0.48, 'rgba(250, 250, 247, 0.45)');
        aura.addColorStop(1, 'rgba(233, 233, 251, 0)');
      }
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // 2. Interactive Dot Matrix (illuminates near cursor / vanishing point)
      const step = 32;
      const focusX = width * 0.5 + smoothMx * (width * 0.34);
      const focusY = height * 0.5 + smoothMy * (height * 0.34);
      const highlightRadiusSq = 240 * 240;

      for (let gx = step * 0.5; gx < width; gx += step) {
        for (let gy = step * 0.5; gy < height; gy += step) {
          const dx = gx - focusX;
          const dy = gy - focusY;
          const distSq = dx * dx + dy * dy;
          const boost = distSq < highlightRadiusSq ? 1 - distSq / highlightRadiusSq : 0;

          const r = 1.15 + boost * 1.35;
          if (isHero) {
            const alpha = 0.16 + boost * 0.55;
            ctx.fillStyle =
              boost > 0.25
                ? `rgba(233, 233, 251, ${alpha.toFixed(3)})`
                : `rgba(43, 59, 255, ${(0.28 + boost * 0.4).toFixed(3)})`;
          } else {
            const alpha = 0.16 + boost * 0.46;
            ctx.fillStyle = `rgba(43, 59, 255, ${alpha.toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Subtle perspective guide rays converging softly into tunnel depth
      ctx.strokeStyle = isHero
        ? 'rgba(233, 233, 251, 0.08)'
        : 'rgba(43, 59, 255, 0.085)';
      ctx.lineWidth = 1;
      const anchors: [number, number][] = [
        [width * 0.08, 0],
        [width * 0.92, 0],
        [width * 0.08, height],
        [width * 0.92, height],
        [0, height * 0.24],
        [width, height * 0.24],
        [0, height * 0.76],
        [width, height * 0.76],
      ];
      ctx.beginPath();
      for (const [ax, ay] of anchors) {
        ctx.moveTo(ax, ay);
        ctx.lineTo(vpX, vpY);
      }
      ctx.stroke();

      // 4. Scroll & time-deepening glowing rounded frame tunnel (blue-lavender tones)
      const FRAME_COUNT = 8;
      const ambientDrift = (now * 0.00009 + smoothScrollDepth * 0.85) % 1;
      const outerW = Math.min(width * 0.92, 1320);
      const outerH = Math.min(height * 0.84, 780);

      for (let i = FRAME_COUNT; i >= 1; i--) {
        const z = (i - ambientDrift) / FRAME_COUNT;
        if (z <= 0.05) continue;

        // Non-linear perspective scale from center vanishing point
        const scale = Math.pow(1 - z * 0.82, 1.45);
        const fw = outerW * scale;
        const fh = outerH * scale;
        // Frames shift subtly toward vpX/vpY as they recede deeper
        const depthPull = z * 0.65;
        const cx = width * 0.5 * (1 - depthPull) + vpX * depthPull;
        const cy = height * 0.5 * (1 - depthPull) + vpY * depthPull;
        const fx = cx - fw * 0.5;
        const fy = cy - fh * 0.5;

        const edgeFade = Math.sin(Math.min(1, Math.max(0, 1 - z)) * Math.PI);
        const isHighlightRing = i % 2 === 0;

        if (isHero) {
          const alpha = edgeFade * (isHighlightRing ? 0.42 : 0.22);
          ctx.strokeStyle = isHighlightRing
            ? `rgba(43, 59, 255, ${alpha.toFixed(3)})`
            : `rgba(233, 233, 251, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = isHighlightRing ? 1.5 : 1;
        } else {
          const alpha = edgeFade * (isHighlightRing ? 0.28 : 0.16);
          ctx.strokeStyle = isHighlightRing
            ? `rgba(43, 59, 255, ${alpha.toFixed(3)})`
            : `rgba(88, 101, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isHighlightRing ? 1.4 : 1;
        }

        drawRoundedRect(fx, fy, fw, fh, Math.max(8, 24 * scale));
        ctx.stroke();
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [variant]);

  return (
    <div
      ref={wrapRef}
      className={`tech-tunnel-bg tech-tunnel-${variant}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="tech-tunnel-canvas" />
    </div>
  );
}
