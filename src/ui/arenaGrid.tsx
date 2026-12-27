// The grid of the digital arena and the marks on it (backlog 126): the lines between the hexes, the reach of the active unit, the enemies it can hit
// and the blocked cells. A lit area is drawn as one shape with a single border, not hex by hex.
// Four looks are here for the author to choose from (?siatka=1..4 in the development build); without it the old look stays.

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

export type GridLook = 1 | 2 | 3 | 4;

/** ?siatka=1..4 (development build only); two digits mix the lines of one look with the colours of another (32: lines 3, colours 2). */
export function gridLook(): { lines: GridLook; marks: GridLook } | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null;
  const m = /^([1-4])([1-4])?$/.exec(new URLSearchParams(window.location.search).get('siatka') ?? '');
  return m ? { lines: Number(m[1]) as GridLook, marks: Number(m[2] ?? m[1]) as GridLook } : null;
}

/** The lines between the cells. */
export const GridLines = memo(function GridLines({ outlines, look }: { outlines: Map<HexKey, string>; look: GridLook }) {
  const mesh = meshOf(outlines);
  const at = (i: number) => mesh.corners[i];
  const all = mesh.edges.map(([a, b]) => `M${at(a).x},${at(a).y}L${at(b).x},${at(b).y}`).join('');
  if (look === 1) {
    // The map's tiles: a thin double line with a golden stud at every joint.
    return (
      <g fill="none">
        <path d={all} stroke="rgba(16,10,4,0.5)" strokeWidth="3.4" />
        <path d={all} stroke="rgba(226,190,112,0.5)" strokeWidth="2" />
        <path d={all} stroke="rgba(30,20,8,0.75)" strokeWidth="0.8" />
        {mesh.corners.map((c, i) => <path key={i} d={`M${c.x} ${c.y - 2.7}l2.7 2.7l-2.7 2.7l-2.7 -2.7z`} fill="#E3BE6E" stroke="rgba(30,18,4,0.85)" strokeWidth="0.8" />)}
      </g>
    );
  }
  if (look === 2) {
    // Only the joints: three short arms that thin out, the middles of the edges stay open.
    const arms = mesh.edges.flatMap(([a, b]) => [[a, b], [b, a]]).map(([a, b]) => {
      const p = at(a), q = at(b);
      return `M${p.x},${p.y}L${(p.x + (q.x - p.x) * 0.27).toFixed(1)},${(p.y + (q.y - p.y) * 0.27).toFixed(1)}`;
    }).join('');
    return (
      <g fill="none" strokeLinecap="round">
        <path d={arms} stroke="rgba(10,8,4,0.55)" strokeWidth="3.6" />
        <path d={arms} stroke="rgba(244,230,192,0.72)" strokeWidth="1.5" />
      </g>
    );
  }
  if (look === 3) {
    // Cut into the ground: a dark groove with light on its lower lip.
    return (
      <g fill="none" strokeLinecap="round">
        <path d={all} transform="translate(0.9 1.3)" stroke="rgba(255,240,206,0.34)" strokeWidth="1.5" />
        <path d={all} stroke="rgba(8,5,2,0.62)" strokeWidth="2.1" />
      </g>
    );
  }
  // Almost none: the ground shows, the lines come out only inside a lit area.
  return <path d={all} fill="none" stroke="rgba(250,238,208,0.13)" strokeWidth="1.2" />;
});

interface Tone {
  fill: string;
  glow: string;
  edge: string;
  under: string;
}
const TONES: Record<GridLook, { reach: Tone; foe: Tone; leap: Tone }> = {
  1: {
    reach: { fill: 'rgba(255,222,140,0.17)', glow: '#FFD978', edge: '#FFE7A8', under: 'rgba(54,32,4,0.8)' },
    foe: { fill: 'rgba(190,30,20,0.24)', glow: '#E0452E', edge: '#FF9A7A', under: 'rgba(60,6,2,0.85)' },
    leap: { fill: 'rgba(186,130,255,0.22)', glow: '#B98AFF', edge: '#DCC2FF', under: 'rgba(34,10,64,0.8)' },
  },
  2: {
    reach: { fill: 'rgba(104,214,206,0.17)', glow: '#5FE0D2', edge: '#C4FFF4', under: 'rgba(2,40,42,0.75)' },
    foe: { fill: 'rgba(226,70,40,0.2)', glow: '#FF6A3C', edge: '#FFC09A', under: 'rgba(64,10,2,0.8)' },
    leap: { fill: 'rgba(186,130,255,0.22)', glow: '#B98AFF', edge: '#DCC2FF', under: 'rgba(34,10,64,0.8)' },
  },
  3: {
    reach: { fill: 'rgba(255,248,226,0.2)', glow: '#FFF4D2', edge: '#FFFBEF', under: 'rgba(24,16,6,0.7)' },
    foe: { fill: 'rgba(150,16,12,0.3)', glow: '#C22A1C', edge: '#E8604A', under: 'rgba(40,2,0,0.85)' },
    leap: { fill: 'rgba(186,130,255,0.22)', glow: '#B98AFF', edge: '#DCC2FF', under: 'rgba(34,10,64,0.8)' },
  },
  4: {
    reach: { fill: 'rgba(120,190,90,0.2)', glow: '#9EDB6A', edge: '#DDF7B0', under: 'rgba(14,36,4,0.8)' },
    foe: { fill: 'rgba(200,40,26,0.22)', glow: '#EE4B32', edge: '#FFB098', under: 'rgba(56,6,2,0.85)' },
    leap: { fill: 'rgba(186,130,255,0.22)', glow: '#B98AFF', edge: '#DCC2FF', under: 'rgba(34,10,64,0.8)' },
  },
};

/** A lit area: a light fill, a glow inside its border and one line round the whole. */
export const Area = memo(function Area({ outlines, cells, look, tone, id }: { outlines: Map<HexKey, string>; cells: HexKey[]; look: GridLook; tone: 'reach' | 'foe' | 'leap'; id: string }) {
  if (!cells.length) return null;
  const d = borderPath(meshOf(outlines), cells);
  const t = TONES[look][tone];
  const inner = cells.map((k) => `M${outlines.get(k)!.replace(/ /g, 'L')}Z`).join('');
  return (
    <g pointerEvents="none" data-area={id} className="arena-area">
      <clipPath id={`area-${id}`}><path d={d} clipRule="evenodd" /></clipPath>
      <path d={d} fill={t.fill} fillRule="evenodd" />
      <g clipPath={`url(#area-${id})`} fill="none" stroke={t.glow} strokeLinejoin="round">
        {tone !== 'foe' && <path d={inner} strokeWidth={look === 4 ? 1.4 : 1} opacity={look === 4 ? 0.5 : 0.28} />}
        <path d={d} strokeWidth="26" opacity="0.09" />
        <path d={d} strokeWidth="17" opacity="0.12" />
        <path d={d} strokeWidth="9" opacity="0.18" />
      </g>
      <path d={d} fill="none" stroke={t.under} strokeWidth="4.4" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={t.edge} strokeWidth="1.9" strokeLinejoin="round" />
      {look === 3 && <path d={d} className="area-march" fill="none" stroke={t.glow} strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />}
    </g>
  );
});

/** A blocked cell: the ground under the obstacle darkens towards its edge; no frame of its own, so it does not look like something to click. */
export const Blocked = memo(function Blocked({ outlines, cells, look }: { outlines: Map<HexKey, string>; cells: HexKey[]; look: GridLook }) {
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
      <path d={d} fill="none" stroke="rgba(14,9,3,0.8)" strokeWidth={look === 4 ? 2 : 3} strokeLinejoin="round" />
      {look === 1 && <path d={d} fill="none" stroke="rgba(150,122,70,0.7)" strokeWidth="1.1" strokeLinejoin="round" />}
    </g>
  );
});
