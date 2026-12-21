'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortfolio } from '@/context/PortfolioContext';
import { SpatialProvider } from '@/context/SpatialContext';
import { PROJECT_CASE_STUDIES } from '@/data/projects';
import { PERSON } from '@/data/seo';
import { DIFFERENCE_CARDS, DIFFERENCE_SCRUB_TOKENS, FAQ_ITEMS, SITE_COPY, TOOLS_LIST } from '@/data/siteContent';
import { HOME_COPY, type TwoTone } from '@/data/homeCopy';
import type { Language } from '@/data/translations';
import type { ContributionCalendar } from '@/lib/githubCalendar';
import { ContactForm } from './ContactForm';
import { CraftSection } from './CraftSection';
import { DotGlyph } from './DotGlyph';
import { GithubCalendar } from './GithubCalendar';
import { HalftoneEdge } from './HalftoneEdge';
import { HopDock } from './HopDock';
import { KineticText, type KineticPart } from './KineticText';
import { OpeningStage } from './OpeningStage';
import { ProcessStory } from './ProcessStory';
import { WordScrub } from './WordScrub';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const EMAIL = SITE_COPY.tr.email;
/** Açılışın zemini: beyaz (kağıt). NEXT_PUBLIC_HERO_THEME=dark ile eski koyu açılış geri gelir. */
const HERO_THEME = process.env.NEXT_PUBLIC_HERO_THEME === 'dark' ? 'dark' : 'light';

function Heading({ text, id, color }: { text: TwoTone; id?: string; color: KineticPart['color'] }) {
  return (
    <h2 className="tsl-h2" id={id}>
      <KineticText parts={[{ text: text.strong }, { text: text.soft, color, line: true }]} />
    </h2>
  );
}

function Arrow() {
  return (
    <svg className="tsl-arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tools({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].tools;
  const [id, setId] = useState('sql');
  const tool = TOOLS_LIST.find((t) => t.id === id) ?? TOOLS_LIST[0];
  return (
    <section className="tsl-night" id="araclar" aria-labelledby="araclar-baslik">
      <div className="tsl-wrap">
        <div className="tsl-tools-head">
          <Heading text={c.heading} id="araclar-baslik" color="pink" />
          <p className="tsl-count">
            <span className="sr-only">{TOOLS_LIST.length} </span>
            <DotGlyph digits={String(TOOLS_LIST.length)} />
            <span>{c.count}</span>
          </p>
        </div>
        <div className="tsl-tools">
          <div className="tsl-tool-detail" aria-live="polite">
            <h3>
              <KineticText mode="load" parts={[{ text: tool.name, color: 'lime' }]} />
            </h3>
            <p className="tsl-tool-layer">{tool.layer[lang]}</p>
            <dl>
              <dt>{c.what}</dt>
              <dd>{tool.whatItIs[lang]}</dd>
              <dt>{c.how}</dt>
              <dd>{tool.howWeUseIt[lang]}</dd>
            </dl>
          </div>
          <div className="tsl-tool-names" role="group" aria-label={c.pick}>
            {TOOLS_LIST.map((t) => (
              <button key={t.id} type="button" aria-pressed={t.id === tool.id} onClick={() => setId(t.id)}>
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CreditVisual({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].projects.credit;
  const [days, setDays] = useState(47);
  const band = days <= 30 ? 0 : days <= 90 ? 1 : 2;
  return (
    <div className="tsl-visual tsl-credit" data-band={band}>
      <output htmlFor="tsl-dpd" className="tsl-credit-out">
        <strong>{days}</strong> <span>{c.day}</span>
        <em>{c.bands[band]}</em>
      </output>
      <div className="tsl-credit-scale">
        <div aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <input
          id="tsl-dpd"
          type="range"
          min={0}
          max={120}
          value={days}
          aria-label={c.slider}
          aria-valuetext={`${days} ${c.day}: ${c.bands[band]}`}
          onChange={(e) => setDays(Number(e.target.value))}
        />
        <p aria-hidden="true">
          <span>0</span>
          <span style={{ left: '25%' }}>30</span>
          <span style={{ left: '75%' }}>90</span>
          <span style={{ left: '100%' }}>120</span>
        </p>
      </div>
    </div>
  );
}

function EcommerceVisual({ lang }: { lang: Language }) {
  const c = HOME_COPY[lang].projects.ecommerce;
  return (
    <div className="tsl-visual tsl-ecom">
      <p>
        <strong>{c.figure}</strong>
        <span>{c.label}</span>
      </p>
      {/* 100 dots, 51.6 of them lit: the share is drawn to scale */}
      <svg viewBox="0 0 20 5" aria-hidden="true" focusable="false">
        {Array.from({ length: 100 }, (_, i) => {
          const x = Math.floor(i / 5);
          const y = i % 5;
          return (
            <circle key={i} cx={x + 0.5} cy={y + 0.5} r={0.36} className={i < 51 ? 'is-on' : i === 51 ? 'is-part' : ''} />
          );
        })}
      </svg>
    </div>
  );
}

function SiteVisual() {
  return (
    <div className="tsl-visual tsl-site" aria-hidden="true">
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" focusable="false">
        <g fill="none">
          <path d="M0-30 170 92M400-30 230 92M0 250l170-122M400 250 230 128" className="tsl-site-line" />
          <rect x="20" y="-18" width="360" height="256" rx="22" className="tsl-site-line" />
          <rect x="112" y="46" width="176" height="128" rx="14" className="tsl-site-frame" />
          <rect x="160" y="82" width="80" height="56" rx="8" className="tsl-site-line" />
        </g>
        <circle cx="200" cy="110" r="5" className="tsl-site-light" />
      </svg>
    </div>
  );
}

function Projects({ lang, github }: { lang: Language; github: ContributionCalendar | null }) {
  const c = HOME_COPY[lang].projects;
  const items = [
    { slug: 'kredi-risk-analitigi', copy: c.credit, visual: <CreditVisual lang={lang} /> },
    { slug: 'e-ticaret-satis-analitigi', copy: c.ecommerce, visual: <EcommerceVisual lang={lang} /> },
    { slug: 'kisisel-portfolyo-platformu', copy: c.site, visual: <SiteVisual /> },
  ];
  return (
    <section className="tsl-paper" id="projeler" aria-labelledby="projeler-baslik">
      <div className="tsl-wrap">
        <Heading text={c.heading} id="projeler-baslik" color="blue" />
        <div className="tsl-projects">
          {items.map(({ slug, copy, visual }) => {
            const github = PROJECT_CASE_STUDIES.find((p) => p.slug === slug)?.github;
            return (
              <article key={slug}>
                {visual}
                <h3>
                  <KineticText parts={[{ text: copy.title }]} />
                </h3>
                <p>{copy.text}</p>
                <div className="tsl-links">
                  <Link href={`/projeler/${slug}/`} aria-label={`${c.read} ${copy.title}`}>
                    {c.read}
                    <Arrow />
                  </Link>
                  <a href={github} target="_blank" rel="noopener noreferrer" aria-label={`${c.code}: ${copy.title}`}>
                    {c.code}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <GithubCalendar data={github} lang={lang} />
      </div>
    </section>
  );
}

function Contact({ lang, cvHref }: { lang: Language; cvHref: string }) {
  const c = HOME_COPY[lang].contact;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };
  return (
    <section className="tsl-paper tsl-contact" id="iletisim" aria-labelledby="iletisim-baslik">
      <div className="tsl-wrap">
        <div>
          <Heading text={c.heading} id="iletisim-baslik" color="blue" />
          <p>{c.text}</p>
          <p className="tsl-mail">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" onClick={copy}>
              <span aria-live="polite">{copied ? c.copied : c.copy}</span>
            </button>
          </p>
          <a className="tsl-btn" href={cvHref} target="_blank" rel="noopener noreferrer">
            {c.cv}
          </a>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

function Content({ github }: { github: ContributionCalendar | null }) {
  const { lang, activeCvUrl } = usePortfolio();
  const c = HOME_COPY[lang];
  const cvHref = `${BASE}/${activeCvUrl}`;

  return (
    <div className="tsl">
      <main>
        <OpeningStage
          strong={c.hero.title.strong}
          soft={c.hero.title.soft}
          sub={c.hero.sub}
          walk={c.walk}
          bubbles={c.hero.bubbles}
          portrait={`${BASE}/assets/efe-portrait.png`}
          theme={HERO_THEME}
        />
        <HalftoneEdge to="paper" seed={1} className="tsl-edge--reduced-only" />

        <CraftSection id="uzmanlik" tone="paper" icon="data" color="lime" copy={c.data} />
        <HalftoneEdge to="night" seed={5} />
        <CraftSection id="full-stack" tone="night" icon="code" color="pink" copy={c.web} />
        <HalftoneEdge to="paper" seed={7} />

        <section className="tsl-paper" id="surec" aria-labelledby="surec-baslik">
          <div className="tsl-wrap">
            <Heading text={c.process.heading} id="surec-baslik" color="blue" />
            <ProcessStory lang={lang} />
          </div>
        </section>

        <HalftoneEdge to="night" seed={2} />
        <Tools lang={lang} />
        <HalftoneEdge to="paper" seed={3} />
        <Projects lang={lang} github={github} />
        <HalftoneEdge to="night" seed={6} />

        <section className="tsl-night" id="fark" aria-labelledby="fark-baslik">
          <div className="tsl-wrap">
            <Heading text={c.approach.heading} id="fark-baslik" color="lime" />
            <WordScrub tokens={DIFFERENCE_SCRUB_TOKENS[lang]} />
            <ul className="tsl-approach">
              {DIFFERENCE_CARDS.map((card) => (
                <li key={card.id}>
                  <DotGlyph icon={card.id} />
                  <h3>
                    <KineticText parts={[{ text: card.title[lang] }]} />
                  </h3>
                  <p>{card.description[lang]}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <HalftoneEdge to="paper" seed={8} />

        <section className="tsl-paper" id="sorular" aria-labelledby="sorular-baslik">
          <div className="tsl-wrap tsl-faq">
            <Heading text={c.faq.heading} id="sorular-baslik" color="pink" />
            <div>
              {FAQ_ITEMS.map((item) => (
                <details key={item.question.tr}>
                  <summary>{item.question[lang]}</summary>
                  <p>{item.answer[lang]}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <Contact lang={lang} cvHref={cvHref} />
        <HalftoneEdge to="night" seed={11} />
      </main>

      <footer className="tsl-night tsl-footer">
        <div className="tsl-wrap">
          <p className="tsl-footer-name">
            <KineticText parts={[{ text: 'Efe Fevzi' }, { text: 'Türkel', color: 'lime' }]} />
          </p>
          <div className="tsl-footer-links">
            <Link href="/hakkimda/">{c.footer.current}</Link>
            <a href={PERSON.sameAs[0]} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href={PERSON.sameAs[1]} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href="#giris">{c.footer.top}</a>
          </div>
          <p className="tsl-footer-rights">{c.footer.rights}</p>
        </div>
      </footer>

      <HopDock lang={lang} />
    </div>
  );
}

export function HomePage({ github }: { github: ContributionCalendar | null }) {
  return (
    <SpatialProvider>
      <Content github={github} />
    </SpatialProvider>
  );
}
