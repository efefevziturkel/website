'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  RAW_DEPTH_MAX,
  ROOM_DWELL,
  ROOM_IDS,
  SPATIAL_BREAKPOINT_PX,
  rawDepthToScrollRatio,
  scrollRatioToRawDepth,
  useSpatial,
} from '@/context/SpatialContext';
import { WebGLTunnelCanvas } from './WebGLTunnelCanvas';
import { HeroDotField } from './HeroDotField';

interface BonanzaSpatialStageProps {
  rooms: [
    React.ReactNode,
    React.ReactNode,
    React.ReactNode,
    React.ReactNode,
    React.ReactNode,
    React.ReactNode,
  ];
}

/**
 * Maps raw scroll depth [0..RAW_DEPTH_MAX] to camera depth [0..N-1]:
 * camera stays parked on room i during its dwell window, then glides
 * (ease-in-out) through the empty tunnel to room i+1.
 */
function mapScrollToCameraDepth(raw: number): number {
  const maxRoom = ROOM_IDS.length - 1;
  const clamped = Math.max(0, Math.min(RAW_DEPTH_MAX, raw));
  const base = Math.min(maxRoom, Math.floor(clamped));
  const f = clamped - base;
  if (base >= maxRoom || f <= ROOM_DWELL) return base;
  const u = (f - ROOM_DWELL) / (1 - ROOM_DWELL);
  return base + u * u * (3 - 2 * u);
}

/** Room fades out/in only near the portal; the middle of each flight is empty tunnel. */
const ROOM_EXIT_SPAN = 0.16;
const ROOM_ENTER_SPAN = 0.2;

export function BonanzaSpatialStage({ rooms }: BonanzaSpatialStageProps) {
  const { lang } = usePortfolio();
  const { activeRoomIndex, setActiveRoomIndex, depthRef, flyToRoom } = useSpatial();

  const [isSpatial, setIsSpatial] = useState<boolean>(true);

  const roomRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const evaluateMode = () => {
      const desktop =
        window.innerWidth > SPATIAL_BREAKPOINT_PX &&
        !window.matchMedia('(pointer: coarse)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setIsSpatial(desktop);
    };
    evaluateMode();
    window.addEventListener('resize', evaluateMode, { passive: true });
    return () => window.removeEventListener('resize', evaluateMode);
  }, []);

  // Deep-link hash support (#surec, #araclar, #fark, #projeler, #iletisim)
  useEffect(() => {
    if (!isSpatial) return;

    const hashToIndex = (hash: string): number | null => {
      const key = hash.replace('#', '').toLowerCase();
      const found = ROOM_IDS.indexOf(key as (typeof ROOM_IDS)[number]);
      if (found >= 0) return found;
      if (key === 'cv-section') return 5;
      return null;
    };

    const jumpFromHash = (smooth: boolean) => {
      const idx = hashToIndex(window.location.hash);
      if (idx === null) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const y = rawDepthToScrollRatio(idx) * maxScroll;
      window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    };

    jumpFromHash(false);
    const onHash = () => jumpFromHash(true);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [isSpatial]);

  // Main 60fps Z-Axis Camera Loop (Desktop) or Vertical Spy (Mobile / Reduced Motion)
  useEffect(() => {
    if (!isSpatial) {
      let ticking = false;
      const onVerticalScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const y = window.scrollY;
          const maxS = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const ratio = Math.max(0, Math.min(1, y / maxS));
          depthRef.current = ratio * (ROOM_IDS.length - 1);
          let cur = 0;
          ROOM_IDS.forEach((id, idx) => {
            const el = document.getElementById(id);
            if (el && el.offsetTop <= y + window.innerHeight * 0.38) {
              cur = idx;
            }
          });
          setActiveRoomIndex(cur);
        });
      };

      window.addEventListener('scroll', onVerticalScroll, { passive: true });
      onVerticalScroll();
      return () => window.removeEventListener('scroll', onVerticalScroll);
    }

    let targetRawDepth = 0;
    let smoothRawDepth = 0;
    let smoothCamDepth = 0;
    let lastReportedRoom = -1;

    const syncScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      targetRawDepth = scrollRatioToRawDepth(ratio);
    };

    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
    smoothRawDepth = targetRawDepth;
    smoothCamDepth = mapScrollToCameraDepth(smoothRawDepth);

    let animId = 0;

    const tick = () => {
      animId = requestAnimationFrame(tick);

      smoothRawDepth += (targetRawDepth - smoothRawDepth) * 0.09;
      if (Math.abs(targetRawDepth - smoothRawDepth) < 0.0004) {
        smoothRawDepth = targetRawDepth;
      }

      const targetCam = mapScrollToCameraDepth(smoothRawDepth);
      smoothCamDepth += (targetCam - smoothCamDepth) * 0.16;
      if (Math.abs(targetCam - smoothCamDepth) < 0.0004) {
        smoothCamDepth = targetCam;
      }

      // Publish continuous raw scroll depth for inner room scrub animations & WebGL shader
      depthRef.current = smoothCamDepth;
      // Store raw linear depth on window dataset/property for intra-room scrub readers
      (window as unknown as { __bonanzaRawDepth?: number }).__bonanzaRawDepth =
        smoothRawDepth;

      // Strictly NON-OVERLAPPING Z-Axis room transforms (0.42 + 0.52 = 0.94 < 1.0)
      ROOM_IDS.forEach((_, idx) => {
        const el = roomRefs.current[idx];
        if (!el) return;

        const delta = idx - smoothCamDepth;
        let scale = 1;
        let opacity = 0;
        let zIndex = 10;
        let interactive = false;
        let assemble = 1;

        if (delta < 0) {
          // Outgoing room flies forward past viewer and clears quickly
          const past = -delta;
          if (past < ROOM_EXIT_SPAN) {
            const p = past / ROOM_EXIT_SPAN;
            scale = 1 + p * 0.5;
            opacity = Math.pow(1 - p, 1.65);
            zIndex = 24;
            interactive = past < 0.05;
            assemble = 1;
          }
        } else {
          // Incoming room emerges from the portal only at the very end of the flight
          if (delta < ROOM_ENTER_SPAN) {
            const t = 1 - delta / ROOM_ENTER_SPAN;
            const eased = 1 - Math.pow(1 - t, 2.4);
            scale = 0.72 + 0.28 * eased;
            opacity = Math.pow(t, 1.3);
            zIndex = 20;
            interactive = delta < 0.06;
            assemble = eased;
          }
        }

        if (Math.abs(delta) < 0.008) {
          el.style.transform = 'translate3d(0, 0, 0) scale(1)';
          el.style.opacity = '1';
          el.style.setProperty('--assemble', '1');
        } else if (opacity > 0.004) {
          el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.setProperty('--assemble', assemble.toFixed(3));
        } else {
          el.style.opacity = '0';
        }

        el.style.zIndex = String(zIndex);
        el.style.visibility = opacity < 0.005 ? 'hidden' : 'visible';
        el.style.pointerEvents = interactive ? 'auto' : 'none';
      });

      const nearest = Math.max(
        0,
        Math.min(ROOM_IDS.length - 1, Math.round(smoothCamDepth))
      );
      if (nearest !== lastReportedRoom) {
        lastReportedRoom = nearest;
        setActiveRoomIndex(nearest);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', syncScroll);
    };
  }, [depthRef, isSpatial, setActiveRoomIndex]);

  return (
    <>
      {/* Minimal Top Corner Chips (Keeps 3D Viewport Wide Open for Bottom Floating Dock) */}
      <div className="bonanza-top-corners">
        <button
          type="button"
          className="bonanza-corner-brand"
          onClick={() => flyToRoom(0)}
        >
          <span className="corner-brand-dot" aria-hidden="true" />
          <span>Efe Fevzi Türkel</span>
        </button>
      </div>

      {isSpatial ? (
        <div
          className="bonanza-z-runway"
          aria-label={lang === 'en' ? '3D Spatial Studio' : '3B Mekânsal Stüdyo'}
        >
          <div className="bonanza-z-viewport">
            {/* Real GPU WebGL GLSL 3D Architectural Corridor */}
            <WebGLTunnelCanvas />
            {/* Hero LED dot field + beam; dissolves away on scroll to reveal the corridor */}
            <HeroDotField mode="spatial" />

            {rooms.map((node, idx) => (
              <div
                key={ROOM_IDS[idx]}
                id={ROOM_IDS[idx]}
                ref={(el) => {
                  roomRefs.current[idx] = el;
                }}
                className={`bonanza-room-plane bonanza-room-tone-${idx}`}
                aria-hidden={activeRoomIndex !== idx}
                inert={activeRoomIndex !== idx}
              >
                <div className="bonanza-room-frame">{node}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Mobile / Touch / Reduced-Motion Clean Dot-Burn Vertical Stack */
        <div className="bonanza-mobile-flow">
          {rooms.map((node, idx) => (
            <div
              key={ROOM_IDS[idx]}
              id={ROOM_IDS[idx]}
              className={`bonanza-mobile-section bonanza-mobile-tone-${idx}`}
            >
              {idx === 0 && <HeroDotField mode="flow" />}
              {idx > 1 && <div className="dot-burn-divider" aria-hidden="true" />}
              <div className="bonanza-mobile-inner">{node}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
