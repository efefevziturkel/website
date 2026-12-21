'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface PortraitBubble {
  text: string;
  tag: string;
}

/** dark: light specks on the night page. light: dark specks on paper, like an engraving. */
export type PortraitTheme = 'dark' | 'light';

interface HeroPortraitProps {
  src: string;
  bubbles: readonly PortraitBubble[];
  /** 0 = in place, 1 = scattered into the corridor; written by OpeningStage while scrolling */
  outRef: React.MutableRefObject<number>;
  theme?: PortraitTheme;
}

/** Width / height of the crop; .tsl-portrait in home.css uses the same ratio */
export const PORTRAIT_ASPECT = 0.86;

const SAMPLE_W = 260;
const INTRO_MS = 1100;
const BUBBLE_MS = 3400;

// Pointer smear: specks the pointer runs through are pushed along its path, turn blue, and spring back.
/** Share of the pointer's speed handed to a speck it passes */
const PUSH = 0.16;
/** Spring that pulls a speck home (rad/s) and its damping ratio */
const SPRING = 9;
const DAMPING = 0.72;
/** How fast the blue fades once the pointer has passed (s) */
const COOL_S = 0.45;
/** Pointer speed (px/s) at which the blue is at its strongest */
const FULL_SPEED = 900;

type RGB = readonly [number, number, number];
const COLORS: Record<PortraitTheme, { speck: RGB; trail: readonly RGB[]; alpha: readonly number[] }> = {
  dark: {
    speck: [238, 240, 236],
    trail: [
      [150, 160, 255],
      [112, 126, 255],
      [80, 98, 255],
    ],
    alpha: [0.26, 0.45, 0.68, 0.94],
  },
  light: {
    speck: [13, 16, 18],
    trail: [
      [120, 132, 255],
      [76, 92, 255],
      [43, 59, 255],
    ],
    alpha: [0.3, 0.5, 0.72, 0.95],
  },
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Same sequence on every visit: the portrait must not change from one load to the next */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box blur in two passes, edges clamped */
function boxBlur(src: Float32Array, W: number, H: number, r: number) {
  const tmp = new Float32Array(W * H);
  const out = new Float32Array(W * H);
  const n = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += src[y * W + Math.min(W - 1, Math.max(0, x + k))];
      tmp[y * W + x] = sum / n;
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += tmp[Math.min(H - 1, Math.max(0, y + k)) * W + x];
      out[y * W + x] = sum / n;
    }
  }
  return out;
}

interface Field {
  n: number;
  u: Float32Array;
  v: Float32Array;
  /** 0..3, how strongly the speck shows */
  tone: Uint8Array;
  /** stroke length, css px */
  len: Float32Array;
  /** scatter offset for the intro and the exit, css px */
  sx: Float32Array;
  sy: Float32Array;
  delay: Float32Array;
  /** pointer smear: offset from home (px), its velocity (px/s), and how blue the speck is */
  ox: Float32Array;
  oy: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  heat: Float32Array;
}

/**
 * Turns the picture into a stipple. On the dark page specks gather where the picture is light;
 * on paper they gather where it is dark. Edges and the outline get extra specks either way.
 */
function buildField(img: HTMLImageElement, count: number, theme: PortraitTheme): Field {
  // Crop: from the top of the hair down, at a fixed ratio
  const probe = document.createElement('canvas');
  probe.width = img.naturalWidth;
  probe.height = img.naturalHeight;
  const pctx = probe.getContext('2d', { willReadFrequently: true })!;
  pctx.drawImage(img, 0, 0);
  const full = pctx.getImageData(0, 0, probe.width, probe.height).data;
  let top = 0;
  outer: for (let y = 0; y < probe.height; y++) {
    for (let x = 0; x < probe.width; x++) {
      if (full[(y * probe.width + x) * 4 + 3] > 128) {
        top = y;
        break outer;
      }
    }
  }
  const cropW = probe.width;
  const cropH = Math.min(probe.height - top, Math.round(cropW / PORTRAIT_ASPECT));

  const W = SAMPLE_W;
  const H = Math.round(SAMPLE_W / PORTRAIT_ASPECT);
  const sample = document.createElement('canvas');
  sample.width = W;
  sample.height = H;
  const sctx = sample.getContext('2d', { willReadFrequently: true })!;
  sctx.drawImage(img, 0, top, cropW, cropH, 0, 0, W, H);
  const px = sctx.getImageData(0, 0, W, H).data;

  const lum = new Float32Array(W * H);
  const alpha = new Float32Array(W * H);
  const seen: number[] = [];
  for (let i = 0; i < W * H; i++) {
    // Half-transparent cut-out fringe takes the old background's light colour: drop it
    alpha[i] = smooth(0.45, 0.95, px[i * 4 + 3] / 255);
    lum[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
    if (alpha[i] > 0.5) seen.push(lum[i]);
  }
  // Stretch the contrast between the 4th and 96th percentile of the figure itself
  seen.sort((a, b) => a - b);
  const lo = seen[Math.floor(seen.length * 0.04)] ?? 0;
  const hi = seen[Math.floor(seen.length * 0.96)] ?? 1;
  for (let i = 0; i < W * H; i++) lum[i] = Math.pow(clamp01((lum[i] - lo) / Math.max(0.01, hi - lo)), 0.85);

  // Local contrast: a soft-lit face is nearly one tone, so lift brows, eyes and lips against their surroundings
  const blur = boxBlur(lum, W, H, Math.max(2, Math.round(W / 45)));
  for (let i = 0; i < W * H; i++) lum[i] = clamp01(lum[i] + 1.6 * (lum[i] - blur[i]));

  const idx = (x: number, y: number) => Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x));
  const sobel = (get: (i: number) => number, x: number, y: number) => {
    const g = (dx: number, dy: number) => get(idx(x + dx, y + dy));
    const gx = g(1, -1) + 2 * g(1, 0) + g(1, 1) - g(-1, -1) - 2 * g(-1, 0) - g(-1, 1);
    const gy = g(-1, 1) + 2 * g(0, 1) + g(1, 1) - g(-1, -1) - 2 * g(0, -1) - g(1, -1);
    return Math.hypot(gx, gy);
  };
  const shade = (i: number) => lum[i] * alpha[i];
  const mask = (i: number) => alpha[i];
  const density = new Float32Array(W * H);
  const tone = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    // The shirt thins out toward the bottom, under the headline
    const fade = 1 - 0.88 * smooth(0.5, 1, y / H);
    for (let x = 0; x < W; x++) {
      // Where the crop cuts through the shoulders, the specks thin out instead of ending in a straight line
      const side = smooth(0, 0.1, x / W) * smooth(0, 0.1, 1 - x / W);
      // Edges inside the picture (eyes, brows, folds) and its outline
      const edge = clamp01(sobel(shade, x, y) * 0.35);
      const outline = clamp01(sobel(mask, x, y) * 0.5);
      const i = y * W + x;
      // What the specks draw: light on the dark page, darkness on paper
      const ink = theme === 'dark' ? lum[i] : 1 - lum[i];
      density[i] = alpha[i] * fade * side * clamp01(0.05 + 0.95 * Math.pow(ink, 1.6) + 0.3 * edge + 0.6 * outline);
      tone[i] = clamp01(0.06 + 0.94 * ink + 0.2 * edge + 0.4 * outline);
    }
  }

  const rand = random(7);
  const f: Field = {
    n: 0,
    u: new Float32Array(count),
    v: new Float32Array(count),
    tone: new Uint8Array(count),
    len: new Float32Array(count),
    sx: new Float32Array(count),
    sy: new Float32Array(count),
    delay: new Float32Array(count),
    ox: new Float32Array(count),
    oy: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    heat: new Float32Array(count),
  };
  for (let tries = 0; f.n < count && tries < count * 60; tries++) {
    const u = rand();
    const v = rand();
    const i = Math.floor(v * H) * W + Math.floor(u * W);
    const d = density[i];
    if (rand() >= d) continue;
    const k = f.n++;
    f.u[k] = u;
    f.v[k] = v;
    f.tone[k] = Math.min(3, Math.floor(tone[i] * 4));
    f.len[k] = 1.1 + rand() * rand() * 2.2;
    const angle = rand() * Math.PI * 2;
    const dist = 60 + rand() * 260;
    f.sx[k] = Math.cos(angle) * dist;
    f.sy[k] = Math.sin(angle) * dist;
    // Top first, like the light falling onto the head
    f.delay[k] = v * 520 + rand() * 260;
  }
  return f;
}

/** Distance from (x, y) to the segment a→b, squared */
function segmentDist2(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? clamp01(((x - ax) * dx + (y - ay) * dy) / len2) : 0;
  const ex = x - (ax + dx * t);
  const ey = y - (ay + dy * t);
  return ex * ex + ey * ey;
}

/**
 * The visitor's first look at Efe: his photo drawn in specks. Moving the pointer through it smears
 * the specks along the way in blue; they spring back once it has passed. A speech bubble says short lines.
 * Decorative; the h1 next to it says who he is.
 */
export function HeroPortrait({ src, bubbles, outRef, theme = 'dark' }: HeroPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || bubbles.length < 2) return;
    const id = window.setInterval(() => setLine((i) => (i + 1) % bubbles.length), BUBBLE_MS);
    return () => window.clearInterval(id);
  }, [bubbles.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const colors = COLORS[theme];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = canvas.parentElement!;
    let field: Field | null = null;
    // Portrait box (css px); the canvas bleeds past it so flying specks are never cut off
    let width = 1;
    let height = 1;
    let bleedX = 0;
    let bleedY = 0;
    let canvasW = 1;
    let canvasH = 1;
    let raf = 0;
    let visible = true;
    let dirty = true;
    let live = false; // some speck is still smeared or blue
    let lastOut = -1;
    let before = 0;
    let introStart = 0;
    let lastBubble = -1;
    // Where the pointer was last frame, in portrait coordinates; NaN = it was not over the portrait
    let prevX = NaN;
    let prevY = NaN;

    // Pointer, in client coordinates; once after the intro it sweeps across the eyes by itself
    const pointer = { x: 0, y: 0, on: false, moved: false };
    let autoStart = 0;

    const resize = () => {
      const c = canvas.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      width = Math.max(1, b.width);
      height = Math.max(1, b.height);
      canvasW = Math.max(1, c.width);
      canvasH = Math.max(1, c.height);
      bleedX = b.left - c.left;
      bleedY = b.top - c.top;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvasW * scale);
      canvas.height = Math.round(canvasH * scale);
      // Draw in portrait coordinates
      ctx.setTransform(scale, 0, 0, scale, bleedX * scale, bleedY * scale);
      dirty = true;
      wake();
    };

    const draw = (now: number) => {
      raf = 0;
      if (!visible || !field) return;
      const dt = Math.min(0.064, before ? (now - before) / 1000 : 0.016);
      before = now;
      const out = outRef.current;

      // Bubble fades out with the rest of the hero
      const bubble = bubbleRef.current;
      const bubbleOpacity = clamp01(1 - out * 2.2);
      if (bubble && bubbleOpacity !== lastBubble) {
        bubble.style.opacity = bubbleOpacity.toFixed(3);
        lastBubble = bubbleOpacity;
      }

      const introT = still ? Infinity : now - introStart;
      const introRunning = introT < INTRO_MS + 800;

      // Pointer position inside the portrait (css px)
      const rect = box.getBoundingClientRect();
      let px = pointer.x - rect.left;
      let py = pointer.y - rect.top;
      let active = pointer.on;
      const autoPending = !still && !pointer.moved && (!autoStart || now < autoStart + 1500);
      if (autoPending && !introRunning) {
        autoStart ||= now + 250;
        const t = (now - autoStart) / 1500;
        if (t >= 0 && t <= 1) {
          const e = t * t * (3 - 2 * t);
          px = width * (0.12 + 0.6 * e);
          py = height * (0.33 + 0.03 * Math.sin(e * Math.PI));
          active = true;
        }
      }
      const radius = Math.max(30, width * 0.1);
      if (active && (px < -radius || py < -radius || px > width + radius || py > height + radius)) active = false;

      // The pointer's path since last frame and its speed
      const moving = active && !Number.isNaN(prevX) && (px !== prevX || py !== prevY);
      let pvx = 0;
      let pvy = 0;
      let strength = 0;
      if (moving) {
        pvx = (px - prevX) / dt;
        pvy = (py - prevY) / dt;
        const speed = Math.hypot(pvx, pvy);
        // A jump (pointer entering from elsewhere, a touch) is not a stroke
        if (speed > 6000) {
          pvx = pvy = 0;
        } else {
          const cap = Math.min(1, 2200 / (speed || 1));
          pvx *= cap;
          pvy *= cap;
          strength = Math.min(1, speed / FULL_SPEED);
        }
      }
      const ax = prevX;
      const ay = prevY;
      prevX = active ? px : NaN;
      prevY = active ? py : NaN;

      if (!dirty && !introRunning && !autoPending && !moving && !live && out === lastOut) return; // sleep
      dirty = false;
      lastOut = out;

      ctx.clearRect(-bleedX, -bleedY, canvasW, canvasH);
      if (out >= 0.999) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const n = field.n;
      const { u, v, tone, len, sx, sy, delay, ox, oy, vx, vy, heat } = field;
      // 4 tone bands × 4 heat levels, one path each
      const paths = Array.from({ length: 16 }, () => new Path2D());
      const cx = width / 2;
      const cy = height * 0.3;
      // Exit: the figure grows toward the viewer and comes apart, as if walking into it
      const spread = 1 + 2.4 * out * out + 0.6 * out;
      const r2 = radius * radius;
      const stroke = strength > 0;
      const cool = Math.exp(-dt / COOL_S);
      const k2 = SPRING * SPRING;
      const c2 = 2 * DAMPING * SPRING;
      live = false;

      for (let k = 0; k < n; k++) {
        let x = u[k] * width;
        let y = v[k] * height;
        let show = 1;

        if (introRunning) {
          const e = clamp01((introT - delay[k]) / INTRO_MS);
          const ease = 1 - (1 - e) ** 3;
          x += sx[k] * (1 - ease);
          y += sy[k] * (1 - ease);
          show = ease;
          if (show <= 0.02) continue;
        }

        // The pointer drags the specks it runs through
        if (stroke) {
          const d2 = segmentDist2(x, y, ax, ay, px, py);
          if (d2 < r2) {
            const near = 1 - Math.sqrt(d2) / radius;
            const f = near * near;
            vx[k] += pvx * f * PUSH;
            vy[k] += pvy * f * PUSH;
            heat[k] = Math.max(heat[k], f * strength);
          }
        }
        // Spring home
        if (heat[k] > 0 || ox[k] !== 0 || oy[k] !== 0 || vx[k] !== 0 || vy[k] !== 0) {
          vx[k] += (-k2 * ox[k] - c2 * vx[k]) * dt;
          vy[k] += (-k2 * oy[k] - c2 * vy[k]) * dt;
          ox[k] += vx[k] * dt;
          oy[k] += vy[k] * dt;
          heat[k] *= cool;
          if (heat[k] < 0.01 && Math.abs(ox[k]) + Math.abs(oy[k]) < 0.05 && Math.abs(vx[k]) + Math.abs(vy[k]) < 1) {
            heat[k] = ox[k] = oy[k] = vx[k] = vy[k] = 0;
          } else {
            live = true;
          }
          x += ox[k];
          y += oy[k];
        }

        if (out > 0) {
          x = cx + (x - cx) * spread + sx[k] * out * 0.7;
          y = cy + (y - cy) * spread + sy[k] * out * 0.7;
        }

        const h = heat[k];
        const level = h < 0.08 ? 0 : h < 0.3 ? 1 : h < 0.6 ? 2 : 3;
        // Specks still arriving show as the faintest band
        const band = show < 0.5 ? 0 : tone[k];
        // Smeared specks stretch into short streaks
        paths[band * 4 + level].rect(x, y, 1.15, len[k] * (1 + 1.6 * h));
      }

      const fade = 1 - out;
      for (let band = 0; band < 4; band++) {
        for (let level = 0; level < 4; level++) {
          const [r, g, b] = level === 0 ? colors.speck : colors.trail[level - 1];
          const a = level === 0 ? colors.alpha[band] : Math.max(colors.alpha[band], 0.45 + 0.15 * level);
          ctx.fillStyle = `rgba(${r},${g},${b},${(a * fade).toFixed(3)})`;
          ctx.fill(paths[band * 4 + level]);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    function wake() {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    }

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
      pointer.moved = true;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      // A new touch starts a new stroke, not a line from the last one
      prevX = prevY = NaN;
      onMove(e);
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') pointer.on = false;
    };
    const onLeave = () => {
      pointer.on = false;
    };
    // The page scrolls under a still mouse: keep drawing while the portrait moves
    const onScroll = () => wake();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onEnd, { passive: true });
    window.addEventListener('pointercancel', onEnd, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const area = box.getBoundingClientRect();
      const count = Math.round(Math.max(7000, Math.min(30000, area.width * area.height * 0.12)));
      field = buildField(img, count, theme);
      introStart = performance.now();
      dirty = true;
      wake();
    };
    img.src = src;

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [src, outRef, theme]);

  const b = bubbles[line % bubbles.length];
  return (
    <div className="tsl-portrait" aria-hidden="true">
      <canvas ref={canvasRef} />
      {b && (
        <div className="tsl-bubble" ref={bubbleRef}>
          <p key={line}>
            <span className="tsl-bubble-text">{b.text}</span>
            <span className="tsl-bubble-tag">{b.tag}</span>
          </p>
        </div>
      )}
    </div>
  );
}
