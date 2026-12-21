'use client';

import React, { useEffect, useRef } from 'react';
import { HeroDotField } from '@/components/HeroDotField';
import { WebGLTunnelCanvas } from '@/components/WebGLTunnelCanvas';
import { useSpatial } from '@/context/SpatialContext';
import { HERO_WORDS } from '@/data/homeCopy';
import { drawHalftone, PAPER } from './halftone';
import { HeroPortrait, type PortraitBubble, type PortraitTheme } from './HeroPortrait';
import { KineticText, type KineticPart } from './KineticText';

interface OpeningStageProps {
  strong: string;
  soft: string;
  sub: string;
  /** One entry per stop in the corridor; an empty entry is a stop without text */
  walk: readonly (readonly KineticPart[])[];
  /** Picture drawn in specks above the headline, and the lines in its speech bubble */
  portrait: string;
  bubbles: readonly PortraitBubble[];
  /** dark: the hero sits in the night corridor. light: on paper, fading into the corridor as you scroll */
  theme?: PortraitTheme;
}

type DepthWindow = Window & { __bonanzaRawDepth?: number };

/** 0 before a, 1 after b, smooth in between */
const ramp = (x: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Scroll distances, in % of the screen height (phones walk faster, see --pace in home.css)
const FIRST = 95; // the first sentence starts
const STEP = 135; // from one sentence to the next
const TAIL = 135; // after the last one, the light opens

/** Where the portrait starts, as a share of the screen height; the beam lands here (.tsl-portrait top) */
const PORTRAIT_TOP = 0.07;

/**
 * Dark opening. Scrolling dissolves the hero, walks down the corridor past the sentences,
 * then the light at the far end opens up until the page itself is bright.
 */
export function OpeningStage({ strong, soft, sub, walk, portrait, bubbles, theme = 'dark' }: OpeningStageProps) {
  const { depthRef, setIntroActive } = useSpatial();
  const stageRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const lightRef = useRef<HTMLCanvasElement | null>(null);
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const wordsRef = useRef<HTMLDivElement | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const portraitOut = useRef(0);
  const endRef = useRef(0);
  const length = FIRST + STEP * walk.length + TAIL;

  useEffect(() => {
    setIntroActive(false); // no intro overlay here: the beam may fall right away
  }, [setIntroActive]);

  useEffect(() => {
    const stage = stageRef.current;
    const hero = heroRef.current;
    const light = lightRef.current;
    const words = wordsRef.current;
    if (!stage || !hero || !light || !words) return;

    const win = window as DepthWindow;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let visible = true;
    let smooth = -1;
    let before = 0;
    let cleared = false;

    const show = (el: HTMLElement, opacity: number, shift: number, scale: number) => {
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.filter = opacity > 0.995 || opacity < 0.005 ? 'none' : `blur(${((1 - opacity) * 8).toFixed(1)}px)`;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const rect = stage.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      const target = run > 1 ? Math.max(0, Math.min(1, -rect.top / run)) * length : 0;
      // Eased by elapsed time, not per frame: a slow screen must not fall behind the scroll,
      // or the light section would arrive before the light has opened.
      const ease = 1 - Math.exp(-Math.min(now - before, 1000) / 90);
      before = now;
      smooth = smooth < 0 || Math.abs(target - smooth) < 0.1 ? target : smooth + (target - smooth) * ease;
      smooth = Math.max(target - 12.5, Math.min(target + 12.5, smooth));

      // Hero dots dissolve between raw 0.2 and 0.72 (see HeroDotField)
      win.__bonanzaRawDepth = 0.1 + 0.66 * ramp(smooth, 4, 105);
      depthRef.current = Math.max(0, smooth - 17) * 0.0038;
      // The corridor floods teal and its light swells white just before the page opens up
      endRef.current = ramp(smooth, length - 150, length - 35);

      // Corridor stays dark behind the hero until the first scroll, so it never flashes on load
      stage.classList.toggle('is-walking', smooth > 2);

      const heroOut = ramp(smooth, 21, 71.5);
      show(hero, 1 - heroOut, -40 * heroOut, 1 + 0.05 * heroOut);
      words.style.opacity = (1 - heroOut).toFixed(3);
      // Light hero: the paper gives way to the dark corridor
      const paper = paperRef.current;
      if (paper) {
        const shown = (1 - ramp(smooth, 14, 78)).toFixed(3);
        paper.style.opacity = shown;
        // The name in the corner reads dark on paper and light in the corridor
        paper.parentElement?.style.setProperty('--tsl-paper-shown', shown);
      }
      // The specks fly apart a little ahead of the headline, as if walking into them
      portraitOut.current = ramp(smooth, 6, 66);

      lineRefs.current.forEach((line, i) => {
        if (!line) return;
        const start = FIRST + i * STEP;
        const enter = ramp(smooth, start, start + 35);
        const leave = ramp(smooth, start + 90, start + 125);
        show(line, enter * (1 - leave), 0, 0.92 + 0.08 * enter + 0.1 * leave);
        const letters = Math.max(0, Math.min(1, (smooth - start - 5) / 82.5));
        line.querySelector<HTMLElement>('.kt')?.style.setProperty('--kt-p', letters.toFixed(4));
      });

      const open = Math.max(0, Math.min(1, (smooth - length + 126) / 113.5));
      if (open > 0) {
        drawHalftone(light, {
          shape: 'opening',
          fill: PAPER,
          progress: open,
          time: now / 1000,
          motion: !reduce.matches,
          seed: 4,
        });
        cleared = false;
      } else if (!cleared) {
        light.getContext('2d')?.clearRect(0, 0, light.width, light.height);
        cleared = true;
      }
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(stage);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      delete win.__bonanzaRawDepth;
      depthRef.current = 0;
    };
  }, [depthRef, length]);

  return (
    <section
      className={theme === 'light' ? 'tsl-stage is-light' : 'tsl-stage'}
      id="giris"
      ref={stageRef}
      style={{ '--walk': length } as React.CSSProperties & Record<'--walk', number>}
    >
      <div className="tsl-stage-pin">
        <WebGLTunnelCanvas light="neon" endRef={endRef} />
        {theme === 'light' ? (
          <div className="tsl-stage-paper" ref={paperRef} aria-hidden="true" />
        ) : (
          <HeroDotField mode="spatial" impact={PORTRAIT_TOP} />
        )}
        <div className="tsl-stage-text">
          <div className="tsl-hero-words" ref={wordsRef} aria-hidden="true">
            {HERO_WORDS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <HeroPortrait src={portrait} bubbles={bubbles} outRef={portraitOut} theme={theme} />
          <p className="tsl-name">Efe Fevzi Türkel</p>
          <div className="tsl-hero" ref={heroRef}>
            <h1 className="tsl-h1">
              <KineticText mode="still" parts={[{ text: strong }, { text: soft, color: 'blue', line: true }]} />
            </h1>
            <p>{sub}</p>
          </div>
          {walk.map((parts, i) => parts.length > 0 && (
            <p
              key={i}
              className="tsl-walk-line"
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
            >
              <KineticText mode="manual" parts={parts} />
            </p>
          ))}
        </div>
        <canvas className="tsl-stage-light" ref={lightRef} aria-hidden="true" />
      </div>
    </section>
  );
}
