'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

export function Navbar() {
  const { lang, theme, t, toggleLanguage, toggleTheme, activeCvUrl } = usePortfolio();
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const navbarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navbarRef.current && !navbarRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  useEffect(() => {
    let navTicking = false;
    const onScroll = () => {
      if (navTicking) return;
      navTicking = true;
      requestAnimationFrame(() => {
        navTicking = false;
        const scrollY = window.pageYOffset;
        const sections = document.querySelectorAll<HTMLElement>('section[id]');
        sections.forEach((current) => {
          const sectionHeight = current.offsetHeight;
          const sectionTop = current.offsetTop - 140;
          const sectionId = current.getAttribute('id');
          if (sectionId && scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            setActiveSection(sectionId);
          }
        });
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'hero', icon: 'fa-solid fa-house', label: t.navHome },
    { id: 'about', icon: 'fa-regular fa-user', label: t.navAbout },
    { id: 'skills', icon: 'fa-solid fa-chart-simple', label: t.navSkills },
    { id: 'experience', icon: 'fa-solid fa-graduation-cap', label: t.navExperience },
    { id: 'projects', icon: 'fa-solid fa-diagram-project', label: t.navProjects },
    { id: 'contact', icon: 'fa-regular fa-paper-plane', label: t.navContact },
  ];

  return (
    <header className="navbar-wrapper" id="navbar" ref={navbarRef}>
      <div className="navbar-container">
        <a href="#hero" className="brand-logo" id="brand-logo">
          <span className="logo-bracket">[</span>
          <span className="logo-name">Efe</span>
          <span className="logo-dot">.</span>
          <span className="logo-suffix">data</span>
          <span className="logo-bracket">]</span>
        </a>

        {/* Desktop Navigation Menu */}
        <nav className="nav-links" id="nav-links">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
            >
              <i className={item.icon}></i> <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* Action Utilities */}
        <div className="nav-actions">
          {/* Language Switcher Button (TR / EN) */}
          <button
            type="button"
            className="lang-switch-btn"
            id="lang-toggle"
            aria-label="Dili Değiştir / Switch Language"
            title={t.langTitle}
            onClick={toggleLanguage}
          >
            <i className="fa-solid fa-globe"></i>
            <span className={`lang-opt ${lang === 'tr' ? 'active' : ''}`} id="lang-opt-tr">
              TR
            </span>
            <span className="lang-sep">/</span>
            <span className={`lang-opt ${lang === 'en' ? 'active' : ''}`} id="lang-opt-en">
              EN
            </span>
          </button>

          {/* Theme Toggle Button */}
          <button
            type="button"
            className="icon-btn"
            id="theme-toggle"
            aria-label="Temayı Değiştir"
            title={t.themeTitle}
            onClick={toggleTheme}
          >
            <i className={theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun'}></i>
          </button>

          {/* Direct CV PDF Trigger Button */}
          <a
            href={activeCvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-glow btn-sm"
            id="open-cv-btn"
            data-cv-action="view"
          >
            <i className="fa-regular fa-file-pdf"></i>
            <span>{t.navCvBtn}</span>
          </a>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="mobile-menu-btn"
            id="mobile-toggle"
            aria-label="Menüyü Aç"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`} id="mobile-drawer">
        <div className="mobile-lang-row">
          <button
            type="button"
            className="mobile-lang-btn"
            id="mobile-lang-toggle"
            aria-label="Dili Değiştir / Switch Language"
            onClick={toggleLanguage}
          >
            <i className="fa-solid fa-globe"></i>
            <span id="mobile-lang-label">
              {lang === 'tr' ? 'Switch to English (EN)' : "Türkçe'ye Geç (TR)"}
            </span>
          </button>
        </div>
        {navItems.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="mobile-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            <i className={item.icon}></i> <span>{item.label}</span>
          </a>
        ))}
        <a
          href={activeCvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mobile-nav-link"
          id="mobile-cv-btn"
          data-cv-action="view"
          onClick={() => setMobileOpen(false)}
        >
          <i className="fa-regular fa-file-pdf"></i> <span>{t.navCvBtn}</span>
        </a>
        <div className="mobile-drawer-socials">
          <a
            href="https://github.com/efefevziturkel"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <i className="fa-brands fa-github"></i>
          </a>
          <a
            href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <i className="fa-brands fa-linkedin-in"></i>
          </a>
          <a href="mailto:efefturkel@gmail.com" aria-label="E-Posta">
            <i className="fa-regular fa-envelope"></i>
          </a>
        </div>
      </div>
    </header>
  );
}
