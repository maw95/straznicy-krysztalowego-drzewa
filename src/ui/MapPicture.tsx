// A hand-made map drawn as the game lays it out: pointy-topped hexes, odd rows half a hex to the right. `MapCells` is the big one of the map editor
// (tile pictures and the things on them); the drawing on parchment of the lists and the scenarios is ScoutMap.tsx.

import { memo } from 'react';
import { THING_OF, type CustomMap, type MapThing } from '../engine/customMaps';
import { asset } from './common';
import { GROUNDS, MARKS, THINGS } from './mapTools';

/** The big map's units: a hex is 100 wide. */
export const HEX_W = 100;
export const HEX_R = HEX_W / Math.sqrt(3);
export const cellCentre = (row: number, col: number): [number, number] => [(col + (row % 2) / 2 + 0.5) * HEX_W, HEX_R + row * 1.5 * HEX_R];
export const mapBox = (cols: number, rows: number): [number, number] => [(cols + 0.5) * HEX_W, (rows - 1) * 1.5 * HEX_R + 2 * HEX_R];

const hexPoints = (r: number) => [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`; }).join(' ');
const FULL = hexPoints(HEX_R * 0.985);
const INNER = hexPoints(HEX_R * 0.9);

/** The hex under a point of the big map, also outside the drawn ones (the editor may add them), or null off the board. */
export function cellAt(x: number, y: number, cols: number, rows: number): [number, number] | null {
  const guess = Math.round((y - HEX_R) / (1.5 * HEX_R));
  let best: [number, number] | null = null;
  let near = HEX_R;
  for (const row of [guess - 1, guess, guess + 1]) {
    const col = Math.round(x / HEX_W - (row % 2) / 2 - 0.5);
    if (row < 0 || row >= rows || col < 0 || col >= cols) continue;
    const [cx, cy] = cellCentre(row, col);
    const d = Math.hypot(x - cx, y - cy);
    if (d < near) [best, near] = [[row, col], d];
  }
  return best;
}

/** The picture of a thing, centred on 0,0. */
export function ThingMark({ kind, size = 62 }: { kind: MapThing; size?: number }) {
  const t = THINGS[kind];
  return (
    <g data-thing={kind}>
      {t.icon && <image href={asset(t.icon)} x={-size / 2} y={-size / 2} width={size} height={size} />}
      {t.tint && <circle r={size * 0.4} fill={t.tint} stroke="#F3E2B0" strokeWidth={3} />}
      {t.badge && <text className="map-badge" y={size * 0.13} fontSize={size * 0.42}>{t.badge}</text>}
    </g>
  );
}

const ART = Object.fromEntries([...GROUNDS.map((g) => [g.ch, g.art] as const), ...MARKS.map((m) => [m.mark, m.art] as const)]) as Record<string, string | undefined>;
const TINT = Object.fromEntries(GROUNDS.map((g) => [g.ch, g.tint])) as Record<string, string>;
const RING = Object.fromEntries(MARKS.map((m) => [m.mark, m.ring])) as Record<string, string>;
const fillOf = (ch: string) => (ART[ch] ? `url(#ground-${ch.charCodeAt(0)})` : TINT[ch]);

/** The tile pictures as fills (once per drawing). */
export function GroundFills() {
  return (
    <defs>
      {Object.entries(ART).map(([ch, art]) => art && (
        <pattern key={ch} id={`ground-${ch.charCodeAt(0)}`} width="1" height="1" patternContentUnits="objectBoundingBox">
          <image href={asset(`tiles/${art}.jpg`)} width="1" height="1" preserveAspectRatio="none" />
        </pattern>
      ))}
    </defs>
  );
}

const MapCell = memo(function MapCell({ row, col, ch, thing, faded, wrong, settled }: { row: number; col: number; ch: string; thing: string; faded: boolean; wrong: boolean; settled: boolean }) {
  const [x, y] = cellCentre(row, col);
  const kind = THING_OF[thing];
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} data-cell={`${row},${col}`}>
      <polygon points={FULL} className={ch === ' ' ? 'map-hole' : 'map-hex'} fill={fillOf(ch)} />
      {ch === '.' && !kind && <text className="map-random" y={11}>?</text>}
      {RING[ch] && <polygon points={INNER} fill="none" stroke={RING[ch]} strokeWidth={7} />}
      {kind && <g opacity={faded ? 0.4 : 1}><ThingMark kind={kind} /></g>}
      {settled && <g transform={`translate(${HEX_W * 0.27} ${-HEX_R * 0.42})`} data-settled><circle r={13} fill="#2A1606" stroke="#F3C842" strokeWidth={3} /><path d="M0 -8 L2.4 -2.4 L8 0 L2.4 2.4 L0 8 L-2.4 2.4 L-8 0 L-2.4 -2.4 Z" fill="#F3D27A" /></g>}
      {wrong && <polygon points={INNER} className="map-wrong" />}
    </g>
  );
});

/** Every hex of the map, the ones outside it too (an outline: they can be painted back). `faded`: the things this level or goal leaves out; `settled`: the hexes the author has said more about. */
export const MapCells = memo(function MapCells({ map, faded, wrong, settled }: { map: CustomMap; faded: ReadonlySet<MapThing>; wrong: ReadonlySet<string>; settled: ReadonlySet<string> }) {
  return (
    <>
      {map.rows.flatMap((line, row) => [...line].map((ch, col) => {
        const thing = map.things?.[row]?.[col] ?? '.';
        return <MapCell key={`${row},${col}`} row={row} col={col} ch={ch} thing={thing} faded={faded.has(THING_OF[thing])} wrong={wrong.has(`${row},${col}`)} settled={settled.has(`${row},${col}`)} />;
      }))}
    </>
  );
});
