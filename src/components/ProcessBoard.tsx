'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  SPATIAL_BREAKPOINT_PX,
  ROOM_DWELL,
  rawDepthToScrollRatio,
  roomDwellProgress,
} from '@/context/SpatialContext';
import {
  ANSWERED_COUNT,
  CLEAN_SAMPLE,
  NOTE_COUNT,
  boardCopy,
  boardNotes,
  fmt,
  type BoardNote,
  type BoardView,
  type Category,
  type ChartKey,
} from '@/data/processBoard';
import { DemoDashboard } from './DemoDashboard';
import { IconArrowRight, IconCheck } from './Icons';

/** Süreç is room 1; the sentence plays first, then the board takes over. */
const ROOM = 1;
export const PROCESS_TEXT_SPAN = 0.19;
const BOARD_IN = 0.21;
const BOARD_READY = 0.26;

/** Where each step starts on the board's own 0..1 timeline, and where a step click lands. */
const STEP_AT = [0, 0.2, 0.36, 0.55, 0.8];
const STEP_STOP = [0.14, 0.32, 0.51, 0.75, 0.97];

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const isSpatialNow = () =>
  window.innerWidth > SPATIAL_BREAKPOINT_PX &&
  !window.matchMedia('(pointer: coarse)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ProcessBoard() {
  const { lang } = usePortfolio();
  const copy = useMemo(() => boardCopy(lang), [lang]);
  const notes = useMemo(() => boardNotes(lang), [lang]);

  const [spatial, setSpatial] = useState(true);
  const [step, setStep] = useState(0);
  const [cleaned, setCleaned] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [view, setView] = useState<BoardView>('sales');
  const [category, setCategory] = useState<Category>('all');
  const [focusChart, setFocusChart] = useState<ChartKey | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const noteRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const sync = () => setSpatial(isSpatialNow());
    sync();
    window.addEventListener('resize', sync, { passive: true });
    return () => window.removeEventListener('resize', sync);
  }, []);

  // 3D mode: scroll depth drives the whole story
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const room = root?.closest<HTMLElement>('.room-process-stage');
    if (!spatial || !root || !stage || !room) return;

    let w = stage.clientWidth;
    let h = stage.clientHeight;
    let noteW = noteRefs.current[0]?.offsetWidth ?? 180;
    let last = -1;
    let animId = 0;
    const ro = new ResizeObserver(() => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      noteW = noteRefs.current[0]?.offsetWidth ?? noteW;
      last = -1;
    });
    ro.observe(stage);

    const tick = () => {
      animId = requestAnimationFrame(tick);
      const depth = (window as unknown as { __bonanzaRawDepth?: number }).__bonanzaRawDepth ?? 0;
      if (depth < ROOM - 0.5 || depth > ROOM + 1) return;
      const p = roomDwellProgress(depth, ROOM, 1);
      if (p === last) return;
      last = p;

      const enter = clamp01((p - BOARD_IN) / (BOARD_READY - BOARD_IN));
      room.style.setProperty('--board', enter.toFixed(3));
      room.toggleAttribute('data-board', enter > 0.5);

      const q = clamp01((p - BOARD_READY) / (1 - BOARD_READY));
      let s = 0;
      STEP_AT.forEach((at, i) => { if (q >= at) s = i; });
      setStep(s);
      setCleaned(Math.floor(clamp01((q - 0.39) / 0.12) * CLEAN_SAMPLE.length));
      setAnswered(Math.floor(clamp01((q - 0.8) / 0.11) * ANSWERED_COUNT));
      root.style.setProperty('--built', clamp01((q - 0.59) / 0.13).toFixed(3));

      noteRefs.current.forEach((el, i) => {
        const note = notes[i];
        if (!el || !note) return;
        const keep = Boolean(note.answer);
        // Interleave so the keepers don't all arrive first
        const order = (i * 5) % NOTE_COUNT;
        const come = easeOut(clamp01((q - order * 0.008) / 0.035));
        const go = keep ? easeInOut(clamp01((q - 0.2 - i * 0.004) / 0.1)) : clamp01((q - 0.2 - (i % 4) * 0.008) / 0.05);
        const fromX = note.at[0] * w;
        const fromY = note.at[1] * h;
        let x = fromX;
        let y = fromY + (1 - come) * 46;
        let opacity = come;
        let scale = 0.92 + 0.08 * come;
        if (keep) {
          const left = i < 3;
          const toX = (left ? -1 : 1) * (w / 2 - noteW / 2);
          const toY = ((i % 3) - 1) * h * 0.36;
          x += (toX - fromX) * go;
          y += (toY - fromY) * go;
        } else {
          opacity *= 1 - go;
          scale -= 0.1 * go;
          y += go * 30;
        }
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${note.tilt}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'inherit';
      });
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      room.style.removeProperty('--board');
      room.removeAttribute('data-board');
      root.style.removeProperty('--built');
      noteRefs.current.forEach((el) => el?.removeAttribute('style'));
    };
  }, [spatial, notes]);

  const goStep = (i: number) => {
    if (!spatial) {
      setStep(i);
      return;
    }
    const p = BOARD_READY + STEP_STOP[i] * (1 - BOARD_READY);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: rawDepthToScrollRatio(ROOM + p * ROOM_DWELL) * max, behavior: 'smooth' });
  };

  const openAnswer = (note: BoardNote) => {
    if (!note.answer) return;
    setCategory('all');
    setView(note.answer.view);
    setFocusChart(note.answer.chart);
    // Stacked layout: the chart sits above the notes, so bring it into view
    if (!spatial) stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Vertical mode has no scroll timeline: each step simply shows its finished state
  const cleanedRows = spatial ? cleaned : CLEAN_SAMPLE.length;
  const answeredNotes = spatial ? answered : step === 4 ? ANSWERED_COUNT : 0;

  const dashboard = (wire: boolean) => (
    <DemoDashboard
      lang={lang}
      view={view}
      category={category}
      focusChart={wire || step !== 4 ? null : focusChart}
      onView={(v) => { setView(v); setFocusChart(null); }}
      onCategory={setCategory}
    />
  );

  return (
    <div ref={rootRef} className={`pb ${spatial ? 'is-spatial' : 'is-flow'}`} data-step={step}>
      <div className="pb-head">
        <h2 className="pb-heading">{copy.heading}</h2>
        <ol className="pb-steps">
          {copy.steps.map((s, i) => (
            <li key={s.label} className={i < step ? 'is-done' : i === step ? 'is-active' : ''}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => goStep(i)}>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div ref={stageRef} className="pb-stage">
        <div className="pb-window">
          <div className="pb-titlebar">
            <span className="pb-lights" aria-hidden="true"><i /><i /><i /></span>
            <span className="pb-window-title">{copy.windowTitle}</span>
            <span className="pb-badge">{step === 4 && <IconCheck size={12} />}{!spatial && step === 3 ? copy.ready : copy.badges[step]}</span>
          </div>

          <div className="pb-body">
            {step === 1 && (
              <div className="pb-focus">
                <p><strong>{ANSWERED_COUNT}</strong><span>/ {NOTE_COUNT}</span></p>
                <p>{copy.focusCaption}</p>
              </div>
            )}

            {step === 2 && (
              <div className="pb-clean">
                <ul className="pb-clean-stats">
                  {copy.cleanStats.map((s) => (
                    <li key={s.label}><strong>{s.value}</strong> {s.label}</li>
                  ))}
                </ul>
                <table>
                  <thead>
                    <tr>{copy.cleanCols.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {CLEAN_SAMPLE.map((row, i) => {
                      const done = i < cleanedRows;
                      const bad = row.issue;
                      return (
                        <tr key={i} className={`${bad ? 'has-issue' : ''} ${done ? 'is-done' : ''} ${bad === 'duplicate' ? 'is-duplicate' : ''}`}>
                          <td>{row.id}</td>
                          <td>{row.date}</td>
                          <td className={bad === 'city' || bad === 'missing' ? 'is-bad' : ''}>
                            {done ? row.cityFix : row.city || copy.cleanEmpty}
                          </td>
                          <td>{row.product}</td>
                          <td className={bad === 'price' ? 'is-bad' : ''}>₺{fmt(done ? row.priceFix : row.price, lang, 0)}</td>
                          <td className="pb-status">
                            {bad ? (done ? <><IconCheck size={12} />{copy.issues[bad][1]}</> : copy.issues[bad][0]) : copy.cleanOk}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {step >= 3 && (
              <>
                {step === 3 && spatial && <div className="pb-wire" aria-hidden="true" inert>{dashboard(true)}</div>}
                <div className={`pb-live ${step === 3 && spatial ? 'is-building' : ''}`}>{dashboard(false)}</div>
                {step === 3 && spatial && <span className="pb-scan" aria-hidden="true" />}
              </>
            )}
          </div>
        </div>

        <div className="pb-notes">
          {notes.map((note, i) => {
            const open = Boolean(note.answer) && i < answeredNotes;
            const body = (
              <>
                <span className="pb-note-from">{note.from}</span>
                <span className="pb-note-text">{note.text}</span>
                {note.answer && (
                  <span className={`pb-note-answer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
                    <span>
                      <strong>{note.answer.value}</strong>
                      <em>{note.answer.detail}</em>
                    </span>
                  </span>
                )}
              </>
            );
            const setRef = (el: HTMLElement | null) => { noteRefs.current[i] = el; };
            return note.answer ? (
              <button
                key={note.id}
                ref={setRef}
                type="button"
                className={`pb-note is-keep ${step === 4 && focusChart === note.answer.chart ? 'is-focus' : ''}`}
                disabled={step !== 4}
                onClick={() => openAnswer(note)}
              >
                {body}
              </button>
            ) : (
              <div key={note.id} ref={setRef} className="pb-note is-noise">{body}</div>
            );
          })}
        </div>
      </div>

      <div className="pb-foot">
        <p className="pb-caption"><strong>{copy.steps[step].label}.</strong> {copy.steps[step].text}</p>
        {!spatial && (
          <button type="button" className="pb-next" onClick={() => {
            goStep((step + 1) % 5);
            rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}>
            {step === 4 ? copy.restart : copy.next}
            <IconArrowRight size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
