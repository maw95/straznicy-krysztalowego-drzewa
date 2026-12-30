// Points for a won game: map length × the measured difficulty of the variant for the side the humans
// played (simulated difficulty on the 1–10 scale of the rulebook, chapter 13). The biggest map on the
// hard level scores 30, every other variant proportionally less.
// The ratings are the rulebook tables: round(1 + 9 × (1 − Przymierze win rate)) from the balance
// simulations (docs/zasady/NOTATKI_DLA_AGENTA_PLANSZOWKI.md, section 7); update them after rebalancing.

import type { TeamId, MapSize } from './data';
import { BOT_LEVELS, DEFAULT_RULES, type Level, type SetupOptions } from './types';

/** A preset level, or 'custom' for a setup with single options switched on. */
export type LevelName = Level | 'custom';

/** One map's ratings: the levels, then the full game with one custom option switched on. */
interface Ratings {
  normal: number;
  /** Level 0 (the old Easy: board duels). */
  zero: number;
  /** Difficulty Łatwy of levels 1-3 (arena). Measured 15.11 (Easy wins 65-76 percent, Normal 51-66): about `normal` minus 1. */
  kids: number;
  hard?: number;
  /** Difficulty "Bardzo trudny": one above the hard level (shown in the UI; the points are 1.5 times the hard level's, see pointsFor). */
  veryHard: number;
  /** Difficulty "Piekło": two above the hard level (shown in the UI; the points are twice the hard level's). */
  hell: number;
  /** The normal level's rating when the single options were measured: their effect is counted from it. */
  optionBase: number;
  noAbilities: number;
  elixirs: number;
  reserve: number;
  duels: number;
  dice: number;
}

type Table = Record<MapSize, Ratings>;

/** One map's Ratings as a row of numbers, in this order (null: not measured). */
type Row = [normal: number, zero: number, hard: number | null, optionBase: number, noAbilities: number, elixirs: number, reserve: number, duels: number, dice: number];

/** Ratings rows, one per map. */
function table(rows: Record<MapSize, Row>): Table {
  const out = {} as Table;
  for (const size of Object.keys(rows) as MapSize[]) {
    const [normal, zero, hard, optionBase, noAbilities, elixirs, reserve, duels, dice] = rows[size];
    out[size] = { normal, zero, kids: Math.max(1, normal - 1), hard: hard ?? undefined, veryHard: Math.min(10, (hard ?? normal) + 1), hell: Math.min(10, (hard ?? normal) + 2), optionBase, noAbilities, elixirs, reserve, duels, dice };
  }
  return out;
}

/**
 * Difficulty for Przymierze in coop, by the number of players. The level columns follow the unit balance
 * of 2026-10-22 (notes section 9); the single options were measured before it, against optionBase
 * (duels re-measured on 2026-10-28, notes section 13: the change against the normal level, added to optionBase).
 */
const COOP: Record<1 | 2, Table> = {
  // normal, zero, hard, optionBase, noAbilities, elixirs, reserve, duels, dice (see Row)
  1: table({
    short:    [5, 2, 7, 5, 7, 5, 5, 4, 5],
    medium:   [4, 2, 8, 5, 7, 6, 4, 4, 5],
    long:     [5, 3, 8, 5, 6, 6, 5, 4, 5],
    veryLong: [4, 3, 7, 5, 6, 7, 4, 6, 5],
    huge: [4, 3, 7, 5, 6, 7, 4, 6, 5],
    giant: [4, 3, 7, 5, 6, 7, 4, 6, 5],
    colossal: [4, 3, 7, 5, 6, 7, 4, 6, 5],
  }),
  2: table({
    short:    [4, 3, 7, 4, 7, 5, 4, 2, 4],
    medium:   [5, 3, 7, 4, 6, 5, 5, 3, 5],
    long:     [5, 4, 6, 4, 5, 5, 4, 3, 4],
    veryLong: [4, 3, 5, 3, 4, 4, 3, 3, 3],
    huge: [4, 3, 5, 3, 4, 4, 3, 3, 3],
    giant: [4, 3, 5, 3, 4, 4, 3, 3, 3],
    colossal: [4, 3, 5, 3, 4, 4, 3, 3, 3],
  }),
};

/** Difficulty for Przymierze in PvP (the Horde's is 11 minus it), 1 on 1 and 2 on 2. There is no hard level. */
const PVP: Record<1 | 2, Table> = {
  // normal, zero, hard, optionBase, noAbilities, elixirs, reserve, duels, dice (see Row)
  1: table({
    short:    [5, 2, null, 5, 5, 6, 5, 3, 5],
    medium:   [6, 2, null, 6, 5, 6, 5, 4, 6],
    long:     [6, 2, null, 6, 6, 6, 6, 5, 6],
    veryLong: [6, 3, null, 6, 6, 7, 6, 5, 6],
    huge: [6, 3, null, 6, 6, 7, 6, 5, 6],
    giant: [6, 3, null, 6, 6, 7, 6, 5, 6],
    colossal: [6, 3, null, 6, 6, 7, 6, 5, 6],
  }),
  2: table({
    short:    [5, 3, null, 5, 7, 5, 5, 2, 5],
    medium:   [6, 4, null, 5, 7, 6, 6, 3, 6],
    long:     [6, 4, null, 6, 7, 6, 6, 5, 5],
    veryLong: [6, 4, null, 6, 6, 6, 6, 6, 5],
    huge: [6, 4, null, 6, 6, 6, 6, 6, 5],
    giant: [6, 4, null, 6, 6, 6, 6, 6, 5],
    colossal: [6, 4, null, 6, 6, 6, 6, 6, 5],
  }),
};

/** Longer maps take longer to win. */
export const MAP_WEIGHT: Record<MapSize, number> = { short: 0.4, medium: 0.6, long: 0.8, veryLong: 1, huge: 1.15, giant: 1.3, colossal: 1.5 };
/** The ceiling of the points for one win: the hard level, one player, on the XXL map (the biggest map of the board game, XL below it, tops at 30). */
export const MAX_POINTS = 40;
const BOARD_TOP_POINTS = 30;
/** The rating that scores MAX_POINTS on the biggest map: the hard level, one player. */
const TOP_RATING = COOP[1].veryLong.hard!;

/**
 * Measured difficulty (1–10) of a setup for one side. A preset level reads its column; a custom setup
 * starts from the full game and adds what each switched-on option changes on its own.
 */
export function difficultyRating(setup: SetupOptions, level: LevelName, side: TeamId): number {
  const pvp = setup.mode === 'pvp';
  const perSide = Math.max(...(['dawn', 'horde', 'third', 'fourth'] as const).map((f) => setup.seats.filter((s) => s.faction === f).length));
  const t = (pvp ? PVP : COOP)[perSide >= 2 ? 2 : 1][setup.mapSize];
  let dawn: number;
  if (level !== 'custom') dawn = t[level] ?? t.normal;
  else {
    const ru = setup.rules;
    const on: Array<[boolean, number]> = [
      [!ru.abilities, t.noAbilities],
      [!ru.treasures, t.elixirs],
      [ru.heroReplacement, t.reserve],
      [setup.battleMode === 'board', t.duels],
      [ru.useDice, t.dice],
      // Measured only together with the Horde's start treasures (the hard level).
      [!pvp && ru.extraEvilHero, (t.hard ?? t.normal) - t.normal + t.optionBase],
    ];
    dawn = on.reduce((sum, [active, rating]) => sum + (active ? rating - t.optionBase : 0), t.normal);
  }
  dawn = Math.min(10, Math.max(1, dawn));
  return side === 'dawn' ? dawn : 11 - dawn;
}

/**
 * Arena: one battle (5–10 minutes) instead of a whole game with 3–5 battles, so a win against the
 * computer scores little — per hour of play no more than an ordinary game on an easy setting.
 */
export const ARENA_POINTS: Record<Level, number> = { zero: 1, kids: 1, normal: 2, hard: 3, veryHard: 5, hell: 6 };

/** The full 6 on 6 arena takes about half as long again as the quick one (more units, an artifact and spells): a win counts half more. */
export const ARENA6_POINTS_FACTOR = 1.5;

/** Level 3 games last longer (the economy between the fights): a win counts a quarter more than the same win of level 2. */
export const KINGDOM_POINTS_FACTOR = 1.25;
/**
 * Level 4 ("Księstwo"): measured 15.11 (40 games a cell, Normal, with the forge and the exchange): Przymierza win 48-70 percent, a few points
 * less often than in level 3 on the same maps, and there is more to run (resources, one building a round). A win counts a little more again.
 */
export const ECONOMY_POINTS_FACTOR = 1.35;
/**
 * Levels 5 ("Królestwo") and 6 ("Imperium"), measured 16.11 (60 games a cell, Normal, 3 map sizes, 4 tables): the Przymierza win 55 and 54 percent against 57 at level 4,
 * and the games are no longer (8.5 rounds against 9.3), so they are no harder; they only ask for more (a second hero and magic; shards, faction mechanics and
 * the Relic), so a win counts a tenth more at each step.
 */
export const REALM_POINTS_FACTOR = 1.45;
export const EMPIRE_POINTS_FACTOR = 1.55;

/** How much a win of the level the rules play is worth against level 2 (1 for the levels without a settlement economy). */
export const tierPointsFactor = (r: { kingdom?: boolean; economy?: boolean; realm?: boolean; empire?: boolean }): number =>
  r.empire ? EMPIRE_POINTS_FACTOR : r.realm ? REALM_POINTS_FACTOR : r.economy ? ECONOMY_POINTS_FACTOR : r.kingdom ? KINGDOM_POINTS_FACTOR : 1;

/** Points of a win on "Bardzo trudny" = the same setup's points on "Trudny" times this (rounded, capped at MAX_POINTS). */
export const VERY_HARD_POINTS_FACTOR = 1.5;
/** The same for "Piekło". */
export const HELL_POINTS_FACTOR = 2;

export function pointsFor(setup: SetupOptions, level: LevelName, side: TeamId): number {
  // "Własne ustawienia" score nothing: only the ready levels count for the ranking (decision of 17.11).
  if (level === 'custom') return 0;
  if (setup.mode === 'arena') return Math.min(MAX_POINTS, Math.round(ARENA_POINTS[level] * (setup.rules.arenaSize === 6 ? ARENA6_POINTS_FACTOR : 1)));
  if (level === 'veryHard' || level === 'hell') {
    // The hard column (the normal one where no hard level was measured) times the factor, instead of the rating one step higher.
    const hard = Math.min(MAX_POINTS, pointsFor(setup, 'hard', side));
    return Math.min(MAX_POINTS, Math.max(1, Math.round(hard * (level === 'hell' ? HELL_POINTS_FACTOR : VERY_HARD_POINTS_FACTOR))));
  }
  const raw = (BOARD_TOP_POINTS * MAP_WEIGHT[setup.mapSize] * difficultyRating(setup, level, side) * tierPointsFactor(setup.rules)) / TOP_RATING;
  return Math.min(MAX_POINTS, Math.max(1, Math.round(raw)));
}

/**
 * The level a game counts as (the ranking, the journal and the saves read it). A table with a level at each bot (`seatLevels`, backlog 94): the
 * highest level among the bots playing against the people (all the bots when every bot sits with a person; Normalny at a table of people only), while
 * level 0 and "Własne ustawienia" stay what their rules are. The older games: the preset level of their rules.
 */
export function levelOf(setup: SetupOptions): LevelName {
  const preset = presetLevel(setup);
  if (!setup.seatLevels || preset === 'zero' || preset === 'custom') return preset;
  const bots = setup.seats.filter((s) => s.controller === 'bot');
  const people = new Set(setup.seats.filter((s) => s.controller === 'human').map((s) => s.faction));
  const against = bots.filter((s) => !people.has(s.faction));
  const order: readonly LevelName[] = BOT_LEVELS;
  return (against.length ? against : bots).reduce<LevelName>((top, s) => (order.indexOf(s.botLevel ?? 'normal') > order.indexOf(top) ? s.botLevel ?? 'normal' : top), bots.length ? 'kids' : 'normal');
}

/** The preset level the rules of a setup match, or 'custom' (the digital tuning reads it; see `levelOf` for the level a game counts as). */
export function presetLevel(setup: SetupOptions): LevelName {
  // Arena: the computer's strength (two people at one screen play "Normalny").
  if (setup.mode === 'arena') return setup.seats.some((s) => s.controller === 'bot') ? setup.botLevel ?? 'normal' : 'normal';
  const r = setup.rules;
  // Level 3 ("Osada") scores like the difficulty it is built on (measured 15.11: Przymierza win about as often as in level 2), see KINGDOM_POINTS_FACTOR.
  // Easy and normal: as many Horde heroes as players, reinforcements in the base; hard: neither.
  const automaton = r.minEvilHeroes === DEFAULT_RULES.minEvilHeroes && Boolean(r.hordeRespawn);
  const hardAutomaton = r.minEvilHeroes === 2 && !r.hordeRespawn;
  const above = r.hell ? 'hell' : r.veryHard ? 'veryHard' : 'hard';
  const base = r.treasures && !r.heroReplacement && r.initiativeTie === DEFAULT_RULES.initiativeTie;
  const zero = r.treasures && r.heroReplacement && r.ritual === false && r.initiativeTie === DEFAULT_RULES.initiativeTie;
  if (zero && automaton && setup.battleMode === 'board' && !r.abilities && !r.useDice && !r.extraEvilHero) return 'zero';
  if (base && setup.battleMode === 'arena' && r.abilities && !r.useDice) {
    if (r.extraEvilHero) return setup.mode === 'coop' && hardAutomaton ? above : 'custom';
    // Hard and Very hard at a PvP table: the bots' advantages (no extra Horde hero there).
    if (setup.mode === 'pvp' && hardAutomaton && !r.easy) return above;
    if (automaton) return r.easy ? 'kids' : 'normal';
  }
  return 'custom';
}
