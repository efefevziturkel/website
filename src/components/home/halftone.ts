/**
 * Halftone renderer shared by every dark/light transition on the home page.
 * One hidden WebGL context draws them all and the result is copied to plain 2D canvases,
 * so the page never runs into the browser's WebGL context limit.
 */

export type RGB = readonly [number, number, number];

export const PAPER: RGB = [250 / 255, 250 / 255, 247 / 255]; // #FAFAF7
export const NIGHT: RGB = [6 / 255, 10 / 255, 8 / 255]; // #060A08

export interface HalftoneFrame {
  /** 'edge': fill grows upward from the bottom. 'opening': fill grows outward from the centre. */
  shape: 'edge' | 'opening';
  fill: RGB;
  /** 0..1 */
  progress: number;
  time: number;
  motion: boolean;
  /** Shifts the wave so that no two edges look the same */
  seed: number;
}

const MAX_PIXELS = 2560 * 1600;

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_size;     // css px
uniform float u_scale;   // device px per css px
uniform float u_pitch;
uniform float u_opening; // 1 = opening, 0 = edge
uniform float u_p;
uniform float u_time;
uniform float u_motion;
uniform float u_seed;
uniform vec3 u_fill;

const vec3 ORANGE = vec3(1.0, 0.353, 0.122);  // #FF5A1F
const vec3 NEON_RED = vec3(1.0, 0.18, 0.29);  // #FF2E4A
const vec3 PORTAL_CYAN = vec3(0.50, 0.87, 0.91);  // the corridor's lit portals
const vec3 PORTAL_AMBER = vec3(0.92, 0.63, 0.40);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 31.32);
  return fract((q.x + q.y) * q.z);
}

float disc(float d, float r, float aa) {
  return 1.0 - smoothstep(r - aa, r + aa, d);
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, u_size.y * u_scale - gl_FragCoord.y) / u_scale;
  float aa = 0.75 / u_scale;

  // Opening: the grid is centred, so the light grows symmetrically
  vec2 origin = u_opening * u_size * 0.5;
  vec2 cell = floor((css - origin) / u_pitch);
  vec2 centre = (cell + 0.5) * u_pitch + origin;
  float d = length(css - centre);
  float rnd = hash(cell + u_seed);

  float v;          // 0 = untouched, 1 = fully filled
  float glow = 0.0;
  if (u_opening > 0.5) {
    vec2 q = abs(centre - origin);
    float dist = mix(max(q.x, q.y), length(q), 0.35);
    vec2 h = u_size * 0.5;
    float far = mix(max(h.x, h.y), length(h), 0.35);
    float last = (far + 66.0) / (1.0 - 0.37);
    float front = mix(-12.0, last, pow(u_p, 2.4));
    float band = 60.0 + 0.35 * max(front, 0.0);
    v = (front - dist) / band;
    vec2 qp = abs(css - origin);
    float outside = max(mix(max(qp.x, qp.y), length(qp), 0.35) - front, 0.0);
    glow = exp(-outside / (30.0 + 0.45 * max(front, 0.0))) * 0.42 * smoothstep(0.0, 0.25, u_p);
  } else {
    float u = centre.x / u_size.x;
    float k = centre.y / u_size.y;
    float wave = 0.066 * sin(u * 7.4 + u_seed * 2.1 + u_p * 3.0)
               + 0.030 * sin(u * 19.0 + u_seed * 5.3 - u_p * 4.0);
    v = (k - mix(0.5, 0.2, u_p) - wave) / 0.34;
  }
  v = clamp(v + (rnd - 0.5) * 0.09 * step(0.0, v), 0.0, 1.0);

  vec4 c = vec4(vec3(1.0, 0.97, 0.94) * glow, glow);

  if (v >= 0.97) {
    // Same faint dot grid as the sections, so the page continues without a seam
    float light = step(0.5, u_fill.g);
    vec3 grid = mix(vec3(0.933, 0.941, 0.925), vec3(0.051, 0.063, 0.071), light);
    c = vec4(mix(u_fill, grid, disc(d, 0.9, aa) * 0.08), 1.0);
  } else if (v > 0.015) {
    float a;
    vec3 tone;
    if (v < 0.24 && hash(cell.yx + u_seed + 5.0) > 0.66) {
      // Sparks along the front: LEDs lighting up just before the surface arrives
      float h = hash(cell + vec2(3.0, 17.0));
      float pulse = max(0.0, sin(u_time * (2.2 + h * 3.0) + h * 37.0));
      float fl = mix(0.95, 0.72 + 0.28 * pulse * pulse, u_motion);
      tone = hash(cell + vec2(13.0, 1.0)) > 0.55 ? NEON_RED : ORANGE;
      tone = mix(tone, hash(cell + vec2(7.0, 29.0)) > 0.4 ? PORTAL_CYAN : PORTAL_AMBER, u_opening);
      float halo = 0.5 * exp(-d * d / (u_pitch * u_pitch * 0.2));
      a = max(disc(d, u_pitch * (0.29 + 0.16 * sqrt(v)), aa), halo) * fl;
    } else {
      tone = u_fill;
      a = disc(d, u_pitch * 0.74 * sqrt(v), aa);
    }
    c = vec4(tone * a, a) + c * (1.0 - a);
  }
  gl_FragColor = c;
}
`;

interface Renderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
}

let renderer: Renderer | null | undefined;

function createRenderer(): Renderer | null {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const u: Renderer['u'] = {};
  for (const name of ['size', 'scale', 'pitch', 'opening', 'p', 'time', 'motion', 'seed', 'fill']) {
    u[name] = gl.getUniformLocation(program, `u_${name}`);
  }
  canvas.addEventListener('webglcontextlost', () => {
    renderer = undefined; // rebuilt on the next frame
  });
  return { canvas, gl, u };
}

/** Same breakpoints as --tsl-pitch in home.css */
const gridPitch = () => (window.innerWidth < 520 ? 7 : window.innerWidth > 2400 ? 12 : 8);

export function drawHalftone(target: HTMLCanvasElement, frame: HalftoneFrame): void {
  const ctx = target.getContext('2d');
  if (!ctx) return;

  const cssW = Math.max(1, target.clientWidth);
  const cssH = Math.max(1, target.clientHeight);
  const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (cssW * cssH)));
  const w = Math.max(1, Math.round(cssW * scale));
  const h = Math.max(1, Math.round(cssH * scale));
  if (target.width !== w || target.height !== h) {
    target.width = w;
    target.height = h;
  }

  if (renderer === undefined) renderer = createRenderer();
  ctx.clearRect(0, 0, w, h);

  if (!renderer) {
    // No WebGL: plain fade in the same colours
    const rgb = frame.fill.map((c) => Math.round(c * 255)).join(' ');
    if (frame.shape === 'opening') {
      ctx.fillStyle = `rgb(${rgb} / ${frame.progress})`;
    } else {
      const fade = ctx.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0.2, `rgb(${rgb} / 0)`);
      fade.addColorStop(0.95, `rgb(${rgb} / 1)`);
      ctx.fillStyle = fade;
    }
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const { canvas, gl, u } = renderer;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  gl.viewport(0, 0, w, h);
  gl.uniform2f(u.size, w / scale, h / scale);
  gl.uniform1f(u.scale, scale);
  gl.uniform1f(u.pitch, gridPitch());
  gl.uniform1f(u.opening, frame.shape === 'opening' ? 1 : 0);
  gl.uniform1f(u.p, frame.progress);
  gl.uniform1f(u.time, frame.time % 1000);
  gl.uniform1f(u.motion, frame.motion ? 1 : 0);
  gl.uniform1f(u.seed, frame.seed);
  gl.uniform3f(u.fill, ...frame.fill);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.drawImage(canvas, 0, 0);
}
