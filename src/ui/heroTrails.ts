// The way every hero walked this round, for the dashed line on the map. It is followed from one game state to the next by App, not by the
// map view: the map is off the screen during a battle, and the line has to be there again when the battle is over.

import { distance, parseKey, type HexKey } from '../engine/hex';
import type { GameState } from '../engine/types';

export interface HeroTrails {
  /** The game and the round the steps belong to. */
  round: string;
  /** The hexes each hero stood on, the one it began the round on first, with the number of actions played when it came there. */
  steps: Record<string, Array<{ hex: HexKey; at: number }>>;
}

/** The trails after `state` (the same object when nothing moved). Undone moves are taken off, a new round starts from where the heroes stand. */
export function followTrails(before: HeroTrails | null, state: GameState): HeroTrails {
  const round = `${state.players.map((p) => p.name).join()}:${Object.keys(state.tiles).length}:${state.round}`;
  const old = before?.round === round ? before : null;
  const steps: HeroTrails['steps'] = {};
  let changed = !old;
  for (const h of Object.values(state.heroes)) {
    const had = old?.steps[h.id] ?? [];
    if (!h.alive || h.entering) {
      if (had.length) changed = true;
      continue;
    }
    let way = had.filter((s) => s.at <= state.actionCount);
    if (way[way.length - 1]?.hex !== h.pos) way = [...way, { hex: h.pos, at: state.actionCount }];
    else if (way.length === had.length) way = had;
    if (way !== had) changed = true;
    steps[h.id] = way;
  }
  return changed || !old ? { round, steps } : old;
}

/** The hexes cut into walked stretches: a jump (a gate, a revival, a retreat to the base) leaves a gap, not a line across the map. */
export function stretches(hexes: HexKey[]): HexKey[][] {
  const out: HexKey[][] = [];
  hexes.forEach((k, i) => {
    if (i && distance(parseKey(hexes[i - 1]), parseKey(k)) === 1) out[out.length - 1].push(k);
    else out.push([k]);
  });
  return out.filter((s) => s.length > 1);
}

type P = { x: number; y: number };

/**
 * The line through the middles of the walked hexes, in SVG path words: rounded at the bends and kept a little to the right of the way, so a
 * walk there and back shows as two lines. It stops `short` before the last hex's middle, where the hero stands.
 */
export function trailPath(points: P[], side: number, short: number): { d: string; tip: P & { angle: number } } {
  const seg = points.slice(1).map((b, i) => {
    const a = points[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
    const cut = i === points.length - 2 ? 1 - Math.min(0.7, short / len) : 1;
    return { u, at: (t: number): P => ({ x: a.x + (b.x - a.x) * t * cut - u.y * side, y: a.y + (b.y - a.y) * t * cut + u.x * side }) };
  });
  const w = (p: P) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  let d = `M${w(seg[0].at(0))}`;
  seg.forEach((s, i) => {
    const next = seg[i + 1];
    if (!next) return void (d += ` L${w(s.at(1))}`);
    const end = s.at(1), start = next.at(0);
    d += ` L${w(s.at(0.72))} Q${w({ x: (end.x + start.x) / 2, y: (end.y + start.y) / 2 })} ${w(next.at(0.28))}`;
  });
  const last = seg[seg.length - 1];
  return { d, tip: { ...last.at(1), angle: (Math.atan2(last.u.y, last.u.x) * 180) / Math.PI } };
}

/** Marks set evenly along a path made by `trailPath` (its M, L and Q words): where each stands and which way it points. */
export function marksAlong(d: string, step: number): Array<P & { angle: number }> {
  const fine: P[] = [];
  for (const [, word, body] of d.matchAll(/([MLQ])([^MLQ]+)/g)) {
    const [p, q] = body.trim().split(' ').map((w) => { const [x, y] = w.split(',').map(Number); return { x, y }; });
    const from = fine[fine.length - 1];
    if (word === 'Q') for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; fine.push({ x: u * u * from.x + 2 * u * t * p.x + t * t * q.x, y: u * u * from.y + 2 * u * t * p.y + t * t * q.y }); }
    else fine.push(p);
  }
  const out: Array<P & { angle: number }> = [];
  let left = step / 2;
  for (let i = 1; i < fine.length; i++) {
    const a = fine[i - 1], b = fine[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    while (len > 0 && left <= len) {
      out.push({ x: a.x + ((b.x - a.x) * left) / len, y: a.y + ((b.y - a.y) * left) / len, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });
      left += step;
    }
    left -= len;
  }
  return out;
}
