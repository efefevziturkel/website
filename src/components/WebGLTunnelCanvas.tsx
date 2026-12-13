'use client';

import React, { useEffect, useRef } from 'react';
import { useSpatial } from '@/context/SpatialContext';

interface WebGLTunnelCanvasProps {
  /** When true, runs autonomous high-speed warp flight for the entry intro overlay */
  introMode?: boolean;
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
uniform float u_time;
uniform float u_depth;
uniform float u_speed;
uniform vec2 u_mouse;
uniform float u_intro;

// BLACK-HOLE CORRIDOR
// Pitch-black square tunnel, walls made of a fine grey dot grid that fades
// into the void, dotted orange portal frames between rooms, and a lensed
// singularity (dark core + photon ring) pulling everything to the centre.

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  float intro = step(0.5, u_intro);
  float speedBoost = clamp(abs(u_speed) * 3.0 + intro * 0.7, 0.0, 0.9);

  // Centre of the hole drifts slightly with the pointer (parallax)
  vec2 hole = -u_mouse * vec2(0.05, 0.035);
  vec2 p = uv - hole;
  float r = length(p);

  // Gravitational lensing: space twists harder the closer it is to the core
  float twist = 0.22 / (r * 5.0 + 0.35) * (1.0 + speedBoost * 1.6) + u_time * 0.015;
  float cs = cos(twist);
  float sn = sin(twist);
  vec2 lp = mat2(cs, -sn, sn, cs) * p;
  // Radial pull: pixels near the centre sample deeper space
  lp *= 1.0 + 0.006 / (r * r + 0.004);

  // Camera flies down the corridor (3 portals per room-to-room flight)
  float portalLen = 4.0;
  float camZ = u_depth * portalLen * 3.0 + u_time * mix(0.35, 11.0, intro);
  vec3 ro = vec3(0.0, 0.0, camZ);
  vec3 rd = normalize(vec3(lp, 0.95));

  // Analytic intersection with the square tunnel walls
  float halfW = 1.2;
  float halfH = 0.82;
  float sx = abs(rd.x) < 0.0001 ? 0.0001 : rd.x;
  float sy = abs(rd.y) < 0.0001 ? 0.0001 : rd.y;
  float tx = (sign(sx) * halfW) / sx;
  float ty = (sign(sy) * halfH) / sy;
  float t = min(tx, ty);
  vec3 hit = ro + rd * t;
  bool sideWall = tx < ty;

  // Fine dot grid on every wall, dots stretch into streaks while moving
  vec2 tile = sideWall ? vec2(hit.z * 4.2, hit.y * 10.0) : vec2(hit.z * 4.2, hit.x * 10.0);
  vec2 cell = floor(tile);
  vec2 gv = fract(tile) - 0.5;
  gv.x /= 1.0 + speedBoost * 5.0;
  float h = hash21(cell);
  float dotMask = smoothstep(0.17, 0.06, length(gv));
  // Far away the grid melts into an even haze (no aliasing)
  dotMask = mix(dotMask, 0.11, smoothstep(5.0, 13.0, t));

  float fade = exp(-t * 0.15);
  float twinkle = 0.55 + 0.45 * sin(u_time * 1.6 + h * 6.283);

  vec3 col = vec3(0.0);
  col += dotMask * vec3(0.62, 0.63, 0.68) * fade * twinkle * 0.5;

  // Dotted orange portal frames (rounded-square cross-sections of the tunnel)
  float zc = fract(hit.z / portalLen);
  float pd = min(zc, 1.0 - zc) * portalLen;
  float ring = exp(-pd * 9.0);
  vec3 orange = vec3(1.0, 0.43, 0.13);
  col += ring * dotMask * orange * (2.2 * fade + 0.12) * (0.8 + speedBoost);
  col += ring * orange * 0.07 * fade;

  // Accretion haze: faint warm swirl spiralling into the core
  float ang = atan(p.y, p.x);
  float spiral = 0.5 + 0.5 * sin(ang * 2.0 + 1.6 / (r + 0.05) - u_time * 0.9);
  col += orange * spiral * exp(-r * 9.0) * 0.035;
  col += vec3(0.75, 0.82, 1.0) * exp(-r * 4.0) * 0.02;

  // Singularity: photon ring + event horizon
  float horizon = 0.014;
  float photon = exp(-abs(r - horizon * 1.35) * 260.0);
  col += vec3(1.0, 0.92, 0.82) * photon * 0.5;
  col += vec3(1.0, 0.7, 0.45) * exp(-r * 40.0) * 0.1;
  col *= smoothstep(horizon * 0.85, horizon * 1.15, r);

  // Vignette keeps the edges deep black
  col *= smoothstep(1.35, 0.25, length(uv));

  gl_FragColor = vec4(col, 1.0);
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

export function WebGLTunnelCanvas({ introMode = false }: WebGLTunnelCanvasProps) {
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
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uDepth = gl.getUniformLocation(program, 'u_depth');
    const uSpeed = gl.getUniformLocation(program, 'u_speed');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uIntro = gl.getUniformLocation(program, 'u_intro');

    // Cap shader DPR at 1.5 for butter-smooth 60-120fps even on Retina laptops
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 1;
    let height = 1;

    const resize = () => {
      width = Math.max(1, Math.floor(window.innerWidth * dpr));
      height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      gl.viewport(0, 0, width, height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let targetMx = 0;
    let targetMy = 0;
    let smoothMx = 0;
    let smoothMy = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMy = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTs = performance.now();
    let prevDepth = depthRef.current;
    let smoothVel = 0;
    let animId = 0;

    const render = (now: number) => {
      animId = requestAnimationFrame(render);

      const elapsedSec = (now - startTs) * 0.001;
      const curDepth = introMode ? 0 : depthRef.current;
      const rawVel = curDepth - prevDepth;
      prevDepth = curDepth;
      smoothVel += (rawVel * 14 - smoothVel) * 0.14;

      smoothMx += (targetMx - smoothMx) * 0.06;
      smoothMy += (targetMy - smoothMy) * 0.06;

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, elapsedSec);
      gl.uniform1f(uDepth, curDepth);
      gl.uniform1f(uSpeed, smoothVel);
      gl.uniform2f(uMouse, smoothMx, smoothMy);
      gl.uniform1f(uIntro, introMode ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [depthRef, introMode]);

  return (
    <canvas
      ref={canvasRef}
      className="webgl-tunnel-canvas"
      aria-hidden="true"
    />
  );
}
