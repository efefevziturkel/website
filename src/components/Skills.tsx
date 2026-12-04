'use client';

import React, { useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

type SkillFilter = 'all' | 'analysis' | 'ml' | 'sql' | 'bi' | 'webai' | 'tools';

export function Skills() {
  const { t } = usePortfolio();
  const [activeFilter, setActiveFilter] = useState<SkillFilter>('all');

  const tabs: { id: SkillFilter; label: string }[] = [
    { id: 'all', label: t.skillTabAll },
    { id: 'analysis', label: t.skillTabAnalysis },
    { id: 'ml', label: t.skillTabMl },
    { id: 'sql', label: t.skillTabSql },
    { id: 'bi', label: t.skillTabBi },
    { id: 'webai', label: t.skillTabWebAi },
    { id: 'tools', label: t.skillTabTools },
  ];

  const skillsList = [
    {
      category: 'analysis' as const,
      iconBoxClass: 'python-color',
      icon: 'fa-brands fa-python',
      title: 'Python (Pandas & NumPy)',
      sub: t.skill1Sub,
      pct: '90%',
      tags: [t.skill1Tag1, t.skill1Tag2, t.skill1Tag3],
    },
    {
      category: 'sql' as const,
      iconBoxClass: 'sql-color',
      icon: 'fa-solid fa-database',
      title: 'SQL (PostgreSQL & MySQL)',
      sub: t.skill2Sub,
      pct: '88%',
      tags: [t.skill2Tag1, t.skill2Tag2, t.skill2Tag3],
    },
    {
      category: 'ml' as const,
      iconBoxClass: 'ml-color',
      icon: 'fa-solid fa-brain',
      title: t.skill3Title,
      sub: t.skill3Sub,
      pct: '84%',
      tags: [t.skill3Tag1, t.skill3Tag2, t.skill3Tag3],
    },
    {
      category: 'bi' as const,
      iconBoxClass: 'bi-color',
      icon: 'fa-solid fa-chart-column',
      title: t.skill4Title,
      sub: t.skill4Sub,
      pct: '86%',
      tags: [t.skill4Tag1, t.skill4Tag2, t.skill4Tag3],
    },
    {
      category: 'bi' as const,
      iconBoxClass: 'chart-color',
      icon: 'fa-solid fa-chart-line',
      title: t.skill5Title,
      sub: t.skill5Sub,
      pct: '89%',
      tags: [t.skill5Tag1, t.skill5Tag2, t.skill5Tag3],
    },
    {
      category: 'analysis' as const,
      iconBoxClass: 'stats-color',
      icon: 'fa-solid fa-calculator',
      title: t.skill6Title,
      sub: t.skill6Sub,
      pct: '87%',
      tags: [t.skill6Tag1, t.skill6Tag2, t.skill6Tag3],
    },
    {
      category: 'tools' as const,
      iconBoxClass: 'colab-color',
      icon: 'fa-solid fa-book-open',
      title: 'Jupyter Notebook & Google Colab',
      sub: t.skill7Sub,
      pct: '92%',
      tags: [t.skill7Tag1, t.skill7Tag2, t.skill7Tag3],
    },
    {
      category: 'tools' as const,
      iconBoxClass: 'git-color',
      icon: 'fa-brands fa-git-alt',
      title: 'Git & GitHub',
      sub: t.skill8Sub,
      pct: '85%',
      tags: [t.skill8Tag1, t.skill8Tag2, t.skill8Tag3],
    },
    {
      category: 'analysis' as const,
      iconBoxClass: 'stats-color',
      icon: 'fa-solid fa-file-excel',
      title: t.skill9Title,
      sub: t.skill9Sub,
      pct: '88%',
      tags: [t.skill9Tag1, t.skill9Tag2, t.skill9Tag3],
    },
    {
      category: 'webai' as const,
      iconBoxClass: 'web-color',
      icon: 'fa-solid fa-code',
      title: t.skill10Title,
      sub: t.skill10Sub,
      pct: '86%',
      tags: [t.skill10Tag1, t.skill10Tag2, t.skill10Tag3],
    },
    {
      category: 'webai' as const,
      iconBoxClass: 'uiux-color',
      icon: 'fa-solid fa-layer-group',
      title: t.skill11Title,
      sub: t.skill11Sub,
      pct: '85%',
      tags: [t.skill11Tag1, t.skill11Tag2, t.skill11Tag3],
    },
    {
      category: 'webai' as const,
      iconBoxClass: 'ai-color',
      icon: 'fa-solid fa-wand-magic-sparkles',
      title: t.skill12Title,
      sub: t.skill12Sub,
      pct: '91%',
      tags: [t.skill12Tag1, t.skill12Tag2, t.skill12Tag3],
    },
  ];

  return (
    <section className="section skills-section" id="skills">
      <div className="container">
        {/* Section Header */}
        <div className="section-header reveal">
          <span className="section-tag">
            <i className="fa-solid fa-cubes"></i> <span>{t.skillsTag}</span>
          </span>
          <h2 className="section-title">
            <span>{t.skillsTitlePre}</span>
            <span className="gradient-text">{t.skillsTitleGrad}</span>
          </h2>
          <p className="section-subtitle">{t.skillsSubtitle}</p>
        </div>

        {/* Filter Tabs */}
        <div className="filter-tabs-wrapper reveal">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`filter-tab ${activeFilter === tab.id ? 'active' : ''}`}
              data-filter={tab.id}
              onClick={() => setActiveFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Skills Grid Cards */}
        <div className="skills-grid" id="skills-grid">
          {skillsList.map((skill, idx) => {
            const isVisible = activeFilter === 'all' || activeFilter === skill.category;
            return (
              <div
                key={idx}
                className="skill-card glass-panel reveal active"
                data-category={skill.category}
                style={{
                  display: isVisible ? 'block' : 'none',
                }}
              >
                <div className="skill-head">
                  <div className={`skill-icon-box ${skill.iconBoxClass}`}>
                    <i className={skill.icon}></i>
                  </div>
                  <div className="skill-info">
                    <h4>{skill.title}</h4>
                    <span>{skill.sub}</span>
                  </div>
                  <span className="skill-pct">{skill.pct}</span>
                </div>
                <div className="skill-progress-track">
                  <div className="skill-progress-fill" style={{ width: skill.pct }}></div>
                </div>
                <div className="skill-tags">
                  {skill.tags.map((tag, tIdx) => (
                    <span key={tIdx}>{tag}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
