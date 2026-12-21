'use client';

import React, { useEffect, useRef } from 'react';
import { useSpatial } from '@/context/SpatialContext';

/**
 * Hero background: dark LED dot field with a falling light beam, and a halftone
 * dissolve front (flickering orange + neon red LEDs) that sweeps the hero away on scroll.
 *
 * mode="spatial": fixed full-viewport layer inside the desktop Z-runway; the dissolve
 *   follows the scroll depth and reveals the WebGL corridor underneath.
 * mode="flow": background of the hero section in the mobile / touch vertical flow;
 *   the dissolve front rises as the section scrolls away.
 */
interface HeroDotFieldProps {
  mode: 'spatial' | 'flow';
  /**
   * Leave the LED bars out and let the beam land here instead (share of the height from the top),
   * e.g. on top of a portrait drawn over the field.
   */
  impact?: number;
}

/** Neon red: same saturation & lightness as the reference cyan (#2fd6ff, hsl 192 100% 59%). */
const NEON_RED = [1.0, 0.18, 0.29] as const; // #FF2E4A
const WARM_ORANGE = [1.0, 0.353, 0.122] as const; // #FF5A1F
const BG_DARK = [0.031, 0.031, 0.039] as const; // --bg-hero-black #08080A

/** Upper bound for rendered pixels per frame (≈ 2560×1600) so 4K panels stay smooth. */
const MAX_PIXELS = 2560 * 1600;

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;       // drawing buffer size (device px)
uniform float u_scale;    // device px per css px
uniform float u_pitch;    // dot pitch (css px)
uniform float u_time;
uniform float u_motion;   // 0 = reduced motion (no flicker / wave drift)
uniform float u_reveal;   // 0..1 entry animation (dots fade in, beam drops)
uniform float u_edge;     // dissolve front position (0 = bottom, 1 = top)
uniform vec3 u_pointer;   // css px x, y, strength
uniform vec3 u_dark;
uniform vec3 u_warm;
uniform vec3 u_hot;       // neon red
uniform vec2 u_glyph;     // glyph centre y (fraction of height), glyph size (css px)
uniform float u_glyphOn;  // 0 = no bars, the beam still lands where they would be
uniform float u_beamW;    // beam width multiplier (narrower on phones, wider on 4K)

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 31.32);
  return fract((q.x + q.y) * q.z);
}

float disc(float d, float r, float aa) {
  return 1.0 - smoothstep(r - aa, r + aa, d);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Three rising bars (the site's favicon) drawn in a 64-unit box centred at 0.
float glyphSdf(vec2 p) {
  float a = sdRoundBox(p - vec2(-21.0, 9.0), vec2(7.0, 9.0), 3.5);
  float b = sdRoundBox(p - vec2(0.0, 3.5), vec2(7.0, 14.5), 3.5);
  float c = sdRoundBox(p - vec2(21.0, -2.0), vec2(7.0, 20.0), 3.5);
  return min(a, min(b, c));
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_scale;
  vec2 size = u_res / u_scale;
  float aa = 0.8 / u_scale;

  vec2 cell = floor(css / u_pitch);
  vec2 centre = (cell + 0.5) * u_pitch;
  float d = length(css - centre);
  float rnd = hash(cell);

  // ---- Dissolve front (wavy halftone edge rising from the bottom) ----
  float u = centre.x / size.x;
  float k = 1.0 - centre.y / size.y;
  float t = u_time * u_motion;
  float wave = 0.065 * sin(u * 7.0 + t * 0.45 + 0.6)
             + 0.03 * sin(u * 19.0 - t * 0.9 + 2.1);
  float solid = clamp((k - (u_edge + wave)) / 0.3 + (rnd - 0.5) * 0.09, 0.0, 1.0);

  if (solid <= 0.03) {
    gl_FragColor = vec4(0.0);
    return;
  }

  if (solid < 0.97) {
    // Halftone band: lifted dots shrinking away + flickering accent LEDs at the frontier
    vec4 c = vec4(0.0);
    if (solid < 0.24 && hash(cell.yx + 5.0) > 0.6) {
      float h = hash(cell + vec2(3.0, 17.0));
      float pulse = max(0.0, sin(u_time * (2.4 + h * 3.2) + h * 37.0));
      float fl = mix(0.55, 0.4 + 0.6 * pulse * pulse, u_motion);
      vec3 tone = hash(cell + vec2(13.0, 1.0)) > 0.48 ? u_hot : u_warm;
      float r = u_pitch * (0.27 + 0.18 * sqrt(solid)) * (0.82 + 0.18 * fl);
      float core = disc(d, r, aa) * (0.62 + 0.38 * fl);
      float halo = (1.0 - smoothstep(0.0, u_pitch * 0.6, d)) * 0.22 * fl;
      float a = max(core, halo);
      c = vec4(tone * a, a);
    } else {
      float r = u_pitch * mix(0.6, 0.72, solid * solid) * sqrt(solid);
      float a = disc(d, r, aa);
      vec3 tone = mix(u_dark, vec3(0.13, 0.13, 0.15), 0.55 * (1.0 - solid));
      c = vec4(tone * a, a);
    }
    gl_FragColor = c;
    return;
  }

  // ---- Solid hero: dark ground + LED dot grid ----
  float intro = u_reveal;
  float dotsIn = smoothstep(0.0, 0.45, intro);
  vec3 col = u_dark;
  vec3 gridTone = vec3(0.93, 0.94, 0.92);
  float gridDot = disc(d, 0.95, aa) * 0.085 * dotsIn;

  // Pointer glow lights nearby dots
  float pd = length(centre - u_pointer.xy) / 220.0;
  float pg = (1.0 - smoothstep(0.0, 1.0, pd)) * u_pointer.z;
  pg *= pg;

  // ---- Light beam falling from the top centre onto the glyph ----
  float bx = size.x * 0.5;
  float glyphY = size.y * u_glyph.x;
  float gs = u_glyph.y / 64.0;              // css px per glyph unit
  float impactY = glyphY - 11.0 * gs;       // top of the middle bar
  float drop = smoothstep(0.15, 0.85, intro);
  float beamEnd = impactY * drop;
  float hx = centre.x - bx;
  float above = 1.0 - smoothstep(beamEnd - 4.0, beamEnd + 2.0, centre.y);
  float topFade = 0.55 + 0.45 * smoothstep(0.0, size.y * 0.35, centre.y);

  float bw = u_beamW;
  float core = exp(-(hx * hx) / (70.0 * bw * bw));
  float sideGlow = exp(-abs(hx) / (34.0 * bw));
  float wideGlow = exp(-abs(hx) / (120.0 * bw));
  float beam = (core * 1.2 + sideGlow * 0.62 + wideGlow * 0.2) * above * topFade;

  // Side colour: warm orange on the left, neon red on the right, white-hot core
  float side = smoothstep(-10.0 * bw, 10.0 * bw, hx);
  vec3 sideTone = mix(u_warm, u_hot, side);
  vec3 beamTone = mix(sideTone, vec3(1.0, 0.95, 0.9), core);

  // Horizontal flare where the beam hits
  float dy = centre.y - impactY;
  float flareOn = smoothstep(0.8, 1.0, intro);
  float flare = exp(-(dy * dy) / 90.0) * exp(-abs(hx) / (size.x * 0.085)) * flareOn * mix(0.3, 1.0, u_glyphOn);
  float bloom = exp(-length(vec2(hx * 0.55, dy * 1.4)) / (85.0 * bw)) * flareOn;
  vec3 flareTone = mix(mix(u_warm, u_hot, side), vec3(1.0, 0.92, 0.85), exp(-abs(hx) / 30.0));

  // ---- LED glyph (dot-matrix bars) lit by the beam ----
  vec2 gp = (centre - vec2(bx, glyphY)) / gs;
  float gd = glyphSdf(gp) * gs;              // css px distance
  float inGlyph = (1.0 - smoothstep(-0.5, 0.5, gd)) * u_glyphOn;
  float rim = exp(-abs(gd) / 2.2) * inGlyph;
  float glyphLit = inGlyph * dotsIn;
  float nearBeam = exp(-length(vec2(hx, dy * 0.9)) / (70.0 * bw)) * flareOn;

  // Dot intensity (LEDs quantised to the grid)
  float lit = beam * 0.9 + flare * 1.1 + glyphLit * (0.3 + rim * 0.45) + nearBeam * inGlyph * 0.55;
  float radius = mix(0.95, u_pitch * 0.36, clamp(lit * 1.2 + pg * 0.6, 0.0, 1.0));
  float ledMask = disc(d, radius, aa);

  vec3 glyphTone = mix(vec3(0.62, 0.62, 0.64), mix(u_warm, u_hot, side), nearBeam * 0.7);
  vec3 ledTone = beamTone * beam + flareTone * flare * 1.1 + glyphTone * glyphLit * (0.34 + rim * 0.6)
               + mix(u_warm, u_hot, side) * nearBeam * inGlyph * 0.5;

  col = mix(col, gridTone, gridDot);
  col = mix(col, vec3(1.0), ledMask * pg * 0.22);
  col += ledTone * ledMask;

  // Soft diffuse light between the dots so the beam reads as light, not just pixels
  col += sideTone * (sideGlow * 0.07 + wideGlow * 0.04) * above * topFade;
  col += flareTone * (flare * 0.16 + bloom * 0.1);

  // Faint reflection glow on the floor beneath
  float fy = (centre.y - size.y * 0.97) / (size.y * 0.18);
  float floorGlow = exp(-(hx * hx) / (size.x * size.x * 0.012) - fy * fy) * flareOn;
  col += mix(u_warm, u_hot, side) * floorGlow * 0.05;

  // Vignette
  vec2 vn = (css / size - 0.5) * vec2(1.0, 0.9);
  col *= 1.0 - 0.38 * smoothstep(0.25, 0.75, length(vn));

  col += (hash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function HeroDotField({ mode, impact }: HeroDotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { depthRef, introActive } = useSpatial();
  const introActiveRef = useRef(introActive);
  const revealStartRef = useRef<number | null>(null);

  useEffect(() => {
    introActiveRef.current = introActive;
    if (!introActive && revealStartRef.current === null) {
      revealStartRef.current = performance.now();
    }
  }, [introActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    }) as WebGLRenderingContext | null;
    if (!gl) {
      canvas.dataset.mode = 'static';
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      canvas.dataset.mode = 'static';
      return;
    }
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.dataset.mode = 'static';
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const loc = (n: string) => gl.getUniformLocation(program, n);
    const uRes = loc('u_res');
    const uScale = loc('u_scale');
    const uPitch = loc('u_pitch');
    const uTime = loc('u_time');
    const uMotion = loc('u_motion');
    const uReveal = loc('u_reveal');
    const uEdge = loc('u_edge');
    const uPointer = loc('u_pointer');
    const uGlyph = loc('u_glyph');
    gl.uniform1f(loc('u_glyphOn'), impact === undefined ? 1 : 0);
    const uBeamW = loc('u_beamW');

    gl.uniform3f(loc('u_dark'), ...BG_DARK);
    gl.uniform3f(loc('u_warm'), ...WARM_ORANGE);
    gl.uniform3f(loc('u_hot'), ...NEON_RED);

    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseMq = window.matchMedia('(pointer: coarse)');

    let cssW = 1;
    let cssH = 1;
    let scale = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      // Retina sharpness up to 2x, but never more than MAX_PIXELS per frame (4K / 5K panels)
      const budget = Math.sqrt(MAX_PIXELS / (cssW * cssH));
      scale = Math.max(0.75, Math.min(window.devicePixelRatio || 1, 2, budget));
      canvas.width = Math.round(cssW * scale);
      canvas.height = Math.round(cssH * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uScale, canvas.width / cssW);
      // Slightly finer grid on phones, slightly coarser on very large displays
      const pitch = cssW < 520 ? 7 : cssW > 2400 ? 10 : 8;
      gl.uniform1f(uPitch, pitch);
      // Glyph: centred horizontally, upper third; size follows the shorter side
      const glyphSize = Math.max(96, Math.min(Math.min(cssW, cssH) * 0.28, 640));
      // With no bars, place the (hidden) glyph so the beam's impact point is exactly `impact`
      const glyphY =
        impact !== undefined ? impact + (11 * glyphSize) / 64 / cssH : mode === 'spatial' ? 0.34 : 0.3;
      gl.uniform2f(uGlyph, glyphY, glyphSize);
      gl.uniform1f(uBeamW, cssW < 520 ? 0.62 : cssW > 2400 ? 1.35 : 1);
      dirty = true;
    };

    let dirty = true;
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const pointer = { x: -9999, y: -9999, s: 0, target: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.target = 1;
    };
    const onPointerLeave = () => {
      pointer.target = 0;
    };
    if (!coarseMq.matches) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);

    const startTs = performance.now();
    let animId = 0;
    let lastEdge = -1;

    /** Dissolve front from scroll: below 0 → fully solid hero, above ~1.15 → gone. */
    const readEdge = (): number => {
      if (mode === 'spatial') {
        const raw =
          (window as unknown as { __bonanzaRawDepth?: number }).__bonanzaRawDepth ??
          depthRef.current;
        const p = clamp01((raw - 0.2) / 0.52);
        return -0.34 + p * 1.52;
      }
      const rect = canvas.getBoundingClientRect();
      // Front trails the scroll so the halftone band stays on screen while the hero leaves
      const p = clamp01(-rect.top / Math.max(1, rect.height));
      return -0.06 + p * 0.78;
    };

    const frame = (now: number) => {
      animId = 0;
      if (!visible || document.hidden) return;

      const motion = reduceMq.matches ? 0 : 1;
      const revealStart = revealStartRef.current;
      const reveal =
        motion === 0
          ? 1
          : revealStart === null
            ? 0
            : clamp01((now - revealStart) / 1500);

      const edge = readEdge();
      const gone = edge >= 1.17;
      canvas.style.visibility = gone ? 'hidden' : 'visible';

      pointer.s += (pointer.target - pointer.s) * 0.08;

      if (!gone) {
        gl.uniform1f(uTime, (now - startTs) / 1000);
        gl.uniform1f(uMotion, motion);
        gl.uniform1f(uReveal, reveal);
        gl.uniform1f(uEdge, edge);
        gl.uniform3f(uPointer, pointer.x, pointer.y, pointer.s);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // Keep animating while there is flicker / an entry animation / pointer easing;
      // with reduced motion, only redraw when something actually changed.
      const settling =
        reveal < 1 || Math.abs(pointer.target - pointer.s) > 0.002 || dirty || edge !== lastEdge;
      lastEdge = edge;
      dirty = false;
      if (motion === 1 || settling) {
        animId = requestAnimationFrame(frame);
      } else {
        // Reduced motion: poll cheaply for scroll changes
        animId = requestAnimationFrame(idlePoll);
      }
    };

    const idlePoll = () => {
      animId = 0;
      if (!visible) return;
      if (readEdge() !== lastEdge || dirty) {
        animId = requestAnimationFrame(frame);
      } else {
        animId = requestAnimationFrame(idlePoll);
      }
    };

    function start() {
      if (!animId) animId = requestAnimationFrame(frame);
    }

    const onVisibility = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    start();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [depthRef, mode, impact]);

  return (
    <canvas
      ref={canvasRef}
      className={`hero-dot-field hero-dot-field--${mode}`}
      aria-hidden="true"
    />
  );
}
