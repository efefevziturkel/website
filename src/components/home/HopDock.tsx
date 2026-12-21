'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { HOME_COPY } from '@/data/homeCopy';
import type { Language } from '@/data/translations';
import './hop-dock.css';

const ICONS: Record<string, React.ReactNode> = {
  giris: (
    <>
      <path d="M3.5 10.6 12 3.5l8.5 7.1V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z" />
      <path d="M9.5 20.5V14h5v6.5" />
    </>
  ),
  uzmanlik: (
    <path d="M12 3.5c.9 4.9 3.6 7.6 8.5 8.5-4.9.9-7.6 3.6-8.5 8.5-.9-4.9-3.6-7.6-8.5-8.5 4.9-.9 7.6-3.6 8.5-8.5z" />
  ),
  surec: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5" />
    </>
  ),
  araclar: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z" />
  ),
  projeler: (
    <>
      <path d="m12 3.5 8.5 4.75L12 13 3.5 8.25z" />
      <path d="M3.5 12.5 12 17.25l8.5-4.75M3.5 16.5 12 21.25l8.5-4.75" />
    </>
  ),
  sorular: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M9.6 9.4a2.5 2.5 0 0 1 4.85.8c0 1.7-2.45 2.1-2.45 3.6M12 16.8v.01" />
    </>
  ),
  iletisim: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.8 7.5 8.2 5.7 8.2-5.7" />
    </>
  ),
};

function Icon({ id }: { id: string }) {
  return (
    <svg className="gd-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICONS[id]}
    </svg>
  );
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;

const JUMP_MS = 420;
/** Radius of the shoulders beside the notch */
const SHOULDER = 8;

/** Notch centre and openness 0..1; ball position, squash and icon opacity */
interface Pose {
  x: number;
  open: number;
  bx: number;
  by: number;
  sx: number;
  sy: number;
  icon: number;
}

const rest = (x: number): Pose => ({ x, open: 1, bx: x, by: 0, sx: 1, sy: 1, icon: 1 });

/** The ball jumps out, the notch closes behind it and opens again where it lands */
function hopPose(from: Pose, to: number, t: number): Pose {
  const land = Math.sin(Math.PI * span(t, 0.82, 1));
  return {
    x: t < 0.46 ? from.x : to,
    open: t < 0.46 ? from.open * (1 - span(t, 0, 0.3)) : out(span(t, 0.6, 0.95)),
    bx: lerp(from.bx, to, inOut(t)),
    by: from.by * (1 - t) - 32 * Math.sin(Math.PI * t),
    sx: 1 + 0.1 * land,
    sy: 1 - 0.12 * land,
    icon: t < 0.5 ? from.icon * (1 - span(t, 0, 0.18)) : span(t, 0.74, 0.96),
  };
}

/** Bar outline with a round notch that hugs the ball; shoulders are filleted */
function outline(w: number, h: number, corner: number, r: number, p: Pose) {
  const cy = -(1 - p.open) * r;
  const s = SHOULDER;
  const dx = Math.sqrt(Math.max(0, (r + s) ** 2 - (s - cy) ** 2));
  const left = Math.max(2, Math.min(corner, p.x - dx));
  const right = Math.max(2, Math.min(corner, w - p.x - dx));
  const px = dx - (dx / (r + s)) * s;
  const py = s + ((cy - s) / (r + s)) * s;
  const f = (n: number) => n.toFixed(2);
  const dent =
    dx < 0.5
      ? ''
      : `L${f(p.x - dx)} 0A${f(s)} ${f(s)} 0 0 1 ${f(p.x - px)} ${f(py)}A${f(r)} ${f(r)} 0 0 0 ${f(p.x + px)} ${f(py)}A${f(s)} ${f(s)} 0 0 1 ${f(p.x + dx)} 0`;
  return `M${f(left)} 0${dent}L${f(w - right)} 0A${f(right)} ${f(right)} 0 0 1 ${w} ${f(right)}V${h - corner}A${corner} ${corner} 0 0 1 ${w - corner} ${h}H${corner}A${corner} ${corner} 0 0 1 0 ${h - corner}V${f(left)}A${f(left)} ${f(left)} 0 0 1 ${f(left)} 0Z`;
}

/** Glass dock: a ball marks the section on screen and hops to the next one. Styles: hop-dock.css */
export function HopDock({ lang }: { lang: Language }) {
  const { setLanguage } = usePortfolio();
  const nav = HOME_COPY[lang].nav;
  // The ball takes the colour of the section's heading pill
  const items = [
    ['giris', nav.home, 'blue'],
    ['uzmanlik', nav.craft, 'lime'],
    ['surec', nav.process, 'blue'],
    ['araclar', nav.tools, 'pink'],
    ['projeler', nav.projects, 'blue'],
    ['sorular', nav.faq, 'pink'],
    ['iletisim', nav.contact, 'blue'],
  ] as const;

  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0); // icon and colour of the ball, swapped mid-flight
  const navRef = useRef<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const glassRef = useRef<HTMLDivElement | null>(null);
  const edgeRef = useRef<SVGPathElement | null>(null);
  const ballRef = useRef<HTMLSpanElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pose = useRef<Pose | null>(null);
  const activeRef = useRef(0);

  // Which section is on screen; the dock also shrinks while the page moves
  useEffect(() => {
    const mouse = window.matchMedia('(hover: hover)');
    const sections = ['giris', 'uzmanlik', 'surec', 'araclar', 'projeler', 'sorular', 'iletisim'].map((id) =>
      document.getElementById(id)
    );
    let raf = 0;
    let timer = 0;
    const find = () => {
      raf = 0;
      let next = 0;
      sections.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.5) next = i;
      });
      if (next === activeRef.current) return;
      activeRef.current = next;
      setActive(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(find);
      const dock = navRef.current;
      if (!dock || (mouse.matches && dock.matches(':hover'))) return;
      dock.setAttribute('data-scrolling', '');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => dock.removeAttribute('data-scrolling'), 260);
    };
    find();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  // Ball and notch: one pose drives the glass shape, its bright edge and the ball
  useLayoutEffect(() => {
    const body = bodyRef.current;
    const glass = glassRef.current;
    const edge = edgeRef.current;
    const ball = ballRef.current;
    if (!body || !glass || !edge || !ball) return;

    const centre = () => {
      const a = linkRefs.current[active]!;
      return a.offsetLeft + a.offsetWidth / 2;
    };
    const draw = (p: Pose) => {
      pose.current = p;
      const d = outline(body.offsetWidth, body.offsetHeight, 24, ball.offsetWidth / 2 + 5, p);
      glass.style.clipPath = `path("${d}")`;
      edge.setAttribute('d', d);
      ball.style.transform = `translate(${(p.bx - ball.offsetWidth / 2).toFixed(2)}px, ${(p.by - ball.offsetWidth / 2).toFixed(2)}px) scale(${p.sx.toFixed(3)}, ${p.sy.toFixed(3)})`;
      ball.style.setProperty('--icon', p.icon.toFixed(3));
    };

    let raf = 0;
    const from = pose.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!from || still || Math.abs(from.bx - centre()) < 0.5) {
      setShown(active);
      draw(rest(centre()));
    } else {
      let start = 0;
      let swapped = false;
      const tick = (now: number) => {
        start ||= now;
        const t = clamp01((now - start) / JUMP_MS);
        if (!swapped && t >= 0.45) {
          swapped = true;
          setShown(active);
        }
        draw(t < 1 ? hopPose(from, centre(), t) : rest(centre()));
        if (t < 1) raf = requestAnimationFrame(tick);
        else raf = 0;
      };
      raf = requestAnimationFrame(tick);
    }

    const ro = new ResizeObserver(() => !raf && draw(rest(centre())));
    ro.observe(body);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [active]);

  return (
    <nav className="gd" aria-label={nav.label} ref={navRef}>
      <div className="gd-body" ref={bodyRef}>
        <div className="gd-glass" ref={glassRef} />
        <svg className="gd-edge" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="gd-edge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0.2" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path ref={edgeRef} fill="none" stroke="url(#gd-edge)" strokeWidth="1.2" />
        </svg>
        <span className={`gd-ball is-${items[shown][2]}`} ref={ballRef} aria-hidden="true">
          <Icon id={items[shown][0]} />
        </span>
        {items.map(([id, label], i) => (
          <a
            key={id}
            href={`#${id}`}
            className="gd-item"
            aria-label={label}
            aria-current={active === i ? 'location' : undefined}
            ref={(el) => {
              linkRefs.current[i] = el;
            }}
          >
            <Icon id={id} />
            <span className="gd-label">{label}</span>
          </a>
        ))}
        <button
          type="button"
          className="gd-lang"
          aria-label={nav.langLabel}
          onClick={() => setLanguage(lang === 'tr' ? 'en' : 'tr')}
        >
          {lang === 'tr' ? 'EN' : 'TR'}
        </button>
      </div>
    </nav>
  );
}
