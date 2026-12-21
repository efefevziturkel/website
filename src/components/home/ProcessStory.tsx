'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PROCESS_STAGE_CARDS } from '@/data/siteContent';
import { HOME_COPY, SERVICE_SNIPPET } from '@/data/homeCopy';
import type { Language } from '@/data/translations';
import { KineticText } from './KineticText';

const PY_WORDS = /\b(class|def|return|float|str|dict|list|int)\b/;

function BriefPanel({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].process.brief;
  return (
    <div className="tsl-card tsl-brief">
      <p className="tsl-brief-head">
        <strong>{c.title}</strong>
        <span>{c.note}</span>
      </p>
      <ul>
        {c.questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </div>
  );
}

function CodePanel({ lang }: { lang: Language }) {
  return (
    <div className="tsl-card tsl-code">
      <p className="tsl-code-file">{HOME_COPY[lang].process.code.file}</p>
      <pre tabIndex={0} aria-label="Python">
        <code>
          {SERVICE_SNIPPET.split(PY_WORDS).map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part))}
        </code>
      </pre>
    </div>
  );
}

function ChecksPanel({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].process.checks;
  const [view, setView] = useState<'model' | 'product'>('model');
  return (
    <div className="tsl-card tsl-checks">
      <div className="tsl-switch" role="group" aria-label={c.switchLabel}>
        {(['model', 'product'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
            {c[v].tab}
          </button>
        ))}
      </div>
      <p className="tsl-checks-title">{c[view].title}</p>
      <ul key={view}>
        {c[view].items.map((item, i) => (
          <li key={item} style={{ animationDelay: `${i * 70}ms` }}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m6.5 12.5 3.6 3.6 7.4-8" />
            </svg>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PANELS = [BriefPanel, CodePanel, ChecksPanel];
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
