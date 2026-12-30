// The grid of the digital arena and the marks on it (backlog 126): the lines between the hexes, the reach of the active unit, the enemies it can hit
// and the blocked cells. A lit area is drawn as one shape with a single border, not hex by hex.
// Only the digital arena is drawn this way; the board one keeps its printed grid.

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
function borderPath(mesh: GridMesh, area: Iterable<HexKey>, round = 6): string {
  return borderOf(mesh, area).map((loop) => {
    const p = loop.map((i) => mesh.corners[i]);
    const toward = (a: P, b: P) => { const l = Math.hypot(b.x - a.x, b.y - a.y); return `${(a.x + ((b.x - a.x) * round) / l).toFixed(1)},${(a.y + ((b.y - a.y) * round) / l).toFixed(1)}`; };
    return p.map((c, i) => {
      const before = p[(i + p.length - 1) % p.length], after = p[(i + 1) % p.length];
      return `${i ? 'L' : 'M'}${toward(c, before)} Q${c.x},${c.y} ${toward(c, after)}`;
    }).join(' ') + ' Z';
  }).join(' ');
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
  /** The colour that soaks from the border into the ground; on a bright ground (snow, sand) it has to be darker to be seen. */
  glow: string;
  glowBright: string;
  edge: string;
  under: string;
}
export type AreaTone = 'reach' | 'foe' | 'deploy' | 'spell';
const TONES: Record<AreaTone, Tone> = {
  // Steel blue: where the unit can go.
  reach: { fill: 'rgba(74,104,148,0.18)', glow: '#6D8DBB', glowBright: '#2F5388', edge: 'rgba(160,180,208,0.62)', under: 'rgba(8,18,40,0.5)' },
  // Rust: whom it can hit.
  foe: { fill: 'rgba(150,68,36,0.24)', glow: '#C05A2E', glowBright: '#8E3410', edge: 'rgba(214,148,112,0.7)', under: 'rgba(56,18,4,0.55)' },
  // Bronze under a pale gold line (plain gold is lost on the sand): where the units are set up, and other picked cells.
  deploy: { fill: 'rgba(112,68,20,0.28)', glow: '#A8742A', glowBright: '#75430A', edge: 'rgba(226,202,148,0.75)', under: 'rgba(44,24,2,0.85)' },
  // Violet: spells and the leap that can be made once a battle.
  spell: { fill: 'rgba(146,114,186,0.17)', glow: '#A583CF', glowBright: '#5E3594', edge: 'rgba(184,164,208,0.66)', under: 'rgba(34,14,58,0.5)' },
};
/** Arenas with a bright ground: marks on them need darker colours. */
export const BRIGHT = new Set(['frost', 'sands', 'tides', 'herds']);

/** A lit area: a light fill, a narrow glow along its border and one muted line round the whole. A wide inner glow makes the area look like a
 *  cushion, and a bright line shouts over the units (the author, 27.12): keep both quiet. */
export const Area = memo(function Area({ outlines, cells, arena, tone, id, strong, line }: { outlines: Map<HexKey, string>; cells: HexKey[]; arena: string; tone: AreaTone; id: string; strong?: boolean; /** Only the border, over another area. */ line?: boolean }) {
  if (!cells.length) return null;
  const d = borderPath(meshOf(outlines), cells);
  const t = TONES[tone];
  const inner = cells.map((k) => `M${outlines.get(k)!.replace(/ /g, 'L')}Z`).join('');
  return (
    <g pointerEvents="none" data-area={id} className="arena-area">
      <clipPath id={`area-${id}`}><path d={d} clipRule="evenodd" /></clipPath>
      {!line && <path d={d} fill={t.fill} fillRule="evenodd" />}
      {strong && <path d={d} fill={t.fill} fillRule="evenodd" />}
      {!line && <g fill="none" stroke={BRIGHT.has(arena) ? t.glowBright : t.glow} strokeLinejoin="round">
        <path d={d} strokeWidth="8" opacity="0.1" />
        <g clipPath={`url(#area-${id})`}>
          {cells.length > 2 && <path d={inner} strokeWidth="1" opacity="0.28" />}
          <path d={d} strokeWidth="16" opacity="0.08" />
          <path d={d} strokeWidth="9" opacity="0.12" />
        </g>
      </g>}
      <path d={d} fill="none" stroke={t.under} strokeWidth="3" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={t.edge} strokeWidth={line ? 2.4 : strong ? 2 : 1.4} strokeLinejoin="round" />
    </g>
  );
});

/** The hexes under the active unit: a golden light that swells and fades with the glow round the unit (styles.css, .arena-active). */
export const ActiveCells = memo(function ActiveCells({ outlines, cells, arena }: { outlines: Map<HexKey, string>; cells: HexKey[]; arena: string }) {
  if (!cells.length) return null;
  const bright = BRIGHT.has(arena);
  const d = borderPath(meshOf(outlines), cells);
  return (
    <g pointerEvents="none" data-area="active" className="arena-active">
      <clipPath id="area-active"><path d={d} clipRule="evenodd" /></clipPath>
      <path d={d} fill={bright ? 'rgba(255,240,96,0.5)' : 'rgba(255,206,84,0.2)'} fillRule="evenodd" />
      <g fill="none" stroke={bright ? '#8A4200' : '#FFD25E'} strokeLinejoin="round">
        <path d={d} strokeWidth="12" opacity={bright ? 0.24 : 0.16} />
        <path d={d} strokeWidth="6" opacity={bright ? 0.34 : 0.22} />
      </g>
      <g fill="none" stroke={bright ? '#FFF07A' : '#FFD25E'} strokeLinejoin="round">
        <g clipPath="url(#area-active)">
          <path d={d} strokeWidth="26" opacity="0.16" />
          <path d={d} strokeWidth="13" opacity="0.24" />
        </g>
      </g>
    </g>
  );
});

/** A blocked cell: the ground under the obstacle darkens towards its edge; no frame of its own, so it does not look like something to click. */
export const Blocked = memo(function Blocked({ outlines, cells }: { outlines: Map<HexKey, string>; cells: HexKey[] }) {
  if (!cells.length) return null;
  const d = borderPath(meshOf(outlines), cells, 6);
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
