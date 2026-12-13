'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { SPATIAL_BREAKPOINT_PX, roomDwellProgress } from '@/context/SpatialContext';
import { SITE_COPY, TOOLS_LIST } from '@/data/siteContent';
import { LedMatrixDisplay } from './LedMatrixDisplay';
import { IconSparkNode } from './Icons';

const CIRCUIT_PATH =
  'M 43 18 C 76 58, 76 108, 43 150 C 10 192, 76 242, 43 282';

export function ToolsCurveSection() {
  const { lang } = usePortfolio();
  const copy = SITE_COPY[lang];

  const [activeIdx, setActiveIdx] = useState<number>(0);
  // Mirrors activeIdx so the animation loop can read it without being torn down on every change
  const activeIdxRef = useRef<number>(0);
  const manualLockRef = useRef<boolean>(false);
  const pathRef = useRef<SVGPathElement | null>(null);
  const travelerRef = useRef<HTMLDivElement | null>(null);

  const selectTool = (idx: number) => {
    activeIdxRef.current = idx;
    setActiveIdx(idx);
  };

  useEffect(() => {
    const path = pathRef.current;
    const traveler = travelerRef.current;
    if (!path || !traveler) return;

    const totalLen = Math.max(1, path.getTotalLength());
    path.style.strokeDasharray = `${totalLen.toFixed(1)}`;

    let lastScrollY = window.scrollY;
    const onUserScroll = () => {
      if (Math.abs(window.scrollY - lastScrollY) > 18) {
        manualLockRef.current = false;
        lastScrollY = window.scrollY;
      }
    };
    window.addEventListener('scroll', onUserScroll, { passive: true });

    const coarseMq = window.matchMedia('(pointer: coarse)');
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let smoothT = 0.08;
    let drawnT = -1;
    let lastTs = performance.now();
    let animId = 0;

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      const dt = Math.min(100, now - lastTs);
      lastTs = now;

      const isDesktopSpatial =
        window.innerWidth > SPATIAL_BREAKPOINT_PX &&
        !coarseMq.matches &&
        !reduceMq.matches;

      let targetT = (activeIdxRef.current + 1) / TOOLS_LIST.length;

      if (isDesktopSpatial && !manualLockRef.current) {
        const rawDepth =
          (window as unknown as { __bonanzaRawDepth?: number })
            .__bonanzaRawDepth ?? 0;
        if (rawDepth > 1.5 && rawDepth < 3) {
          const localP = roomDwellProgress(rawDepth, 2, 0.92);
          targetT = Math.max(0.08, localP);
          const nextIdx = Math.min(
            TOOLS_LIST.length - 1,
            Math.floor(localP * TOOLS_LIST.length)
          );
          if (nextIdx !== activeIdxRef.current) {
            activeIdxRef.current = nextIdx;
            setActiveIdx(nextIdx);
          }
        }
      }

      // Time-based easing: same speed at any frame rate
      smoothT += (targetT - smoothT) * (1 - Math.exp(-dt / 95));
      if (Math.abs(targetT - smoothT) < 0.0004) smoothT = targetT;
      if (smoothT === drawnT) return;
      drawnT = smoothT;

      const drawLen = totalLen * Math.max(0.05, Math.min(1, smoothT));
      path.style.strokeDashoffset = `${(totalLen - drawLen).toFixed(2)}`;

      const pt = path.getPointAtLength(drawLen);
      traveler.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0)`;
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', onUserScroll);
    };
  }, []);

  const activeTool = TOOLS_LIST[activeIdx] || TOOLS_LIST[0];
  const activeAccentClass =
    activeTool.accent === 'blue'
      ? 'pill-blue'
      : activeTool.accent === 'lime'
        ? 'pill-lime'
        : activeTool.accent === 'pink'
          ? 'pill-pink'
          : 'pill-lavender';

  return (
    <section className="room-tools-stage">
      <div className="room-head-compact">
        <h2 className="section-heading">{copy.tools.heading}</h2>
        <p className="section-lead-compact">{copy.tools.sub}</p>
      </div>

      <div className="tools-bonanza-grid">
        {/* Winding SVG Line + Tool Pill Selector */}
        <div className="tools-selector-panel">
          <div className="tools-svg-column" aria-hidden="true">
            <svg
              viewBox="0 0 86 300"
              width="86"
              height="300"
              fill="none"
              className="tools-mini-curve"
            >
              <path
                d={CIRCUIT_PATH}
                stroke="rgba(43, 59, 255, 0.2)"
                strokeWidth="2.5"
                strokeDasharray="5 7"
                strokeLinecap="round"
              />
              <path
                ref={pathRef}
                d={CIRCUIT_PATH}
                stroke="var(--color-blue)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
            <div ref={travelerRef} className="tools-mini-traveler">
              <IconSparkNode size={14} />
            </div>
          </div>

          <div
            className="tools-pills-cloud"
            role="tablist"
            aria-label={copy.tools.heading}
          >
            {TOOLS_LIST.map((tool, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="active-tool-spotlight"
                  className={`tool-selector-pill ${isSelected ? 'is-active' : ''}`}
                  onMouseMove={(e) => {
                    // Browsers also fire this when the list slides under a still cursor
                    if (e.movementX === 0 && e.movementY === 0) return;
                    manualLockRef.current = true;
                    if (idx !== activeIdxRef.current) selectTool(idx);
                  }}
                  onClick={() => {
                    manualLockRef.current = true;
                    selectTool(idx);
                  }}
                >
                  <span className="tool-pill-num tabular">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{tool.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tool Spotlight Card with Bonanza LED Matrix Header */}
        <article
          id="active-tool-spotlight"
          role="tabpanel"
          className="tool-spotlight-card assemble-layer"
        >
          <div className="tool-spotlight-top">
            <LedMatrixDisplay
              text={activeTool.ledCode}
              tone="dark"
              accent="lime"
            />
            <span className={`pill-tag ${activeAccentClass} pill-mono`}>
              {activeTool.layer[lang]}
            </span>
          </div>

          <h3 className="tool-spotlight-name">{activeTool.name}</h3>

          <div className="tool-spotlight-blocks">
            <div className="tool-spot-box">
              <span className="tool-card-label">{copy.tools.whatLabel}</span>
              <p className="tool-card-text">{activeTool.whatItIs[lang]}</p>
            </div>

            <div className="tool-spot-box">
              <span className="tool-card-label">{copy.tools.whyLabel}</span>
              <p className="tool-card-text">{activeTool.howWeUseIt[lang]}</p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
