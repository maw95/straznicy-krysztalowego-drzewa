// The map as a cartographer's drawing in ink and watercolour on parchment, with a legend of what is on it. Two uses:
// - before a scenario (`known="scouts"`) it is what the scouts tell: the shape of the land, both bases, the goal, the rivers with their crossings and the longer
//   ridges, without a grid and paler towards the enemy. A game starts in the fog of war, so single rocks and the terrain are left for the player to find;
// - on the player's own maps (`known="all"`) everything the author drew is there, with the hexes.

import { memo, useId, type CSSProperties, type ReactNode } from 'react';
import { THING_OF, type CustomMap, type MapThing } from '../engine/customMaps';
import type { FactionId } from '../engine/data';
import type { ObjectiveId } from '../engine/types';
import { asset } from './common';
import { cellCentre, HEX_R, mapBox, ThingMark } from './MapPicture';
import { THINGS } from './mapTools';

type Cell = { row: number; col: number; ch: string; x: number; y: number };
type Growth = 'tree' | 'fir' | 'dead' | 'grass' | 'hill' | 'dune';

/** The wash of a faction's land and what grows on it. */
const LAND: Record<FactionId, { wash: string; grows: Growth }> = {
  dawn: { wash: '#8fae5a', grows: 'tree' },
  horde: { wash: '#c4794a', grows: 'dead' },
  herds: { wash: '#cfa650', grows: 'grass' },
  undead: { wash: '#9c978a', grows: 'dead' },
  clans: { wash: '#aaa292', grows: 'hill' },
  free: { wash: '#b3a45c', grows: 'tree' },
  frost: { wash: '#c3d6df', grows: 'fir' },
  sands: { wash: '#e8c266', grows: 'dune' },
  swarm: { wash: '#8f9a45', grows: 'tree' },
  tides: { wash: '#7fb59c', grows: 'grass' },
};
const BLUE = '#4f9fe0';
const RED = '#d8452f';
const INK = '#3b2410';
type BaseMark = 'D' | 'H' | '3' | '4';
const BASE_LIST: readonly BaseMark[] = ['D', 'H', '3', '4'];
const RINGS: Record<BaseMark, string> = { D: BLUE, H: RED, 3: '#4c9a55', 4: '#8a5cc0' };
const BASE_NAMES: Record<BaseMark, string> = { D: 'pierwsza baza i jej ziemie', H: 'druga baza i jej ziemie', 3: 'trzecia baza i jej ziemie', 4: 'czwarta baza i jej ziemie' };

/** Maps whose barrier with gates in it is rock or a wall, as their descriptions say; everywhere else a barrier with crossings is water. */
export const ROCKY = new Set([
  'pierscien-gor', 'oblezony-gaj', 'mur-cierni', 'krater-iskry', 'kampania-wielka-wedrowka-4', 'kampania-ostatnia-kuznia-2', 'kampania-skradzione-serce-2',
  'kampania-skradzione-serce-4', 'kampania-zagadka-bez-odpowiedzi-3', 'kampania-szept-grzybni-3', 'kampania-dlug-poslancow-2',
]);

const around = (row: number, col: number): Array<[number, number]> => {
  const o = row % 2;
  return [[row, col + 1], [row + 1, col + o], [row + 1, col - 1 + o], [row, col - 1], [row - 1, col - 1 + o], [row - 1, col + o]];
};
const at = (row: number, col: number) => `${row},${col}`;
const hexAt = (x: number, y: number, k: number) =>
  [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return `${(x + HEX_R * k * Math.cos(a)).toFixed(1)},${(y + HEX_R * k * Math.sin(a)).toFixed(1)}`; }).join(' ');
/** A number from 0 to 1 that is always the same for a hex: the drawing does not change between renders. */
const chance = (row: number, col: number, n: number) => { const v = Math.sin(row * 127.1 + col * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

/** What of the map is drawn: the hexes of water, of the crossings and of the rock. */
export function surveyed(map: Pick<CustomMap, 'rows'> & { id?: string }, known: 'scouts' | 'all') {
  const { rows } = map;
  const cells: Cell[] = rows.flatMap((line, row) => [...line].flatMap((ch, col) => { const [x, y] = cellCentre(row, col); return ch === ' ' ? [] : [{ row, col, ch, x, y }]; }));
  const on = (row: number, col: number, kinds: string) => { const ch = rows[row]?.[col]; return ch !== undefined && ch !== ' ' && kinds.includes(ch); };
  const water = new Set<string>();
  const crossings = new Set<string>();
  const rock = new Set<string>();
  if (known === 'all') {
    for (const c of cells) {
      if (c.ch === '~') water.add(at(c.row, c.col));
      if (c.ch === '#') rock.add(at(c.row, c.col));
      if (c.ch === '=') { crossings.add(at(c.row, c.col)); if (around(c.row, c.col).some(([r, k]) => on(r, k, '~'))) water.add(at(c.row, c.col)); }
    }
    return { cells, water, crossings, rock };
  }
  const seen = new Set<string>();
  for (const first of cells) {
    if (!'#=~'.includes(first.ch) || seen.has(at(first.row, first.col))) continue;
    const group: Array<[number, number]> = [];
    const queue: Array<[number, number]> = [[first.row, first.col]];
    seen.add(at(first.row, first.col));
    for (let here = queue.pop(); here; here = queue.pop()) {
      group.push(here);
      for (const [r, k] of around(...here)) if (on(r, k, '#=~') && !seen.has(at(r, k))) { seen.add(at(r, k)); queue.push([r, k]); }
    }
    const gates = group.filter(([r, k]) => rows[r][k] === '=');
    const wet = group.some(([r, k]) => rows[r][k] === '~') || (gates.length > 0 && !ROCKY.has(map.id ?? ''));
    if (wet) {
      for (const [r, k] of group) water.add(at(r, k));
      for (const [r, k] of gates) crossings.add(at(r, k));
    } else if (group.length > 1) {
      // A single rock stays a surprise.
      for (const [r, k] of group) if (rows[r][k] !== '=') rock.add(at(r, k));
    }
  }
  return { cells, water, crossings, rock };
}

function Peak({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-30 20 L-4 -30 L8 -10 L15 -20 L34 20 Z" fill="#cdb489" strokeWidth={3.4} />
      <path d="M-4 -30 L2 -8 L-3 0 L5 20 L34 20 L15 -20 L8 -10 Z" fill="#7b5c3a" stroke="none" opacity={0.75} />
      <path d="M-4 -30 L-12 -14 L-6 -17 L-3 -11 L3 -17 Z" fill="#f7efd9" strokeWidth={1.6} />
      <path d="M12 -2 l6 14 M20 -2 l6 13" strokeWidth={2} fill="none" />
    </g>
  );
}

const Bridge = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} stroke={INK} strokeWidth={3} strokeLinecap="round">
    <path d="M-34 10 Q0 -20 34 10 L34 22 Q0 -6 -34 22 Z" fill="#b98a4e" />
    <path d="M-22 1 v12 M-11 -4 v12 M0 -6 v12 M11 -4 v12 M22 1 v12" strokeWidth={2} fill="none" />
  </g>
);

const GROWTH: Record<Growth, ReactNode> = {
  tree: <g fill="#7f9449"><path d="M0 9 V15" /><path d="M-10 9 Q-11 -13 0 -17 Q11 -13 10 9 Z" /></g>,
  fir: <g fill="#7d9a94"><path d="M0 10 V16" /><path d="M-10 10 L0 -20 L10 10 Z M-6 -1 H6" /></g>,
  dead: <path fill="none" d="M0 15 V-6 M0 4 L-9 -7 M0 -1 L8 -11 M0 -6 L-3 -16" />,
  grass: <path fill="none" d="M-11 10 q3 -13 5 0 q3 -17 6 0 q3 -12 6 0" />,
  hill: <path fill="#c5b797" d="M-19 11 Q-8 -14 3 5 Q9 -7 19 11 Z" />,
  dune: <path fill="none" d="M-20 8 Q-6 -10 6 6 M-4 12 Q9 -4 20 10" />,
};

function Medal({ x = 0, y = 0, r, ring, icon, clip }: { x?: number; y?: number; r: number; ring: string; icon?: string; clip?: string }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <circle r={r + 4} cy={r * 0.09} fill="rgba(30, 14, 2, 0.45)" />
      <circle r={r} fill="#1e1509" />
      {icon?.startsWith('cards/crests/') ? <image href={asset(icon)} x={-r * 0.74} y={-r * 0.74} width={r * 1.48} height={r * 1.48} /> : icon ? <image href={asset(icon)} x={-r} y={-r} width={2 * r} height={2 * r} preserveAspectRatio="xMidYMid slice" clipPath={clip && `url(#${clip})`} /> : <text className="scout-ask" y={r * 0.42} fontSize={r * 1.25}>?</text>}
      <circle r={r - 1} fill="none" stroke={ring} strokeWidth={r * 0.13} />
      <circle r={r + 3} fill="none" stroke="#2a1606" strokeWidth={2} />
    </g>
  );
}

/** What stands in the middle of the map in a goal: the Tree only where it matters, the monster and the Artifact as a question mark. */
const MIDDLE: Partial<Record<ObjectiveId, { name: string; icon?: string }>> = {
  crystals: { name: 'Kryształowe Drzewo', icon: 'tiles/tree_1.jpg' },
  control: { name: 'środkowy punkt kontrolny', icon: 'ikony/mapa/kontrola_none.webp' },
  boss: { name: 'legowisko potwora' },
  artifact: { name: 'tu leży Artefakt' },
};

export interface ScoutMapProps {
  map: Pick<CustomMap, 'name' | 'rows' | 'things'> & { id?: string };
  objective: ObjectiveId;
  known?: 'scouts' | 'all';
  /** A scenario of a campaign: whose land it is, and which base is the player's. */
  sides?: { mine: FactionId; enemy: FactionId; mineIs: 'D' | 'H' };
  /** The bare drawing without the sheet and the legend (a small picture on a list). */
  bare?: boolean;
  width?: number;
}

export const ScoutMap = memo(function ScoutMap({ map, objective, known = 'scouts', sides, bare = false, width = 380 }: ScoutMapProps) {
  const id = `scout${useId().replace(/\W/g, '')}`;
  const { cells, water, crossings, rock } = surveyed(map, known);
  const all = known === 'all';
  const cols = Math.max(...map.rows.map((r) => r.length), 1);
  const [w, h] = mapBox(cols, map.rows.length);
  const pad = 62;
  const box = { x: -pad, y: -pad * 0.6, width: w + 2 * pad, height: h + 1.2 * pad };
  const middle = cells.find((c) => c.ch === 'T');
  const home = (ch: string) => cells.find((c) => c.ch === ch);
  const homes: Record<BaseMark, Cell | undefined> = { D: home('D'), H: home('H'), 3: home('3'), 4: home('4') };
  const land = {
    D: LAND[sides ? (sides.mineIs === 'D' ? sides.mine : sides.enemy) : 'dawn'],
    H: LAND[sides ? (sides.mineIs === 'H' ? sides.mine : sides.enemy) : 'horde'],
    3: LAND.tides,
    4: LAND.herds,
  };
  const far = (c: Cell, to?: Cell) => (to ? Math.hypot(c.x - to.x, c.y - to.y) : Infinity);
  const sideOf = (c: Cell): BaseMark => BASE_LIST.reduce((best, k) => (far(c, homes[k]) < far(c, homes[best]) ? k : best), 'D');
  const bases = BASE_LIST.filter((k) => homes[k]).map((k) => {
    const mine = sides?.mineIs === k;
    return {
      k,
      ring: sides ? (mine ? BLUE : RED) : RINGS[k],
      icon: sides ? `cards/crests/${mine ? sides.mine : sides.enemy}.png` : 'ikony/mapa/osada_neutral.webp',
      name: sides ? (mine ? 'twoja baza i ziemie' : 'baza i ziemie wroga') : BASE_NAMES[k],
    };
  });
  const things = all ? cells.flatMap((c) => { const kind = THING_OF[map.things?.[c.row]?.[c.col] ?? '.']; return kind ? [{ c, kind }] : []; }) : [];
  const goal = things.some((t) => t.kind === 'centre') ? undefined : MIDDLE[objective];

  // The water: a stroke between neighbours, filled where three of them meet (a lake), and led out over the upper and the lower edge.
  const wet = cells.filter((c) => water.has(at(c.row, c.col)));
  const flow = wet.flatMap((c) => {
    const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const round = around(c.row, c.col);
    const near = round.slice(0, 3).filter(([r, k]) => water.has(at(r, k))).map(([r, k]) => cellCentre(r, k));
    const lake = [0, 1].filter((i) => [i, i + 1].every((j) => water.has(at(...round[j])))).map((i) => `M${p(c.x, c.y)} L${p(...cellCentre(...round[i]))} L${p(...cellCentre(...round[i + 1]))} Z`);
    const edge = c.row === 0 ? -1 : c.row === map.rows.length - 1 ? 1 : 0;
    return [
      `M${p(c.x - 5, c.y)} h10`,
      ...near.map(([x, y]) => `M${p(c.x, c.y)} Q${p((c.x + x) / 2 + 12, (c.y + y) / 2)} ${p(x, y)}`),
      ...lake,
      ...(edge ? [`M${p(c.x, c.y)} L${p(c.x + 14 * edge, c.y + edge * HEX_R * 1.1)}`] : []),
    ];
  }).join(' ');

  const blob = (k: number, fill: string | ((c: Cell) => string)) => cells.map((c) => <polygon key={at(c.row, c.col)} points={hexAt(c.x, c.y, k)} fill={typeof fill === 'string' ? fill : fill(c)} />);
  const from = homes[sides?.mineIs ?? 'D'];
  const to = homes[sides?.mineIs === 'H' ? 'D' : 'H'];
  const free = (c: Cell) => !'DHT34'.includes(c.ch) && !water.has(at(c.row, c.col)) && !rock.has(at(c.row, c.col)) && !crossings.has(at(c.row, c.col)) && !things.some((t) => t.c === c);

  const drawing = (
    <svg viewBox={`${box.x} ${box.y} ${box.width.toFixed(0)} ${box.height.toFixed(0)}`} className="scout-drawing" style={{ maxWidth: width }} role="img" aria-label={`Mapa: ${map.name}`} data-scenario-map={map.id ?? ''}>
      <defs>
        <filter id={`${id}w`} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed={cols} /><feDisplacementMap in="SourceGraphic" scale={all ? 16 : 34} /></filter>
        <filter id={`${id}b`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="18" /></filter>
        <filter id={`${id}g`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed={cols + 7} /><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .27  0 0 0 0 .1  1.9 0 0 0 -.72" /></filter>
        <filter id={`${id}f`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="3" seed={cols + 3} /><feColorMatrix values="0 0 0 0 .9  0 0 0 0 .82  0 0 0 0 .62  0 2.4 0 0 -.25" /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" {...box}><g filter={`url(#${id}w)`}>{blob(1.05, '#fff')}</g></mask>
        <clipPath id={`${id}c`} clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5" /></clipPath>
        {from && to && !all && (
          <>
            <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
              {(sides ? [[0, 0], [0.35, 0.1], [0.7, 0.75], [1, 0.95]] : [[0, 0.6], [0.35, 0.12], [0.65, 0.12], [1, 0.6]]).map(([o, a]) => <stop key={o} offset={o} stopColor="#fff" stopOpacity={a} />)}
            </linearGradient>
            <mask id={`${id}k`} maskUnits="userSpaceOnUse" {...box}><rect {...box} fill={`url(#${id}l)`} /></mask>
          </>
        )}
      </defs>
      <g filter={`url(#${id}w)`}><g opacity={0.45}>{blob(1.3, '#7fa3a0')}</g>{blob(1.13, INK)}{blob(1.06, '#e6d2a0')}</g>
      <g mask={`url(#${id}m)`}>
        <g filter={`url(#${id}b)`} opacity={0.68}>{blob(1.1, (c) => land[sideOf(c)].wash)}</g>
        {all && cells.map((c) => <polygon key={at(c.row, c.col)} points={hexAt(c.x, c.y, 0.985)} fill="none" stroke="#5a3a18" strokeWidth={2.5} strokeDasharray="3 7" opacity={0.6} />)}
        {flow && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path d={flow} fill="#24485c" stroke="#24485c" strokeWidth={42} />
            <path d={flow} fill="#6fb0c8" stroke="#6fb0c8" strokeWidth={34} />
            <path d={flow} fill="#8cc3d5" stroke="#8cc3d5" strokeWidth={12} />
          </g>
        )}
        <rect {...box} filter={`url(#${id}g)`} style={{ mixBlendMode: 'multiply' }} />
      </g>
      {cells.map((c) => {
        const key = at(c.row, c.col);
        const n = (i: number) => chance(c.row, c.col, i);
        if (crossings.has(key)) return <Bridge key={key} x={c.x} y={c.y - 6} s={1.5} />;
        if (rock.has(key)) return <g key={key}><Peak x={c.x - 14} y={c.y + 2} s={1.3} /><Peak x={c.x + 20} y={c.y + 16} s={0.95} /></g>;
        if (all && c.ch === ';' && free(c)) return <g key={key} transform={`translate(${c.x} ${c.y}) scale(1.7)`} stroke={INK} strokeWidth={1.8}>{GROWTH.hill}</g>;
        if (all || !free(c) || n(1) > 0.6) return null;
        return <g key={key} transform={`translate(${(c.x + (n(2) - 0.5) * 50).toFixed(1)} ${(c.y + (n(3) - 0.5) * 36).toFixed(1)}) scale(1.6)`} stroke="#4e3f1e" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{GROWTH[land[sideOf(c)].grows]}</g>;
      })}
      {from && to && !all && <g mask={`url(#${id}k)`}><g mask={`url(#${id}m)`}><rect {...box} filter={`url(#${id}f)`} /></g></g>}
      {things.map(({ c, kind }) => <g key={at(c.row, c.col)} transform={`translate(${c.x} ${c.y})`}><ThingMark kind={kind} size={92} /></g>)}
      {bases.map((b) => { const c = homes[b.k]; return c && <Medal key={b.k} x={c.x} y={c.y} r={all ? 50 : 62} ring={b.ring} icon={b.icon} clip={`${id}c`} />; })}
      {middle && goal && <Medal x={middle.x} y={middle.y} r={all ? 50 : 66} ring="#f3c842" icon={goal.icon} clip={`${id}c`} />}
    </svg>
  );
  if (bare) return drawing;

  const sign = (key: string, name: string, picture: ReactNode) => <li key={key}><svg viewBox="-50 -50 100 100" aria-hidden="true">{picture}</svg><span>{name}</span></li>;
  const kinds = (Object.keys(THINGS) as MapThing[]).filter((k) => things.some((t) => t.kind === k));
  return (
    <figure className="scout-map" style={{ '--scout-w': `${width}px` } as CSSProperties} data-scout-map>
      {drawing}
      <ul className="scout-legend">
        {bases.map((b) => homes[b.k] && sign(b.k, b.name, <><circle r={49} fill={land[b.k].wash} stroke={INK} strokeWidth={2} /><Medal r={33} ring={b.ring} icon={b.icon} clip={`${id}c`} /></>))}
        {middle && goal && sign('T', goal.name, <Medal r={42} ring="#f3c842" icon={goal.icon} clip={`${id}c`} />)}
        {rock.size > 0 && sign('#', all ? 'góry lub przepaść' : 'pasmo skał, nie do przejścia', <Peak x={0} y={6} s={1.35} />)}
        {water.size > crossings.size && sign('~', 'woda', <g fill="none" strokeLinecap="round"><path d="M-36 -14 Q-12 -32 4 -2 T36 12" stroke="#24485c" strokeWidth={32} /><path d="M-36 -14 Q-12 -32 4 -2 T36 12" stroke="#6fb0c8" strokeWidth={24} /></g>)}
        {crossings.size > 0 && sign('=', 'most lub bród', <Bridge x={0} y={-6} s={1.3} />)}
        {all && cells.some((c) => c.ch === ';') && sign(';', 'trudny teren', <g transform="scale(2.3)" stroke={INK} strokeWidth={1.8}>{GROWTH.hill}</g>)}
        {kinds.map((k) => sign(k, THINGS[k].name, <ThingMark kind={k} size={92} />))}
      </ul>
      {!all && <figcaption>Tyle wiedzą zwiadowcy. Resztę odkryjesz na miejscu.</figcaption>}
    </figure>
  );
});
