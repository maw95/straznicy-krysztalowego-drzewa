// The map editor's strokes, without the screen (MapEditor.tsx): painting, placing, the mirror, a change of size. A map is never changed in place: every
// stroke gives a new one, and undo keeps the old ones.

import { basesOf, MAP_THINGS, THING_OF, type MapThing } from '../engine/customMaps';
import { MAP_LIMITS, type PlayerMap } from '../engine/playerMaps';

/** What the brush does: paints ground, moves a base or the Tree, puts a thing, or takes things away. */
export type Tool = { ground: '.' | ',' | ';' | '#' | '~' | '=' | ' ' } | { mark: 'T' | 'D' | 'H' | '3' | '4' } | { thing: MapThing } | 'erase';
/** What is drawn along: the other half (left and right swapped, or the map turned by half a circle), or the three other quarters. */
export type Mirror = 'none' | 'sides' | 'turn' | 'quarters';
export type Cell = readonly [row: number, col: number];

const MARKS = 'TDH34';
const NO_THINGS = '#~= ';
const height = (m: PlayerMap) => m.rows.length;
const width = (m: PlayerMap) => m.rows[0].length;
export const groundAt = (m: PlayerMap, [r, c]: Cell): string | undefined => m.rows[r]?.[c];
export const thingAt = (m: PlayerMap, [r, c]: Cell): MapThing | undefined => THING_OF[m.things?.[r]?.[c] ?? '.'];

/** The hexes round one, on a map whose odd rows are moved half a hex to the right. */
export function cellsAround([r, c]: Cell): Cell[] {
  const d = r % 2;
  return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + d], [r - 1, c + d], [r + 1, c - 1 + d], [r + 1, c + d]];
}

/** The hex on the other half. An odd row is half a hex to the right, so its last hex has no partner; a turn needs an odd number of rows. */
export function mirrorCell(m: PlayerMap, mirror: Mirror, [r, c]: Cell): Cell | null {
  if (mirror === 'none' || (mirror === 'turn' && height(m) % 2 === 0)) return null;
  const col = width(m) - 1 - (r % 2) - c;
  return col < 0 ? null : [mirror === 'turn' ? height(m) - 1 - r : r, col];
}

/**
 * Every other hex drawn along with one, each with the step from a base to its partner there (`twinBase`): 1 across to the other side, 2 up or down.
 * A map with an even number of rows has no upper and lower half that fit each other.
 */
export function mirrorCells(m: PlayerMap, mirror: Mirror, cell: Cell): Array<{ cell: Cell; step: number }> {
  const across = mirrorCell(m, mirror === 'quarters' ? 'sides' : mirror, cell);
  const out: Array<{ cell: Cell; step: number }> = across ? [{ cell: across, step: 1 }] : [];
  if (mirror === 'quarters' && height(m) % 2) for (const x of [{ cell, step: 0 }, ...out]) out.push({ cell: [height(m) - 1 - x.cell[0], x.cell[1]], step: x.step + 2 });
  const seen = new Set([cell.join()]);
  return out.filter((x) => !seen.has(x.cell.join()) && seen.add(x.cell.join()));
}

const put = (lines: string[], [r, c]: Cell, ch: string): string[] => lines.map((l, i) => (i === r ? l.slice(0, c) + ch + l.slice(c + 1) : l));
const drop = (lines: string[], ch: string, by = '.'): string[] => lines.map((l) => l.replaceAll(ch, by));

function strokeOne(m: PlayerMap, tool: Tool, cell: Cell): PlayerMap {
  const here = groundAt(m, cell);
  if (here === undefined) return m;
  const things = m.things ?? m.rows.map((l) => '.'.repeat(l.length));
  // The third and the fourth base can be taken away: a map may do without them.
  if (tool === 'erase' && '34'.includes(here)) return { ...m, rows: put(m.rows, cell, '.') };
  if (tool === 'erase') return thingAt(m, cell) ? { ...m, things: put(things, cell, '.') } : m;
  if ('ground' in tool) {
    // The bases and the Tree are not painted over: they are moved with their own tools.
    if (MARKS.includes(here) || here === tool.ground) return m;
    return { ...m, rows: put(m.rows, cell, tool.ground), things: NO_THINGS.includes(tool.ground) ? put(things, cell, '.') : things };
  }
  if ('mark' in tool) {
    if (MARKS.includes(here)) return m;
    return { ...m, rows: put(drop(m.rows, tool.mark), cell, tool.mark), things: put(things, cell, '.') };
  }
  const ch = MAP_THINGS[tool.thing];
  if (MARKS.includes(here) || thingAt(m, cell) === tool.thing) return m;
  let next = things;
  if (tool.thing === 'centre') next = drop(next, ch);
  // There are as many side points as bases: one more takes the place of the first.
  if (tool.thing === 'point' && next.join('').split(ch).length > basesOf(m).length) {
    const row = next.findIndex((l) => l.includes(ch));
    next = put(next, [row, next[row].indexOf(ch)], '.');
  }
  return { ...m, rows: NO_THINGS.includes(here) ? put(m.rows, cell, '.') : m.rows, things: put(next, cell, ch) };
}

const BASES = ['D', 'H', '3', '4'] as const;
const twinBase = (mark: (typeof BASES)[number], step: number) => BASES[BASES.indexOf(mark) ^ step];
/** The bases have no gaps in their order: a fourth one alone is the third. */
const inOrder = (m: PlayerMap): PlayerMap => (m.rows.some((r) => r.includes('4')) && !m.rows.some((r) => r.includes('3')) ? { ...m, rows: drop(m.rows, '4', '3') } : m);

/** One touch of the brush (`wide`: with the six hexes around, for the ground and the eraser), and the same on the other half when the mirror is on. */
export function stroke(m: PlayerMap, tool: Tool, cell: Cell, opts: { wide?: boolean; mirror?: Mirror } = {}): PlayerMap {
  const spread = opts.wide && (tool === 'erase' || 'ground' in tool);
  let next = m;
  for (const c of spread ? [cell, ...cellsAround(cell)] : [cell]) {
    next = strokeOne(next, tool, c);
    if (groundAt(m, c) === undefined) continue;
    for (const { cell: twin, step } of mirrorCells(m, opts.mirror ?? 'none', c)) {
      if (tool === 'erase' || 'ground' in tool) next = strokeOne(next, tool, twin);
      // There is one Tree and one middle; the other bases go to the other sides.
      else if ('mark' in tool) next = tool.mark === 'T' ? next : strokeOne(next, { mark: twinBase(tool.mark, step) }, twin);
      else if (tool.thing !== 'centre') next = strokeOne(next, tool, twin);
    }
  }
  return inOrder(next);
}

/** Whether the map can grow or shrink by a step (two columns, or two rows: an odd number moves every row by half a hex). */
export function canResize(m: PlayerMap, what: 'width' | 'height', by: 1 | -1): boolean {
  const to = (what === 'width' ? width(m) : height(m)) + 2 * by;
  return what === 'width' ? to >= MAP_LIMITS.minWidth && to <= MAP_LIMITS.maxWidth : to >= MAP_LIMITS.minHeight && to <= MAP_LIMITS.maxHeight;
}

/** One column more or less on each side, or two rows (at the bottom and at the top in turns, so that the middle stays the middle). */
export function resize(m: PlayerMap, what: 'width' | 'height', by: 1 | -1): PlayerMap {
  if (!canResize(m, what, by)) return m;
  const things = m.things ?? m.rows.map((l) => '.'.repeat(l.length));
  if (what === 'width') {
    // The empty last hex of an odd row (blankMap) stays the last one.
    const side = (l: string, r: number, fill: string) => {
      const tail = r % 2 && m.rows[r].endsWith(' ') ? l.slice(-1) : '';
      const body = tail ? l.slice(0, -1) : l;
      return (by > 0 ? fill + body + fill : body.slice(1, -1)) + tail;
    };
    return { ...m, rows: m.rows.map((l, r) => side(l, r, '.')), things: things.map((l, r) => side(l, r, '.')) };
  }
  const h = height(m);
  const atBottom = (by > 0 ? h : h - 2) % 4 === 1;
  const row = (r: number) => (r % 2 ? '.'.repeat(width(m) - 1) + ' ' : '.'.repeat(width(m)));
  const none = '.'.repeat(width(m));
  const step = (lines: string[], fresh: string[]) => (by > 0 ? (atBottom ? [...lines, ...fresh] : [...fresh, ...lines]) : atBottom ? lines.slice(0, -2) : lines.slice(2));
  return { ...m, rows: step(m.rows, [row(0), row(1)].map((_, i) => row(atBottom ? h + i : i))), things: step(things, [none, none]) };
}
