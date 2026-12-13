'use client';

import React, { useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { SafeRichText } from './SafeRichText';

export function ProfileAndJourney() {
  const { lang, t } = usePortfolio();
  const isEn = lang === 'en';
  const [ledgerTab, setLedgerTab] = useState<'edu' | 'exp'>('edu');

  const specs = [
    { label: t.infoUnivLabel.replace(':', ''), value: t.infoUnivVal },
    { label: t.infoDeptLabel.replace(':', ''), value: t.infoDeptVal },
    { label: t.infoLocLabel.replace(':', ''), value: t.infoLocVal },
    { label: t.infoGoalLabel.replace(':', ''), value: t.infoGoalVal },
    { label: t.infoLangLabel.replace(':', ''), value: t.infoLangVal },
    { label: t.infoSportLabel.replace(':', ''), value: t.infoSportVal },
  ];

  const eduEntries = [
    {
      current: true,
      date: t.edu1Badge,
      location: t.edu1Location,
      role: t.edu1Role,
      company: t.edu1Company,
      desc: t.edu1Desc,
      tags: ['Python', 'SQL (MySQL & PostgreSQL)', t.edu1Tag1, t.edu1Tag2, t.edu1Tag3],
    },
    {
      current: false,
      date: t.edu2Badge,
      location: t.edu2Location,
      role: t.edu2Role,
      company: t.edu2Company,
      desc: t.edu2Desc,
      tags: [t.edu2Tag1, t.edu2Tag2, 'Pandas & NumPy', 'Matplotlib & Seaborn', 'Scikit-Learn'],
    },
  ];

  const expEntries = [
    {
      current: false,
      date: t.exp1Badge,
      location: t.exp1Location,
      role: t.exp1Role,
      company: t.exp1Company,
      desc: t.exp1Desc,
      tags: [t.exp1Tag1, t.exp1Tag2, t.exp1Tag3, t.exp1Tag4],
    },
    {
      current: false,
      date: t.exp2Badge,
      location: t.exp2Location,
      role: t.exp2Role,
      company: t.exp2Company,
      desc: t.exp2Desc,
      tags: ['SQL (MySQL/PostgreSQL)', 'Python & Pandas', t.exp2Tag1, 'Excel & Dashboard'],
    },
    {
      current: true,
      date: t.exp3Badge,
      location: t.exp3Location,
      role: t.exp3Role,
      company: t.exp3Company,
      desc: t.exp3Desc,
      tags: [t.exp3Tag1, t.exp3Tag2, t.exp3Tag3, t.exp3Tag4],
    },
  ];

  const activeEntries = ledgerTab === 'edu' ? eduEntries : expEntries;

  return (
    <section className="room-inner room-dossier" id="about">
      <div className="room-stage-bar">
        <h2 className="stage-heading tabular">
          <span className="stage-heading-num">STAGE 04</span>
          {isEn ? '— PROFILE DOSSIER & JOURNEY' : '— PROFİL, EĞİTİM & SAHA DENEYİMİ'}
        </h2>

        <div className="ledger-tabs" role="tablist" aria-label="Journey categories" style={{ marginBottom: 0 }}>
          <button
            type="button"
            role="tab"
            aria-selected={ledgerTab === 'edu'}
            className={`ledger-tab-btn ${ledgerTab === 'edu' ? 'active' : ''}`}
            id="btn-show-edu"
            onClick={() => setLedgerTab('edu')}
          >
            {t.expBtnEdu}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={ledgerTab === 'exp'}
            className={`ledger-tab-btn ${ledgerTab === 'exp' ? 'active' : ''}`}
            id="btn-show-exp"
            onClick={() => setLedgerTab('exp')}
          >
            {t.expBtnExp}
          </button>
        </div>
      </div>

      <div className="dossier-grid">
        {/* Left Column: Editorial Profile Story & Portrait Specimen */}
        <div className="dossier-card-matte">
          <h3 className="dossier-story-title">{t.aboutStoryTitle}</h3>

          <div className="dossier-copy">
            <p>
              <SafeRichText text={t.aboutP1} />
            </p>
            <p>
              <SafeRichText text={t.aboutP2} />
            </p>
            <p>
              <SafeRichText text={t.aboutP3} />
            </p>
          </div>

          <div className="portrait-specimen">
            <div className="portrait-photo-box">
              <img
                src="assets/avatar.jpg"
                alt="Efe Fevzi Türkel"
                className="portrait-photo"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="spec-sheet-grid">
              {specs.map((spec, idx) => (
                <div key={idx} className="spec-cell">
                  <span className="spec-label">{spec.label}</span>
                  <span className="spec-value">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chronological Ledger */}
        <div className="dossier-card-matte">
          <div className="ledger-list">
            {activeEntries.map((entry, idx) => (
              <article key={`${ledgerTab}-${idx}`} className="ledger-entry">
                <div className="ledger-entry-top tabular">
                  <span className={`ledger-date ${entry.current ? 'current' : ''}`}>
                    {entry.current && <span className="ledger-live-dot" aria-hidden="true" />}
                    <span>{entry.date}</span>
                  </span>
                  <span className="ledger-loc">{entry.location}</span>
                </div>

                <h3 className="ledger-role">{entry.role}</h3>
                <div className="ledger-org">{entry.company}</div>
                <p className="ledger-desc">{entry.desc}</p>

                <div className="ledger-tags">
                  {entry.tags.map((tag, tIdx) => (
                    <span key={tIdx} className="tech-token">
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
