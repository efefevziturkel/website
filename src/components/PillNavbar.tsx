'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePortfolio } from '@/context/PortfolioContext';
import { SITE_COPY } from '@/data/siteContent';
import { IconCheck, IconCopy } from './Icons';

interface PillNavbarProps {
  isSubpage?: boolean;
}

const SECTION_IDS = ['surec', 'araclar', 'fark', 'projeler', 'iletisim'] as const;

export function PillNavbar({ isSubpage = false }: PillNavbarProps) {
  const { lang, toggleLanguage, showToast } = usePortfolio();
  const copy = SITE_COPY[lang];

  const [activeId, setActiveId] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isSubpage) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY + window.innerHeight * 0.34;
        let current = '';
        for (const id of SECTION_IDS) {
          const el = document.getElementById(id);
          if (el && el.offsetTop <= y) {
            current = id;
          }
        }
        setActiveId(current);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [isSubpage]);

  const handleCopyEmail = async () => {
    const email = copy.email;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      showToast(
        lang === 'en' ? `Copied: ${email}` : `E-posta kopyalandı: ${email}`,
        'success'
      );
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const navItems = [
    { id: 'surec', label: copy.nav.process },
    { id: 'araclar', label: copy.nav.tools },
    { id: 'fark', label: copy.nav.difference },
    { id: 'projeler', label: copy.nav.projects },
    { id: 'iletisim', label: copy.nav.contact },
  ];

  return (
    <header className="top-pill-header">
      <div className="top-pill-row">
        {isSubpage ? (
          <Link href="/" className="nav-brand-chip">
            <span className="nav-brand-dot" aria-hidden="true" />
            <span>EFE TÜRKEL</span>
          </Link>
        ) : (
          <a href="#hero" className="nav-brand-chip">
            <span className="nav-brand-dot" aria-hidden="true" />
            <span>EFE TÜRKEL</span>
          </a>
        )}

        <nav
          className="center-pill-nav"
          aria-label={lang === 'en' ? 'Primary navigation' : 'Ana menü'}
        >
          {navItems.map((item) => {
            const href = isSubpage ? `/#${item.id}` : `#${item.id}`;
            const isActive = !isSubpage && activeId === item.id;
            return isSubpage ? (
              <Link
                key={item.id}
                href={href}
                className={`pill-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.id}
                href={href}
                className={`pill-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="nav-right-actions">
          <button
            type="button"
            className="nav-lang-btn"
            onClick={toggleLanguage}
            aria-label={
              lang === 'en' ? 'Switch language to Turkish' : 'Dili İngilizceye çevir'
            }
          >
            {lang === 'tr' ? 'TR / EN' : 'EN / TR'}
          </button>

          <button
            type="button"
            className={`nav-copy-btn ${copied ? 'is-copied' : ''}`}
            onClick={handleCopyEmail}
            aria-label={`${copy.nav.copyEmail}: ${copy.email}`}
          >
            {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
            <span className="nav-copy-text-long">
              {copied ? copy.nav.copiedEmail : copy.nav.copyEmail}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
