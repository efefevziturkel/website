'use client';

import React from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { SafeRichText } from './SafeRichText';

export function About() {
  const { t, activeCvUrl } = usePortfolio();

  return (
    <section className="section about-section" id="about">
      <div className="container">
        {/* Section Header */}
        <div className="section-header reveal">
          <span className="section-tag">
            <i className="fa-regular fa-id-badge"></i> <span>{t.aboutTag}</span>
          </span>
          <h2 className="section-title">
            <span>{t.aboutTitlePre}</span>
            <span className="gradient-text">{t.aboutTitleGrad}</span>
          </h2>
          <p className="section-subtitle">{t.aboutSubtitle}</p>
        </div>

        <div className="about-grid">
          {/* About Story */}
          <div className="about-story glass-panel reveal-left">
            <h3 className="about-story-title">
              <i className="fa-solid fa-magnifying-glass-chart text-glow"></i>
              <span>{t.aboutStoryTitle}</span>
            </h3>
            <p className="about-paragraph">
              <SafeRichText text={t.aboutP1} />
            </p>
            <p className="about-paragraph">
              <SafeRichText text={t.aboutP2} />
            </p>
            <p className="about-paragraph">
              <SafeRichText text={t.aboutP3} />
            </p>

            {/* Quick Details Pill Grid */}
            <div className="about-info-grid">
              <div className="info-item">
                <span className="info-label">
                  <i className="fa-solid fa-university"></i> <span>{t.infoUnivLabel}</span>
                </span>
                <span className="info-value">{t.infoUnivVal}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="fa-solid fa-user-graduate"></i> <span>{t.infoDeptLabel}</span>
                </span>
                <span className="info-value">{t.infoDeptVal}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="fa-solid fa-location-dot"></i> <span>{t.infoLocLabel}</span>
                </span>
                <span className="info-value">{t.infoLocVal}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="fa-solid fa-briefcase"></i> <span>{t.infoGoalLabel}</span>
                </span>
                <span className="info-value">{t.infoGoalVal}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="fa-solid fa-language"></i> <span>{t.infoLangLabel}</span>
                </span>
                <span className="info-value">{t.infoLangVal}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="fa-solid fa-medal"></i> <span>{t.infoSportLabel}</span>
                </span>
                <span className="info-value">{t.infoSportVal}</span>
              </div>
            </div>

            <div className="about-cta-row">
              <a
                href={activeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary-glow"
                id="about-cv-btn"
                data-cv-action="view"
              >
                <i className="fa-solid fa-file-pdf"></i>
                <span>{t.aboutBtnCv}</span>
              </a>
              <a href="#contact" className="btn btn-outline-glow">
                <i className="fa-regular fa-envelope"></i>
                <span>{t.aboutBtnMsg}</span>
              </a>
            </div>
          </div>

          {/* Feature Cards / Value Props */}
          <div className="about-highlights reveal-right">
            <div className="highlight-card glass-panel">
              <div className="highlight-icon">
                <i className="fa-solid fa-broom"></i>
              </div>
              <div className="highlight-text">
                <h4>{t.high1Title}</h4>
                <p>{t.high1Desc}</p>
              </div>
            </div>

            <div className="highlight-card glass-panel">
              <div className="highlight-icon">
                <i className="fa-solid fa-chart-column"></i>
              </div>
              <div className="highlight-text">
                <h4>{t.high2Title}</h4>
                <p>{t.high2Desc}</p>
              </div>
            </div>

            <div className="highlight-card glass-panel">
              <div className="highlight-icon">
                <i className="fa-solid fa-brain"></i>
              </div>
              <div className="highlight-text">
                <h4>{t.high3Title}</h4>
                <p>{t.high3Desc}</p>
              </div>
            </div>

            <div className="highlight-card glass-panel">
              <div className="highlight-icon">
                <i className="fa-solid fa-database"></i>
              </div>
              <div className="highlight-text">
                <h4>{t.high4Title}</h4>
                <p>{t.high4Desc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
