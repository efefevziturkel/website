'use client';

import React, { useEffect, useRef } from 'react';
import { useSpatial } from '@/context/SpatialContext';

interface WebGLTunnelCanvasProps {
  /** Entry overlay: shows the corridor standing still at its starting point */
  introMode?: boolean;
  /**
   * 'frames': thin blue-grey portal frames.
   * 'neon': Bonanza-like palette. Copper wall dots on a green-black ground, mostly dark portals,
   * a few lit as amber or cyan neon tubes that light the walls and reflect in a glossy floor.
   */
  light?: 'frames' | 'neon';
  /** 'neon' only: 0..1, the light at the end floods the corridor teal, then white */
  endRef?: React.MutableRefObject<number>;
}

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

uniform vec2 u_res;
uniform float u_depth;
uniform float u_speed;
uniform float u_neon; // 0 = gunmetal-cyan portal frames, 1 = neon palette
uniform float u_end;  // neon only: 0..1, the light at the end floods the corridor

// Neon palette, measured from the reference corridor
const vec3 NEON_GROUND = vec3(0.008, 0.016, 0.012);  // #020403 green-black ground
const vec3 COPPER_DOT = vec3(0.30, 0.18, 0.12);      // wall and ceiling dots, peak ~#2C1A11
const vec3 FLOOR_DOT = vec3(0.30, 0.28, 0.25);       // floor dots, neutral
const vec3 UNLIT = vec3(0.075, 0.15, 0.165);         // dark portal outline, ~#1B353A
const vec3 AMBER = vec3(0.92, 0.63, 0.40);           // lit tube, ~#E9C29A
const vec3 AMBER_CORE = vec3(1.0, 0.98, 0.95);       // ~#FFFBF2
const vec3 AMBER_HALO = vec3(0.50, 0.22, 0.09);      // ~#AD6B42 fading out
const vec3 CYAN = vec3(0.50, 0.87, 0.91);            // lit tube, ~#8EE0E8
const vec3 CYAN_CORE = vec3(0.91, 0.99, 1.0);        // ~#E9FDFE
const vec3 CYAN_HALO = vec3(0.13, 0.43, 0.47);
const vec3 TEAL_END = vec3(0.085, 0.20, 0.22);       // end wash, ~#153237 to #26535C
const vec2 PORTAL_HALF = vec2(0.98, 0.94);
const float PORTAL_R = 0.20;                          // rounded corners

// BONANZA-STYLE DARK MICRO-LED CORRIDOR (SCROLL-DRIVEN ONLY)
// Pure straight one-point perspective (zero twist, zero roll, zero idle animation).
// Moves strictly on user scroll (no clock, no pointer sway), with a fine, dense grid of
// near-black dots, portal frames, and a dim distant beacon.

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Strict GLSL ES 1.00 safe inverted smoothstep (always guarantees low < high)
float invSmooth(float low, float high, float x) {
  return 1.0 - smoothstep(low, max(high, low + 1e-4), x);
}

// One dot per cell; melts into its average brightness once a cell is too small to resolve.
// foot = size of one pixel in cells
float dotGrid(vec2 cell, vec2 foot, float dotSigma) {
  vec2 gv = fract(cell) - 0.5;
  vec2 sigma = sqrt(dotSigma * dotSigma + foot * foot * 0.12);
  vec2 g = gv / sigma;
  float peak = (dotSigma * dotSigma) / (sigma.x * sigma.y);
  vec2 axis = mix(exp(-0.5 * g * g), 2.5066 * sigma, smoothstep(0.45, 1.0, foot));
  return axis.x * axis.y * peak;
}

float sdRound(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - h + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Which portals are lit: 1 = amber, 2 = cyan, 0 = dark.
// The first is the doorway you enter through, then dark, cyan, amber, over and over for any length.
float portalKind(float bay) {
  if (bay < -0.5) return 0.0;
  float turn = floor(mod(bay + 0.5, 3.0));
  return turn < 0.5 ? 1.0 : turn > 1.5 ? 2.0 : 0.0;
}

void main() {
  float minRes = min(u_res.x, u_res.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / minRes;
  float speedAbs = abs(u_speed);
  float speedBoost = clamp(speedAbs * 2.0, 0.0, 1.0);

  // Square corridor proportions matching crisp 1:1 nested central frames
  float halfW = 1.04;
  float halfH = 1.00;
  float portalLen = 5.4;
  float focal = 1.05;

  // Scroll is the only thing that moves the camera
  vec3 ro = vec3(0.0, 0.0, 1.10 + u_depth * portalLen * 2.0);
  vec3 rd = normalize(vec3(uv, focal));

  // Analytic ray intersection with straight rectangular corridor walls
  float tx = (rd.x >= 0.0)
    ? (halfW - ro.x) / max(rd.x, 1e-5)
    : (-halfW - ro.x) / min(rd.x, -1e-5);
  float ty = (rd.y >= 0.0)
    ? (halfH - ro.y) / max(rd.y, 1e-5)
    : (-halfH - ro.y) / min(rd.y, -1e-5);

  float tRaw = min(tx, ty);
  float t = min(tRaw, 42.0);
  vec3 hit = ro + rd * t;
  bool isWall = tx < ty;

  // Pitch-black obsidian base
  vec3 col = mix(vec3(0.002, 0.002, 0.003), NEON_GROUND, u_neon);

  // Fine, dense dot grid across all 4 walls
  vec2 density = vec2(72.0, 80.0); // dots per world unit: along the corridor, across it
  float across = isWall ? hit.y : hit.x;
  float halfSpan = isWall ? halfW : halfH;

  // Size of one pixel in grid cells. Along the corridor it grows with distance squared,
  // and scroll speed adds motion blur so the dense grid never strobes or runs backwards.
  float viewZ = hit.z - ro.z;
  float px = viewZ / (minRes * focal);
  vec2 pxWall = px * vec2(viewZ / halfSpan, 1.0 + abs(across) / halfSpan);
  vec2 foot = density * pxWall;
  foot.x += min(speedAbs * 0.4 * density.x, 0.55); // capped so dots stay dots

  float dotLight = dotGrid(vec2(hit.z, across) * density, foot, 0.115);

  // Wall panels differ slightly in brightness: the cue that you are walking past them
  float panel = floor(hit.z / 0.9);
  float panelTone = 0.72 + 0.4 * hash21(vec2(panel, isWall ? 3.0 : 7.0));

  // Side walls: neutral grey dots; floor and ceiling stay near-black charcoal
  vec3 dotTone = isWall ? vec3(0.520, 0.510, 0.500) : vec3(0.390, 0.275, 0.215);
  if (u_neon > 0.5) dotTone = (isWall || hit.y > 0.0) ? COPPER_DOT : FLOOR_DOT;
  float wallFade = exp(-t * 0.24);
  float surfaceWeight = isWall ? 1.0 : 0.6;
  if (u_neon > 0.5) surfaceWeight = isWall ? 1.0 : (hit.y > 0.0 ? 2.4 : 1.7); // the reference lights its ceiling and floor more
  float edgeSpan = isWall ? halfH : halfW;
  float seam = edgeSpan - abs(across); // distance to the corner where two walls meet
  float cornerFade = smoothstep(0.0, mix(0.08, 0.02, u_neon), seam);
  col += dotTone * dotLight * panelTone * wallFade * surfaceWeight * cornerFade;

  // Faint light grazing the side walls: strongest at eye level, lost in the distance
  if (isWall && u_neon < 0.5) {
    float eyeLevel = exp(-across * across * 1.6);
    col += vec3(0.094, 0.095, 0.100) * eyeLevel * mix(1.0, panelTone, 0.5) * exp(-t * 0.28) * cornerFade;
  }

  if (u_neon > 0.5) {
    // Faint teal haze deep down the corridor
    col += vec3(0.004, 0.012, 0.013) * smoothstep(3.0, 18.0, t);

    // The two nearest portals light this patch of wall, and their tubes reflect in the floor
    for (int j = 0; j < 2; j++) {
      float b = floor(hit.z / portalLen + 0.5) - 1.0 + float(j);
      float kind = portalKind(b);
      if (kind > 0.5) {
        float zF = (b + 0.5) * portalLen;
        float ahead = zF - ro.z;
        float reach = exp(-max(ahead, 0.0) * 0.045) * smoothstep(-0.6, 0.4, ahead);
        vec3 halo = kind > 1.5 ? CYAN_HALO : AMBER_HALO;
        float near = exp(-abs(hit.z - zF) * 1.2) * reach;
        col += halo * near * (0.05 + dotLight * 1.3) * cornerFade;

        if (!isWall && hit.y < 0.0 && zF > hit.z) {
          vec3 rr = vec3(rd.x, -rd.y, rd.z);
          float s2 = (zF - hit.z) / max(rr.z, 1e-3);
          vec2 p2 = hit.xy + rr.xy * s2;
          float blur = 0.015 + s2 * 0.09;
          float refl = exp(-abs(sdRound(p2, PORTAL_HALF, PORTAL_R)) / blur) * step(p2.y, halfH);
          col += (kind > 1.5 ? CYAN : AMBER) * refl * 0.2 * reach * smoothstep(0.1, 0.7, ahead);
        }
      }
    }
  }

  // True 3D projected dark  // True 3D projected dark stealth-steel portal frames (drawn back-to-front)
  // Neon: dark portals every third of a bay, every third of them is a lit one (drawn back-to-front)
  if (u_neon > 0.5) {
    float frameStep = portalLen / 3.0;
    float baseM = floor(ro.z / frameStep);
    for (int i = 0; i < 12; i++) {
      float m = baseM + 11.0 - float(i);
      float dz = (m + 0.5) * frameStep - ro.z;
      if (dz > 0.14 && rd.z > 0.001) {
        float s = dz / rd.z;
        float wallOcc = invSmooth(0.0, 0.36, max(0.0, s - tRaw));
        if (wallOcc > 0.002) {
          vec2 fp = (ro + rd * s).xy;
          float dEdge = abs(sdRound(fp, PORTAL_HALF, PORTAL_R));
          float pxW = s / (minRes * focal);
          float nearFade = smoothstep(0.16, 0.68, dz);
          float kind = abs(mod(m, 3.0) - 1.0) < 0.5 ? portalKind(floor(m / 3.0)) : 0.0;
          if (kind > 0.5) {
            // Lit neon tube: white-hot core, coloured tube, tight bloom, wide halo
            vec3 tube = kind > 1.5 ? CYAN : AMBER;
            vec3 core = kind > 1.5 ? CYAN_CORE : AMBER_CORE;
            vec3 halo = kind > 1.5 ? CYAN_HALO : AMBER_HALO;
            float fade = exp(-s * 0.045) * nearFade * wallOcc;
            float w = max(0.011, pxW * 0.75);
            float energy = min(1.0, 0.011 / w * 1.4); // a thin far tube keeps its light without shimmering
            float tubeMask = invSmooth(w - pxW, w + pxW, dEdge);
            float c = dEdge / max(0.005, pxW * 0.6);
            col = mix(col, tube, tubeMask * fade * (0.55 + 0.45 * energy));
            col += core * exp(-c * c) * fade * 0.9 * energy;
            col += tube * exp(-dEdge / max(0.035, pxW * 2.5)) * fade * 0.42;
            col += halo * exp(-dEdge / 0.2) * fade * 0.22;
          } else {
            // Dark portal: a thin teal-grey outline
            float w = max(0.006, pxW * 0.55);
            float line = invSmooth(w - pxW, w + pxW, dEdge);
            float fade = exp(-s * 0.07) * nearFade * wallOcc;
            col = mix(col, UNLIT, line * fade * 0.85);
            col += UNLIT * exp(-dEdge / max(0.03, pxW * 2.0)) * fade * 0.18;
          }
        }
      }
    }
  }

  float baseBay = floor(ro.z / portalLen);
  for (int i = 0; i < 6; i++) {
    float k = 5.0 - float(i);
    float zFrame = (baseBay + k + 0.5) * portalLen;
    float dz = zFrame - ro.z;

    if (u_neon < 0.5 && dz > 0.14 && rd.z > 0.001) {
      float s = dz / rd.z;
      float wallOcc = invSmooth(0.0, 0.36, max(0.0, s - tRaw));

      if (wallOcc > 0.002) {
        vec2 fp = (ro + rd * s).xy;

        // Sharp square architectural portal frame inset slightly from walls
        float rCorner = 0.008;
        vec2 fHalf = vec2(halfW - 0.035, halfH - 0.035) - rCorner;
        vec2 q = abs(fp) - fHalf;
        float sdBox = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rCorner;
        float dEdge = abs(sdBox);

        float pxWorld = s / (minRes * focal);

        // Sleek dark metallic pillar up close, ultra-fine hairline square afar
        float barHalf = max(0.022, pxWorld * 0.70);
        float barAA = pxWorld * 1.35;
        float solidMask = invSmooth(max(0.0, barHalf - barAA), barHalf + barAA, dEdge);

        // Subdued cylindrical specular highlight (pure multiplication, zero pow)
        float uBar = clamp(sdBox / max(barHalf, 1e-4), -1.0, 1.0);
        float dRidge = (uBar + 0.10) * 2.2;
        float specRidge = exp(-(dRidge * dRidge));
        float dCore = (uBar + 0.10) * 4.6;
        float fineHighlight = exp(-(dCore * dCore));

        float depthVis = exp(-s * 0.15);
        float nearFade = smoothstep(0.16, 0.68, dz);
        float vis = depthVis * nearFade * wallOcc;

        // Subdued dark gunmetal-cyan LED edge tone (gentle controlled sheen)
        vec3 metalBody = vec3(0.006, 0.012, 0.016);
        vec3 metalSheen = vec3(0.088, 0.175, 0.215);
        vec3 metalEdge = vec3(0.21, 0.36, 0.43);

        vec3 frameCol = metalBody
          + metalSheen * specRidge * vis * 0.92
          + metalEdge * fineHighlight * vis * 0.68;

        float farMix = smoothstep(3.0, 11.0, s);
        vec3 hairlineCol = vec3(0.115, 0.21, 0.26) * vis * 0.85;
        vec3 finalFrameCol = mix(frameCol, hairlineCol, farMix);

        float occludeAlpha = solidMask * nearFade * wallOcc * mix(0.96, 0.68, farMix);
        col = mix(col, finalFrameCol, occludeAlpha);

        // Subtle recessed dark-cyan LED atmospheric spill
        float glowWidth = max(0.058, pxWorld * 3.5);
        float frameGlow = exp(-dEdge / glowWidth) * vis;
        col += vec3(0.045, 0.118, 0.148) * frameGlow * (0.23 + speedBoost * 0.09);
      }
    }
  }

  // Crisp, delicate pinpoint LED light at the distant vanishing point
  float vpDist = length(uv);
  vec3 beacon = vec3(0.0);
  if (u_neon > 0.5) {
    beacon += vec3(0.86, 0.92, 0.93) * exp(-vpDist * 240.0) * 0.85; // cool white pinpoint
    beacon += vec3(0.18, 0.42, 0.45) * exp(-vpDist * 48.0) * 0.18;  // teal halo
    beacon += vec3(0.03, 0.09, 0.10) * exp(-vpDist * 9.0) * 0.12;   // teal mist
  } else {
    beacon += vec3(0.84, 0.93, 1.0) * exp(-vpDist * 240.0) * 0.78; // tiny distant pinpoint
    beacon += vec3(0.32, 0.54, 0.66) * exp(-vpDist * 52.0) * 0.15;  // tight soft LED halo
    beacon += vec3(0.06, 0.13, 0.19) * exp(-vpDist * 13.0) * 0.045; // faint depth mist
  }
  col += beacon * (1.0 + speedBoost * 0.12);

  // Outer vignette keeping corners deep pitch-black
  float vig = invSmooth(0.42, 1.55, length(uv));
  col *= mix(0.45, 1.0, vig);

  // End of the corridor: everything turns teal, the light in the middle swells to white
  if (u_neon > 0.5 && u_end > 0.0) {
    vec3 wash = TEAL_END * (0.55 + 0.45 * vig) + vec3(0.22, 0.38, 0.40) * dotLight * wallFade * 1.6 * cornerFade;
    col = mix(col, max(col, wash), smoothstep(0.0, 0.55, u_end));
    float r = mix(0.03, 0.42, u_end * u_end);
    col += vec3(0.95, 0.98, 0.98) * exp(-vpDist * vpDist / (r * r)) * smoothstep(0.0, 0.3, u_end);
    col = mix(col, vec3(0.92, 0.94, 0.93), smoothstep(0.75, 1.0, u_end));
  }

  // Static micro-dither (zero idle flicker) for smooth 8-bit dark gradients
  col += (hash21(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function WebGLTunnelCanvas({ introMode = false, light = 'frames', endRef }: WebGLTunnelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { depthRef } = useSpatial();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl', { antialias: false, alpha: false }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    // Graceful fallback if WebGL is disabled in headless/restricted browser
    if (!gl) {
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uDepth = gl.getUniformLocation(program, 'u_depth');
    const uSpeed = gl.getUniformLocation(program, 'u_speed');
    const uEnd = gl.getUniformLocation(program, 'u_end');
    gl.uniform1f(gl.getUniformLocation(program, 'u_neon'), light === 'neon' ? 1 : 0);

    // Cap shader DPR at 1.5 for butter-smooth 60-120fps even on Retina laptops,
    // and keep the per-frame pixel count under ~2560×1600 so 4K/5K panels stay smooth.
    const MAX_PIXELS = 2560 * 1600;
    let width = 1;
    let height = 1;
    let needsDraw = true;

    const resize = () => {
      const cssW = Math.max(1, window.innerWidth);
      const cssH = Math.max(1, window.innerHeight);
      const budget = Math.sqrt(MAX_PIXELS / (cssW * cssH));
      const dpr = Math.max(0.6, Math.min(window.devicePixelRatio || 1, 1.5, budget));
      width = Math.max(1, Math.floor(cssW * dpr));
      height = Math.max(1, Math.floor(cssH * dpr));
      needsDraw = true;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      gl.viewport(0, 0, width, height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let prevDepth = depthRef.current;
    let smoothVel = 0;
    let animId = 0;

    const lastDrawn = { depth: NaN, vel: NaN, end: NaN };

    const render = () => {
      animId = requestAnimationFrame(render);

      const curDepth = introMode ? 0 : depthRef.current;
      const rawVel = curDepth - prevDepth;
      prevDepth = curDepth;
      smoothVel += (rawVel * 14 - smoothVel) * 0.14;
      const end = endRef ? endRef.current : 0;

      // Standing still means a frozen picture: identical frames are never redrawn
      const settled =
        !needsDraw &&
        Math.abs(curDepth - lastDrawn.depth) < 1e-5 &&
        Math.abs(smoothVel - lastDrawn.vel) < 1e-5 &&
        Math.abs(end - lastDrawn.end) < 1e-5;
      if (settled) return;
      needsDraw = false;
      lastDrawn.depth = curDepth;
      lastDrawn.vel = smoothVel;
      lastDrawn.end = end;

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uDepth, curDepth);
      gl.uniform1f(uSpeed, smoothVel);
      gl.uniform1f(uEnd, end);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [depthRef, introMode, light, endRef]);

  return (
    <canvas
      ref={canvasRef}
      className="webgl-tunnel-canvas"
      aria-hidden="true"
    />
  );
}
