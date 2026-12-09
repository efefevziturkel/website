'use client';

import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

interface KineticTickerProps {
  topItemsTr: readonly string[];
  bottomItemsTr: readonly string[];
  topItemsEn: readonly string[];
  bottomItemsEn: readonly string[];
}

export function KineticTicker({
  topItemsTr,
  bottomItemsTr,
  topItemsEn,
  bottomItemsEn,
}: KineticTickerProps) {
  const { lang } = usePortfolio();
  const bandRef = useRef<HTMLDivElement | null>(null);

  const topItems = lang === 'en' ? topItemsEn : topItemsTr;
  const bottomItems = lang === 'en' ? bottomItemsEn : bottomItemsTr;

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    if (reduceMotion || isMobile) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = band.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.min(1.4, Math.max(-0.4, progress));
      const shiftPx = (clamped * 260).toFixed(1);
      band.style.setProperty('--k-shift', `${shiftPx}px`);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="kinetic-band" ref={bandRef} aria-hidden="true">
      <div className="kinetic-row kinetic-row-top">
        {[...topItems, ...topItems].map((text, idx) => (
          <React.Fragment key={`t-${idx}`}>
            <span>{text}</span>
            <span className="kinetic-sep">/</span>
          </React.Fragment>
        ))}
      </div>
      <div className="kinetic-row kinetic-row-bottom">
        {[...bottomItems, ...bottomItems].map((text, idx) => (
          <React.Fragment key={`b-${idx}`}>
            <span>{text}</span>
            <span className="kinetic-sep">·</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
