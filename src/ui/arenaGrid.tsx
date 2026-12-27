// The grid of the digital arena and the marks on it (backlog 126): the lines between the hexes, the reach of the active unit, the enemies it can hit
// and the blocked cells. A lit area is drawn as one shape with a single border, not hex by hex.
// The lines are chosen (cut into the ground, 27.12); four sets of colours wait for the author (?siatka=a..d in the development build). Without it the old look stays.

import { memo } from 'react';
import type { HexKey } from '../engine/hex';

type P = { x: number; y: number };
const read = (points: string): P[] => points.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return { x, y }; });

export interface GridMesh {
  corners: P[];
  /** The corners of every cell, in order round it. */
  cells: Map<HexKey, number[]>;
  edges: Array<[number, number]>;
}

const meshes = new WeakMap<Map<HexKey, string>, GridMesh>();

/** Corners and edges shared by neighbouring cells, worked out once for a board (outlines are rounded, so close corners are one). */
export function meshOf(outlines: Map<HexKey, string>): GridMesh {
  const known = meshes.get(outlines);
  if (known) return known;
  const corners: P[] = [];
  const cells = new Map<HexKey, number[]>();
  const edges = new Map<string, [number, number]>();
  for (const [k, points] of outlines) {
    const ids = read(points).map((p) => {
      const i = corners.findIndex((c) => Math.hypot(c.x - p.x, c.y - p.y) < 2);
      return i >= 0 ? i : corners.push(p) - 1;
    });
    cells.set(k, ids);
    ids.forEach((a, i) => {
      const b = ids[(i + 1) % ids.length];
      edges.set(a < b ? `${a}-${b}` : `${b}-${a}`, [a, b]);
    });
  }
  const mesh = { corners, cells, edges: [...edges.values()] };
  meshes.set(outlines, mesh);
  return mesh;
}

/** The border of an area of cells, as closed loops of corners (holes are loops of their own). */
export function borderOf(mesh: GridMesh, area: Iterable<HexKey>): number[][] {
  const out = new Map<string, [number, number]>();
  for (const k of area) {
    const ids = mesh.cells.get(k);
    if (!ids) continue;
    ids.forEach((a, i) => {
      const b = ids[(i + 1) % ids.length];
      // An edge walked both ways lies between two cells of the area.
      if (!out.delete(`${b}-${a}`)) out.set(`${a}-${b}`, [a, b]);
    });
  }
  const next = new Map<number, number[]>();
  for (const [a, b] of out.values()) next.set(a, [...(next.get(a) ?? []), b]);
  const loops: number[][] = [];
  for (const start of next.keys()) {
    while (next.get(start)?.length) {
      const loop = [start];
      for (let at = next.get(start)!.pop()!; at !== start; at = next.get(at)!.pop()!) loop.push(at);
      loops.push(loop);
    }
  }
  return loops;
}

/** The border as a path, its corners a little rounded. */
function borderPath(mesh: GridMesh, area: Iterable<HexKey>, round = 7): string {
  return borderOf(mesh, area).map((loop) => {
    const p = loop.map((i) => mesh.corners[i]);
    const toward = (a: P, b: P) => { const l = Math.hypot(b.x - a.x, b.y - a.y); return `${(a.x + ((b.x - a.x) * round) / l).toFixed(1)},${(a.y + ((b.y - a.y) * round) / l).toFixed(1)}`; };
    return p.map((c, i) => {
      const before = p[(i + p.length - 1) % p.length], after = p[(i + 1) % p.length];
      return `${i ? 'L' : 'M'}${toward(c, before)} Q${c.x},${c.y} ${toward(c, after)}`;
    }).join(' ') + ' Z';
  }).join(' ');
}

export type GridTones = 'a' | 'b' | 'c' | 'd';

/** ?siatka=a..d (development build only): the new grid with one of the sets of colours. */
export function gridTones(): GridTones | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search).get('siatka');
  return q && /^[a-d]$/.test(q) ? (q as GridTones) : null;
}

/** The lines between the cells, cut into the ground: a dark groove with light on its lower lip. */
export const GridLines = memo(function GridLines({ outlines }: { outlines: Map<HexKey, string> }) {
  const mesh = meshOf(outlines);
  const at = (i: number) => mesh.corners[i];
  const all = mesh.edges.map(([a, b]) => `M${at(a).x},${at(a).y}L${at(b).x},${at(b).y}`).join('');
  return (
    <g fill="none" strokeLinecap="round">
      <path d={all} transform="translate(0.9 1.3)" stroke="rgba(255,240,206,0.34)" strokeWidth="1.5" />
      <path d={all} stroke="rgba(8,5,2,0.62)" strokeWidth="2.1" />
    </g>
  );
});

interface Tone {
  fill: string;
  glow: string;
  edge: string;
  under: string;
}
const LEAP: Tone = { fill: 'rgba(150,112,196,0.2)', glow: '#A583CF', edge: '#D3BFEA', under: 'rgba(34,14,58,0.7)' };
const WINE: Tone = { fill: 'rgba(122,22,30,0.28)', glow: '#9C2A34', edge: '#D98A84', under: 'rgba(44,4,8,0.8)' };
const RUST: Tone = { fill: 'rgba(160,66,30,0.26)', glow: '#B8552C', edge: '#EDB48E', under: 'rgba(56,18,4,0.8)' };
// Bronze under a pale gold line: plain gold is lost on the sand.
const OLD_GOLD: Tone = { fill: 'rgba(128,80,22,0.26)', glow: '#A8742A', edge: '#F0D9A0', under: 'rgba(44,24,2,0.85)' };
const TONES: Record<GridTones, { reach: Tone; foe: Tone; deploy: Tone; leap: Tone }> = {
  // The turquoise again, only paler and more see-through.
  a: { reach: { fill: 'rgba(120,180,176,0.12)', glow: '#7FB5B0', edge: '#C3DEDA', under: 'rgba(8,34,36,0.6)' }, foe: WINE, deploy: OLD_GOLD, leap: LEAP },
  b: { reach: { fill: 'rgba(134,158,108,0.2)', glow: '#93AB76', edge: '#D3DFBC', under: 'rgba(22,34,10,0.7)' }, foe: RUST, deploy: OLD_GOLD, leap: LEAP },
  c: { reach: { fill: 'rgba(74,104,148,0.22)', glow: '#6D8DBB', edge: '#BFD0E8', under: 'rgba(8,18,40,0.7)' }, foe: WINE, deploy: OLD_GOLD, leap: LEAP },
  // Ivory with a dark rim; the units are set up in the same colour, as it says the same: "here you may stand".
  d: { reach: { fill: 'rgba(240,226,190,0.17)', glow: '#E6D6AC', edge: '#F6ECD0', under: 'rgba(40,26,10,0.8)' }, foe: WINE, deploy: { fill: 'rgba(240,226,190,0.17)', glow: '#E6D6AC', edge: '#F6ECD0', under: 'rgba(40,26,10,0.8)' }, leap: LEAP },
};

/** A lit area: a light fill, a glow inside its border and one line round the whole. */
export const Area = memo(function Area({ outlines, cells, look, tone, id, strong }: { outlines: Map<HexKey, string>; cells: HexKey[]; look: GridTones; tone: 'reach' | 'foe' | 'deploy' | 'leap'; id: string; strong?: boolean }) {
  if (!cells.length) return null;
  const d = borderPath(meshOf(outlines), cells);
  const t = TONES[look][tone];
  const inner = cells.map((k) => `M${outlines.get(k)!.replace(/ /g, 'L')}Z`).join('');
  return (
    <g pointerEvents="none" data-area={id} className="arena-area">
      <clipPath id={`area-${id}`}><path d={d} clipRule="evenodd" /></clipPath>
      <path d={d} fill={t.fill} fillRule="evenodd" />
      {strong && <path d={d} fill={t.fill} fillRule="evenodd" />}
      <g clipPath={`url(#area-${id})`} fill="none" stroke={t.glow} strokeLinejoin="round">
        {tone !== 'foe' && <path d={inner} strokeWidth="1" opacity="0.28" />}
        <path d={d} strokeWidth="26" opacity="0.09" />
        <path d={d} strokeWidth="17" opacity="0.12" />
        <path d={d} strokeWidth="9" opacity="0.18" />
      </g>
      <path d={d} fill="none" stroke={t.under} strokeWidth="3.6" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={t.edge} strokeWidth={strong ? 2.4 : 1.5} strokeLinejoin="round" />
    </g>
  );
});

/** A blocked cell: the ground under the obstacle darkens towards its edge; no frame of its own, so it does not look like something to click. */
export const Blocked = memo(function Blocked({ outlines, cells }: { outlines: Map<HexKey, string>; cells: HexKey[] }) {
  if (!cells.length) return null;
  const d = borderPath(meshOf(outlines), cells, 5);
  return (
    <g pointerEvents="none">
      <clipPath id="area-blocked"><path d={d} clipRule="evenodd" /></clipPath>
      <path d={d} fill="rgba(10,7,3,0.26)" fillRule="evenodd" />
      <g clipPath="url(#area-blocked)" fill="none" stroke="#0A0703" strokeLinejoin="round">
        <path d={d} strokeWidth="20" opacity="0.16" />
        <path d={d} strokeWidth="10" opacity="0.24" />
      </g>
      <path d={d} fill="none" stroke="rgba(14,9,3,0.8)" strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
});
