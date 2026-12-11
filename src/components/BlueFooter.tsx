'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePortfolio } from '@/context/PortfolioContext';
import { SITE_COPY } from '@/data/siteContent';
import {
  IconArrowUp,
  IconArrowUpRight,
  IconClock,
  IconGithub,
  IconLinkedin,
  IconMail,
} from './Icons';

interface BlueFooterProps {
  isSubpage?: boolean;
}

export function BlueFooter({ isSubpage = false }: BlueFooterProps) {
  const { lang, activeCvUrl } = usePortfolio();
  const copy = SITE_COPY[lang];
  const cvHref = isSubpage ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/${activeCvUrl}` : activeCvUrl;

  const [istanbulTime, setIstanbulTime] = useState<string>('--:--:--');

  useEffect(() => {
    const formatNow = () => {
      try {
        const formatted = new Intl.DateTimeFormat(
          lang === 'en' ? 'en-GB' : 'tr-TR',
          {
            timeZone: 'Europe/Istanbul',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }
        ).format(new Date());
        setIstanbulTime(formatted);
      } catch {
        setIstanbulTime('GMT+3');
      }
    };

    formatNow();
    const timer = setInterval(formatNow, 1000);
    return () => clearInterval(timer);
  }, [lang]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="blue-footer">
      <div className="container-wide">
        <div className="footer-top-grid">
          <div>
            <p className="footer-tagline">{copy.footer.tagline}</p>

            <div className="footer-links-row">
              <Link href="/hakkimda/" className="footer-link-pill">
                <span>{copy.nav.about}</span>
              </Link>

              <a href={`mailto:${copy.email}`} className="footer-link-pill">
                <IconMail size={16} />
                <span>{copy.email}</span>
              </a>

              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-pill"
              >
                <IconGithub size={16} />
                <span>GitHub</span>
                <IconArrowUpRight size={14} />
              </a>

              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-pill"
              >
                <IconLinkedin size={16} />
                <span>LinkedIn</span>
                <IconArrowUpRight size={14} />
              </a>

              <a
                href={cvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-pill"
              >
                <span>{copy.nav.cvShort}</span>
                <IconArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* Istanbul Local Time Card */}
          <div className="istanbul-time-card">
            <div className="istanbul-card-head">
              <span className="istanbul-live-dot" aria-hidden="true" />
              <IconClock size={14} />
              <span>{copy.footer.istanbulLabel}</span>
            </div>
            <div className="istanbul-clock-value tabular">{istanbulTime}</div>
            <div className="istanbul-tz-sub">İstanbul, TR · Europe/Istanbul (UTC+3)</div>
          </div>

          {/* Back to Top Button */}
          <div>
            <button
              type="button"
              className="btn-pill btn-lime"
              onClick={scrollToTop}
            >
              <span>{copy.footer.backToTop}</span>
              <IconArrowUp size={16} />
            </button>
          </div>
        </div>

        {/* Monumental Brand Wordmark (One Letter in Lime Green #B6F23A) */}
        <div className="footer-giant-brand" aria-label={copy.brandFull}>
          <span>{copy.brandPre}</span>
          <span className="footer-lime-char">{copy.brandLimeChar}</span>
          <span>{copy.brandPost}</span>
        </div>

        <div className="footer-bottom-meta">
          <span>{copy.footer.rights}</span>
          <span className="pill-mono">Next.js 15 · React 19 · TypeScript</span>
        </div>
      </div>
    </footer>
  );
}
