'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePortfolio } from '@/context/PortfolioContext';
import { useOptionalSpatial } from '@/context/SpatialContext';
import { PROJECT_CASE_STUDIES } from '@/data/projects';
import { SITE_COPY, TOOLS_LIST } from '@/data/siteContent';
import { LedMatrixDisplay } from './LedMatrixDisplay';
import {
  IconArrowUpRight,
  IconChevronDown,
  IconClose,
  IconFile,
  IconGithub,
  IconGrid,
  IconInfo,
  IconLinkedin,
  IconMail,
  IconTerminal,
} from './Icons';

interface BonanzaDockProps {
  isSubpage?: boolean;
  /** Alt sayfada işaretli görünecek bölüm; -1 hiçbiri */
  subpageRoom?: number;
}

export function BonanzaDock({ isSubpage = false, subpageRoom = 4 }: BonanzaDockProps) {
  const router = useRouter();
  const { lang, toggleLanguage, activeCvUrl } = usePortfolio();
  const spatial = useOptionalSpatial();
  const copy = SITE_COPY[lang];
  const isEn = lang === 'en';

  const [openPopover, setOpenPopover] = useState<
    'none' | 'tools' | 'projects' | 'studio'
  >('none');
  const shellRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeIdx = isSubpage ? subpageRoom : spatial ? spatial.activeRoomIndex : 0;
  const cvHref = isSubpage ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/${activeCvUrl}` : activeCvUrl;

  const cancelCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleCloseHoverPopover = () => {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenPopover((prev) =>
        prev === 'tools' || prev === 'projects' ? 'none' : prev
      );
    }, 220);
  };

  // Hareket halinde dock küçülür (sadece menü + iletişim kalır), durunca 260ms sonra geri açılır.
  useEffect(() => {
    const root = document.documentElement;
    let stopTimer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (!root.hasAttribute('data-scrolling')) root.setAttribute('data-scrolling', '');
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(() => root.removeAttribute('data-scrolling'), 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (stopTimer) clearTimeout(stopTimer);
      root.removeAttribute('data-scrolling');
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        setOpenPopover('none');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover('none');
    };
    document.addEventListener('click', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      cancelCloseTimer();
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const goRoom = (idx: number, hashId: string) => {
    setOpenPopover('none');
    if (isSubpage) {
      router.push(idx === 0 ? '/' : `/#${hashId}`);
      return;
    }
    spatial?.flyToRoom(idx);
  };

  const roomsMeta = [
    { idx: 0, id: 'hero', label: copy.nav.home },
    { idx: 1, id: 'surec', label: copy.nav.process },
    { idx: 2, id: 'araclar', label: copy.nav.tools, menu: 'tools' as const },
    { idx: 3, id: 'fark', label: copy.nav.difference },
    { idx: 4, id: 'projeler', label: copy.nav.projects, menu: 'projects' as const },
  ];

  const featuredStackGroups = [
    {
      group: isEn ? 'Interface & Web' : 'Arayüz & Web',
      items: TOOLS_LIST.slice(0, 5).map((t) => t.name).join(' · '),
    },
    {
      group: isEn ? 'Data & Office' : 'Veri & Office',
      items: TOOLS_LIST.slice(5, 14).map((t) => t.name).join(' · '),
    },
    {
      group: isEn ? 'Software, Infra & AI' : 'Yazılım, Altyapı & AI',
      items: TOOLS_LIST.slice(14).map((t) => t.name).join(' · '),
    },
  ];

  return (
    <div
      ref={shellRef}
      className="bonanza-dock-shell"
      onMouseEnter={cancelCloseTimer}
      onMouseLeave={scheduleCloseHoverPopover}
    >
      {/* 1. RISING TOOLS & INFRASTRUCTURE MEGA-MENU */}
      <div
        className={`bonanza-mega-popover ${openPopover === 'tools' ? 'is-open' : ''}`}
        role="region"
        aria-label={isEn ? 'Tools and stack menu' : 'Araçlar ve altyapı menüsü'}
        aria-hidden={openPopover !== 'tools'}
      >
        <div className="mega-popover-top">
          <LedMatrixDisplay
            text={copy.tools.ledText}
            tone="dark"
            accent="lime"
          />
          <button
            type="button"
            className="mega-jump-link"
            onClick={() => goRoom(2, 'araclar')}
          >
            {isEn ? 'Enter Tools Stage →' : 'Araç Çantama Bak →'}
          </button>
        </div>

        <div className="mega-tools-grid">
          {featuredStackGroups.map((g) => (
            <button
              key={g.group}
              type="button"
              className="mega-tool-card"
              onClick={() => goRoom(2, 'araclar')}
            >
              <span className="mega-card-title">{g.group}</span>
              <span className="mega-card-sub">{g.items}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. RISING CASE STUDIES MEGA-MENU */}
      <div
        className={`bonanza-mega-popover ${openPopover === 'projects' ? 'is-open' : ''}`}
        role="region"
        aria-label={isEn ? 'Selected projects menu' : 'Seçilmiş projeler menüsü'}
        aria-hidden={openPopover !== 'projects'}
      >
        <div className="mega-popover-top">
          <LedMatrixDisplay
            text={copy.projects.ledText}
            tone="dark"
            accent="lime"
          />
          <button
            type="button"
            className="mega-jump-link"
            onClick={() => goRoom(4, 'projeler')}
          >
            {isEn ? 'View All in 3D →' : 'Tüm Projeleri Gör →'}
          </button>
        </div>

        <div className="mega-projects-grid">
          {PROJECT_CASE_STUDIES.map((proj, idx) => (
            <Link
              key={proj.slug}
              href={`/projeler/${proj.slug}/`}
              className="mega-project-card"
              onClick={() => setOpenPopover('none')}
            >
              <span className="mega-proj-num tabular">0{idx + 1}</span>
              <span className="mega-proj-info">
                <span className="mega-card-title">
                  {proj.title.split('&')[0].trim()}
                </span>
                <span className="mega-card-sub">{proj.category}</span>
              </span>
              <IconArrowUpRight size={14} />
            </Link>
          ))}
        </div>
      </div>

      {/* 3. RISING FULL STUDIO MATRIX POPOVER */}
      <div
        className={`bonanza-mega-popover bonanza-mega-wide ${openPopover === 'studio' ? 'is-open' : ''}`}
        role="region"
        aria-label={isEn ? 'Full studio navigation' : 'Stüdyo tam navigasyon'}
        aria-hidden={openPopover !== 'studio'}
      >
        <div className="mega-popover-top">
          <LedMatrixDisplay
            text="EFE.STUDIO // NAVIGATION"
            tone="dark"
            accent="lime"
          />
          <button
            type="button"
            className="mega-close-btn"
            aria-label={isEn ? 'Close menu' : 'Menüyü kapat'}
            onClick={() => setOpenPopover('none')}
          >
            <IconClose size={15} />
          </button>
        </div>

        <div className="mega-studio-cols">
          <div className="mega-room-list">
            {[
              ...roomsMeta,
              { idx: 5, id: 'iletisim', label: copy.nav.contact },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                className={`mega-room-btn ${activeIdx === r.idx ? 'is-active' : ''}`}
                onClick={() => goRoom(r.idx, r.id)}
              >
                <span className="mega-proj-num tabular">0{r.idx + 1}</span>
                <span>{r.label}</span>
              </button>
            ))}
          </div>

          <div className="mega-quick-actions">
            <Link
              href="/hakkimda/"
              className="mega-action-pill"
              onClick={() => setOpenPopover('none')}
            >
              <IconInfo size={14} />
              <span>{copy.nav.about}</span>
              <IconArrowUpRight size={13} />
            </Link>

            <a
              href={cvHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mega-action-pill"
            >
              <IconFile size={14} />
              <span>
                {copy.nav.cvShort} ({lang.toUpperCase()})
              </span>
              <IconArrowUpRight size={13} />
            </a>

            <div
              className="mega-lang-switch"
              role="group"
              aria-label={isEn ? 'Language' : 'Dil seçimi'}
            >
              {(['tr', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  lang={code}
                  className={`mega-lang-btn ${lang === code ? 'is-active' : ''}`}
                  aria-pressed={lang === code}
                  onClick={() => {
                    if (lang !== code) toggleLanguage();
                  }}
                >
                  {code === 'tr' ? 'Türkçe' : 'English'}
                </button>
              ))}
            </div>

            {!isSubpage && spatial && (
              <button
                type="button"
                className="mega-action-pill"
                onClick={() => {
                  setOpenPopover('none');
                  spatial.replayIntro();
                }}
              >
                <IconTerminal size={14} />
                <span>{copy.nav.replayIntro}</span>
              </button>
            )}

            <div className="mega-socials-row">
              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="noopener noreferrer"
                className="mega-social-chip"
              >
                <IconGithub size={14} />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="noopener noreferrer"
                className="mega-social-chip"
              >
                <IconLinkedin size={14} />
                <span>LinkedIn</span>
              </a>
              <a href={`mailto:${copy.email}`} className="mega-social-chip">
                <IconMail size={14} />
                <span>Mail</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN FROSTED FLOATING DOCK BAR */}
      <nav
        className="bonanza-dock-bar"
        aria-label={isEn ? 'Studio dock navigation' : 'Stüdyo alt navigasyon'}
      >
        <div className="bonanza-dock-items">
          {roomsMeta.map((item) => {
            const isCurrent = activeIdx === item.idx;
            return (
              <button
                key={item.id}
                type="button"
                className={`dock-nav-pill ${isCurrent ? 'is-active' : ''}`}
                onMouseEnter={() => {
                  cancelCloseTimer();
                  if (item.menu) {
                    setOpenPopover(item.menu);
                  } else if (
                    openPopover === 'tools' ||
                    openPopover === 'projects'
                  ) {
                    setOpenPopover('none');
                  }
                }}
                onClick={() => goRoom(item.idx, item.id)}
              >
                <span>{item.label}</span>
                {item.menu && (
                  <IconChevronDown size={13} className="dock-caret-up" />
                )}
              </button>
            );
          })}
        </div>

        <div className="bonanza-dock-divider" aria-hidden="true" />

        <button
          type="button"
          className={`dock-menu-trigger ${openPopover === 'studio' ? 'is-open' : ''}`}
          aria-expanded={openPopover === 'studio'}
          aria-label={copy.nav.menu}
          onClick={() =>
            setOpenPopover((prev) => (prev === 'studio' ? 'none' : 'studio'))
          }
        >
          <IconGrid size={15} />
          <span className="dock-menu-label">{copy.nav.menu}</span>
        </button>

        <button
          type="button"
          className={`dock-cta-pill ${activeIdx === 5 ? 'is-active' : ''}`}
          onClick={() => goRoom(5, 'iletisim')}
        >
          <span>{copy.nav.contact}</span>
          <IconArrowUpRight size={14} />
        </button>
      </nav>
    </div>
  );
}
