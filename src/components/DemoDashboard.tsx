'use client';

import React, { useState } from 'react';
import type { Language } from '@/data/translations';
import {
  CATEGORIES,
  SLICES,
  boardCopy,
  fmt,
  money,
  moneyShort,
  pct,
  type BoardView,
  type Category,
  type ChartKey,
  type Slice,
} from '@/data/processBoard';

type Copy = ReturnType<typeof boardCopy>;

interface BarDatum {
  key: string;
  label: string;
  value: number;
  text: string;
  hint: string;
  /** The bar the story is about */
  hot?: boolean;
}

function Bars({ data, horizontal = false }: { data: BarDatum[]; horizontal?: boolean }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className={`pb-bars ${horizontal ? 'is-horizontal' : 'is-vertical'}`}>
      {data.map((d) => (
        <li
          key={d.key}
          className={`pb-bar ${d.hot ? 'is-hot' : ''}`}
          tabIndex={0}
          aria-label={`${d.label}: ${d.text}, ${d.hint}`}
        >
          <span className="pb-bar-label">{d.label}</span>
          <span className="pb-bar-track">
            <span className="pb-bar-fill" style={{ '--v': d.value / max } as React.CSSProperties}>
              <span className="pb-bar-value">{d.text}</span>
            </span>
          </span>
          <span className="pb-tip" aria-hidden="true">
            <strong>{d.text}</strong> {d.hint}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Revenue and profit on one ₺ axis, with a crosshair that snaps to the month. */
function MonthlyLines({ slice, copy, lang }: { slice: Slice; copy: Copy; lang: Language }) {
  const [hover, setHover] = useState<number | null>(null);
  const rows = slice.monthly;
  const peak = rows.reduce((best, r, i) => (r.revenue > rows[best].revenue ? i : best), 0);
  const step = [10000, 20000, 50000, 100000, 200000].find((s) => s * 2 >= rows[peak].revenue) ?? 200000;
  const top = step * 2;
  const x = (i: number) => ((i + 0.5) / 12) * 100;
  const y = (v: number) => 100 - (v / top) * 100;
  const line = (k: 'revenue' | 'profit') => rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(r[k]).toFixed(2)}`).join(' ');

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(Math.max(0, Math.min(11, Math.floor(((e.clientX - r.left) / r.width) * 12))));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    setHover((h) => Math.max(0, Math.min(11, (h ?? peak) + (e.key === 'ArrowRight' ? 1 : -1))));
  };

  return (
    <div className="pb-lines">
      <div className="pb-legend">
        <span><i className="pb-key is-revenue" />{copy.revenue}</span>
        <span><i className="pb-key is-profit" />{copy.profit}</span>
      </div>
      <div className="pb-plot-row">
        <div className="pb-yaxis" aria-hidden="true">
          <span>{moneyShort(top, lang)}</span>
          <span>{moneyShort(step, lang)}</span>
          <span>0</span>
        </div>
        <div
          className="pb-plot"
          tabIndex={0}
          role="img"
          aria-label={`${copy.charts.monthly}. ${copy.months[peak]}: ${money(rows[peak].revenue, lang)}`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((g) => (
              <line key={g} x1="0" x2="100" y1={g} y2={g} className="pb-grid" />
            ))}
            <path d={`${line('revenue')} L${x(11)} 100 L${x(0)} 100 Z`} className="pb-area" />
            <path d={line('revenue')} className="pb-line is-revenue" />
            <path d={line('profit')} className="pb-line is-profit" />
          </svg>
          <span className="pb-dot is-hot" style={{ left: `${x(peak)}%`, top: `${y(rows[peak].revenue)}%` }} />
          {hover === null ? (
            <span className="pb-peak" style={{ left: `${x(peak)}%`, top: `${y(rows[peak].revenue)}%` }}>
              {moneyShort(rows[peak].revenue, lang)}
            </span>
          ) : (
            <>
              <span className="pb-cross" style={{ left: `${x(hover)}%` }} />
              <span className="pb-dot is-revenue" style={{ left: `${x(hover)}%`, top: `${y(rows[hover].revenue)}%` }} />
              <span className="pb-dot is-profit" style={{ left: `${x(hover)}%`, top: `${y(rows[hover].profit)}%` }} />
              <span className={`pb-tip is-line ${hover > 6 ? 'is-left' : ''}`} style={{ left: `${x(hover)}%` }} role="status">
                <em>{copy.months[hover]}, {copy.nOrders(rows[hover].orders)}</em>
                <span><i className="pb-key is-revenue" /><strong>{money(rows[hover].revenue, lang)}</strong> {copy.revenue}</span>
                <span><i className="pb-key is-profit" /><strong>{money(rows[hover].profit, lang)}</strong> {copy.profit}</span>
              </span>
            </>
          )}
        </div>
      </div>
      <div className="pb-xaxis" aria-hidden="true">
        {copy.months.map((m) => <span key={m}>{m}</span>)}
      </div>
      <table className="letter-scrub-sr">
        <thead><tr><th>{copy.monthCol}</th><th>{copy.revenue}</th><th>{copy.profit}</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={copy.months[i]}><td>{copy.months[i]}</td><td>{money(r.revenue, lang)}</td><td>{money(r.profit, lang)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface DemoDashboardProps {
  lang: Language;
  view: BoardView;
  category: Category;
  focusChart: ChartKey | null;
  onView: (v: BoardView) => void;
  onCategory: (c: Category) => void;
}

export function DemoDashboard({ lang, view, category, focusChart, onView, onCategory }: DemoDashboardProps) {
  const copy = boardCopy(lang);
  const slice = SLICES[category];
  const k = slice.kpi;

  const tiles: Record<BoardView, [string, string][]> = {
    sales: [
      [copy.kpi.revenue, moneyShort(k.revenue, lang)],
      [copy.kpi.margin, pct(k.margin, lang)],
      [copy.kpi.orders, fmt(k.orders, lang)],
      [copy.kpi.basket, money(k.basket, lang)],
    ],
    customers: [
      [copy.kpi.customers, fmt(k.customers, lang)],
      [copy.kpi.repeat, pct(k.repeat, lang)],
      [copy.kpi.silent, fmt(k.silent, lang)],
      [copy.kpi.perCustomer, fmt(k.orders / k.customers, lang)],
    ],
    delivery: [
      [copy.kpi.days, `${fmt(k.days, lang)} ${copy.kpi.dayUnit}`],
      [copy.kpi.onTime, pct(k.onTime, lang)],
      [copy.kpi.returned, pct(k.returned, lang)],
      [copy.kpi.orders, fmt(k.orders, lang)],
    ],
  };

  const chart = (key: ChartKey): React.ReactNode => {
    switch (key) {
      case 'monthly':
        return <MonthlyLines slice={slice} copy={copy} lang={lang} />;
      case 'discount':
        return (
          <Bars data={slice.discount.map((d) => ({ key: String(d.key), label: copy.off(d.key), value: d.value, text: pct(d.value, lang), hint: copy.nOrders(d.n), hot: d.key === 30 }))} />
        );
      case 'channel':
        return (
          <Bars horizontal data={slice.channel.map((d, i) => ({ key: d.key, label: copy.channels[d.key], value: d.value, text: pct(d.value, lang), hint: copy.nCustomers(d.n), hot: i === 0 }))} />
        );
      case 'recency':
        return (
          <Bars data={slice.recency.map((d) => ({ key: d.key, label: d.key, value: d.value, text: fmt(d.value, lang), hint: copy.kpi.customers.toLocaleLowerCase(lang === 'en' ? 'en' : 'tr'), hot: d.key === '90+' }))} />
        );
      case 'returns':
        return (
          <Bars data={slice.returns.map((d) => ({ key: d.key, label: d.key, value: d.value, text: pct(d.value, lang), hint: copy.nOrders(d.n), hot: d.key === '5+' }))} />
        );
      case 'city':
        return (
          <Bars horizontal data={slice.city.map((d, i) => ({ key: d.key, label: d.key, value: d.value, text: fmt(d.value, lang), hint: copy.nOrders(d.n), hot: i === 0 }))} />
        );
    }
  };

  const pairs: Record<BoardView, [ChartKey, ChartKey]> = {
    sales: ['monthly', 'discount'],
    customers: ['channel', 'recency'],
    delivery: ['returns', 'city'],
  };

  return (
    <div className="pb-dash">
      <nav className="pb-side" aria-label={copy.viewsLabel}>
        <span className="pb-brand">Lodos</span>
        {(Object.keys(copy.views) as BoardView[]).map((v) => (
          <button key={v} type="button" className={view === v ? 'is-active' : ''} aria-pressed={view === v} onClick={() => onView(v)}>
            {copy.views[v]}
          </button>
        ))}
        <span className="pb-side-foot">{copy.period}</span>
      </nav>

      <div className="pb-main">
        <div className="pb-filters" role="group" aria-label={copy.filterLabel}>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={category === c ? 'is-active' : ''} aria-pressed={category === c} onClick={() => onCategory(c)}>
              {copy.categories[c]}
            </button>
          ))}
        </div>

        <dl className="pb-kpis">
          {tiles[view].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="pb-charts">
          {pairs[view].map((key) => (
            <section key={key} className={`pb-chart ${focusChart === key ? 'is-focus' : ''}`}>
              <h4>{copy.charts[key]}</h4>
              {chart(key)}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
