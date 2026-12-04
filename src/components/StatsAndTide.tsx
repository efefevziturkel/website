'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

function AnimatedCounter({ target, trigger }: { target: number; trigger: boolean }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    const duration = 1800;
    const stepTime = 20;
    const totalSteps = duration / stepTime;
    const increment = target / totalSteps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(Math.ceil(current));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target, trigger]);

  return (
    <span className="counter" data-target={target}>
      {val}
    </span>
  );
}

export function StatsAndTide() {
  const { t } = usePortfolio();
  const statsRef = useRef<HTMLElement | null>(null);
  const [animateCounters, setAnimateCounters] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setAnimateCounters(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const tideItems = [
    { dot: 'cyan', bold: 'SQL ENGINE', rest: ' // INNER JOIN · CASE WHEN · CTE' },
    { dot: 'purple', bold: 'RISK MODELING', rest: ' // ROC-AUC 0.942 · NPL SEGMENTATION' },
    { dot: 'emerald', bold: 'PYTHON STACK', rest: ' // PANDAS · NUMPY · SCIKIT-LEARN' },
    { dot: 'amber', bold: 'DATA STREAM', rest: ' // 250K+ ROWS CLEANED & MODELED' },
    { dot: 'cyan', bold: 'BI & REPORTING', rest: ' // POWER BI · EXCEL PIVOT & SLICERS' },
    { dot: 'emerald', bold: 'WEB & AI WORKFLOW', rest: ' // NEXT.JS · REACT · AI-ASSISTED ENGINEERING' },
    { dot: 'purple', bold: 'RDBMS SCHEMA', rest: ' // POSTGRESQL · MYSQL · FOREIGN KEY' },
  ];

  return (
    <>
      {/* KEY STATS HIGHLIGHT BANNER */}
      <section className="stats-section" id="stats" ref={statsRef}>
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card glass-panel reveal">
              <div className="stat-card-top">
                <div className="stat-icon-wrapper">
                  <i className="fa-solid fa-graduation-cap"></i>
                </div>
                <div className="stat-content">
                  <div className="stat-number-wrapper">
                    <AnimatedCounter target={3} trigger={animateCounters} />
                    <span className="stat-plus">{t.stat1Plus}</span>
                  </div>
                  <p className="stat-title">{t.stat1Title}</p>
                </div>
              </div>
              <div className="stat-sparkline">
                <svg viewBox="0 0 160 38" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="sparkGrad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#00f2fe" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d="M0,32 Q40,28 80,18 T160,6 L160,38 L0,38 Z" fill="url(#sparkGrad1)" />
                  <path
                    d="M0,32 Q40,28 80,18 T160,6"
                    fill="none"
                    stroke="#00f2fe"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="160" cy="6" r="3.5" fill="#00f2fe" className="spark-pulse" />
                </svg>
              </div>
            </div>

            <div className="stat-card glass-panel reveal">
              <div className="stat-card-top">
                <div className="stat-icon-wrapper">
                  <i className="fa-solid fa-chart-pie"></i>
                </div>
                <div className="stat-content">
                  <div className="stat-number-wrapper">
                    <AnimatedCounter target={10} trigger={animateCounters} />
                    <span className="stat-plus">+</span>
                  </div>
                  <p className="stat-title">{t.stat2Title}</p>
                </div>
              </div>
              <div className="stat-sparkline">
                <svg viewBox="0 0 160 38" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="sparkGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9d4edd" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#9d4edd" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,34 C30,30 45,12 85,10 C120,8 140,5 160,4 L160,38 L0,38 Z"
                    fill="url(#sparkGrad2)"
                  />
                  <path
                    d="M0,34 C30,30 45,12 85,10 C120,8 140,5 160,4"
                    fill="none"
                    stroke="#9d4edd"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="160" cy="4" r="3.5" fill="#9d4edd" className="spark-pulse" />
                </svg>
              </div>
            </div>

            <div className="stat-card glass-panel reveal">
              <div className="stat-card-top">
                <div className="stat-icon-wrapper">
                  <i className="fa-solid fa-database"></i>
                </div>
                <div className="stat-content">
                  <div className="stat-number-wrapper">
                    <AnimatedCounter target={250} trigger={animateCounters} />
                    <span className="stat-plus">K+</span>
                  </div>
                  <p className="stat-title">{t.stat3Title}</p>
                </div>
              </div>
              <div className="stat-sparkline">
                <svg viewBox="0 0 160 38" preserveAspectRatio="none">
                  <rect x="5" y="24" width="8" height="14" rx="2" fill="#00f2fe" opacity="0.45" />
                  <rect x="20" y="18" width="8" height="20" rx="2" fill="#00f2fe" opacity="0.6" />
                  <rect x="35" y="12" width="8" height="26" rx="2" fill="#00f2fe" opacity="0.75" />
                  <rect x="50" y="6" width="8" height="32" rx="2" fill="#00f2fe" opacity="0.9" />
                  <rect x="65" y="14" width="8" height="24" rx="2" fill="#00f2fe" opacity="0.7" />
                  <rect x="80" y="8" width="8" height="30" rx="2" fill="#00f2fe" opacity="0.85" />
                  <rect x="95" y="4" width="8" height="34" rx="2" fill="#00f2fe" opacity="0.95" />
                  <rect x="110" y="10" width="8" height="28" rx="2" fill="#00f2fe" opacity="0.8" />
                  <rect x="125" y="16" width="8" height="22" rx="2" fill="#00f2fe" opacity="0.65" />
                  <rect x="140" y="8" width="8" height="30" rx="2" fill="#00f2fe" opacity="0.9" />
                </svg>
              </div>
            </div>

            <div className="stat-card glass-panel reveal">
              <div className="stat-card-top">
                <div className="stat-icon-wrapper">
                  <i className="fa-solid fa-brain"></i>
                </div>
                <div className="stat-content">
                  <div className="stat-number-wrapper">
                    <AnimatedCounter target={100} trigger={animateCounters} />
                    <span className="stat-plus">%</span>
                  </div>
                  <p className="stat-title">{t.stat4Title}</p>
                </div>
              </div>
              <div className="stat-sparkline">
                <svg viewBox="0 0 160 38" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="sparkGrad4" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,36 C45,36 60,6 80,6 C100,6 115,36 160,36 L160,38 L0,38 Z"
                    fill="url(#sparkGrad4)"
                  />
                  <path
                    d="M0,36 C45,36 60,6 80,6 C100,6 115,36 160,36"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="80" cy="6" r="3.5" fill="#10b981" className="spark-pulse" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL TIDE: DATA SCIENCE & RISK ANALYTICS TELEMETRY STREAM */}
      <div className="scroll-tide-band" id="scroll-tide-band" aria-hidden="true">
        <div className="scroll-tide-track" id="scroll-tide-track">
          <div className="scroll-tide-group">
            {tideItems.map((item, idx) => (
              <span key={idx} className="tide-item">
                <i className={`tide-dot ${item.dot}`}></i>
                <b>{item.bold}</b>
                {item.rest}
              </span>
            ))}
          </div>
          <div className="scroll-tide-group" aria-hidden="true">
            {tideItems.map((item, idx) => (
              <span key={idx} className="tide-item">
                <i className={`tide-dot ${item.dot}`}></i>
                <b>{item.bold}</b>
                {item.rest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
