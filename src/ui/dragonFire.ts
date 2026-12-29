// The breath of a dragon: a jet of fire filmed by the local video model (scripts/animacje/ogien.py), stretched from the mouth to the target, with the light on the ground
// and the sparks drawn in code. Everything follows from the clock, so the same moment always gives the same picture and nothing has to be remembered between the frames.

import { asset } from './common';

/** The flame burns from this far into the attack clip until that far (the clip is 0–1). */
export const FLAME_FROM = 0.2;
export const FLAME_TO = 0.64;

/** A number 0–1 that looks random and depends only on n. */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Smooth noise 0–1 on a plane. */
function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const s = (v: number) => v * v * (3 - 2 * v);
  const fx = s(x - ix), fy = s(y - iy);
  const at = (a: number, b: number) => rnd(a * 57 + b * 131);
  return (at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) + (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy;
}

/** The sheet made by scripts/animacje/ogien.py: the jet lights up, burns, goes out; it leaves the mouth at ROOT of the frame's width, half way down. */
const SHEET = { url: 'efekty/ogien_smoka.webp', w: 400, h: 325, cols: 6, light: 8, burn: 16, out: 6 };
const ROOT = 0.065;
const LIGHT_MS = 300;
const OUT_MS = 330;

let sheet: HTMLImageElement | undefined;

/** Starts loading the sheet, so that the first breath of a battle has it. */
export function loadFire(): void {
  if (sheet || typeof Image === 'undefined') return;
  sheet = new Image();
  sheet.src = asset(SHEET.url);
}

/** Which frame burns `ms` milliseconds after the start of a jet that lasts `lasts` ms (with a fraction between two frames), or null after its end. */
export function fireFrame(ms: number, lasts: number): number | null {
  if (ms < 0 || ms >= lasts + OUT_MS) return null;
  if (ms < LIGHT_MS) return (ms / LIGHT_MS) * SHEET.light;
  if (ms < lasts) return SHEET.light + ((ms - LIGHT_MS) / Math.max(1, lasts - LIGHT_MS)) * SHEET.burn;
  return SHEET.light + SHEET.burn + ((ms - lasts) / OUT_MS) * SHEET.out;
}

/** One round of light. */
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  if (r <= 0 || alpha <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${alpha})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

const SPARK_EVERY = 34;
const SPARK_LIFE = 780;
/** The shortest stream, as a share of the dragon's frame. */
const REACH = 0.52;

/**
 * The stream `ms` milliseconds into an attack clip of `length` ms, from the mouth (mx, my) to the target (tx, ty); `size` is the drawn width of the dragon's frame
 * and `dir` the way it faces (1 right, -1 left). A target on the next field is closer than a stream needs to look like one: the fire then goes on through it.
 */
export function drawFire(ctx: CanvasRenderingContext2D, ms: number, length: number, mx: number, my: number, tx: number, ty: number, size: number, dir: number) {
  const from = length * FLAME_FROM;
  const to = length * FLAME_TO;
  if (ms < from || ms > to + SPARK_LIFE) return;
  loadFire();
  const dx = dir * Math.max(size * REACH, dir * (tx - mx) * 1.05);
  const dy = Math.max(-0.45, Math.min(0.45, (ty - my) / Math.max(size * 0.4, Math.abs(tx - mx)))) * Math.abs(dx);
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist, uy = dy / dist;
  const angle = Math.atan2(dy, dx);
  /** A short stream has smaller and fainter tongues, or they would melt into one ball of light. */
  const near = Math.min(1, 0.45 + (0.55 * dist) / (size * 1.6));
  const wide = Math.min(size * 0.2, dist * 0.24 + size * 0.05);
  const on = Math.min(1, (ms - from) / 90) * Math.max(0, Math.min(1, (to + 160 - ms) / 200));
  ctx.save();
  // The light of the fire on the ground and on the target.
  ctx.globalCompositeOperation = 'lighter';
  const flicker = 0.85 + 0.15 * noise(ms / 45, 3);
  glow(ctx, mx + dx * 0.55, my + dy * 0.55, dist * 0.55, '255,110,20', 0.13 * on * flicker);
  glow(ctx, mx + dx, my + dy, size * 0.36 * near, '255,120,30', 0.3 * on * flicker * Math.min(1, Math.max(0, (ms - from - 180) / 160)));

  const at = fireFrame(ms - from, to - from);
  if (at !== null && sheet?.complete && sheet.naturalWidth) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(dir > 0 ? angle : angle - Math.PI);
    ctx.scale(dir, 1);
    // The target is reached a little before the end of the picture, where the flames already thin out.
    const w = dist / (0.86 - ROOT);
    const h = Math.min((w * SHEET.h) / SHEET.w, size * 0.8);
    const i = Math.floor(at);
    const last = SHEET.light + SHEET.burn + SHEET.out - 1;
    const put = (f: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(sheet!, (f % SHEET.cols) * SHEET.w, Math.floor(f / SHEET.cols) * SHEET.h, SHEET.w, SHEET.h, -ROOT * w, -h / 2, w, h);
    };
    put(i, 1);
    // Two frames melt together only in the steady jet: while it lights up they differ too much.
    if (i >= SHEET.light && i < last) put(i + 1, at - i);
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = Math.max(0, Math.ceil((ms - from - SPARK_LIFE) / SPARK_EVERY)); i <= Math.min((ms - from) / SPARK_EVERY, (to - from) / SPARK_EVERY); i++) {
    const age = (ms - from - i * SPARK_EVERY) / SPARK_LIFE;
    const a = rnd(i + 900), b = rnd(i + 901.3);
    const along = (1 - (1 - age) ** 2) * dist * (0.6 + 0.65 * b);
    const off = (a - 0.5) * wide * 3.2 * age;
    const x = mx + ux * along - uy * off + Math.sin(ms / 70 + i) * 1.5;
    const y = my + uy * along + ux * off - age * age * size * 0.16;
    ctx.globalAlpha = (1 - age) * 0.95;
    ctx.fillStyle = age < 0.4 ? '#fff1b0' : '#ff9a3c';
    const s = size * 0.0065 * (0.7 + b);
    ctx.fillRect(x - s, y - s, s * 2, s * 2);
  }
  ctx.globalAlpha = 1;
  glow(ctx, mx, my, size * 0.06, '255,214,120', 0.6 * on * flicker);
  ctx.restore();
}
