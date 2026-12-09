'use client';

import React, { useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { useSpatial } from '@/context/SpatialContext';
import { IconArrowRight, IconArrowUpRight, IconGithub, IconLinkedin, IconMail } from './Icons';

interface RiskTier {
  id: string;
  labelTr: string;
  labelEn: string;
  share: string;
  count: string;
  barPct: number;
  tone: 'bone' | 'amber';
  ruleTr: string;
  ruleEn: string;
}

const RISK_TIERS: readonly RiskTier[] = [
  {
    id: 'normal',
    labelTr: 'Normal 0-30',
    labelEn: 'Normal 0-30',
    share: '78.4%',
    count: '196K',
    barPct: 78.4,
    tone: 'bone',
    ruleTr: 'DPD <= 30 · Standart tahsilat akışı',
    ruleEn: 'DPD <= 30 · Standard repayment stream',
  },
  {
    id: 'watch',
    labelTr: 'Yakın İzleme 31-90',
    labelEn: 'Watchlist 31-90',
    share: '16.2%',
    count: '40K',
    barPct: 16.2,
    tone: 'amber',
    ruleTr: '31–90 gün gecikme · Erken uyarı kademesi',
    ruleEn: '31–90 days past due · Early warning tier',
  },
  {
    id: 'npl',
    labelTr: 'NPL 90+',
    labelEn: 'NPL 90+',
    share: '5.4%',
    count: '14K',
    barPct: 5.4,
    tone: 'amber',
    ruleTr: '90+ gün gecikme · Temerrüt / karşılık riski',
    ruleEn: '90+ days past due · Default / provision risk',
  },
];

export function Hero() {
  const { lang, activeCvUrl } = usePortfolio();
  const { flyToRoom } = useSpatial();
  const [inspectorView, setInspectorView] = useState<'table' | 'sql'>('table');
  const [selectedTierId, setSelectedTierId] = useState<string>('normal');

  const isEn = lang === 'en';
  const activeTier = RISK_TIERS.find((r) => r.id === selectedTierId) || RISK_TIERS[0];

  return (
    <section className="room-inner room-hero">
      <div className="hero-stage-grid">
        <div className="hero-left">
          <h1 className="hero-monument">
            <span className="hero-monument-line">EFE FEVZİ</span>
            <span className="hero-monument-line">TÜRKEL</span>
          </h1>

          <p className="hero-mono-sub">
            {isEn
              ? 'Data Science, Relational SQL & Financial Risk Modeling'
              : 'Veri Bilimi, İlişkisel SQL & Finansal Risk Modelleme'}
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-amber"
              onClick={() => flyToRoom(1)}
            >
              <span>{isEn ? 'Enter Projects Room' : 'Projeleri İncele'}</span>
              <IconArrowRight size={16} />
            </button>
            <a
              href={activeCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline"
              id="hero-cv-btn"
              data-cv-action="view"
            >
              <span>{isEn ? 'Resume (TR/EN)' : 'Özgeçmiş (TR/EN)'}</span>
              <IconArrowUpRight size={15} />
            </a>
          </div>

          <div className="hero-direct-links">
            <a
              href="https://github.com/efefevziturkel"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-direct-link"
            >
              <IconGithub size={14} />
              <span>github.com/efefevziturkel</span>
            </a>
            <a
              href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-direct-link"
            >
              <IconLinkedin size={14} />
              <span>LinkedIn</span>
            </a>
            <a href="mailto:efefturkel@gmail.com" className="hero-direct-link">
              <IconMail size={14} />
              <span>efefturkel@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Lower-Right Figma-Inspected Component Frame */}
        <div className="hero-inspector-col">
          <div className="figma-frame">
            <span className="figma-handle tl" aria-hidden="true" />
            <span className="figma-handle tr" aria-hidden="true" />
            <span className="figma-handle bl" aria-hidden="true" />
            <span className="figma-handle br" aria-hidden="true" />

            <div className="figma-tag tabular">
              <span>Component / Credit_Risk_Engine</span>
              <span>· 640×380</span>
            </div>

            <div className="risk-inspector-body">
              <div className="risk-inspector-top">
                <span className="risk-inspector-title">
                  {isEn
                    ? 'Credit Risk Distribution // Portfolio'
                    : 'Kredi Riski Dağılımı // Portföy Analizi'}
                </span>

                <div className="risk-mode-tabs" role="tablist" aria-label="Inspector mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectorView === 'table'}
                    className={`risk-mode-btn ${inspectorView === 'table' ? 'active' : ''}`}
                    onClick={() => setInspectorView('table')}
                  >
                    MODEL
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectorView === 'sql'}
                    className={`risk-mode-btn ${inspectorView === 'sql' ? 'active' : ''}`}
                    onClick={() => setInspectorView('sql')}
                  >
                    SQL
                  </button>
                </div>
              </div>

              {inspectorView === 'table' ? (
                <>
                  <div className="risk-table-head">
                    <span>Segment</span>
                    <span>{isEn ? 'Share' : 'Pay'}</span>
                    <span>{isEn ? 'Count' : 'Adet'}</span>
                    <span>{isEn ? 'Weight' : 'Ağırlık'}</span>
                  </div>

                  {RISK_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      aria-pressed={selectedTierId === tier.id}
                      className={`risk-row tabular ${selectedTierId === tier.id ? 'selected' : ''}`}
                      onClick={() => setSelectedTierId(tier.id)}
                    >
                      <span>{isEn ? tier.labelEn : tier.labelTr}</span>
                      <span className="risk-row-pct">{tier.share}</span>
                      <span className="risk-row-count">{tier.count}</span>
                      <span className="risk-bar-track" aria-hidden="true">
                        <span
                          className={`risk-bar-fill ${tier.tone}`}
                          style={{ width: `${tier.barPct}%` }}
                        />
                      </span>
                    </button>
                  ))}
                </>
              ) : (
                <pre className="risk-sql-box">
                  <code>
                    <span className="sql-kw">SELECT</span>{' '}
                    <span className="sql-kw">CASE</span>
                    {'\n  '}
                    <span className="sql-kw">WHEN</span> i.days_past_due {'<='} 30{' '}
                    <span className="sql-kw">THEN</span>{' '}
                    <span className="sql-str">&apos;Normal (0-30)&apos;</span>
                    {'\n  '}
                    <span className="sql-kw">WHEN</span> i.days_past_due {'<='} 90{' '}
                    <span className="sql-kw">THEN</span>{' '}
                    <span className="sql-str">&apos;Watchlist (31-90)&apos;</span>
                    {'\n  '}
                    <span className="sql-kw">ELSE</span>{' '}
                    <span className="sql-str">&apos;NPL (90+)&apos;</span>
                    {'\n'}
                    <span className="sql-kw">END AS</span> risk_tier,{' '}
                    <span className="sql-kw">COUNT</span>(*)
                    {'\n'}
                    <span className="sql-kw">FROM</span> loans l{' '}
                    <span className="sql-kw">INNER JOIN</span> installments i{' '}
                    <span className="sql-kw">ON</span> i.loan_id = l.id
                    {'\n'}
                    <span className="sql-kw">GROUP BY</span> 1;
                  </code>
                </pre>
              )}

              <div className="risk-inspector-foot tabular">
                <span className="risk-rule-callout">
                  {isEn ? activeTier.ruleEn : activeTier.ruleTr}
                </span>
                <span>
                  {isEn
                    ? 'Sample Model · 250K+ Rows · PostgreSQL & Python'
                    : 'Örnek Dağılım · 250K+ Satır · PostgreSQL & Python'}
                </span>
              </div>
            </div>
          </div>

          <div className="credentials-strip">
            <span>{isEn ? 'Nişantaşı Univ. Junior' : 'Nişantaşı Üniv. 3. Sınıf'}</span>
            <span className="cred-dot" aria-hidden="true">·</span>
            <span>OPET</span>
            <span className="cred-dot" aria-hidden="true">·</span>
            <span>Coderspace AI</span>
          </div>
        </div>
      </div>
    </section>
  );
}
