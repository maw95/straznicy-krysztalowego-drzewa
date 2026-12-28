// The breath of a dragon, drawn in code: a widening cone of ragged tongues of flame (white-hot at the mouth, then yellow, orange and dark red), sparks and smoke, which
// billows over the target. Everything follows from the clock, so the same moment always gives the same picture and nothing has to be remembered between the frames.

/** The flame burns from this far into the attack clip until that far (the clip is 0–1). */
export const FLAME_FROM = 0.2;
export const FLAME_TO = 0.64;

const SIZE = 96;
const SHAPES = 5;
/** Colours of a tongue from its birth to its end: the heart and the edge. */
const HEAT: ReadonlyArray<[string, string]> = [
  ['255,252,226', '255,206,96'],
  ['255,226,120', '255,140,26'],
  ['255,164,44', '226,74,10'],
  ['222,84,14', '136,26,6'],
];
const SMOKE: [string, string] = ['58,44,40', '36,28,28'];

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

let puffs: HTMLCanvasElement[][] | null | undefined;

/** Ragged puffs painted once: a row of shapes for every heat, the last row is smoke. Null where a canvas cannot be drawn on. */
function paint(): HTMLCanvasElement[][] | null {
  const rows = [...HEAT, SMOKE].map(([heart, edge], row) => {
    const a = heart.split(',').map(Number), b = edge.split(',').map(Number);
    return Array.from({ length: SHAPES }, (_, k) => {
      const c = document.createElement('canvas');
      c.width = c.height = SIZE;
      const g = c.getContext('2d');
      if (!g?.createImageData) return null;
      const im = g.createImageData(SIZE, SIZE);
      for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        const u = (x / SIZE) * 2 - 1, v = (y / SIZE) * 2 - 1;
        const seed = k * 17 + row * 5;
        // Stretched along the stream (x), so that the wisps point where the fire goes.
        const n = 0.55 * noise(u * 2.2 + seed, v * 4.5 + seed) + 0.3 * noise(u * 5 + seed, v * 10) + 0.15 * noise(u * 11, v * 20 + seed);
        const body = 1 - Math.hypot(u, v * 1.15);
        const f = Math.max(0, Math.min(1, (body * 1.25 + n - 0.64) * 1.55)) * Math.min(1, Math.max(0, body * 4));
        const h = Math.max(0, Math.min(1, f * 1.5 - 0.45));
        const i = (y * SIZE + x) * 4;
        for (let j = 0; j < 3; j++) im.data[i + j] = b[j] + (a[j] - b[j]) * h;
        im.data[i + 3] = 255 * f;
      }
      g.putImageData(im, 0, 0);
      return c;
    });
  });
  return rows.some((r) => r.some((c) => !c)) ? null : (rows as HTMLCanvasElement[][]);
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

/** Milliseconds between two tongues, and how long one lives. */
const EVERY = 6;
const LIFE = 620;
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
  if (ms < from || ms > to + Math.max(LIFE, SPARK_LIFE)) return;
  if (puffs === undefined) puffs = paint();
  if (!puffs) return;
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

  const first = Math.max(0, Math.ceil((ms - from - LIFE) / EVERY));
  const last = Math.min(Math.floor((ms - from) / EVERY), Math.floor((to - from) / EVERY));
  // Smoke first (behind), then the flames from the oldest to the youngest: the white heart by the mouth stays on top.
  for (const smoke of [true, false]) {
    for (let i = first; i <= last; i++) {
      if (smoke && i % 6) continue;
      const age = (ms - from - i * EVERY) / LIFE;
      if (age < 0 || age >= 1 || (smoke && age < 0.55)) continue;
      const a = rnd(i), b = rnd(i + 0.37), c = rnd(i + 0.71);
      // Shot out fast, slowed down by the air; the ones that reach the target spread to the sides and rise.
      const way = (1 - (1 - age) ** 1.8) * (0.92 + 0.3 * b);
      const past = Math.max(0, way - 0.88);
      const side = (a - 0.5) * 2;
      const curl = (noise(i * 0.31, ms / 170) - 0.5) * wide * 0.7 * age;
      const off = side * wide * (0.08 + 0.92 * Math.min(1, way) ** 1.25) + curl + side * past * size * 0.55 * near;
      const along = Math.min(way, 0.88 + past * 0.55) * dist;
      const x = mx + ux * along - uy * off;
      const y = my + uy * along + ux * off - (age * age * 0.07 + past * 0.3 * near + (smoke ? (age - 0.5) * 0.3 : 0)) * size;
      const r = size * (0.036 + 0.1 * Math.min(1, way) ** 0.8 + past * 0.14 * near) * near * (0.75 + 0.5 * c) * (smoke ? 1.35 : 1);
      const heat = Math.min(HEAT.length - 1, Math.floor((age * 0.95 + Math.abs(side) * 0.22 + c * 0.14) * HEAT.length));
      ctx.globalCompositeOperation = smoke ? 'source-over' : heat < 2 ? 'lighter' : 'source-over';
      ctx.globalAlpha = smoke ? 0.34 * Math.sin(((age - 0.55) / 0.45) * Math.PI) : Math.min(1, age * 14) * (1 - age ** 3) * (heat < 2 ? 0.55 * near ** 1.5 : 0.58);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + (b - 0.5) * (0.5 + 2.4 * past + (smoke ? 3 : 0)));
      ctx.drawImage(puffs[smoke ? HEAT.length : heat][i % SHAPES], -r * 1.45, -r, r * 2.9, r * 2);
      ctx.restore();
    }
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
