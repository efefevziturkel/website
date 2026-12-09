'use client';

import React from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { SITE_COPY } from '@/data/siteContent';
import { TechGridTunnel } from './TechGridTunnel';
import { IconArrowRight, IconArrowUpRight, IconFile } from './Icons';

export function HeroSection() {
  const { lang, activeCvUrl } = usePortfolio();
  const copy = SITE_COPY[lang];

  return (
    <section id="hero" className="hero-section">
      {/* Animated blue-lavender dot grid & deepening frame tunnel over black hero ground */}
      <TechGridTunnel variant="hero" />

      <div className="container-wide hero-content">
        <h1 className="hero-title">
          <span className="hero-title-line">{copy.hero.titleLine1}</span>
          <span className="hero-title-highlight">{copy.hero.titleLine2}</span>
        </h1>

        <p className="hero-subtitle">{copy.hero.subtitle}</p>

        <div className="hero-actions">
          <a href="#projeler" className="btn-pill btn-lime">
            <span>{copy.hero.ctaPrimary}</span>
            <IconArrowRight size={17} />
          </a>

          <a href="#surec" className="btn-pill btn-ghost-dark">
            <span>{copy.hero.ctaSecondary}</span>
          </a>

          <a
            href={activeCvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill btn-ghost-dark"
          >
            <IconFile size={16} />
            <span>{copy.hero.ctaCv}</span>
            <IconArrowUpRight size={15} />
          </a>
        </div>

        <div className="hero-bottom-pills">
          <span className="pill-tag pill-outline-dark">{copy.hero.statusPill}</span>
          <span className="pill-tag pill-outline-dark pill-mono">
            Next.js 15 · React 19 · Python · SQL
          </span>
        </div>
      </div>
    </section>
  );
}
