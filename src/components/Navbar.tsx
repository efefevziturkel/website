'use client';

import React, { useEffect, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  IconArrowUpRight,
  IconClose,
  IconGithub,
  IconLinkedin,
  IconMail,
  IconMenu,
} from './Icons';

export function Navbar() {
  const { lang, toggleLanguage, activeCvUrl } = usePortfolio();
  const [activeStage, setActiveStage] = useState<string>('hero');
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const stages = [
    { id: 'hero', code: 'STAGE 01', label: lang === 'en' ? 'PROFILE' : 'PROFİL' },
    { id: 'projects', code: 'STAGE 02', label: lang === 'en' ? 'PROJECTS' : 'PROJELER' },
    { id: 'skills', code: 'STAGE 03', label: lang === 'en' ? 'CAPABILITIES' : 'YETKİNLİK' },
    { id: 'experience', code: 'STAGE 04', label: lang === 'en' ? 'JOURNEY' : 'DENEYİM' },
    { id: 'contact', code: 'STAGE 05', label: lang === 'en' ? 'CONTACT' : 'İLETİŞİM' },
  ];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = mobileOpen ? 'hidden' : '';
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [mobileOpen]);

  useEffect(() => {
    let ticking = false;
    const ids = ['hero', 'projects', 'skills', 'experience', 'contact'];

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY + 180;
        let current = 'hero';
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.offsetTop <= y) {
            current = id;
          }
        }
        setActiveStage(current);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className="studio-rail" id="navbar">
        <div className="studio-rail-inner">
          <a href="#hero" className="studio-wordmark" id="brand-logo">
            <span className="studio-wordmark-dim">STUDIO //</span>
            <span className="studio-wordmark-strong">EFE.DATA</span>
          </a>

          <nav className="studio-stage-nav" aria-label={lang === 'en' ? 'Studio stages' : 'Stüdyo sahneleri'}>
            {stages.map((stage) => {
              const isActive = activeStage === stage.id;
              return (
                <a
                  key={stage.id}
                  href={`#${stage.id}`}
                  className={`stage-nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  <span className="stage-nav-dot" aria-hidden="true" />
                  <span className="stage-nav-code">{stage.code}</span>
                  <span className="stage-nav-label">{stage.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="studio-rail-actions">
            <button
              type="button"
              className="lang-toggle-rail"
              id="lang-toggle"
              aria-label="Dili Değiştir / Switch Language"
              onClick={toggleLanguage}
            >
              <span className={lang === 'tr' ? 'is-active' : ''}>TR</span>
              <span className="lang-toggle-sep">/</span>
              <span className={lang === 'en' ? 'is-active' : ''}>EN</span>
            </button>

            <a
              href={activeCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rail-cv-btn"
              id="open-cv-btn"
              data-cv-action="view"
            >
              <span>CV PDF</span>
              <IconArrowUpRight size={14} />
            </a>

            <button
              type="button"
              className="rail-menu-btn"
              id="mobile-toggle"
              aria-label={mobileOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <IconClose size={18} /> : <IconMenu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div
        className={`vault-mobile-drawer ${mobileOpen ? 'open' : ''}`}
        id="mobile-drawer"
        aria-hidden={!mobileOpen}
      >
        <div className="drawer-stage-list">
          {stages.map((stage) => (
            <a
              key={stage.id}
              href={`#${stage.id}`}
              className="drawer-stage-link"
              onClick={() => setMobileOpen(false)}
            >
              <span className="drawer-stage-left">
                <span className="drawer-stage-num">{stage.code}</span>
                <span className="drawer-stage-name">{stage.label}</span>
              </span>
              <IconArrowUpRight size={16} />
            </a>
          ))}
        </div>

        <div className="drawer-footer-bar">
          <a
            href={activeCvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-amber"
            onClick={() => setMobileOpen(false)}
          >
            <span>{lang === 'en' ? 'Open Resume (PDF)' : 'Özgeçmişi Aç (PDF)'}</span>
            <IconArrowUpRight size={16} />
          </a>

          <div className="drawer-socials">
            <a
              href="https://github.com/efefevziturkel"
              target="_blank"
              rel="noopener noreferrer"
              className="drawer-social-pill"
            >
              <IconGithub size={15} />
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
              target="_blank"
              rel="noopener noreferrer"
              className="drawer-social-pill"
            >
              <IconLinkedin size={15} />
              <span>LinkedIn</span>
            </a>
            <a href="mailto:efefturkel@gmail.com" className="drawer-social-pill">
              <IconMail size={15} />
              <span>Mail</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
