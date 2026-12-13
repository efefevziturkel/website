'use client';

import React from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { SITE_COPY } from '@/data/siteContent';

export function HeroSection() {
  const { lang } = usePortfolio();
  const copy = SITE_COPY[lang];

  return (
    <section className="room-hero-grid room-hero-grid--solo">
      <div className="hero-left-col">
        <h1 className="bonanza-h1">
          <span className="bonanza-h1-line">{copy.hero.titleLine1}</span>
          <span className="bonanza-h1-pill">{copy.hero.titleLine2}</span>
        </h1>
      </div>
    </section>
  );
}
