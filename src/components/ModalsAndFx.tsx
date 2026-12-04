'use client';

import React, { useEffect, useState } from 'react';
import {
  usePortfolio,
  isSafeAssetImageUrl,
  isSafeRepoUrl,
} from '@/context/PortfolioContext';
import { projectModalData } from '@/data/translations';

export function ModalsAndFx() {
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

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeDotIdx, setActiveDotIdx] = useState(0);
  const [dotsVisible, setDotsVisible] = useState(false);

  const sectionDefs = [
    { id: 'hero', label: t.navHome },
    { id: 'about', label: t.navAbout },
    { id: 'skills', label: t.navSkills },
    { id: 'experience', label: t.navExperience },
    { id: 'projects', label: t.navProjects },
    { id: 'cv-section', label: lang === 'en' ? 'Resume' : 'Özgeçmiş' },
    { id: 'contact', label: t.navContact },
  ];

  useEffect(() => {
    const timer = setTimeout(() => setDotsVisible(true), 3600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

    // Stagger reveal indexes
    const REVEAL = '.reveal, .reveal-left, .reveal-right, .reveal-zoom';
    const groups = [
      '.hero-content',
      '.stats-grid',
      '.skills-grid',
      '.projects-grid',
      '.about-highlights',
      '.about-info-grid',
      '.timeline-wrapper',
      '.contact-info-panel',
      '.cv-features-list',
    ];
    groups.forEach((sel) => {
      document.querySelectorAll(sel).forEach((group) => {
        let i = 0;
        Array.from(group.children).forEach((child) => {
          if (child.matches(REVEAL)) {
            (child as HTMLElement).style.setProperty('--i', String(i % 6));
            i++;
          }
        });
      });
    });

    // Reveal IntersectionObserver
    const revealElements = document.querySelectorAll<HTMLElement>(REVEAL);
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.add('active');
            const inHero = !!target.closest('.hero-section');
            setTimeout(() => target.classList.add('fx-settled'), inHero ? 4800 : 2200);
            obs.unobserve(target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));

    // Glass panel spotlight elements
    document.querySelectorAll<HTMLElement>('.glass-panel').forEach((panel) => {
      if (panel.classList.contains('modal-dialog')) return;
      if (panel.querySelector('.fx-spot')) return;
      if (getComputedStyle(panel).position === 'static') panel.style.position = 'relative';
      const spot = document.createElement('span');
      spot.className = 'fx-spot';
      spot.setAttribute('aria-hidden', 'true');
      panel.appendChild(spot);
    });

    let spotRaf = 0;
    const onPointerMoveSpot = (e: PointerEvent) => {
      if (!finePointer || spotRaf) return;
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0;
        const target = e.target as HTMLElement | null;
        const panel = target?.closest?.('.glass-panel') as HTMLElement | null;
        if (!panel) return;
        const r = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', `${e.clientX - r.left}px`);
        panel.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    };
    if (finePointer) {
      document.addEventListener('pointermove', onPointerMoveSpot, { passive: true });
    }

    // Cursor ring
    let cursorRing: HTMLDivElement | null = null;
    let cursorRaf = 0;
    let tx = -100;
    let ty = -100;
    const HOVER_SEL =
      'a, button, .project-card, .skill-card, .stat-card, .contact-card, input, textarea';

    const onCursorMove = (e: PointerEvent) => {
      if (!cursorRing) return;
      tx = e.clientX;
      ty = e.clientY;
      if (!cursorRing.classList.contains('is-visible')) cursorRing.classList.add('is-visible');
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest?.(HOVER_SEL);
      cursorRing.classList.toggle('is-hover', !!interactive);
      if (!cursorRaf) {
        cursorRaf = requestAnimationFrame(() => {
          cursorRaf = 0;
          if (cursorRing) {
            cursorRing.style.transform = `translate3d(${tx}px,${ty}px,0)`;
          }
        });
      }
    };
    const onCursorLeave = () => {
      cursorRing?.classList.remove('is-visible');
    };

    if (finePointer && !reduceMotion) {
      cursorRing = document.createElement('div');
      cursorRing.className = 'fx-cursor-ring';
      cursorRing.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cursorRing);
      document.addEventListener('pointermove', onCursorMove, { passive: true });
      document.addEventListener('pointerleave', onCursorLeave);

      // Magnetic button interaction
      const magTargets = document.querySelectorAll<HTMLElement>(
        '.btn, .icon-btn, .lang-switch-btn, .back-to-top-btn'
      );
      magTargets.forEach((el) => {
        el.addEventListener('pointermove', (e: PointerEvent) => {
          if (!root.classList.contains('fx-on')) return;
          const r = el.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          el.style.translate = `${(dx * 10).toFixed(1)}px ${(dy * 8).toFixed(1)}px`;
        });
        el.addEventListener('pointerleave', () => {
          el.style.translate = '';
        });
      });
    }

    // Scroll effects
    let scrollTicking = false;
    let lastY = window.scrollY;
    let skewTimer: ReturnType<typeof setTimeout>;

    const updateScrollEffects = () => {
      scrollTicking = false;
      const vh = window.innerHeight;
      const y = window.scrollY;
      setShowBackToTop(y > 400);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const pct = clamp(Math.round((y / maxScroll) * 100), 0, 100);
      setScrollPct(pct);

      const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'));
      const auroras = Array.from(document.querySelectorAll<HTMLElement>('.aurora-glow'));
      const heroVisual = document.querySelector<HTMLElement>('.hero-visual');
      const tideTrack = document.getElementById('scroll-tide-track');
      const timelineItems = Array.from(document.querySelectorAll<HTMLElement>('.timeline-item'));
      const auroraSpeed = [0.1, 0.18, 0.06];

      if (!reduceMotion && !isMobile && root.classList.contains('fx-on')) {
        const dy = clamp(y - lastY, -60, 60);
        lastY = y;
        if (tideTrack) {
          tideTrack.style.setProperty('--tide-skew', (dy * -0.18).toFixed(2));
          clearTimeout(skewTimer);
          skewTimer = setTimeout(() => tideTrack.style.setProperty('--tide-skew', '0'), 140);
        }

        sections.forEach((sec) => {
          const r = sec.getBoundingClientRect();
          const start = vh * 0.6;
          const exit = clamp((start - r.bottom) / start, 0, 1);
          sec.style.setProperty('--exit', exit.toFixed(3));
        });

        auroras.forEach((a, i) => {
          a.style.translate = `0 ${(-y * (auroraSpeed[i] || 0.08)).toFixed(1)}px`;
        });
        if (heroVisual) {
          const p = clamp(y, 0, vh * 1.2);
          heroVisual.style.translate = `0 ${(-p * 0.08).toFixed(1)}px`;
        }

        timelineItems.forEach((item) => {
          const r = item.getBoundingClientRect();
          const lit = r.top < vh * 0.72 && r.bottom > vh * 0.15;
          item.classList.toggle('tide-lit', lit);
        });
      }

      const dotIds = ['hero', 'about', 'skills', 'experience', 'projects', 'cv-section', 'contact'];
      let currentIdx = 0;
      dotIds.forEach((id, i) => {
        const sec = document.getElementById(id);
        if (!sec) return;
        const r = sec.getBoundingClientRect();
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) currentIdx = i;
      });
      setActiveDotIdx(currentIdx);
    };

    const onScroll = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollEffects);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateScrollEffects();

    return () => {
      revealObserver.disconnect();
      document.removeEventListener('pointermove', onPointerMoveSpot);
      document.removeEventListener('pointermove', onCursorMove);
      document.removeEventListener('pointerleave', onCursorLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cursorRing?.remove();
    };
  }, []);

  const currentProjectData =
    activeProjectId &&
    Object.prototype.hasOwnProperty.call(projectModalData, activeProjectId) &&
    projectModalData[activeProjectId]?.[lang]
      ? projectModalData[activeProjectId][lang]
      : null;

  const isEn = lang === 'en';
  const featuresHeadingText = isEn
    ? ' Key Features & Analytical Takeaways:'
    : ' Temel Özellikler & Analitik Çıkarımlar:';
  const techHeadingText = isEn
    ? ' Tech Stack & Methodologies:'
    : ' Kullanılan Teknolojiler & Beceriler:';

  return (
    <>
      {/* FLOATING BACK TO TOP BUTTON */}
      <button
        type="button"
        id="back-to-top"
        className={`back-to-top-btn ${showBackToTop ? 'show' : ''}`}
        aria-label="Yukarı Çık"
        title="Başa Dön"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <i className="fa-solid fa-arrow-up"></i>
      </button>

      {/* SECTION NAVIGATION DOTS & TELEMETRY */}
      <nav
        className={`fx-dots ${dotsVisible ? 'fx-visible' : ''}`}
        aria-label="Bölüm gezintisi"
        style={{ '--rail-fill': `${scrollPct}%` } as React.CSSProperties}
      >
        <span className="fx-telemetry">{scrollPct}%</span>
        <span className="fx-dots-rail" aria-hidden="true"></span>
        {sectionDefs.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            className={`fx-dot ${activeDotIdx === idx ? 'active' : ''}`}
            aria-label={sec.label}
            data-label={`0${idx + 1} · ${sec.label}`}
            onClick={() => {
              const el = document.getElementById(sec.id);
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        ))}
      </nav>

      {/* INTERACTIVE CV MODAL */}
      <div
        className={`modal-overlay ${isCvModalOpen ? 'open' : ''}`}
        id="cv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeCvModal();
        }}
      >
        <div className="modal-dialog glass-panel" id="cv-printable-area">
          <button
            type="button"
            className="modal-close-btn"
            id="close-cv-modal"
            aria-label="Kapat"
            onClick={closeCvModal}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>

          <div className="cv-header">
            <div className="cv-header-details">
              <h2 id="cv-modal-title" className="cv-name">
                EFE FEVZİ TÜRKEL
              </h2>
              <p className="cv-headline">{t.cvHeadline}</p>
              <div className="cv-contact-chips">
                <span>
                  <i className="fa-solid fa-envelope"></i> efefturkel@gmail.com
                </span>
                <span>
                  <i className="fa-solid fa-university"></i> <span>{t.cvChipUniv}</span>
                </span>
                <span>
                  <i className="fa-brands fa-github"></i> github.com/efefevziturkel
                </span>
                <span>
                  <i className="fa-brands fa-linkedin"></i> linkedin.com/in/efe-fevzi-türkel
                </span>
              </div>
            </div>
          </div>

          <hr className="cv-divider" />

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-bullseye"></i> <span>{t.cvSummaryTitle}</span>
            </h3>
            <p className="cv-text">{t.cvSummaryText}</p>
          </div>

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-briefcase"></i> <span>{t.cvExpTitle}</span>
            </h3>
            <div className="cv-job">
              <div className="cv-job-header">
                <strong>{t.cvOpetRole}</strong>
                <span className="cv-job-date">{t.cvOpetDate}</span>
              </div>
              <ul className="cv-bullets">
                <li>{t.cvOpetBullet1}</li>
                <li>{t.cvOpetBullet2}</li>
                <li>{t.cvOpetBullet3}</li>
              </ul>
            </div>
          </div>

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-graduation-cap"></i> <span>{t.cvEduTitle}</span>
            </h3>
            <div className="cv-job">
              <div className="cv-job-header">
                <strong>{t.cvEduUniv}</strong>
                <span className="cv-job-date">{t.cvEduDate}</span>
              </div>
              <p className="cv-text">{t.cvEduText}</p>
            </div>
          </div>

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-award"></i> <span>{t.cvCertTitle}</span>
            </h3>
            <div className="cv-job">
              <div className="cv-job-header">
                <strong>{t.cvCertName}</strong>
                <span className="cv-job-date">{t.cvCertDate}</span>
              </div>
              <p className="cv-text">{t.cvCertText}</p>
            </div>
          </div>

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-code"></i> <span>{t.cvSkillsTitle}</span>
            </h3>
            <div className="cv-skills-cloud">
              <div className="cv-skill-group">
                <strong>{t.cvSkillG1}</strong> <span>{t.cvSkillG1Val}</span>
              </div>
              <div className="cv-skill-group">
                <strong>{t.cvSkillG2}</strong> Python, Pandas, NumPy, Jupyter, Next.js, React, HTML5/CSS3, AI-Assisted Engineering
              </div>
              <div className="cv-skill-group">
                <strong>{t.cvSkillG3}</strong> <span>{t.cvSkillG3Val}</span>
              </div>
              <div className="cv-skill-group">
                <strong>
                  <span>{t.cvSkillG4}</span>
                </strong>{' '}
                <span>{t.cvSkillLangVal}</span>
              </div>
            </div>
          </div>

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-flask"></i> <span>{t.cvProjectsTitle}</span>
            </h3>
            <div className="cv-job">
              <div className="cv-job-header">
                <strong>{t.cvProj1Title}</strong>
                <span className="cv-job-date">{t.edu2Badge}</span>
              </div>
              <p className="cv-text">{t.cvProj1Text}</p>
            </div>
            <div className="cv-job">
              <div className="cv-job-header">
                <strong>{t.cvProj2Title}</strong>
                <span className="cv-job-date">{t.edu2Badge}</span>
              </div>
              <p className="cv-text">{t.cvProj2Text}</p>
            </div>
          </div>

          <div className="cv-block">
            <h3 className="cv-block-title">
              <i className="fa-solid fa-heart"></i> <span>{t.cvSportsTitle}</span>
            </h3>
            <p className="cv-text">{t.cvSportsText}</p>
          </div>

          <div className="cv-modal-footer">
            <a
              href={activeCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-glow btn-sm"
              id="cv-print-btn"
              data-cv-action="view"
            >
              <i className="fa-solid fa-file-pdf"></i> <span>{t.cvBtnPrint}</span>
            </a>
            <button
              type="button"
              className="btn btn-primary-glow btn-sm"
              id="cv-close-bottom"
              onClick={closeCvModal}
            >
              <i className="fa-solid fa-check"></i> <span>{t.cvBtnClose}</span>
            </button>
          </div>
        </div>
      </div>

      {/* PROJECT DETAILS PREVIEW MODAL */}
      <div
        className={`modal-overlay ${currentProjectData ? 'open' : ''}`}
        id="project-modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeProjectModal();
        }}
      >
        <div className="modal-dialog glass-panel" id="project-modal-dialog">
          <button
            type="button"
            className="modal-close-btn"
            id="close-project-modal"
            aria-label="Kapat"
            onClick={closeProjectModal}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
          <div id="project-modal-content">
            {currentProjectData && (
              <>
                <div style={{ marginBottom: '20px' }}>
                  <span
                    className="project-category-badge"
                    style={{ position: 'static', marginBottom: '12px', display: 'inline-block' }}
                  >
                    {currentProjectData.category}
                  </span>
                  <h2 style={{ fontSize: '1.8rem', marginTop: '8px', marginBottom: '12px' }}>
                    {currentProjectData.title}
                  </h2>
                </div>

                {isSafeAssetImageUrl(currentProjectData.image) && (
                  <div
                    style={{
                      borderRadius: '16px',
                      overflow: 'hidden',
                      marginBottom: '24px',
                      maxHeight: '400px',
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={currentProjectData.image}
                      alt={currentProjectData.title}
                      style={{
                        width: '100%',
                        height: 'auto',
                        maxHeight: '380px',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  </div>
                )}

                <p
                  style={{
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                    marginBottom: '20px',
                    fontSize: '1.05rem',
                  }}
                >
                  {currentProjectData.description}
                </p>

                <h4 style={{ marginBottom: '12px', fontSize: '1.15rem' }}>
                  <i className="fa-solid fa-sparkles text-glow"></i>
                  {featuresHeadingText}
                </h4>
                <ul
                  style={{
                    paddingLeft: '20px',
                    color: 'var(--text-secondary)',
                    marginBottom: '24px',
                    lineHeight: 1.7,
                  }}
                >
                  {currentProjectData.features.map((feat, fIdx) => (
                    <li key={fIdx}>{feat}</li>
                  ))}
                </ul>

                <h4 style={{ marginBottom: '12px', fontSize: '1.15rem' }}>
                  <i className="fa-solid fa-code"></i>
                  {techHeadingText}
                </h4>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '28px' }}
                >
                  {currentProjectData.tech.map((techItem, tIdx) => (
                    <span
                      key={tIdx}
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        padding: '4px 12px',
                        borderRadius: '999px',
                        background: 'var(--bg-glass)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--accent-cyan)',
                      }}
                    >
                      {techItem}
                    </span>
                  ))}
                </div>

                {isSafeRepoUrl(currentProjectData.github) && (
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <a
                      href={currentProjectData.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary-glow btn-sm"
                    >
                      <i className="fa-brands fa-github"></i> {currentProjectData.githubBtnText}
                    </a>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* TOAST NOTIFICATION CONTAINER */}
      <div className="toast-container" id="toast-container">
        {toasts.map((item) => (
          <div key={item.id} className={`toast ${item.type} ${item.visible ? 'show' : ''}`}>
            <i
              className={`fa-solid ${
                item.type === 'success' ? 'fa-circle-check' : 'fa-circle-info'
              }`}
            ></i>
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
