'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconEye,
  IconGithub,
} from './Icons';

interface ProjectPlateDef {
  id: string;
  index: string;
  shortTr: string;
  shortEn: string;
  kineticBgTr: string;
  kineticBgEn: string;
  slug: string;
  frameName: string;
  image: string;
  alt: string;
  github: string;
  year: string;
  getBadge: (t: ReturnType<typeof usePortfolio>['t']) => string;
  getTitle: (t: ReturnType<typeof usePortfolio>['t']) => string;
  getDesc: (t: ReturnType<typeof usePortfolio>['t']) => string;
  getTags: (t: ReturnType<typeof usePortfolio>['t']) => string[];
  metricsTr: { val: string; label: string }[];
  metricsEn: { val: string; label: string }[];
}

const PROJECT_PLATES: readonly ProjectPlateDef[] = [
  {
    id: '1',
    index: '01',
    shortTr: '01 · Kredi Riski',
    shortEn: '01 · Credit Risk',
    kineticBgTr: 'KREDİ RİSK ANALİTİĞİ',
    kineticBgEn: 'CREDIT RISK ANALYTICS',
    slug: 'kredi-risk-analitigi',
    frameName: 'Frame / Credit_Risk_Dashboard',
    image: 'assets/credit_risk_dashboard.png',
    alt: 'Kredi Risk Analitiği ve Portföy Performans Paneli',
    github: 'https://github.com/efefevziturkel/credit-risk-analytics-dashboard',
    year: '2026',
    getBadge: (t) => t.proj1Badge,
    getTitle: (t) => t.proj1Title,
    getDesc: (t) => t.proj1Desc,
    getTags: (t) => ['SQL (CASE WHEN & JOIN)', 'Excel Pivot & Slicers', t.p1Tag3, t.p1Tag4, t.p1Tag5],
    metricsTr: [
      { val: '3 Kademe', label: '0-30 / 31-90 / 90+ NPL' },
      { val: '3 Tablo', label: 'İlişkisel SQL JOIN' },
      { val: 'Dinamik KPI', label: 'Senkronize Slicers' },
    ],
    metricsEn: [
      { val: '3 Tiers', label: '0-30 / 31-90 / 90+ NPL' },
      { val: '3 Tables', label: 'Relational SQL JOIN' },
      { val: 'Live KPI', label: 'Synchronized Slicers' },
    ],
  },
  {
    id: '2',
    index: '02',
    shortTr: '02 · E-Ticaret',
    shortEn: '02 · E-Commerce',
    kineticBgTr: 'E-TİCARET ANALİTİĞİ',
    kineticBgEn: 'ECOMMERCE ANALYTICS',
    slug: 'e-ticaret-satis-analitigi',
    frameName: 'Frame / Ecommerce_Ops_Panel',
    image: 'assets/ecommerce_dashboard.png',
    alt: 'E-Ticaret Satış ve Operasyonel Analitik Paneli',
    github: 'https://github.com/efefevziturkel/ecommerce-sales-sql-excel',
    year: '2026',
    getBadge: (t) => t.proj2Badge,
    getTitle: (t) => t.proj2Title,
    getDesc: (t) => t.proj2Desc,
    getTags: (t) => [t.p2Tag1, t.p2Tag2, t.p2Tag3, t.p2Tag4, t.p2Tag5],
    metricsTr: [
      { val: '%51,6', label: 'İstanbul Ciro Payı' },
      { val: '%0 Fire', label: 'Giyim Kategorisi' },
      { val: '%28,6', label: 'Elektronik Kayıp Oranı' },
    ],
    metricsEn: [
      { val: '51.6%', label: 'Istanbul Revenue Share' },
      { val: '0% Loss', label: 'Apparel Segment' },
      { val: '28.6%', label: 'Electronics Wastage' },
    ],
  },
  {
    id: '3',
    index: '03',
    shortTr: '03 · 3B Portfolyo',
    shortEn: '03 · 3D Portfolio',
    kineticBgTr: 'NEXT.JS 15 · 3B TÜNEL',
    kineticBgEn: 'NEXT.JS 15 · 3D VAULT',
    slug: 'kisisel-portfolyo-platformu',
    frameName: 'Frame / Studio_Platform_v3',
    image: 'assets/desk_scene.jpg',
    alt: 'Veri Bilimi ve Risk Analitiği Portfolyo Platformu (Next.js)',
    github: 'https://github.com/efefevziturkel/website',
    year: '2026',
    getBadge: (t) => t.proj3Badge,
    getTitle: (t) => t.proj3Title,
    getDesc: (t) => t.proj3Desc,
    getTags: (t) => [t.p3Tag1, t.p3Tag2, t.p3Tag3, t.p3Tag4, t.p3Tag5],
    metricsTr: [
      { val: 'Next.js 15', label: 'Statik SSG Export' },
      { val: 'TR / EN', label: 'Dinamik CV & Dil' },
      { val: '21 / 21', label: 'Güvenlik Denetimi' },
    ],
    metricsEn: [
      { val: 'Next.js 15', label: 'Static SSG Export' },
      { val: 'TR / EN', label: 'Dynamic CV & i18n' },
      { val: '21 / 21', label: 'Security Checks' },
    ],
  },
];

export function ProjectsStage() {
  const { lang, t, openProjectModal } = usePortfolio();
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const isEn = lang === 'en';
  const plate = PROJECT_PLATES[activeIdx];
  const metrics = isEn ? plate.metricsEn : plate.metricsTr;
  const tags = plate.getTags(t);

  return (
    <section className="room-inner room-projects">
      {/* Two26-inspired Oversized Kinetic Backdrop Wordmark */}
      <div className="room-kinetic-watermark" aria-hidden="true">
        {isEn ? plate.kineticBgEn : plate.kineticBgTr}
      </div>

      {/* Stage Header + Case Switcher */}
      <div className="room-stage-bar">
        <h2 className="stage-heading tabular">
          <span className="stage-heading-num">STAGE 02</span>
          {isEn ? '— CASE STUDIES / 03 PROJECTS' : '— VAKA ANALİZLERİ / 03 PROJE'}
        </h2>

        <div className="stage-switcher-cluster">
          <div className="stage-filter-group" role="tablist" aria-label="Case study selector">
            {PROJECT_PLATES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                className={`stage-filter-btn ${activeIdx === idx ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                {isEn ? p.shortEn : p.shortTr}
              </button>
            ))}
          </div>

          <div className="plate-arrows">
            <button
              type="button"
              className="hud-step-btn"
              aria-label={isEn ? 'Previous project' : 'Önceki proje'}
              onClick={() =>
                setActiveIdx((prev) => (prev - 1 + PROJECT_PLATES.length) % PROJECT_PLATES.length)
              }
            >
              <IconArrowLeft size={14} />
            </button>
            <button
              type="button"
              className="hud-step-btn"
              aria-label={isEn ? 'Next project' : 'Sonraki proje'}
              onClick={() => setActiveIdx((prev) => (prev + 1) % PROJECT_PLATES.length)}
            >
              <IconArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Studio Soundstage Plate */}
      <article className="project-chamber-plate">
        <div className="plate-content-col">
          <div className="plate-meta-row tabular">
            <span className="plate-index">CASE {plate.index} / 03</span>
            <span>{plate.getBadge(t)}</span>
            <span>{plate.year}</span>
          </div>

          <h3 className="plate-title">{plate.getTitle(t)}</h3>
          <p className="plate-desc">{plate.getDesc(t)}</p>

          <div className="plate-metrics-strip tabular">
            {metrics.map((m, mIdx) => (
              <div key={mIdx} className="plate-metric">
                <div className="plate-metric-val">{m.val}</div>
                <div className="plate-metric-label">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="plate-tech-row">
            {tags.map((tag, tIdx) => (
              <span key={tIdx} className="tech-token">
                {tag}
              </span>
            ))}
          </div>

          <div className="plate-actions">
            <Link href={`/projeler/${plate.slug}/`} className="btn-amber btn-compact">
              <span>{isEn ? 'Case Study' : 'Vaka Analizi'}</span>
              <IconArrowRight size={14} />
            </Link>

            <button
              type="button"
              className="btn-hairline btn-compact"
              onClick={() => openProjectModal(plate.id)}
            >
              <IconEye size={14} />
              <span>{t.projBtnDetail}</span>
            </button>

            <a
              href={plate.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline btn-compact"
            >
              <IconGithub size={14} />
              <span>{t.projBtnCode}</span>
              <IconArrowUpRight size={13} />
            </a>
          </div>
        </div>

        <div className="plate-visual-col">
          <div className="project-artboard">
            <span className="figma-handle tl" aria-hidden="true" />
            <span className="figma-handle tr" aria-hidden="true" />
            <span className="figma-handle bl" aria-hidden="true" />
            <span className="figma-handle br" aria-hidden="true" />

            <div className="artboard-label">{plate.frameName}</div>

            <div className="artboard-img-box">
              <img
                src={plate.image}
                alt={plate.alt}
                className="artboard-img"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="artboard-caption tabular">
              <span>{plate.slug}</span>
              <span>16:10 · RENDER</span>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
