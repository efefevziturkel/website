'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PROJECT_CASE_STUDIES } from '@/data/projects';
import { PROCESS_STAGE_CARDS } from '@/data/siteContent';
import { CITY_REVENUE, LOSS_RATES, HOME_COPY } from '@/data/homeCopy';
import type { Language } from '@/data/translations';
import { KineticText } from './KineticText';

const SQL = PROJECT_CASE_STUDIES.find((p) => p.slug === 'e-ticaret-satis-analitigi')?.sqlSnippet ?? '';
const SQL_WORDS = /\b(SELECT|COUNT|SUM|ROUND|CASE|WHEN|THEN|ELSE|END|AS|FROM|INNER|JOIN|ON|GROUP|ORDER|BY|DESC)\b/;

function QuestionPanel({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].process.question;
  return (
    <div className="tsl-card tsl-question">
      <p className="tsl-question-head">
        <strong>{c.from}</strong>
        <span>{c.to}</span>
      </p>
      <p className="tsl-question-text">{c.text}</p>
      <div className="tsl-question-foot">
        <span>{c.sources}</span>
        <ul>
          {['musteriler', 'siparisler', 'urunler'].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SqlPanel({ lang }: { lang: Language }) {
  return (
    <div className="tsl-card tsl-sql">
      <p className="tsl-sql-file">{HOME_COPY[lang].process.sql.file}</p>
      <pre tabIndex={0} aria-label="SQL">
        <code>
          {SQL.split(SQL_WORDS).map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part))}
        </code>
      </pre>
    </div>
  );
}

function ChartPanel({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].process.chart;
  const [view, setView] = useState<'city' | 'loss'>('city');
  const total = CITY_REVENUE.reduce((sum, r) => sum + r.value, 0);
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const rows =
    view === 'city'
      ? CITY_REVENUE.map((r) => ({
          name: r.name as string,
          size: r.value / total, // share of all revenue
          label: `${r.value.toLocaleString(locale)} TL`,
        }))
      : LOSS_RATES.map((r) => ({
          name: r.name[lang] as string,
          size: r.value / 100,
          label:
            lang === 'tr'
              ? `%${r.value.toLocaleString(locale)}`
              : `${r.value.toLocaleString(locale)}%`,
        }));

  return (
    <div className="tsl-card tsl-chart">
      <div className="tsl-switch" role="group" aria-label={c.switchLabel}>
        <button type="button" aria-pressed={view === 'city'} onClick={() => setView('city')}>
          {c.byCity}
        </button>
        <button type="button" aria-pressed={view === 'loss'} onClick={() => setView('loss')}>
          {c.byReturn}
        </button>
      </div>
      <p className="tsl-chart-title">{view === 'city' ? c.cityTitle : c.returnTitle}</p>
      <p className="tsl-chart-note">{view === 'city' ? c.cityNote : c.returnNote}</p>
      <ul className="tsl-bars" key={view}>
        {rows.map((r, i) => (
          <li key={r.name}>
            <span>{r.name}</span>
            <i aria-hidden="true">
              <b className={i === 0 ? 'is-top' : ''} style={{ width: `${(r.size * 100).toFixed(1)}%` }} />
            </i>
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
      <p className="tsl-chart-source">{c.source}</p>
    </div>
  );
}

const PANELS = [QuestionPanel, SqlPanel, ChartPanel];
const STEP_COLORS = ['blue', 'lime', 'pink'] as const;

/** Three steps on the left; on wide screens the matching panel stays pinned on the right. */
export function ProcessStory({ lang }: { lang: Language }) {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // A step is active while it crosses the middle of the screen
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(stepRefs.current.indexOf(e.target as HTMLLIElement));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="tsl-story">
      <ol className="tsl-steps">
        {PROCESS_STAGE_CARDS.map((step, i) => {
          const Panel = PANELS[i];
          return (
            <li
              key={step.step}
              className={active === i ? 'is-active' : ''}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
            >
              <h3>
                <KineticText parts={[{ text: step.title[lang], color: STEP_COLORS[i] }]} />
              </h3>
              <p>{step.detail[lang]}</p>
              <div className="tsl-step-panel">
                <Panel lang={lang} />
              </div>
            </li>
          );
        })}
      </ol>
      <div className="tsl-story-pin">
        {PANELS.map((Panel, i) => (
          <div key={i} className={active === i ? 'is-active' : ''} inert={active !== i}>
            <Panel lang={lang} />
          </div>
        ))}
      </div>
    </div>
  );
}
