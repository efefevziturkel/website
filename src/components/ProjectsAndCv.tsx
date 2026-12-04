'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortfolio } from '@/context/PortfolioContext';

type ProjectFilter = 'all' | 'risk' | 'ecommerce' | 'sql' | 'web';

export function ProjectsAndCv() {
  const { lang, t, activeCvUrl, activeCvDownloadName, openProjectModal } = usePortfolio();
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('all');

  const tabs: { id: ProjectFilter; label: string }[] = [
    { id: 'all', label: t.projTabAll },
    { id: 'risk', label: t.projTabRisk },
    { id: 'ecommerce', label: t.projTabEcom },
    { id: 'sql', label: t.projTabSql },
    { id: 'web', label: t.projTabWeb },
  ];

  const showProj1 = activeFilter === 'all' || activeFilter === 'risk' || activeFilter === 'sql';
  const showProj2 = activeFilter === 'all' || activeFilter === 'ecommerce' || activeFilter === 'sql';
  const showProj3 = activeFilter === 'all' || activeFilter === 'web';

  return (
    <>
      {/* FEATURED PROJECTS SECTION */}
      <section className="section projects-section" id="projects">
        <div className="container">
          {/* Section Header */}
          <div className="section-header reveal">
            <span className="section-tag">
              <i className="fa-solid fa-chart-pie"></i> <span>{t.projTag}</span>
            </span>
            <h2 className="section-title">
              <span>{t.projTitlePre}</span>
              <span className="gradient-text">{t.projTitleGrad}</span>
            </h2>
            <p className="section-subtitle">{t.projSubtitle}</p>
          </div>

          {/* Project Filter Buttons */}
          <div className="filter-tabs-wrapper reveal">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`project-tab ${activeFilter === tab.id ? 'active' : ''}`}
                data-pfilter={tab.id}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Projects Grid */}
          <div className="projects-grid">
            {/* Project 1: Credit Risk Analytics */}
            <div
              className="project-card glass-panel reveal active"
              data-category="risk sql excel"
              style={{ display: showProj1 ? 'flex' : 'none' }}
            >
              <div className="project-img-wrapper">
                <img
                  src="assets/credit_risk_dashboard.png"
                  alt="Kredi Risk Analitiği ve Portföy Performans Paneli"
                  className="project-img"
                  loading="lazy"
                  decoding="async"
                />
                <div className="project-overlay">
                  <button
                    type="button"
                    className="project-quick-view-btn"
                    data-project="1"
                    onClick={() => openProjectModal('1')}
                  >
                    <i className="fa-regular fa-eye"></i> <span>{t.projBtnDetail}</span>
                  </button>
                </div>
                <span className="project-category-badge">{t.proj1Badge}</span>
              </div>
              <div className="project-body">
                <div className="project-meta">
                  <span className="project-featured-star">
                    <i className="fa-solid fa-star"></i> <span>{t.proj1Featured}</span>
                  </span>
                  <span className="project-date">2026</span>
                </div>
                <h3 className="project-title">{t.proj1Title}</h3>
                <p className="project-desc">{t.proj1Desc}</p>
                <div className="project-tags">
                  <span>SQL (CASE WHEN & JOIN)</span>
                  <span>Excel Pivot & Slicers</span>
                  <span>{t.p1Tag3}</span>
                  <span>{t.p1Tag4}</span>
                  <span>{t.p1Tag5}</span>
                </div>
                <div className="project-card-footer">
                  <a
                    href="https://github.com/efefevziturkel/credit-risk-analytics-dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                    title="GitHub Deposu"
                  >
                    <i className="fa-brands fa-github"></i> <span>{t.projBtnCode}</span>
                  </a>
                  <a
                    href="#projects"
                    className="project-link project-live-demo"
                    data-project="1"
                    title="Hızlı Önizleme"
                    onClick={(e) => {
                      e.preventDefault();
                      openProjectModal('1');
                    }}
                  >
                    <i className="fa-regular fa-eye"></i>{' '}
                    <span>{t.projBtnDetail}</span>
                  </a>
                  <Link
                    href="/projeler/kredi-risk-analitigi/"
                    className="project-link"
                    title="Vaka Analizi Sayfası"
                  >
                    <i className="fa-solid fa-arrow-up-right-from-square"></i>{' '}
                    <span>{lang === 'en' ? 'Case Study' : 'Vaka Analizi'}</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Project 2: E-Commerce Sales & Operational Analytics */}
            <div
              className="project-card glass-panel reveal active"
              data-category="ecommerce sql excel"
              style={{ display: showProj2 ? 'flex' : 'none' }}
            >
              <div className="project-img-wrapper">
                <img
                  src="assets/ecommerce_dashboard.png"
                  alt="E-Ticaret Satış ve Operasyonel Analitik Paneli"
                  className="project-img"
                  loading="lazy"
                  decoding="async"
                />
                <div className="project-overlay">
                  <button
                    type="button"
                    className="project-quick-view-btn"
                    data-project="2"
                    onClick={() => openProjectModal('2')}
                  >
                    <i className="fa-regular fa-eye"></i> <span>{t.projBtnDetail}</span>
                  </button>
                </div>
                <span className="project-category-badge">{t.proj2Badge}</span>
              </div>
              <div className="project-body">
                <div className="project-meta">
                  <span className="project-featured-star">
                    <i className="fa-solid fa-bolt"></i> <span>{t.proj2Featured}</span>
                  </span>
                  <span className="project-date">2026</span>
                </div>
                <h3 className="project-title">{t.proj2Title}</h3>
                <p className="project-desc">{t.proj2Desc}</p>
                <div className="project-tags">
                  <span>{t.p2Tag1}</span>
                  <span>{t.p2Tag2}</span>
                  <span>{t.p2Tag3}</span>
                  <span>{t.p2Tag4}</span>
                  <span>{t.p2Tag5}</span>
                </div>
                <div className="project-card-footer">
                  <a
                    href="https://github.com/efefevziturkel/ecommerce-sales-sql-excel"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                    title="GitHub Deposu"
                  >
                    <i className="fa-brands fa-github"></i> <span>{t.projBtnCode}</span>
                  </a>
                  <a
                    href="#projects"
                    className="project-link project-live-demo"
                    data-project="2"
                    title="Hızlı Önizleme"
                    onClick={(e) => {
                      e.preventDefault();
                      openProjectModal('2');
                    }}
                  >
                    <i className="fa-regular fa-eye"></i>{' '}
                    <span>{t.projBtnDetail}</span>
                  </a>
                  <Link
                    href="/projeler/e-ticaret-satis-analitigi/"
                    className="project-link"
                    title="Vaka Analizi Sayfası"
                  >
                    <i className="fa-solid fa-arrow-up-right-from-square"></i>{' '}
                    <span>{lang === 'en' ? 'Case Study' : 'Vaka Analizi'}</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Project 3: Portfolio Platform (This Website) */}
            <div
              className="project-card glass-panel reveal active"
              data-category="web nextjs ai"
              style={{ display: showProj3 ? 'flex' : 'none' }}
            >
              <div className="project-img-wrapper">
                <img
                  src="assets/desk_scene.jpg"
                  alt="Veri Bilimi ve Risk Analitiği Portfolyo Platformu (Next.js)"
                  className="project-img"
                  loading="lazy"
                  decoding="async"
                />
                <div className="project-overlay">
                  <button
                    type="button"
                    className="project-quick-view-btn"
                    data-project="3"
                    onClick={() => openProjectModal('3')}
                  >
                    <i className="fa-regular fa-eye"></i> <span>{t.projBtnDetail}</span>
                  </button>
                </div>
                <span className="project-category-badge">{t.proj3Badge}</span>
              </div>
              <div className="project-body">
                <div className="project-meta">
                  <span className="project-featured-star">
                    <i className="fa-solid fa-wand-magic-sparkles"></i>{' '}
                    <span>{t.proj3Featured}</span>
                  </span>
                  <span className="project-date">2026</span>
                </div>
                <h3 className="project-title">{t.proj3Title}</h3>
                <p className="project-desc">{t.proj3Desc}</p>
                <div className="project-tags">
                  <span>{t.p3Tag1}</span>
                  <span>{t.p3Tag2}</span>
                  <span>{t.p3Tag3}</span>
                  <span>{t.p3Tag4}</span>
                  <span>{t.p3Tag5}</span>
                </div>
                <div className="project-card-footer">
                  <a
                    href="https://github.com/efefevziturkel/website"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                    title="GitHub Deposu"
                  >
                    <i className="fa-brands fa-github"></i> <span>{t.projBtnCode}</span>
                  </a>
                  <a
                    href="#projects"
                    className="project-link project-live-demo"
                    data-project="3"
                    title="Hızlı Önizleme"
                    onClick={(e) => {
                      e.preventDefault();
                      openProjectModal('3');
                    }}
                  >
                    <i className="fa-regular fa-eye"></i>{' '}
                    <span>{t.projBtnDetail}</span>
                  </a>
                  <Link
                    href="/projeler/kisisel-portfolyo-platformu/"
                    className="project-link"
                    title="Vaka Analizi Sayfası"
                  >
                    <i className="fa-solid fa-arrow-up-right-from-square"></i>{' '}
                    <span>{lang === 'en' ? 'Case Study' : 'Vaka Analizi'}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CV & RESUME INTERACTIVE SHOWCASE SECTION */}
      <section className="section cv-section" id="cv-section">
        <div className="container">
          <div className="cv-highlight-card glass-panel reveal">
            <div className="cv-highlight-content">
              <span className="section-tag">
                <i className="fa-regular fa-file-pdf"></i> <span>{t.cvTag}</span>
              </span>
              <h2 className="cv-title">
                <span>{t.cvTitlePre}</span>
                <span className="gradient-text">{t.cvTitleGrad}</span>
              </h2>
              <p className="cv-description">{t.cvDesc}</p>
              <div className="cv-features-list">
                <div className="cv-feat-item">
                  <i className="fa-solid fa-circle-check"></i> <span>{t.cvFeat1}</span>
                </div>
                <div className="cv-feat-item">
                  <i className="fa-solid fa-circle-check"></i> <span>{t.cvFeat2}</span>
                </div>
                <div className="cv-feat-item">
                  <i className="fa-solid fa-circle-check"></i> <span>{t.cvFeat3}</span>
                </div>
              </div>
              <div className="cv-actions-row">
                <a
                  href={activeCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary-glow"
                  id="cta-open-cv-btn"
                  data-cv-action="view"
                >
                  <i className="fa-regular fa-eye"></i>
                  <span>{t.cvBtnOpen}</span>
                </a>
                <a
                  href={activeCvUrl}
                  download={activeCvDownloadName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-glow"
                  id="cta-download-cv-btn"
                  data-cv-action="download"
                >
                  <i className="fa-solid fa-file-arrow-down"></i>
                  <span>{t.cvBtnPdf}</span>
                </a>
              </div>
            </div>
            <div className="cv-preview-graphic">
              <a
                href={activeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cv-mockup-sheet"
                id="cv-mockup-link"
                data-cv-action="view"
                style={{ display: 'block', textDecoration: 'none', cursor: 'pointer' }}
                aria-label="CV Görüntüle (PDF)"
              >
                <div className="cv-sheet-header">
                  <div className="cv-sheet-info">
                    <h4>EFE TÜRKEL</h4>
                    <p>{t.cvMockupSub}</p>
                  </div>
                </div>
                <div className="cv-sheet-lines">
                  <div className="line w-80"></div>
                  <div className="line w-60"></div>
                  <div className="line w-100"></div>
                  <div className="line w-70"></div>
                  <div className="line w-90"></div>
                </div>
                <div className="cv-sheet-stamp">
                  <i className="fa-solid fa-stamp"></i> <span>{t.cvStamp}</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
