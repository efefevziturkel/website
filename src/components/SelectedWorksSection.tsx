'use client';

import React from 'react';
import Link from 'next/link';
import {
  isSafeAssetImageUrl,
  isSafeRepoUrl,
  usePortfolio,
} from '@/context/PortfolioContext';
import { PROJECT_CASE_STUDIES } from '@/data/projects';
import { SITE_COPY } from '@/data/siteContent';
import { LedMatrixDisplay } from './LedMatrixDisplay';
import { IconArrowRight, IconArrowUpRight, IconEye, IconGithub } from './Icons';

export function SelectedWorksSection() {
  const { lang, t, openProjectModal } = usePortfolio();
  const copy = SITE_COPY[lang];

  const localizedSummaries = [
    {
      title: lang === 'en' ? t.proj1Title : PROJECT_CASE_STUDIES[0].title,
      badge: t.proj1Badge,
    },
    {
      title: lang === 'en' ? t.proj2Title : PROJECT_CASE_STUDIES[1].title,
      badge: t.proj2Badge,
    },
    {
      title: lang === 'en' ? t.proj3Title : PROJECT_CASE_STUDIES[2].title,
      badge: t.proj3Badge,
    },
  ];

  return (
    <section className="room-projects-stage">
      <div className="projects-top-row">
        <div>
          <h2 className="section-heading">{copy.projects.heading}</h2>
          <p className="section-lead-compact">{copy.projects.sub}</p>
        </div>

        <LedMatrixDisplay
          text={copy.projects.ledText}
          tone="dark"
          accent="lime"
        />
      </div>

      {/* 3-Column Spacious Colorful Case-Study Cards */}
      <div className="works-3col-grid">
        {PROJECT_CASE_STUDIES.map((project, idx) => {
          const loc = localizedSummaries[idx] || {
            title: project.title,
            badge: project.category,
          };
          const safeImg = isSafeAssetImageUrl(project.image)
            ? project.image
            : 'assets/credit_risk_dashboard.png';
          const safeGh = isSafeRepoUrl(project.github) ? project.github : null;

          const badgeClass = idx === 0 ? 'pill-blue' : 'pill-lime';
          const primaryBtnClass = idx === 0 ? 'btn-blue' : 'btn-lime';
          const ghostBtnClass = idx === 0 ? 'btn-ghost-light' : 'btn-ghost-dark';

          return (
            <article
              key={project.slug}
              className={`showcase-card showcase-theme-${idx} assemble-step-${idx}`}
            >
              <div className="showcase-media-box">
                <img
                  src={safeImg}
                  alt={loc.title}
                  loading="lazy"
                  className="showcase-media-img"
                />
              </div>

              <div className="showcase-body">
                <h3 className="showcase-title">{loc.title}</h3>

                <div className="showcase-badge-row">
                  <span className={`pill-tag ${badgeClass} pill-mono`}>
                    {loc.badge}
                  </span>
                </div>

                <div className="showcase-kpis">
                  {project.highlights.slice(0, 2).map((hl) => (
                    <div key={hl.label} className="showcase-kpi-chip">
                      <span className="showcase-kpi-val tabular">{hl.value}</span>
                      <span className="showcase-kpi-lbl">{hl.label}</span>
                    </div>
                  ))}
                </div>

                <div className="showcase-actions">
                  <Link
                    href={`/projeler/${project.slug}/`}
                    className={`btn-pill btn-pill-sm ${primaryBtnClass}`}
                  >
                    <span>{copy.projects.btnCaseStudy}</span>
                    <IconArrowRight size={14} />
                  </Link>

                  <button
                    type="button"
                    className={`btn-pill btn-pill-sm ${ghostBtnClass}`}
                    onClick={() => openProjectModal(project.id)}
                  >
                    <IconEye size={14} />
                    <span>{copy.projects.btnQuickView}</span>
                  </button>

                  {safeGh && (
                    <a
                      href={safeGh}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn-pill btn-pill-sm ${ghostBtnClass}`}
                      aria-label={`${loc.title} GitHub`}
                    >
                      <IconGithub size={14} />
                      <IconArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
