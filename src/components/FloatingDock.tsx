'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePortfolio } from '@/context/PortfolioContext';
import { useOptionalSpatial } from '@/context/SpatialContext';
import {
  IconArrowUpRight,
  IconClose,
  IconGithub,
  IconGrid,
  IconLinkedin,
  IconMail,
  IconTerminal,
} from './Icons';

interface FloatingDockProps {
  isSubpage?: boolean;
}

export function FloatingDock({ isSubpage = false }: FloatingDockProps) {
  const router = useRouter();
  const { lang, toggleLanguage, activeCvUrl, activeCvDownloadName } = usePortfolio();
  const spatial = useOptionalSpatial();
  const isEn = lang === 'en';

  const [openMenu, setOpenMenu] = useState<'none' | 'projects' | 'studio'>('none');
  const dockRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeRoom = spatial ? spatial.activeRoomIndex : 1;
  const cvHref = isSubpage ? `../../${activeCvUrl}` : activeCvUrl;

  const rooms = [
    { idx: 0, id: 'hero', num: '01', label: isEn ? 'Profile' : 'Profil' },
    { idx: 1, id: 'projects', num: '02', label: isEn ? 'Projects' : 'Projeler', hasMenu: true },
    { idx: 2, id: 'skills', num: '03', label: isEn ? 'Workbench' : 'Yetkinlik' },
    { idx: 3, id: 'experience', num: '04', label: isEn ? 'Journey' : 'Deneyim' },
    { idx: 4, id: 'contact', num: '05', label: isEn ? 'Contact' : 'İletişim' },
  ];

  const caseStudyItems = [
    {
      num: '01',
      slug: 'kredi-risk-analitigi',
      title: isEn ? 'Credit Risk & NPL Analytics' : 'Kredi Risk & NPL Analitiği',
      meta: 'SQL · Excel Pivot · 3-Tier NPL',
    },
    {
      num: '02',
      slug: 'e-ticaret-satis-analitigi',
      title: isEn ? 'E-Commerce Sales & Ops Panel' : 'E-Ticaret Satış & Fire Paneli',
      meta: 'RDBMS · Foreign Key · %51.6 İstanbul',
    },
    {
      num: '03',
      slug: 'kisisel-portfolyo-platformu',
      title: isEn ? 'Obsidian 3D Studio Portfolio' : 'Obsidian 3B Portfolyo Platformu',
      meta: 'Next.js 15 · React 19 · 3D Z-Scroll',
    },
  ];

  const clearHoverTimer = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    clearHoverTimer();
    hoverCloseTimerRef.current = setTimeout(() => {
      setOpenMenu((prev) => (prev === 'projects' ? 'none' : prev));
    }, 240);
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu('none');
    };
    document.addEventListener('click', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearHoverTimer();
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleRoomSelect = (idx: number, id: string) => {
    setOpenMenu('none');
    if (isSubpage) {
      router.push(idx === 0 ? '/' : `/#${id}`);
      return;
    }
    spatial?.flyToRoom(idx);
  };

  return (
    <div
      className="dock-shell"
      ref={dockRef}
      onMouseEnter={clearHoverTimer}
      onMouseLeave={scheduleHoverClose}
    >
      {/* Rising Projects Mega-Menu Popover (Bonanza Floating Dock Menu) */}
      <div
        className={`dock-popover dock-popover-projects ${openMenu === 'projects' ? 'open' : ''}`}
        role="region"
        aria-label={isEn ? 'Featured case studies menu' : 'Öne çıkan vaka analizleri menüsü'}
        aria-hidden={openMenu !== 'projects'}
      >
        <div className="dock-popover-head tabular">
          <span>{isEn ? 'STAGE 02 // CASE STUDIES' : 'STAGE 02 // VAKA ANALİZLERİ'}</span>
          <button
            type="button"
            className="dock-popover-jump"
            onClick={() => handleRoomSelect(1, 'projects')}
          >
            {isEn ? 'Fly to Room 02 →' : 'Oda 02’ye Uç →'}
          </button>
        </div>

        <div className="dock-mega-grid">
          {caseStudyItems.map((item) => (
            <Link
              key={item.slug}
              href={`/projeler/${item.slug}/`}
              className="dock-mega-card"
              onClick={() => setOpenMenu('none')}
            >
              <span className="dock-mega-num tabular">{item.num}</span>
              <span className="dock-mega-body">
                <span className="dock-mega-title">{item.title}</span>
                <span className="dock-mega-meta">{item.meta}</span>
              </span>
              <IconArrowUpRight size={14} />
            </Link>
          ))}
        </div>
      </div>

      {/* Rising Full Studio Mega-Menu Popover */}
      <div
        className={`dock-popover dock-popover-studio ${openMenu === 'studio' ? 'open' : ''}`}
        role="region"
        aria-label={isEn ? 'Studio navigation matrix' : 'Stüdyo navigasyon menüsü'}
        aria-hidden={openMenu !== 'studio'}
      >
        <div className="dock-popover-head tabular">
          <span>STUDIO // EFE.DATA · NAVIGATION MATRIX</span>
          <button
            type="button"
            className="dock-close-mini"
            aria-label={isEn ? 'Close menu' : 'Menüyü kapat'}
            onClick={() => setOpenMenu('none')}
          >
            <IconClose size={14} />
          </button>
        </div>

        <div className="dock-studio-columns">
          <div>
            <div className="dock-col-label tabular">
              {isEn ? '3D CORRIDOR STAGES' : '3B KORİDOR ODALARI'}
            </div>
            <div className="dock-room-list">
              {rooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  className={`dock-room-row ${activeRoom === room.idx ? 'active' : ''}`}
                  onClick={() => handleRoomSelect(room.idx, room.id)}
                >
                  <span className="dock-room-num tabular">Z0{room.idx + 1}</span>
                  <span className="dock-room-name">{room.label}</span>
                  <span className="dock-room-dot" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="dock-col-label tabular">
              {isEn ? 'DIRECT CASE STUDIES' : 'DOĞRUDAN VAKA ANALİZLERİ'}
            </div>
            <div className="dock-case-list">
              {caseStudyItems.map((item) => (
                <Link
                  key={item.slug}
                  href={`/projeler/${item.slug}/`}
                  className="dock-case-link"
                  onClick={() => setOpenMenu('none')}
                >
                  <span>{item.title}</span>
                  <IconArrowUpRight size={13} />
                </Link>
              ))}
            </div>

            <div className="dock-col-label tabular" style={{ marginTop: '16px' }}>
              {isEn ? 'CONTROLS & CHANNELS' : 'KONTROLLER & KANALLAR'}
            </div>
            <div className="dock-util-row">
              <button type="button" className="dock-util-pill" onClick={toggleLanguage}>
                <span>{isEn ? 'Dil: Türkçe (TR)' : 'Lang: English (EN)'}</span>
              </button>

              {!isSubpage && spatial && (
                <button
                  type="button"
                  className="dock-util-pill"
                  onClick={() => {
                    setOpenMenu('none');
                    spatial.replayIntro();
                  }}
                >
                  <IconTerminal size={13} />
                  <span>{isEn ? 'Replay 3D Intro' : 'Tünel Girişini Oynat'}</span>
                </button>
              )}
            </div>

            <div className="dock-social-row">
              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="noopener noreferrer"
                className="dock-social-btn"
              >
                <IconGithub size={14} />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="noopener noreferrer"
                className="dock-social-btn"
              >
                <IconLinkedin size={14} />
                <span>LinkedIn</span>
              </a>
              <a href="mailto:efefturkel@gmail.com" className="dock-social-btn">
                <IconMail size={14} />
                <span>Mail</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* BONANZA-STYLE FLOATING DOCK BAR */}
      <nav
        className="floating-dock"
        id="navbar"
        aria-label={isEn ? 'Primary floating dock navigation' : 'Ana yüzen navigasyon çubuğu'}
      >
        <button
          type="button"
          className={`dock-brand-pill ${activeRoom === 0 ? 'active' : ''}`}
          aria-label="EFE.DATA Home"
          onClick={() => handleRoomSelect(0, 'hero')}
        >
          <span className="dock-brand-dot" aria-hidden="true" />
          <span>EFE</span>
        </button>

        <span className="dock-sep" aria-hidden="true" />

        <div className="dock-links">
          {rooms.map((room) => {
            const isActive = activeRoom === room.idx;
            const isMenuOpen = room.hasMenu && openMenu === 'projects';

            return (
              <button
                key={room.id}
                type="button"
                className={`dock-item ${isActive ? 'active' : ''} ${isMenuOpen ? 'menu-open' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                aria-expanded={room.hasMenu ? isMenuOpen : undefined}
                onMouseEnter={() => {
                  if (room.hasMenu && window.matchMedia('(pointer: fine)').matches) {
                    clearHoverTimer();
                    setOpenMenu('projects');
                  } else if (openMenu === 'projects') {
                    setOpenMenu('none');
                  }
                }}
                onClick={() => handleRoomSelect(room.idx, room.id)}
              >
                <span className="dock-item-num tabular">{room.num}</span>
                <span>{room.label}</span>
              </button>
            );
          })}
        </div>

        <span className="dock-sep" aria-hidden="true" />

        <button
          type="button"
          className={`dock-icon-trigger ${openMenu === 'studio' ? 'active' : ''}`}
          aria-label={isEn ? 'Open Studio Mega Menu' : 'Stüdyo Menüsünü Aç'}
          aria-expanded={openMenu === 'studio'}
          onClick={() => setOpenMenu((prev) => (prev === 'studio' ? 'none' : 'studio'))}
        >
          {openMenu === 'studio' ? <IconClose size={15} /> : <IconGrid size={15} />}
          <span className="dock-menu-label">{isEn ? 'Menu' : 'Menü'}</span>
        </button>

        <button
          type="button"
          className="dock-lang-pill tabular"
          id="lang-toggle"
          aria-label="Dili Değiştir / Switch Language"
          onClick={toggleLanguage}
        >
          <span className={lang === 'tr' ? 'is-on' : ''}>TR</span>
          <span className="dock-lang-slash">/</span>
          <span className={lang === 'en' ? 'is-on' : ''}>EN</span>
        </button>

        <a
          href={cvHref}
          target="_blank"
          rel="noopener noreferrer"
          className="dock-cta-pill"
          id="open-cv-btn"
          data-cv-action="view"
          title={activeCvDownloadName}
        >
          <span>CV PDF</span>
          <IconArrowUpRight size={13} />
        </a>
      </nav>
    </div>
  );
}
