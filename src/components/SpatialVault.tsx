'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { ROOM_IDS, useSpatial } from '@/context/SpatialContext';
import { IconArrowLeft, IconArrowRight } from './Icons';

interface SpatialVaultProps {
  rooms: [React.ReactNode, React.ReactNode, React.ReactNode, React.ReactNode, React.ReactNode];
}

const ROOM_TITLES_TR = [
  'LOBİ // PROFİL',
  'VAKA ANALİZLERİ',
  'FİGMA ÇALIŞMA ALANI',
  'PROFİL & DENEYİM',
  'CV KASASI & İLETİŞİM',
] as const;

const ROOM_TITLES_EN = [
  'LOBBY // PROFILE',
  'CASE STUDIES',
  'FIGMA WORKBENCH',
  'PROFILE & JOURNEY',
  'RESUME & CONTACT',
] as const;

export function SpatialVault({ rooms }: SpatialVaultProps) {
  const { lang } = usePortfolio();
  const { activeRoomIndex, setActiveRoomIndex, flyToRoom } = useSpatial();
  const isEn = lang === 'en';

  const [isSpatialMode, setIsSpatialMode] = useState<boolean>(true);
  const [depthMeters, setDepthMeters] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const roomRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const checkSpatial = () => {
      const desktop =
        window.innerWidth > 1080 &&
        !window.matchMedia('(pointer: coarse)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setIsSpatialMode(desktop);
    };
    checkSpatial();
    window.addEventListener('resize', checkSpatial, { passive: true });
    return () => window.removeEventListener('resize', checkSpatial);
  }, []);

  // Honor URL hash deep links (e.g. /#projects, /#contact) in 3D spatial mode
  useEffect(() => {
    if (!isSpatialMode) return;
    const hashToRoomIndex = (hash: string): number | null => {
      const key = hash.replace('#', '').toLowerCase();
      if (key === 'hero') return 0;
      if (key === 'projects') return 1;
      if (key === 'skills') return 2;
      if (key === 'experience' || key === 'about') return 3;
      if (key === 'contact' || key === 'cv-section') return 4;
      return null;
    };

    const syncFromHash = (smooth: boolean) => {
      const targetIdx = hashToRoomIndex(window.location.hash);
      if (targetIdx === null) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = (targetIdx / (ROOM_IDS.length - 1)) * maxScroll;
      window.scrollTo({ top: targetY, behavior: smooth ? 'smooth' : 'auto' });
    };

    syncFromHash(false);
    const onHashChange = () => syncFromHash(true);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isSpatialMode]);

  // Desktop: TRUE Z-AXIS INWARD FLIGHT ENGINE (scroll drives Z-camera forward into 5 3D rooms)
  useEffect(() => {
    if (!isSpatialMode) {
      // Mobile / reduced-motion: simple vertical active-room spy
      let ticking = false;
      const onVerticalScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const y = window.scrollY;
          const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          if (progressFillRef.current) {
            progressFillRef.current.style.width = `${((y / maxS) * 100).toFixed(2)}%`;
          }
          let current = 0;
          ROOM_IDS.forEach((id, idx) => {
            const el = document.getElementById(id);
            if (el && el.offsetTop <= y + 180) current = idx;
          });
          setActiveRoomIndex(current);
        });
      };
      window.addEventListener('scroll', onVerticalScroll, { passive: true });
      onVerticalScroll();
      return () => window.removeEventListener('scroll', onVerticalScroll);
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') || null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (canvas && ctx) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let targetDepth = 0;
    let smoothDepth = 0;
    let lastReportedRoom = -1;
    let lastReportedMeters = -1;
    let mouseNx = 0;
    let mouseNy = 0;
    let smoothMx = 0;
    let smoothMy = 0;

    const syncTargetFromScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetDepth = ratio * (ROOM_IDS.length - 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseNx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      mouseNy = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    window.addEventListener('scroll', syncTargetFromScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    syncTargetFromScroll();
    smoothDepth = targetDepth;

    let animId = 0;

    const drawTunnel = (depth: number, vel: number, mx: number, my: number) => {
      if (!ctx) return;

      ctx.fillStyle = '#0D0E11';
      ctx.fillRect(0, 0, width, height);

      // Vanishing point gently shifts with pointer parallax for tactile 3D room depth
      const vpX = width * 0.5 + mx * 30;
      const vpY = height * 0.48 + my * 18;

      const baseW = Math.min(width * 0.94, 1340);
      const baseH = Math.min(height * 0.84, 780);

      // Subtle architectural center depth light
      const speedGlow = Math.min(0.22, Math.abs(vel) * 2.2);
      const rad = ctx.createRadialGradient(vpX, vpY, 6, vpX, vpY, Math.max(width, height) * 0.52);
      rad.addColorStop(0, `rgba(240, 180, 41, ${(0.07 + speedGlow).toFixed(3)})`);
      rad.addColorStop(0.45, 'rgba(26, 30, 38, 0.22)');
      rad.addColorStop(1, 'rgba(13, 14, 17, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);

      // Perspective ceiling, floor, and side corridor beams converging to vanishing point
      ctx.strokeStyle = 'rgba(237, 235, 228, 0.065)';
      ctx.lineWidth = 1;
      const wallAnchors: [number, number][] = [
        [0, 0],
        [width, 0],
        [0, height],
        [width, height],
        [width * 0.24, 0],
        [width * 0.76, 0],
        [width * 0.24, height],
        [width * 0.76, height],
        [0, height * 0.3],
        [0, height * 0.7],
        [width, height * 0.3],
        [width, height * 0.7],
      ];
      ctx.beginPath();
      for (const [ax, ay] of wallAnchors) {
        ctx.moveTo(ax, ay);
        ctx.lineTo(vpX, vpY);
      }
      ctx.stroke();

      // 18 continuous 3D tunnel frames flying PAST the viewer as depth increases!
      const FRAME_COUNT = 18;
      const tunnelOffset = (depth * 2.2) % 1;

      for (let i = FRAME_COUNT; i >= 1; i--) {
        // z in (0.04 .. 1.05): smaller z = closer to camera (larger on screen)
        let z = (i - tunnelOffset) / FRAME_COUNT;
        if (z <= 0.04) continue;

        const invZ = 1 / (z * 2.35 + 0.14);
        const rw = baseW * invZ * 0.48;
        const rh = baseH * invZ * 0.48;
        const rx = vpX - rw * 0.5;
        const ry = vpY - rh * 0.5;

        const nearFactor = Math.max(0, Math.min(1, 1 - z));
        const isStagePortal = i % 4 === 0;
        const alpha = Math.pow(nearFactor, 1.3) * (isStagePortal ? 0.46 + speedGlow : 0.2);

        ctx.strokeStyle = isStagePortal
          ? `rgba(240, 180, 41, ${alpha.toFixed(3)})`
          : `rgba(237, 235, 228, ${alpha.toFixed(3)})`;
        ctx.lineWidth = isStagePortal ? 1.3 : 1;
        ctx.strokeRect(rx, ry, rw, rh);

        // Architectural depth marker ticks on portal frames
        if (isStagePortal && nearFactor > 0.22 && nearFactor < 0.88) {
          const tick = Math.max(4, Math.min(9, rw * 0.01));
          ctx.fillStyle = `rgba(240, 180, 41, ${(alpha * 1.1).toFixed(3)})`;
          ctx.fillRect(rx - tick / 2, ry - tick / 2, tick, tick);
          ctx.fillRect(rx + rw - tick / 2, ry - tick / 2, tick, tick);
          ctx.fillRect(rx - tick / 2, ry + rh - tick / 2, tick, tick);
          ctx.fillRect(rx + rw - tick / 2, ry + rh - tick / 2, tick, tick);

          if (i === 8 || i === 12) {
            const labelDepth = Math.min(5, Math.max(1, Math.round(depth) + (i === 8 ? 1 : 2)));
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.fillStyle = `rgba(140, 143, 152, ${(alpha * 1.4).toFixed(3)})`;
            ctx.fillText(`DEPTH 0${labelDepth}`, rx + rw - 62, ry - 8);
          }
        }
      }
    };

    const tick = () => {
      animId = requestAnimationFrame(tick);

      const prevDepth = smoothDepth;
      smoothDepth += (targetDepth - smoothDepth) * 0.11;
      if (Math.abs(targetDepth - smoothDepth) < 0.0005) {
        smoothDepth = targetDepth;
      }
      const velocity = smoothDepth - prevDepth;

      smoothMx += (mouseNx - smoothMx) * 0.08;
      smoothMy += (mouseNy - smoothMy) * 0.08;

      // Top progress fill
      if (progressFillRef.current) {
        const pct = (smoothDepth / (ROOM_IDS.length - 1)) * 100;
        progressFillRef.current.style.width = `${pct.toFixed(2)}%`;
      }

      // Draw real-time 3D tunnel backdrop
      drawTunnel(smoothDepth, velocity, smoothMx, smoothMy);

      // Update each of the 5 rooms along the Z-axis (ZERO React re-renders!)
      ROOM_IDS.forEach((_, idx) => {
        const el = roomRefs.current[idx];
        if (!el) return;

        const delta = idx - smoothDepth; // > 0 ahead in tunnel, 0 = active, < 0 behind camera
        let scale = 1;
        let opacity = 1;
        let zIndex = 10;
        let interactive = false;

        if (delta >= 0) {
          // Approaching forward from deep inside the 3D tunnel
          scale = Math.max(0.42, 1 - delta * 0.44);
          opacity = delta > 1.15 ? 0 : Math.pow(Math.max(0, 1 - delta / 1.15), 1.45);
          zIndex = 20 - Math.round(delta * 4);
          interactive = delta < 0.32;
        } else {
          // Passing forward past the camera shoulders!
          const past = Math.abs(delta);
          scale = 1 + past * 0.58;
          opacity = past > 0.58 ? 0 : Math.pow(Math.max(0, 1 - past / 0.58), 1.55);
          zIndex = 25;
          interactive = past < 0.24;
        }

        // Snap active room to exact pixel grid when settled for razor-sharp text
        if (Math.abs(delta) < 0.015) {
          el.style.transform = 'translate3d(0, 0, 0) scale(1)';
          el.style.opacity = '1';
        } else {
          const yLift = delta > 0 ? delta * 26 : delta * -18;
          el.style.transform = `translate3d(0, ${yLift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
        }

        el.style.zIndex = String(zIndex);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = interactive ? 'auto' : 'none';
      });

      const nearestRoom = Math.max(0, Math.min(ROOM_IDS.length - 1, Math.round(smoothDepth)));
      if (nearestRoom !== lastReportedRoom) {
        lastReportedRoom = nearestRoom;
        setActiveRoomIndex(nearestRoom);
      }

      const meters = Math.round(smoothDepth * 250);
      if (meters !== lastReportedMeters) {
        lastReportedMeters = meters;
        setDepthMeters(meters);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', syncTargetFromScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isSpatialMode, setActiveRoomIndex]);

  const roomLabel = isEn
    ? ROOM_TITLES_EN[activeRoomIndex]
    : ROOM_TITLES_TR[activeRoomIndex];

  return (
    <>
      {/* 2px Inspection Amber Progress Rail */}
      <div className="studio-progress-rail" aria-hidden="true">
        <div className="studio-progress-fill" ref={progressFillRef} />
      </div>

      {/* Minimal Top Telemetry HUD (keeps viewport wide open for 3D tunnel + bottom Floating Dock) */}
      <div className="spatial-hud-top">
        <button
          type="button"
          className="spatial-hud-brand"
          onClick={() => flyToRoom(0)}
        >
          <span className="hud-dim">STUDIO //</span>
          <span className="hud-strong">EFE.DATA</span>
        </button>

        <div className="spatial-hud-center tabular">
          <span className="hud-amber-dot" aria-hidden="true" />
          <span>STAGE 0{activeRoomIndex + 1} / 05</span>
          <span className="hud-sep">·</span>
          <span>{roomLabel}</span>
          {isSpatialMode && (
            <>
              <span className="hud-sep">·</span>
              <span className="hud-dim">Z: {String(depthMeters).padStart(4, '0')}M</span>
            </>
          )}
        </div>

        <div className="spatial-hud-step">
          <button
            type="button"
            className="hud-step-btn"
            aria-label={isEn ? 'Previous room' : 'Önceki oda'}
            disabled={activeRoomIndex <= 0}
            onClick={() => flyToRoom(activeRoomIndex - 1)}
          >
            <IconArrowLeft size={14} />
          </button>
          <button
            type="button"
            className="hud-step-btn"
            aria-label={isEn ? 'Next room' : 'Sonraki oda'}
            disabled={activeRoomIndex >= ROOM_IDS.length - 1}
            onClick={() => flyToRoom(activeRoomIndex + 1)}
          >
            <IconArrowRight size={14} />
          </button>
        </div>
      </div>

      {isSpatialMode ? (
        /* DESKTOP 3D Z-AXIS INWARD CORRIDOR MODE */
        <div className="spatial-runway" aria-label={isEn ? '3D Spatial Portfolio Tunnel' : '3B Mekânsal Portfolyo Tüneli'}>
          <div className="spatial-camera-viewport">
            <canvas ref={canvasRef} className="spatial-tunnel-canvas" aria-hidden="true" />
            <div className="corridor-grain" aria-hidden="true" />

            {rooms.map((roomNode, idx) => (
              <div
                key={ROOM_IDS[idx]}
                id={ROOM_IDS[idx]}
                ref={(el) => {
                  roomRefs.current[idx] = el;
                }}
                className="spatial-room-plane"
                aria-hidden={activeRoomIndex !== idx}
                inert={activeRoomIndex !== idx}
              >
                <div className="spatial-room-scrollbox">{roomNode}</div>
              </div>
            ))}

            {/* Subtle Inward Scroll Hint on Room 01 */}
            {activeRoomIndex === 0 && (
              <div className="inward-scroll-cue tabular" aria-hidden="true">
                <span>
                  {isEn
                    ? 'SCROLL TO FLY INWARD THROUGH THE STUDIO'
                    : 'ODA İÇİNE İLERLEMEK İÇİN KAYDIRIN'}
                </span>
                <span className="cue-line" />
              </div>
            )}
          </div>
        </div>
      ) : (
        /* MOBILE / REDUCED-MOTION CLEAN VERTICAL FALLBACK */
        <div className="spatial-mobile-stack">
          {rooms.map((roomNode, idx) => (
            <div key={ROOM_IDS[idx]} id={ROOM_IDS[idx]} className="spatial-mobile-room">
              {roomNode}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
