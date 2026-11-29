'use client';

import React, { useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

export function Experience() {
  const { t } = usePortfolio();
  const [activeTab, setActiveTab] = useState<'edu' | 'exp'>('edu');

  return (
    <section className="section experience-section" id="experience">
      <div className="container">
        {/* Section Header */}
        <div className="section-header reveal">
          <span className="section-tag">
            <i className="fa-solid fa-graduation-cap"></i> <span>{t.expTag}</span>
          </span>
          <h2 className="section-title">
            <span>{t.expTitlePre}</span>
            <span className="gradient-text">{t.expTitleGrad}</span>
          </h2>
          <p className="section-subtitle">{t.expSubtitle}</p>
        </div>

        {/* Toggle Switcher */}
        <div className="timeline-switch-wrapper reveal">
          <button
            type="button"
            className={`timeline-switch-btn ${activeTab === 'edu' ? 'active' : ''}`}
            id="btn-show-edu"
            onClick={() => setActiveTab('edu')}
          >
            <i className="fa-solid fa-graduation-cap"></i> <span>{t.expBtnEdu}</span>
          </button>
          <button
            type="button"
            className={`timeline-switch-btn ${activeTab === 'exp' ? 'active' : ''}`}
            id="btn-show-exp"
            onClick={() => setActiveTab('exp')}
          >
            <i className="fa-solid fa-flask"></i> <span>{t.expBtnExp}</span>
          </button>
        </div>

        {/* Education Timeline View */}
        <div
          className={`timeline-wrapper ${activeTab === 'edu' ? '' : 'hidden'}`}
          id="timeline-education"
        >
          {/* Edu Item 1 */}
          <div className="timeline-item reveal active">
            <div className="timeline-marker">
              <div className="marker-dot"></div>
              <div className="marker-line"></div>
            </div>
            <div className="timeline-content glass-panel">
              <div className="timeline-top">
                <span className="timeline-badge current">{t.edu1Badge}</span>
                <span className="timeline-location">
                  <i className="fa-solid fa-university"></i> <span>{t.edu1Location}</span>
                </span>
              </div>
              <h3 className="timeline-role">{t.edu1Role}</h3>
              <h4 className="timeline-company">
                <i className="fa-solid fa-building-columns"></i> <span>{t.edu1Company}</span>
              </h4>
              <p className="timeline-desc">{t.edu1Desc}</p>
              <div className="timeline-tech-stack">
                <span>Python</span>
                <span>SQL (MySQL & PostgreSQL)</span>
                <span>{t.edu1Tag1}</span>
                <span>{t.edu1Tag2}</span>
                <span>{t.edu1Tag3}</span>
              </div>
            </div>
          </div>

          {/* Edu Item 2: Coderspace Certificate */}
          <div className="timeline-item reveal active">
            <div className="timeline-marker">
              <div className="marker-dot"></div>
              <div className="marker-line"></div>
            </div>
            <div className="timeline-content glass-panel">
              <div className="timeline-top">
                <span className="timeline-badge">{t.edu2Badge}</span>
                <span className="timeline-location">
                  <i className="fa-solid fa-certificate"></i> <span>{t.edu2Location}</span>
                </span>
              </div>
              <h3 className="timeline-role">{t.edu2Role}</h3>
              <h4 className="timeline-company">
                <i className="fa-solid fa-award"></i> <span>{t.edu2Company}</span>
              </h4>
              <p className="timeline-desc">{t.edu2Desc}</p>
              <div className="timeline-tech-stack">
                <span>{t.edu2Tag1}</span>
                <span>{t.edu2Tag2}</span>
                <span>Pandas & NumPy</span>
                <span>Matplotlib & Seaborn</span>
                <span>Scikit-Learn</span>
              </div>
            </div>
          </div>
        </div>

        {/* Experience Timeline View */}
        <div
          className={`timeline-wrapper ${activeTab === 'exp' ? '' : 'hidden'}`}
          id="timeline-experience"
        >
          {/* Exp Item 1: Real OPET Job */}
          <div className="timeline-item reveal active">
            <div className="timeline-marker">
              <div className="marker-dot"></div>
              <div className="marker-line"></div>
            </div>
            <div className="timeline-content glass-panel">
              <div className="timeline-top">
                <span className="timeline-badge">{t.exp1Badge}</span>
                <span className="timeline-location">
                  <i className="fa-solid fa-map-pin"></i> <span>{t.exp1Location}</span>
                </span>
              </div>
              <h3 className="timeline-role">{t.exp1Role}</h3>
              <h4 className="timeline-company">
                <i className="fa-solid fa-gas-pump"></i> <span>{t.exp1Company}</span>
              </h4>
              <p className="timeline-desc">{t.exp1Desc}</p>
              <div className="timeline-tech-stack">
                <span>{t.exp1Tag1}</span>
                <span>{t.exp1Tag2}</span>
                <span>{t.exp1Tag3}</span>
                <span>{t.exp1Tag4}</span>
              </div>
            </div>
          </div>

          {/* Exp Item 2: Projects & Research */}
          <div className="timeline-item reveal active">
            <div className="timeline-marker">
              <div className="marker-dot"></div>
              <div className="marker-line"></div>
            </div>
            <div className="timeline-content glass-panel">
              <div className="timeline-top">
                <span className="timeline-badge">{t.exp2Badge}</span>
                <span className="timeline-location">
                  <i className="fa-solid fa-laptop-code"></i> <span>{t.exp2Location}</span>
                </span>
              </div>
              <h3 className="timeline-role">{t.exp2Role}</h3>
              <h4 className="timeline-company">
                <i className="fa-solid fa-flask"></i> <span>{t.exp2Company}</span>
              </h4>
              <p className="timeline-desc">{t.exp2Desc}</p>
              <div className="timeline-tech-stack">
                <span>SQL (MySQL/PostgreSQL)</span>
                <span>Python & Pandas</span>
                <span>{t.exp2Tag1}</span>
                <span>Excel & Dashboard</span>
              </div>
            </div>
          </div>

          {/* Exp Item 3: Career Objective */}
          <div className="timeline-item reveal active">
            <div className="timeline-marker">
              <div className="marker-dot"></div>
              <div className="marker-line"></div>
            </div>
            <div className="timeline-content glass-panel">
              <div className="timeline-top">
                <span className="timeline-badge current">{t.exp3Badge}</span>
                <span className="timeline-location">
                  <i className="fa-solid fa-bullseye"></i> <span>{t.exp3Location}</span>
                </span>
              </div>
              <h3 className="timeline-role">{t.exp3Role}</h3>
              <h4 className="timeline-company">
                <i className="fa-solid fa-handshake"></i> <span>{t.exp3Company}</span>
              </h4>
              <p className="timeline-desc">{t.exp3Desc}</p>
              <div className="timeline-tech-stack">
                <span>{t.exp3Tag1}</span>
                <span>{t.exp3Tag2}</span>
                <span>{t.exp3Tag3}</span>
                <span>{t.exp3Tag4}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
