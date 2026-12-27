// The map editor's strokes, without the screen (MapEditor.tsx): painting, placing, the mirror, a change of size. A map is never changed in place: every
// stroke gives a new one, and undo keeps the old ones.

import { BASE_MARKS, basesOf, MAP_THINGS, THING_OF, type CellProps, type MapThing, type SideStart } from '../engine/customMaps';
import type { TeamId } from '../engine/data';
import { MAP_LIMITS, notesOf, openingOf, placeAt, tidyMap, type PlayerMap } from '../engine/playerMaps';
import type { StoryNote } from '../engine/story';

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

/** The side whose base stands on the hex. */
export const sideAt = (m: PlayerMap, cell: Cell): TeamId | undefined => basesOf(m).find((t) => BASE_MARKS[t] === groundAt(m, cell));
/** Where a side's base stands. */
export const baseCell = (m: PlayerMap, side: TeamId): Cell => { const r = m.rows.findIndex((l) => l.includes(BASE_MARKS[side])); return [r, m.rows[r].indexOf(BASE_MARKS[side])]; };
/** What is settled about a hex (nothing: an empty object). */
export const propsOf = (m: PlayerMap, [r, c]: Cell): Omit<CellProps, 'at'> => { const { at: _at, ...props } = m.cells?.find((x) => x.at[0] === r && x.at[1] === c) ?? { at: [r, c] }; return props; };

/** The map with every hex it speaks of moved (`to` gives the new place, or null for a hex that is gone). */
const moveCells = (m: PlayerMap, to: (cell: Cell) => Cell | null): PlayerMap =>
  m.cells ? { ...m, cells: m.cells.flatMap((c) => { const at = to(c.at); return at ? [{ ...c, at: [at[0], at[1]] as [number, number] }] : []; }) } : m;

/** The notes told on hexes move with the map too. */
const moveNotes = (m: PlayerMap, to: (cell: Cell) => Cell | null): PlayerMap =>
  m.story ? { ...m, story: m.story.map((n) => (n.when.at ? { ...n, when: { ...n.when, at: n.when.at.flatMap((c) => { const at = to(c); return at ? [[at[0], at[1]] as [number, number]] : []; }) } } : n)) } : m;

const withStory = ({ story: _old, ...m }: PlayerMap, story: StoryNote[]): PlayerMap => ({ ...m, ...(story.length ? { story } : {}) });
/** The words the game opens with. */
export const setOpening = (m: PlayerMap, text: string): PlayerMap => withStory(m, [...(text ? [{ id: 'start', title: m.name, text, when: { round: 1 } }] : []), ...notesOf(m)]);
export const setNotes = (m: PlayerMap, notes: StoryNote[]): PlayerMap => { const opening = openingOf(m); return withStory(m, [...(opening ? [opening] : []), ...notes]); };
export const setNote = (m: PlayerMap, note: StoryNote): PlayerMap => setNotes(m, notesOf(m).map((n) => (n.id === note.id ? note : n)));
/** A new note at the end of the list, with a number no other has. */
export function addNote(m: PlayerMap): { map: PlayerMap; id: string } {
  const id = `n${1 + Math.max(0, ...notesOf(m).map((n) => Number(n.id.slice(1)) || 0))}`;
  return { id, map: setNotes(m, [...notesOf(m), { id, when: { on: 'round', round: 2 }, lines: [{ text: '' }] }]) };
}
/** Adds a hex to those that set a note off, or takes it away (the partners in the mirror go along). */
export function toggleNoteHex(m: PlayerMap, id: string, cell: Cell, mirror: Mirror = 'none'): PlayerMap {
  const note = notesOf(m).find((n) => n.id === id);
  if (!note || groundAt(m, cell) === ' ') return m;
  const has = (list: ReadonlyArray<readonly [number, number]>, c: Cell) => list.some((x) => x[0] === c[0] && x[1] === c[1]);
  const at = note.when.at ?? [];
  const cells = [cell, ...mirrorCells(m, mirror, cell).map((x) => x.cell)].filter((c) => groundAt(m, c) !== ' ');
  const next = has(at, cell) ? at.filter((c) => !has(cells as Array<[number, number]>, c)) : [...at, ...cells.filter((c) => !has(at, c)).map(([r, c]) => [r, c] as [number, number])];
  return next.length > MAP_LIMITS.noteHexes ? m : setNote(m, { ...note, when: { ...note.when, at: next } });
}
/** An older (or undone) drawing with the texts written since: the hexes of its notes stay its own, for they belong to the drawing. */
export function keepTexts(drawing: PlayerMap, now: PlayerMap): PlayerMap {
  const notes = notesOf(drawing).map((old) => { const n = notesOf(now).find((x) => x.id === old.id); return n ? { ...n, when: { ...n.when, ...(n.when.at ? { at: old.when.at ?? [] } : {}) } } : old; });
  const opening = openingOf(now);
  return withStory({ ...drawing, name: now.name, summary: now.summary }, [...(opening ? [opening] : []), ...notes]);
}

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
    const old = m.rows.findIndex((l) => l.includes(tool.mark));
    const was = old < 0 ? null : [old, m.rows[old].indexOf(tool.mark)];
    // What was settled about the base goes with it.
    return { ...moveCells(m, (c) => (c[0] === cell[0] && c[1] === cell[1] ? null : was && c[0] === was[0] && c[1] === was[1] ? cell : c)), rows: put(drop(m.rows, tool.mark), cell, tool.mark), things: put(things, cell, '.') };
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
const inOrder = (m: PlayerMap): PlayerMap => (m.rows.some((r) => r.includes('4')) && !m.rows.some((r) => r.includes('3')) ? { ...m, rows: drop(m.rows, '4', '3'), ...(m.start?.fourth ? { start: { ...m.start, third: m.start.fourth, fourth: undefined } } : {}) } : m);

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
  return next === m ? m : tidyMap(inOrder(next));
}

/** The hex and those drawn along with it that hold the same kind of place. */
const alike = (m: PlayerMap, cell: Cell, mirror: Mirror): Cell[] => [cell, ...mirrorCells(m, mirror, cell).map((x) => x.cell).filter((c) => placeAt(m, c) === placeAt(m, cell))];
/** Whether what is settled about this hex goes to a partner too. */
export const hasPartner = (m: PlayerMap, cell: Cell, mirror: Mirror): boolean => alike(m, cell, mirror).length > 1;

/** Settles a hex (and its partners in the mirror). */
export function setProps(m: PlayerMap, cell: Cell, props: Omit<CellProps, 'at'>, mirror: Mirror = 'none'): PlayerMap {
  const to = alike(m, cell, mirror);
  const others = (m.cells ?? []).filter((c) => !to.some((t) => t[0] === c.at[0] && t[1] === c.at[1]));
  return tidyMap({ ...m, cells: [...others, ...to.map(([r, c]) => ({ at: [r, c] as [number, number], ...props }))] });
}

/** Says what a side starts with (and the sides whose bases are its partners in the mirror). */
export function setStart(m: PlayerMap, side: TeamId, start: SideStart, mirror: Mirror = 'none'): PlayerMap {
  const sides = alike(m, baseCell(m, side), mirror).map((c) => sideAt(m, c)!);
  return tidyMap({ ...m, start: { ...m.start, ...Object.fromEntries(sides.map((t) => [t, start])) } });
}

/** Every base gets the start and the buildings of this one. */
export function sameForAll(m: PlayerMap, side: TeamId): PlayerMap {
  const props = propsOf(m, baseCell(m, side));
  const next = basesOf(m).reduce((x, t) => setProps(x, baseCell(x, t), props), m);
  return tidyMap({ ...next, start: Object.fromEntries(basesOf(m).map((t) => [t, m.start?.[side] ?? {}])) });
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
    const to = ([r, c]: Cell): Cell | null => (c + by < 0 ? null : [r, c + by]);
    return tidyMap({ ...moveNotes(moveCells(m, to), to), rows: m.rows.map((l, r) => side(l, r, '.')), things: things.map((l, r) => side(l, r, '.')) });
  }
  const h = height(m);
  const atBottom = (by > 0 ? h : h - 2) % 4 === 1;
  const row = (r: number) => (r % 2 ? '.'.repeat(width(m) - 1) + ' ' : '.'.repeat(width(m)));
  const none = '.'.repeat(width(m));
  const step = (lines: string[], fresh: string[]) => (by > 0 ? (atBottom ? [...lines, ...fresh] : [...fresh, ...lines]) : atBottom ? lines.slice(0, -2) : lines.slice(2));
  const down = atBottom ? 0 : 2 * by;
  const to = ([r, c]: Cell): Cell | null => (r + down < 0 ? null : [r + down, c]);
  return tidyMap({ ...moveNotes(moveCells(m, to), to), rows: step(m.rows, [row(0), row(1)].map((_, i) => row(atBottom ? h + i : i))), things: step(things, [none, none]) });
}
