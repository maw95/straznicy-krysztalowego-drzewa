// Arena geometry: the painted 13-column arena and the wide (digital) arena, their cells and obstacles. Pure data and lookups.

import type { HexKey } from './hex';
import { key, parseKey } from './hex';
import type { FactionId } from './data';
import type { BattleState } from './types';
import { WIDE_OBSTACLE_LAYOUTS } from './arenaVariants';

/**
 * The arena drawn by the designer (docs/grafika/areny/arena_walki_*.png): 13 columns of
 * flat-topped hexes. A cell is (col, half-row): `half` counts half-hex steps down the board,
 * so one column holds every second value and neighbouring columns are offset by one.
 * Columns hold 5–7 hexes; the start columns 0 and 12 hold 5 (85 cells in all).
 */
export const ARENA_COLUMNS = 13;
/** First and last half-row of each column. */
export const COLUMN_SPAN: ReadonlyArray<readonly [number, number]> = [
  [4, 12], [3, 13], [2, 14], [3, 15], [2, 14], [3, 15], [2, 14], [3, 15], [2, 14], [3, 15], [2, 14], [3, 13], [4, 12],
];
/** Half-row of the middle of a start column. */
export const MIDDLE_HALF = 8;

/** An arena picture: the land of a race (a battle on a team's land is fought on the arena of the race it plays). */
export type ArenaId = FactionId;

/** Obstacles painted on each arena, as [col, half]: 7 pieces, two of them 2 cells wide. Start columns stay free. */
export const ARENA_OBSTACLES: Record<ArenaId, Array<[number, number]>> = {
  dawn: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  horde: [[3, 3], [9, 3], [3, 7], [2, 8], [6, 8], [9, 9], [10, 10], [3, 13], [9, 13]],
  // The painted arena of the Herds does not exist yet: the board edition's arena is not played with them (digital only), the picture of Przymierze stands in.
  herds: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // Same stand-in for the Kingdom of the Dead (backlog 2a).
  undead: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // And for the Iron Clans (a mountain pass with statues of the ancestors wants its own arena).
  clans: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // And for the Court of Everfrost (a frozen lake with snowy firs and ice spikes wants its own arena).
  frost: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // And for the Free Companies (a forest camp by a ruined mill wants its own arena).
  free: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // And for the Sands (an oasis with ruined columns, dunes and palms wants its own arena).
  sands: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // And for the Swarm (a cave under the roots with mushrooms as tall as trees wants its own arena).
  swarm: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
  // And for the Tides (a beach by the reef at low tide, with rocks, nets and pools wants its own arena).
  tides: [[3, 3], [9, 3], [3, 7], [6, 8], [9, 9], [10, 10], [3, 13], [4, 14], [9, 13]],
};

export const arenaCell = (col: number, half: number): HexKey => key({ q: col, r: (half - col) / 2 });

/** Column and half-row of an arena cell. */
export function cellOf(k: HexKey): { col: number; half: number } {
  const h = parseKey(k);
  return { col: h.q, half: 2 * h.r + h.q };
}

const ARENA_CELLS: readonly HexKey[] = Object.freeze(
  COLUMN_SPAN.flatMap(([from, to], col) => {
    const out: HexKey[] = [];
    for (let half = from; half <= to; half += 2) out.push(arenaCell(col, half));
    return out;
  }),
);

/** Every cell of the arena, column by column (shared: never change the list). */
export function arenaCells(): readonly HexKey[] {
  return ARENA_CELLS;
}

/** Cells of one column, from the middle outwards. */
export function columnCells(col: number): HexKey[] {
  const [from, to] = COLUMN_SPAN[col];
  const halves: number[] = [];
  for (let half = from; half <= to; half += 2) halves.push(half);
  return halves.sort((a, b) => Math.abs(a - MIDDLE_HALF) - Math.abs(b - MIDDLE_HALF) || a - b).map((half) => arenaCell(col, half));
}

/** The obstacles of an arena; on the wide (digital) arena `variant` picks one of its layouts (missing: the hand-made one). */
export function arenaObstacles(arena: ArenaId, layout?: 'wide', variant?: number): HexKey[] {
  return layout === 'wide' ? wideObstacleGroups(arena, variant).flatMap((g) => g.cells) : ARENA_OBSTACLES[arena].map(([c, h]) => arenaCell(c, h));
}

const ARENA_SET = new Set(ARENA_CELLS);
export const inArena = (k: HexKey) => ARENA_SET.has(k);

// ---------------------------------------------------------------- the digital arena ("wide")
// Pointy-topped hexes in horizontal rows, like Heroes III: 13 columns × 9 rows, odd rows shifted half a cell to the right
// (axial q = col − ⌊row / 2⌋). Units fit side by side in a row, so a large unit is simply two neighbours in one row.

export const WIDE_COLUMNS = 13;
export const WIDE_ROWS = 9;
export const WIDE_MIDDLE_ROW = 4;

export const wideCell = (col: number, row: number): HexKey => key({ q: col - (row - (row & 1)) / 2, r: row });

/** Column and row of a cell of the wide arena. */
export function wideCellOf(k: HexKey): { col: number; row: number } {
  const h = parseKey(k);
  return { col: h.q + (h.r - (h.r & 1)) / 2, row: h.r };
}

const WIDE_CELLS: readonly HexKey[] = Object.freeze(Array.from({ length: WIDE_ROWS }, (_, row) => Array.from({ length: WIDE_COLUMNS }, (_, col) => wideCell(col, row))).flat());
export const WIDE_SET = new Set(WIDE_CELLS);

/** One obstacle of a wide arena: one or two neighbouring cells [col, row] (side by side in a row, or on a slant across two rows) and the name of its picture (public/assets/arena/cyfrowa). */
export interface ObstacleGroup {
  art: string;
  cells: Array<[number, number]>;
}

/**
 * Obstacles of the wide arenas. The start columns 0 and 12 and the columns next to them (where a large unit's head lies) stay
 * free, every free cell stays reachable (tests), and no picture repeats on one arena.
 */
export const WIDE_OBSTACLES: Record<ArenaId, ObstacleGroup[]> = {
  dawn: [
    { art: 'log', cells: [[3, 1], [4, 1]] },
    { art: 'wall', cells: [[8, 6], [8, 7]] },
    { art: 'ridge', cells: [[5, 4], [6, 4]] },
    { art: 'boulders', cells: [[9, 2]] },
    { art: 'ruin', cells: [[3, 6]] },
    { art: 'pine', cells: [[10, 5]] },
    { art: 'brambles', cells: [[7, 1]] },
    { art: 'statue', cells: [[6, 7]] },
  ],
  horde: [
    { art: 'bones', cells: [[3, 2], [4, 2]] },
    { art: 'barricade', cells: [[9, 5], [9, 6]] },
    { art: 'siegecart', cells: [[5, 5], [6, 5]] },
    { art: 'spires', cells: [[9, 3]] },
    { art: 'deadtree', cells: [[2, 6]] },
    { art: 'crystals', cells: [[6, 2]] },
    { art: 'totem', cells: [[10, 5]] },
  ],
  // The steppe of the Herds: standing stones, cairns and boulders (public/assets/arena/cyfrowa).
  herds: [
    { art: 'rockledge', cells: [[3, 1], [4, 1]] },
    { art: 'stonecircle', cells: [[8, 6], [8, 7]] },
    { art: 'boulderfield', cells: [[5, 4], [6, 4]] },
    { art: 'menhir', cells: [[9, 2]] },
    { art: 'cairn', cells: [[3, 6]] },
    { art: 'grasstuft', cells: [[10, 5]] },
    { art: 'thornbush', cells: [[7, 1]] },
    { art: 'boulders', cells: [[6, 7]] },
  ],
  undead: [
    { art: 'lanternwall', cells: [[3, 1], [4, 1]] },
    { art: 'barrowmound', cells: [[8, 6], [8, 7]] },
    { art: 'fallengraves', cells: [[5, 4], [6, 4]] },
    { art: 'stonelantern', cells: [[9, 2]] },
    { art: 'bellpost', cells: [[3, 6]] },
    { art: 'cagelantern', cells: [[10, 5]] },
    { art: 'crookedbirch', cells: [[7, 1]] },
    { art: 'angelstatue', cells: [[6, 7]] },
  ],
  // A mountain pass with statues of the ancestors and a stone bridge: a rock wall, granite, ancestors, an ore cart, an anvil, scree and a brazier (public/assets/arena/cyfrowa).
  clans: [
    { art: 'rockwall', cells: [[4, 1], [5, 1]] },
    { art: 'granite', cells: [[8, 5], [8, 6]] },
    { art: 'ancestor', cells: [[3, 4]] },
    { art: 'ancestor', cells: [[10, 2]] },
    { art: 'orecart', cells: [[6, 6]] },
    { art: 'anvil', cells: [[9, 7]] },
    { art: 'scree', cells: [[5, 3], [6, 3]] },
    { art: 'brazier', cells: [[7, 1]] },
  ],
  // The frozen lake: ice wall, frozen logs, snowdrift ridge, snow-laden spruce, ice spikes, a frozen statue and a silver bell post (public/assets/arena/cyfrowa).
  frost: [
    { art: 'icewall', cells: [[3, 2], [4, 2]] },
    { art: 'frozenlogs', cells: [[8, 5], [8, 6]] },
    { art: 'icespikes', cells: [[6, 3]] },
    { art: 'snowspruce', cells: [[10, 2]] },
    { art: 'frozenstatue', cells: [[3, 6]] },
    { art: 'bellpost', cells: [[9, 7]] },
    { art: 'driftridge', cells: [[6, 7]] },
  ],
  // A forest camp by a ruined watermill: a felled oak with stakes, a supply wagon, barrels, a palisade, millstones, firewood and a campfire (public/assets/arena/cyfrowa).
  free: [
    { art: 'felledoak', cells: [[4, 1], [5, 1]] },
    { art: 'campwagon', cells: [[8, 5], [8, 6]] },
    { art: 'barrelstack', cells: [[3, 4]] },
    { art: 'stakefence', cells: [[9, 2]] },
    { art: 'millstones', cells: [[10, 7]] },
    { art: 'woodpile', cells: [[6, 3]] },
    { art: 'campfire', cells: [[6, 7]] },
  ],
  sands: [
    { art: 'columnrow', cells: [[4, 1], [5, 1]] },
    { art: 'hieroglyphwall', cells: [[8, 5], [8, 6]] },
    { art: 'palm', cells: [[3, 4]] },
    { art: 'obelisk', cells: [[9, 2]] },
    { art: 'pharaohhead', cells: [[10, 7]] },
    { art: 'dune', cells: [[6, 3]] },
    { art: 'claywater', cells: [[6, 7]] },
  ],
  // A cavern under the roots: a root wall, a fallen mushroom trunk, a ridge of giant mushrooms, a toadstool, spore pods, a beetle-shell mound and an anthill (public/assets/arena/cyfrowa).
  swarm: [
    { art: 'rootwall', cells: [[4, 1], [5, 1]] },
    { art: 'mushtrunk', cells: [[8, 5], [8, 6]] },
    { art: 'toadstool', cells: [[3, 4]] },
    { art: 'anthill', cells: [[9, 2]] },
    { art: 'sporepods', cells: [[10, 7]] },
    { art: 'capridge', cells: [[6, 3]] },
    { art: 'beetleshell', cells: [[6, 7]] },
  ],
  // A beach by the reef at low tide: reef ledges, a wreck, a drying net, a sea stack, driftwood, a tide pool and kelp (public/assets/arena/cyfrowa).
  tides: [
    { art: 'reefledge', cells: [[4, 1], [5, 1]] },
    { art: 'wreck', cells: [[8, 5], [8, 6]] },
    { art: 'netrack', cells: [[3, 4]] },
    { art: 'seastack', cells: [[9, 2]] },
    { art: 'driftwood', cells: [[10, 7]] },
    { art: 'tidepool', cells: [[6, 3]] },
    { art: 'kelpheap', cells: [[6, 7]] },
  ],
};

/**
 * The obstacle groups of a wide arena with their cells as keys (for drawing). `variant` (backlog 114): one of the arena's layouts
 * (arenaVariants.ts: the same pieces, placed anew under rules); missing, the hand-made layout of WIDE_OBSTACLES.
 */
export function wideObstacleGroups(arena: ArenaId, variant?: number): Array<{ art: string; cells: HexKey[] }> {
  const layouts = WIDE_OBSTACLE_LAYOUTS[arena];
  const placed = variant === undefined || !layouts?.length ? undefined : layouts[variant % layouts.length];
  return WIDE_OBSTACLES[arena].map((g, i) => ({ art: g.art, cells: (placed?.[i] ?? g.cells).map(([c, r]) => wideCell(c, r)) }));
}

/** How many obstacle layouts a wide arena has. */
export const wideLayoutCount = (arena: ArenaId): number => WIDE_OBSTACLE_LAYOUTS[arena]?.length ?? 1;

/**
 * The layout of a battle, from a number that differs between battles (the game's random state, read and not advanced, so the rest of the game
 * draws the same): the same in every copy of the game (online, replays, golden).
 */
export function wideLayoutIndex(arena: ArenaId, seed: number): number {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % wideLayoutCount(arena);
}

/** Every cell of the arena of this battle (shared: never change the list). */
export const layoutCells = (b: Pick<BattleState, 'layout'>): readonly HexKey[] => (b.layout === 'wide' ? WIDE_CELLS : ARENA_CELLS);
export const inLayout = (b: Pick<BattleState, 'layout'>, k: HexKey): boolean => (b.layout === 'wide' ? WIDE_SET : ARENA_SET).has(k);

/** How far a cell lies from the middle row (the rows next to it first): the order units are deployed in. */
export function middleDistance(b: Pick<BattleState, 'layout'>, k: HexKey): number {
  return b.layout === 'wide' ? Math.abs(wideCellOf(k).row - WIDE_MIDDLE_ROW) : Math.abs(cellOf(k).half - MIDDLE_HALF);
}

/** Cells of one column of the wide arena, from the middle row outwards. */
export function wideColumnCells(col: number): HexKey[] {
  return Array.from({ length: WIDE_ROWS }, (_, row) => row)
    .sort((a, b) => Math.abs(a - WIDE_MIDDLE_ROW) - Math.abs(b - WIDE_MIDDLE_ROW) || a - b)
    .map((row) => wideCell(col, row));
}
