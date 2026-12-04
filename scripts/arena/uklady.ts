// Semi-random obstacle layouts of the digital arenas (backlog 114). Every arena keeps its own obstacle pictures (WIDE_OBSTACLES) and gets
// LAYOUTS layouts of them (the hand-made one among them when it meets the rules), found by a seeded search under rules:
//   - the obstacles stay in columns 3-9: the start columns, the columns next to them (a large unit's head, a Taktyk's extra column) stay free;
//   - pieces keep their shape (one cell, a pair in a row, a pair on a slant) and do not touch each other;
//   - every free cell is reachable (no closed pocket, the way between the halves is open) and no column is walled off (5+ free cells each);
//   - the sides are even: obstacle cells per half differ by at most 1, the mean walk from each start column to the other differs by at most 0.35,
//     and the share of blocked shots from each start column into the other half differs by at most 4 points;
//   - the layouts of one arena differ (at most half of the cells shared with any other);
//   - the hand-made layout is one of them only when it meets these rules too.
// Usage: npx tsx scripts/arena/uklady.ts [--write]   (prints the measures; --write rewrites src/engine/arenaVariants.ts)
import { writeFileSync } from 'node:fs';
import { WIDE_COLUMNS, WIDE_OBSTACLES, WIDE_ROWS, wideCell, type ArenaId } from '../../src/engine/arenaLayout';
import { distance, line, neighborKeys, parseKey, key, type HexKey } from '../../src/engine/hex';

const LAYOUTS = 9;
const COLS = [3, 4, 5, 6, 7, 8, 9];
type Cell = [number, number];

const ALL: HexKey[] = [];
for (let r = 0; r < WIDE_ROWS; r++) for (let c = 0; c < WIDE_COLUMNS; c++) ALL.push(wideCell(c, r));
const START = { left: Array.from({ length: WIDE_ROWS }, (_, r) => wideCell(1, r)), right: Array.from({ length: WIDE_ROWS }, (_, r) => wideCell(11, r)) };
const colOf = (k: HexKey) => { const h = parseKey(k); return h.q + (h.r - (h.r & 1)) / 2; };

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Distances from a set of cells over the free cells. */
function walk(from: HexKey[], blocked: Set<HexKey>): Map<HexKey, number> {
  const d = new Map<HexKey, number>();
  const queue = from.filter((k) => !blocked.has(k));
  for (const k of queue) d.set(k, 0);
  for (let i = 0; i < queue.length; i++) {
    for (const n of neighborKeys(queue[i])) {
      if (d.has(n) || blocked.has(n) || !ALL.includes(n)) continue;
      d.set(n, d.get(queue[i])! + 1);
      queue.push(n);
    }
  }
  return d;
}

/** The shots from one start column to the cells of the other half that an obstacle stops (share). */
function blockedShots(from: HexKey[], toCols: number[], blocked: Set<HexKey>): number {
  const targets = ALL.filter((k) => toCols.includes(colOf(k)) && !blocked.has(k));
  let stopped = 0;
  let all = 0;
  for (const a of from) for (const b of targets) {
    all++;
    const between = line(parseKey(a), parseKey(b)).slice(1, -1).map(key);
    if (between.some((k) => blocked.has(k))) stopped++;
  }
  return stopped / all;
}

export interface Measure { ok: boolean; halves: [number, number]; walk: [number, number]; shots: [number, number] }

export function measure(cells: HexKey[]): Measure {
  const blocked = new Set(cells);
  const reach = walk([ALL.find((k) => !blocked.has(k))!], blocked);
  const connected = reach.size === ALL.length - blocked.size;
  const columnsOpen = Array.from({ length: WIDE_COLUMNS }, (_, c) => ALL.filter((k) => colOf(k) === c && !blocked.has(k)).length).every((n) => n >= 5);
  const halves: [number, number] = [cells.filter((k) => colOf(k) < 6).length, cells.filter((k) => colOf(k) > 6).length];
  const meanTo = (from: HexKey[], to: HexKey[]) => { const d = walk(from, blocked); return to.reduce((s, k) => s + (d.get(k) ?? 99), 0) / to.length; };
  const w: [number, number] = [meanTo(START.left, START.right), meanTo(START.right, START.left)];
  // The mean walk from each start column to the middle line (who reaches the centre first).
  const mid = ALL.filter((k) => colOf(k) === 6 && !blocked.has(k));
  const toMid: [number, number] = [meanTo(mid, START.left), meanTo(mid, START.right)];
  const shots: [number, number] = [blockedShots(START.left, [7, 8, 9, 10, 11], blocked), blockedShots(START.right, [1, 2, 3, 4, 5], blocked)];
  const ok = connected && columnsOpen && Math.abs(halves[0] - halves[1]) <= 1 && Math.abs(toMid[0] - toMid[1]) <= 0.35 && Math.abs(shots[0] - shots[1]) <= 0.04;
  return { ok, halves, walk: [Math.round(w[0] * 100) / 100, Math.round(toMid[0] * 100 - toMid[1] * 100) / 100], shots: [Math.round(shots[0] * 100), Math.round(shots[1] * 100)] };
}

/** One random placement of the arena's pieces (each keeps its shape), or null when the pieces do not fit apart. */
function place(arena: ArenaId, rnd: () => number): Cell[][] | null {
  const taken = new Set<HexKey>();
  const near = new Set<HexKey>();
  const out: Cell[][] = [];
  for (const g of WIDE_OBSTACLES[arena]) {
    const shape = g.cells.length === 1 ? 'one' : g.cells[0][1] === g.cells[1][1] ? 'row' : 'slant';
    let done = false;
    for (let attempt = 0; attempt < 60 && !done; attempt++) {
      const c = COLS[Math.floor(rnd() * COLS.length)];
      const r = Math.floor(rnd() * WIDE_ROWS);
      let cells: Cell[];
      if (shape === 'one') cells = [[c, r]];
      else if (shape === 'row') cells = [[c, r], [c + 1, r]];
      // A slant: the cell below that touches (odd rows are shifted right by half a cell).
      else cells = [[c, r], [rnd() < 0.5 ? c : (r & 1 ? c + 1 : c - 1), r + 1]];
      if (cells.some(([cc, rr]) => !COLS.includes(cc) || rr < 0 || rr >= WIDE_ROWS)) continue;
      const keys = cells.map(([cc, rr]) => wideCell(cc, rr));
      if (cells.length === 2 && distance(parseKey(keys[0]), parseKey(keys[1])) !== 1) continue;
      if (keys.some((k) => taken.has(k) || near.has(k))) continue;
      for (const k of keys) { taken.add(k); near.add(k); for (const n of neighborKeys(k)) near.add(n); }
      out.push(cells);
      done = true;
    }
    if (!done) return null;
  }
  return out;
}

export function layoutsOf(arena: ArenaId): Cell[][][] {
  const base = WIDE_OBSTACLES[arena].map((g) => g.cells.map(([c, r]) => [c, r] as Cell));
  // The hand-made layout stays one of them when it meets the same rules (some favour one side's shots: those are left out).
  const cellsOf = (l: Cell[][]) => new Set(l.flat().map(([c, r]) => wideCell(c, r)));
  // One fixed seed per arena, so the search gives the same layouts every run.
  const layouts: Cell[][][] = measure([...cellsOf(base)]).ok ? [base] : [];
  const rnd = mulberry([...arena].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261));
  for (let tries = 0; layouts.length < LAYOUTS && tries < 200000; tries++) {
    const l = place(arena, rnd);
    if (!l) continue;
    const cells = cellsOf(l);
    if (!measure([...cells]).ok) continue;
    if (layouts.some((o) => [...cellsOf(o)].filter((k) => cells.has(k)).length > cells.size / 2)) continue;
    layouts.push(l);
  }
  if (layouts.length < LAYOUTS) throw new Error(`${arena}: only ${layouts.length} layouts`);
  return layouts;
}

if (process.argv[1]?.endsWith('uklady.ts')) {
  const arenas = Object.keys(WIDE_OBSTACLES) as ArenaId[];
  const all: Record<string, Cell[][][]> = {};
  for (const arena of arenas) {
    all[arena] = layoutsOf(arena);
    all[arena].forEach((l, i) => {
      const m = measure(l.flat().map(([c, r]) => wideCell(c, r)));
      console.log(arena.padEnd(7), i, m.ok ? 'ok ' : 'OFF', 'halves', m.halves.join('/'), 'walk', m.walk[0], 'centre diff', m.walk[1], 'blocked shots %', m.shots.join('/'));
    });
  }
  if (process.argv.includes('--write')) {
    const body = arenas.map((a) => `  ${a}: [\n${all[a].map((l) => `    ${JSON.stringify(l)},`).join('\n')}\n  ],`).join('\n');
    writeFileSync(
      'src/engine/arenaVariants.ts',
      `// Generated by scripts/arena/uklady.ts --write (backlog 114): the obstacle layouts of each digital arena (the hand-made one of WIDE_OBSTACLES first, where it meets the rules).\n// A battle takes one of them by its seed (arenaLayout.ts, wideLayoutIndex).\n` +
        `// One entry per layout: the cells [col, row] of each obstacle piece, in the order of WIDE_OBSTACLES[arena] (the piece keeps its picture).\n` +
        `// Rules (reachable cells, even sides, free start columns) in the script; tests/arenaVariants.test.ts checks them again. Do not edit by hand: run the script.\n\n` +
        `export const WIDE_OBSTACLE_LAYOUTS: Record<string, Array<Array<Array<[number, number]>>>> = {\n${body}\n};\n`,
    );
    console.log('written src/engine/arenaVariants.ts');
  }
}
