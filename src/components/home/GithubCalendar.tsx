'use client';

import React, { useLayoutEffect, useRef } from 'react';
import type { Language } from '@/data/translations';
import { GITHUB_PROFILE, type ContributionCalendar } from '@/lib/githubCalendar';

const COPY = {
  tr: {
    title: 'GitHub’daki son bir yılım',
    total: (n: number) => `${n.toLocaleString('tr-TR')} katkı`,
    less: 'Az',
    more: 'Çok',
    profile: 'Profilime git',
    day: (n: number, date: string) => `${date}: ${n === 0 ? 'katkı yok' : `${n} katkı`}`,
    months: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    locale: 'tr-TR',
  },
  en: {
    title: 'My last year on GitHub',
    total: (n: number) => `${n.toLocaleString('en-US')} contribution${n === 1 ? '' : 's'}`,
    less: 'Less',
    more: 'More',
    profile: 'Visit my profile',
    day: (n: number, date: string) => `${date}: ${n === 0 ? 'no contributions' : `${n} contribution${n === 1 ? '' : 's'}`}`,
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    locale: 'en-US',
  },
} as const;

/** GitHub katkı takvimi: 53 hafta × 7 gün, en yeni hafta sağda */
export function GithubCalendar({ data, lang }: { data: ContributionCalendar | null; lang: Language }) {
  const t = COPY[lang];
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Dar ekranda takvim kayar: en yeni haftalar görünür başlasın
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const toEnd = () => {
      el.scrollLeft = el.scrollWidth;
    };
    toEnd();
    // Ekran daralınca (telefon döndürme, pencere) yine en yeni haftalara
    const ro = new ResizeObserver(toEnd);
    ro.observe(el);
    return () => ro.disconnect();
  }, [data]);

  const profile = (
    <a className="tsl-gh-link" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
      {t.profile}
      <span aria-hidden="true"> ↗</span>
    </a>
  );

  if (!data) {
    return <div className="tsl-gh">{profile}</div>;
  }

  // Ay etiketi, ayın ilk tam haftasının üstünde
  const labels = data.weeks.map((week, i) => {
    const first = week.find(Boolean);
    if (!first) return null;
    const month = Number(first.date.slice(5, 7)) - 1;
    const prev = i > 0 ? data.weeks[i - 1].find(Boolean) : null;
    const prevMonth = prev ? Number(prev.date.slice(5, 7)) - 1 : -1;
    // İlk sütunda ay yarım kalmışsa ve hemen ardından yeni ay başlıyorsa etiketler üst üste binmesin
    if (month === prevMonth || (i === 0 && Number(first.date.slice(8, 10)) > 24)) return null;
    return t.months[month];
  });

  const format = new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <figure className="tsl-gh">
      <figcaption>
        <span className="tsl-gh-title">{t.title}</span>
        <span className="tsl-gh-total">{t.total(data.total)}</span>
      </figcaption>
      {/* Kareler görsel; sayısı başlıkta yazılı */}
      <div className="tsl-gh-scroll" ref={scrollRef} aria-hidden="true">
        <div className="tsl-gh-grid" style={{ '--weeks': data.weeks.length } as React.CSSProperties}>
          {labels.map((label, i) =>
            label ? (
              <span key={`m${i}`} className="tsl-gh-month" style={{ gridColumn: i + 1 }} aria-hidden="true">
                {label}
              </span>
            ) : null,
          )}
          {data.weeks.map((week, w) =>
            week.map((day, d) =>
              day ? (
                <span
                  key={day.date}
                  className="tsl-gh-day"
                  data-level={day.level}
                  style={{ gridColumn: w + 1, gridRow: d + 2 }}
                  title={t.day(day.count, format.format(new Date(`${day.date}T00:00:00Z`)))}
                />
              ) : null,
            ),
          )}
        </div>
      </div>
      <div className="tsl-gh-foot">
        <span className="tsl-gh-legend" aria-hidden="true">
          {t.less}
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="tsl-gh-day" data-level={l} />
          ))}
          {t.more}
        </span>
        {profile}
      </div>
    </figure>
  );
}
