'use client';

import React, { useEffect } from 'react';
import {
  isSafeAssetImageUrl,
  isSafeRepoUrl,
  usePortfolio,
} from '@/context/PortfolioContext';
import { useOptionalSpatial } from '@/context/SpatialContext';
import { FAQ_ITEMS } from '@/data/siteContent';
import { projectModalData } from '@/data/translations';
import {
  IconArrowUpRight,
  IconCheck,
  IconClose,
  IconGithub,
  IconInfo,
} from './Icons';

interface ModalsAndFxProps {
  isSubpage?: boolean;
}

export function ModalsAndFx({ isSubpage = false }: ModalsAndFxProps) {
  const {
    lang,
    t,
    activeCvUrl,
    activeProjectId,
    closeProjectModal,
    isCvModalOpen,
    closeCvModal,
    toasts,
  } = usePortfolio();
  const spatial = useOptionalSpatial();

  const cvHref = isSubpage ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/${activeCvUrl}` : activeCvUrl;

  const currentProjectData =
    activeProjectId &&
    Object.prototype.hasOwnProperty.call(projectModalData, activeProjectId) &&
    projectModalData[activeProjectId]?.[lang]
      ? projectModalData[activeProjectId][lang]
      : null;

  const isEn = lang === 'en';
  const isFaqOpen = Boolean(spatial?.isFaqOpen);

  useEffect(() => {
    if (!isFaqOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') spatial?.closeFaq();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFaqOpen, spatial]);

  return (
    <>
      {/* 1. Preserved CV Quick Summary Modal */}
      <div
        className={`studio-modal-backdrop ${isCvModalOpen ? 'open' : ''}`}
        id="cv-modal"
        role="dialog"
        aria-modal="true"
        aria-hidden={!isCvModalOpen}
        aria-labelledby="cv-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeCvModal();
        }}
      >
        <div className="studio-modal-card" id="cv-printable-area">
          <div className="studio-modal-scroll">
            <div className="modal-top-bar">
              <div>
                <h2 id="cv-modal-title" className="modal-title">
                  EFE FEVZİ TÜRKEL
                </h2>
                <p className="modal-body-text" style={{ marginTop: '6px' }}>
                  {t.cvHeadline}
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                id="close-cv-modal"
                aria-label={isEn ? 'Close' : 'Kapat'}
                onClick={closeCvModal}
              >
                <IconClose size={17} />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                paddingBottom: '18px',
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              <span className="pill-tag pill-lavender pill-mono">
                efefturkel@gmail.com
              </span>
              <span className="pill-tag pill-lavender pill-mono">
                {t.cvChipUniv}
              </span>
              <span className="pill-tag pill-lavender pill-mono">
                github.com/efefevziturkel
              </span>
            </div>

            <h3 className="modal-section-title">{t.cvSummaryTitle}</h3>
            <p className="modal-body-text">{t.cvSummaryText}</p>

            <div className="modal-cv-grid">
              <div className="modal-cv-box">
                <h3 className="modal-section-title" style={{ marginTop: 0 }}>
                  {t.cvEduUniv}
                </h3>
                <div style={{ marginBottom: '8px' }}>
                  <span className="pill-tag pill-blue pill-mono">
                    {t.cvEduDate}
                  </span>
                </div>
                <p className="modal-body-text">{t.cvEduText}</p>
              </div>

              <div className="modal-cv-box">
                <h3 className="modal-section-title" style={{ marginTop: 0 }}>
                  {t.cvCertName}
                </h3>
                <div style={{ marginBottom: '8px' }}>
                  <span className="pill-tag pill-lime pill-mono">
                    {t.cvCertDate}
                  </span>
                </div>
                <p className="modal-body-text">{t.cvCertText}</p>
              </div>
            </div>

            <h3 className="modal-section-title">{t.cvExpTitle}</h3>
            <p
              style={{
                fontWeight: 700,
                fontSize: '0.94rem',
                marginBottom: '8px',
              }}
            >
              {t.cvOpetRole} · <span className="pill-mono">{t.cvOpetDate}</span>
            </p>
            <ul className="modal-feature-list">
              <li>
                <IconCheck size={15} />
                <span>{t.cvOpetBullet1}</span>
              </li>
              <li>
                <IconCheck size={15} />
                <span>{t.cvOpetBullet2}</span>
              </li>
              <li>
                <IconCheck size={15} />
                <span>{t.cvOpetBullet3}</span>
              </li>
            </ul>

            <h3 className="modal-section-title">{t.cvSkillsTitle}</h3>
            <ul className="modal-feature-list">
              <li>
                <IconCheck size={15} />
                <span>
                  <strong>{t.cvSkillG1}</strong> {t.cvSkillG1Val}
                </span>
              </li>
              <li>
                <IconCheck size={15} />
                <span>
                  <strong>{t.cvSkillG2}</strong> Python, Pandas, NumPy, Next.js 15,
                  React 19, TypeScript, Kubernetes, Git & GitHub Actions
                </span>
              </li>
              <li>
                <IconCheck size={15} />
                <span>
                  <strong>{t.cvSkillG3}</strong> {t.cvSkillG3Val}
                </span>
              </li>
            </ul>

            <div
              style={{
                marginTop: '26px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <a
                href={cvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill btn-blue"
                id="cv-print-btn"
                data-cv-action="view"
              >
                <span>{t.cvBtnPrint}</span>
                <IconArrowUpRight size={15} />
              </a>

              <button
                type="button"
                className="btn-pill btn-ghost-light"
                id="cv-close-bottom"
                onClick={closeCvModal}
              >
                <span>{t.cvBtnClose}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Preserved Project Quick Summary Modal */}
      <div
        className={`studio-modal-backdrop ${currentProjectData ? 'open' : ''}`}
        id="project-modal"
        role="dialog"
        aria-modal="true"
        aria-hidden={!currentProjectData}
        aria-labelledby="project-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeProjectModal();
        }}
      >
        <div className="studio-modal-card" id="project-modal-dialog">
          <div className="studio-modal-scroll" id="project-modal-content">
            {currentProjectData && (
              <>
                <div className="modal-top-bar">
                  <div>
                    <h2 id="project-modal-title" className="modal-title">
                      {currentProjectData.title}
                    </h2>
                    <div style={{ marginTop: '8px' }}>
                      <span className="pill-tag pill-blue pill-mono">
                        {currentProjectData.category}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="modal-close-btn"
                    id="close-project-modal"
                    aria-label={isEn ? 'Close' : 'Kapat'}
                    onClick={closeProjectModal}
                  >
                    <IconClose size={17} />
                  </button>
                </div>

                {isSafeAssetImageUrl(currentProjectData.image) && (
                  <img
                    src={
                      isSubpage
                        ? `../../${currentProjectData.image}`
                        : currentProjectData.image
                    }
                    alt={currentProjectData.title}
                    className="modal-cover-img"
                  />
                )}

                <p className="modal-body-text">
                  {currentProjectData.description}
                </p>

                <h3 className="modal-section-title">
                  {isEn
                    ? 'Key Features & Analytical Takeaways'
                    : 'Öne çıkanlar'}
                </h3>
                <ul className="modal-feature-list">
                  {currentProjectData.features.map((feat, fIdx) => (
                    <li key={fIdx}>
                      <IconCheck size={15} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="modal-section-title">
                  {isEn
                    ? 'Tech Stack & Methodologies'
                    : 'Kullandığım araçlar'}
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                  {currentProjectData.tech.map((techItem, tIdx) => (
                    <span
                      key={tIdx}
                      className="pill-tag pill-lavender pill-mono"
                    >
                      {techItem}
                    </span>
                  ))}
                </div>

                {isSafeRepoUrl(currentProjectData.github) && (
                  <div style={{ marginTop: '26px' }}>
                    <a
                      href={currentProjectData.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-pill btn-blue"
                    >
                      <IconGithub size={16} />
                      <span>{currentProjectData.githubBtnText}</span>
                      <IconArrowUpRight size={14} />
                    </a>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. FAQ Modal (Accessible from Finale Portal SSS button) */}
      <div
        className={`studio-modal-backdrop ${isFaqOpen ? 'open' : ''}`}
        id="faq-modal"
        role="dialog"
        aria-modal="true"
        aria-hidden={!isFaqOpen}
        aria-labelledby="faq-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) spatial?.closeFaq();
        }}
      >
        <div className="studio-modal-card">
          <div className="studio-modal-scroll">
            <div className="modal-top-bar">
              <h2 id="faq-modal-title" className="modal-title">
                {isEn ? 'Frequently Asked Questions' : 'Merak edilenler'}
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label={isEn ? 'Close' : 'Kapat'}
                onClick={() => spatial?.closeFaq()}
              >
                <IconClose size={17} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: '14px' }}>
              {FAQ_ITEMS.map((f) => (
                <div key={f.question.tr} className="modal-cv-box">
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.05rem',
                      fontWeight: 800,
                      marginBottom: '6px',
                    }}
                  >
                    {f.question[lang]}
                  </h3>
                  <p className="modal-body-text">{f.answer[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Toast Notification Stack */}
      <div className="studio-toast-stack" id="toast-container" aria-live="polite">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`studio-toast toast-${item.type} ${item.visible ? 'show' : ''}`}
          >
            {item.type === 'success' ? (
              <IconCheck size={15} />
            ) : (
              <IconInfo size={15} />
            )}
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
