'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { SPATIAL_BREAKPOINT_PX, roomDwellProgress } from '@/context/SpatialContext';
import {
  COMPARISON_METRICS,
  DIFFERENCE_CARDS,
  DIFFERENCE_SCRUB_TOKENS,
  SITE_COPY,
} from '@/data/siteContent';
import { ScrubTextReveal } from './ScrubTextReveal';
import { IconMoveHorizontal } from './Icons';

export function DifferenceSection() {
  const { lang } = usePortfolio();
  const copy = SITE_COPY[lang];

  const stageRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLButtonElement | null>(null);

  const [ariaPercent, setAriaPercent] = useState<number>(58);
  const userDraggedRef = useRef<boolean>(false);
  const targetPctRef = useRef<number>(58);
  const smoothPctRef = useRef<number>(58);
  const draggingRef = useRef<boolean>(false);

  const applySplitDom = (pct: number) => {
    const clamped = Math.max(8, Math.min(92, pct));
    if (overlayRef.current) {
      overlayRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${clamped.toFixed(2)}%`;
    }
    if (handleRef.current) {
      handleRef.current.style.left = `${clamped.toFixed(2)}%`;
    }
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      applySplitDom(58);
      return;
    }

    let animId = 0;
    let lastAria = -1;

    const tick = () => {
      animId = requestAnimationFrame(tick);

      const isDesktopSpatial =
        window.innerWidth > SPATIAL_BREAKPOINT_PX &&
        !window.matchMedia('(pointer: coarse)').matches;

      if (isDesktopSpatial && !userDraggedRef.current && !draggingRef.current) {
        const rawDepth =
          (window as unknown as { __bonanzaRawDepth?: number }).__bonanzaRawDepth ?? 0;
        if (rawDepth > 2.5 && rawDepth < 4) {
          const localP = roomDwellProgress(rawDepth, 3, 0.9);
          targetPctRef.current = 20 + localP * 62;
        }
      }

      const factor = draggingRef.current ? 0.42 : 0.15;
      smoothPctRef.current += (targetPctRef.current - smoothPctRef.current) * factor;
      if (Math.abs(targetPctRef.current - smoothPctRef.current) < 0.04) {
        smoothPctRef.current = targetPctRef.current;
      }

      applySplitDom(smoothPctRef.current);

      const rounded = Math.round(smoothPctRef.current);
      if (rounded !== lastAria) {
        lastAria = rounded;
        setAriaPercent(rounded);
      }
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    targetPctRef.current = Math.max(8, Math.min(92, pct));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    userDraggedRef.current = true;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      userDraggedRef.current = true;
      targetPctRef.current = Math.max(8, targetPctRef.current - 6);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      userDraggedRef.current = true;
      targetPctRef.current = Math.min(92, targetPctRef.current + 6);
    }
  };

  const renderMiniVisual = (id: (typeof DIFFERENCE_CARDS)[number]['id']) => {
    if (id === 'problem') {
      return (
        <div className="mini-target-wrap" aria-hidden="true">
          <span className="mini-target-ring r1" />
          <span className="mini-target-ring r2" />
          <span className="mini-target-core" />
        </div>
      );
    }
    if (id === 'iterate') {
      return (
        <div className="mini-bars-wrap" aria-hidden="true">
          <span className="mini-iter-bar b1" />
          <span className="mini-iter-bar b2" />
          <span className="mini-iter-bar b3" />
        </div>
      );
    }
    if (id === 'ship') {
      return (
        <div className="mini-ship-pills" aria-hidden="true">
          <span className="mini-ship-chip c1">SEO</span>
          <span className="mini-ship-chip c2">SSG</span>
          <span className="mini-ship-chip c3">CSP</span>
        </div>
      );
    }
    return (
      <div className="mini-measure-bars" aria-hidden="true">
        <span className="mini-m-col m1" />
        <span className="mini-m-col m2" />
        <span className="mini-m-col m3" />
        <span className="mini-m-col m4" />
      </div>
    );
  };

  return (
    <section className="room-diff-stage">
      <div className="diff-top-head">
        <h2 className="section-heading">{copy.difference.heading}</h2>
        <ScrubTextReveal
          tokens={DIFFERENCE_SCRUB_TOKENS[lang]}
          roomIndex={3}
          size="md"
        />
      </div>

      <div className="diff-studio-split">
        {/* Left: 2x2 Bento of 4 Mini-Animated Cards */}
        <div className="diff-bento-2x2">
          {DIFFERENCE_CARDS.map((card) => {
            const badgeClass =
              card.accent === 'blue'
                ? 'pill-blue'
                : card.accent === 'lime'
                  ? 'pill-lime'
                  : 'pill-pink';

            return (
              <article key={card.id} className="diff-mini-card">
                <div className="diff-mini-top">
                  <div className="diff-visual-mini">{renderMiniVisual(card.id)}</div>
                  <span className={`pill-tag ${badgeClass} pill-mono`}>
                    {card.badge[lang]}
                  </span>
                </div>

                <h3 className="diff-card-title">{card.title[lang]}</h3>
                <p className="diff-card-desc">{card.description[lang]}</p>
              </article>
            );
          })}
        </div>

        {/* Right: Tactile Before / After Curtain Slider */}
        <div className="diff-slider-panel assemble-layer">
          <div className="comparison-stage-compact" ref={stageRef}>
            {/* UNDER: Ordinary AI Site */}
            <div className="comp-pane-compact comp-pane-ordinary">
              <div>
                <div className="comp-pane-head">
                  <h3 className="comp-pane-heading">{copy.difference.ordinaryTitle}</h3>
                  <span className="pill-tag pill-pink pill-mono">
                    {lang === 'en' ? 'BEFORE' : 'ÖNCE'}
                  </span>
                </div>
                <ul className="comp-points-list">
                  {copy.difference.ordinaryPoints.map((pt) => (
                    <li key={pt} className="comp-point-item">
                      <span
                        className="comp-point-bullet"
                        style={{ background: 'var(--color-pink)' }}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="comp-metrics-grid">
                {COMPARISON_METRICS.map((m) => (
                  <div key={m.label.tr} className="comp-metric-box">
                    <span className="comp-metric-label">{m.label[lang]}</span>
                    <span
                      className={`comp-metric-val ${m.isPlaceholder ? 'is-placeholder' : ''}`}
                    >
                      {m.ordinaryValue[lang]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* OVERLAY: Our Site */}
            <div
              ref={overlayRef}
              className="comp-pane-compact comp-pane-ours-overlay"
            >
              <div>
                <div className="comp-pane-head">
                  <h3 className="comp-pane-heading">{copy.difference.ourTitle}</h3>
                  <span className="pill-tag pill-lime pill-mono">
                    {lang === 'en' ? 'AFTER' : 'SONRA'}
                  </span>
                </div>
                <ul className="comp-points-list">
                  {copy.difference.ourPoints.map((pt) => (
                    <li key={pt} className="comp-point-item">
                      <span
                        className="comp-point-bullet"
                        style={{ background: 'var(--color-lime)' }}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="comp-metrics-grid">
                {COMPARISON_METRICS.map((m) => (
                  <div key={m.label.tr} className="comp-metric-box">
                    <span className="comp-metric-label">{m.label[lang]}</span>
                    <span
                      className={`comp-metric-val ${m.isPlaceholder ? 'is-placeholder' : ''}`}
                    >
                      {m.ourValue[lang]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div ref={dividerRef} className="comp-divider-line" aria-hidden="true" />
            <button
              ref={handleRef}
              type="button"
              className="comp-drag-handle"
              role="slider"
              aria-label={copy.difference.sliderHeading}
              aria-valuemin={8}
              aria-valuemax={92}
              aria-valuenow={ariaPercent}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
            >
              <IconMoveHorizontal size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
