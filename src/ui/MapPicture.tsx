// A hand-made map drawn as the game lays it out: pointy-topped hexes, odd rows half a hex to the right. `MapCells` is the big one of the map editor
// (tile pictures and the things on them), `MiniMap` the small coloured one of the lists.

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

const MapCell = memo(function MapCell({ row, col, ch, thing, faded, wrong }: { row: number; col: number; ch: string; thing: string; faded: boolean; wrong: boolean }) {
  const [x, y] = cellCentre(row, col);
  const kind = THING_OF[thing];
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} data-cell={`${row},${col}`}>
      <polygon points={FULL} className={ch === ' ' ? 'map-hole' : 'map-hex'} fill={fillOf(ch)} />
      {ch === '.' && !kind && <text className="map-random" y={11}>?</text>}
      {RING[ch] && <polygon points={INNER} fill="none" stroke={RING[ch]} strokeWidth={7} />}
      {kind && <g opacity={faded ? 0.4 : 1}><ThingMark kind={kind} /></g>}
      {wrong && <polygon points={INNER} className="map-wrong" />}
    </g>
  );
});

/** Every hex of the map, the ones outside it too (an outline: they can be painted back). `faded`: the things this level or goal leaves out. */
export const MapCells = memo(function MapCells({ map, faded, wrong }: { map: CustomMap; faded: ReadonlySet<MapThing>; wrong: ReadonlySet<string> }) {
  return (
    <>
      {map.rows.flatMap((line, row) => [...line].map((ch, col) => {
        const thing = map.things?.[row]?.[col] ?? '.';
        return <MapCell key={`${row},${col}`} row={row} col={col} ch={ch} thing={thing} faded={faded.has(THING_OF[thing])} wrong={wrong.has(`${row},${col}`)} />;
      }))}
    </>
  );
});

const DOT: Record<string, [string, string]> = { T: ['#F3C842', '#5A3A0A'], D: ['#5AA9E6', '#0E2A44'], H: ['#D9503C', '#3A0E08'] };

/** The map drawn small, in plain colours. Land is greenish on the left of the Tree and brownish on the right; settlements and mines are dots. */
export function MiniMap({ map, width = 320, id }: { map: Pick<CustomMap, 'name' | 'rows' | 'things'>; width?: number; id?: string }) {
  const { rows } = map;
  const cols = Math.max(...rows.map((r) => r.length), 1);
  const w = width / (cols + 0.5);
  const r = w / Math.sqrt(3);
  const height = (rows.length - 1) * 1.5 * r + 2 * r;
  const tree = rows.flatMap((line, row) => [...line].map((ch, col) => (ch === 'T' ? col + (row % 2) / 2 : null))).find((x) => x !== null) ?? cols / 2;
  const points = hexPoints(r * 0.96);
  return (
    <svg viewBox={`0 0 ${width} ${height.toFixed(1)}`} width={width} height={height} role="img" aria-label={`Mapa: ${map.name}`} data-scenario-map={id} style={{ maxWidth: '100%', height: 'auto' }}>
      {rows.flatMap((line, row) =>
        [...line].map((ch, col) => {
          if (ch === ' ') return null;
          const x = col + (row % 2) / 2;
          const fill = ch in TINT && ch !== '.' ? TINT[ch] : x < tree ? '#4E6B34' : x > tree ? '#6B4A2E' : '#6A6A3A';
          const thing = THING_OF[map.things?.[row]?.[col] ?? '.'];
          return (
            <g key={`${row}-${col}`} transform={`translate(${(x * w + w / 2).toFixed(1)} ${(r + row * 1.5 * r).toFixed(1)})`}>
              <polygon points={points} fill={fill} stroke="rgba(0,0,0,0.45)" strokeWidth={0.8} />
              {thing && <circle r={r * (thing === 'settlement' ? 0.42 : 0.28)} fill={THINGS[thing].tint ?? '#F3E2B0'} stroke="#1E1204" strokeWidth={0.8} />}
              {DOT[ch] && <circle r={r * 0.5} fill={DOT[ch][0]} stroke={DOT[ch][1]} strokeWidth={1} />}
            </g>
          );
        }),
      )}
    </svg>
  );
}
