// Tester journal: every game played in this browser (setup, actions, bug reports, result),
// kept in localStorage. "INFO DLA TESTERÓW" turns it into one file the tester sends to the designer;
// scripts/testers.ts reads such files back (live-player win rates, feedback, bug reports).

import { MAP_SIZE_ORDER, type FactionId, type TeamId, type MapSize } from '../engine/data';
import { levelOf, pointsFor, type LevelName } from '../engine/scoring';
import { BOT_LEVEL_NAMES, BOT_LEVELS, type GameState, type SetupOptions } from '../engine/types';
import { readProfile } from './expeditionRun';
import type { SaveFile } from './saves';
import { JOURNAL_KEY as KEY, trimJournal } from './storage';

/** The journal takes at most this much of the browser's storage (about 5 million characters for everything): the saves need the rest. */
const JOURNAL_MAX = 1_500_000;

export type { LevelName };
export { levelOf };

export interface JournalGame {
  /** Same setup = same game (the engine is deterministic), so the setup identifies it. */
  id: string;
  startedAt: string;
  updatedAt: string;
  level: LevelName;
  save: SaveFile;
  result: { winner: string; reason: string; round: number } | null;
}

export interface Journal {
  testerId: string;
  games: JournalGame[];
}

export interface TesterExport {
  kind: 'skd-tester-export';
  exportedAt: string;
  testerId: string;
  name: string;
  feedback: string;
  userAgent: string;
  stats: JournalStats;
  games: JournalGame[];
}

const DIGITAL_NAMES: Record<LevelName, string> = { zero: 'Poziom I', ...BOT_LEVEL_NAMES, custom: 'Własny' };
/** The board edition keeps its printed names. */
const BOARD_NAMES: Partial<Record<LevelName, string>> = { kids: 'Łatwy', normal: 'Normalny', hard: 'Trudny' };
export const levelName = (level: LevelName, digital: boolean): string => (digital ? undefined : BOARD_NAMES[level]) ?? DIGITAL_NAMES[level];

const gameId = (setup: SetupOptions) => `${setup.seed}:${setup.mode}:${setup.mapSize}:${setup.seats.map((s) => `${s.faction}/${s.heroId}/${s.controller}`).join(',')}`;

export function readJournal(): Journal {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (data && typeof data.testerId === 'string' && Array.isArray(data.games)) return data;
  } catch {
    // unreadable or blocked storage: start a fresh journal
  }
  return { testerId: Math.random().toString(36).slice(2, 10), games: [] };
}

function writeJournal(j: Journal) {
  // Over the limit, or the storage is full: the older games lose their move lists (their results and reports stay).
  for (const max of [JOURNAL_MAX, JOURNAL_MAX / 4, 0]) {
    try {
      localStorage.setItem(KEY, JSON.stringify(trimJournal(j, max)));
      return;
    } catch {
      // tried again with less
    }
  }
}

/** Records the current state of a game (called after every action and every bug report). */
/** A test hook run (?steps=… fast-forwards a bot game): not real play, so no journal, intro or ranking. */
export function isTestRun(): boolean {
  return typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('steps');
}

export function recordGame(save: SaveFile, game: GameState) {
  // Test hooks (?steps=…) fast-forward bot games; they are not real play.
  if (isTestRun()) return;
  const j = readJournal();
  const id = gameId(save.setup);
  const now = new Date().toISOString();
  let entry = j.games.find((g) => g.id === id);
  if (!entry) {
    entry = { id, startedAt: now, updatedAt: now, level: levelOf(save.setup), save, result: null };
    j.games.push(entry);
  }
  entry.updatedAt = now;
  entry.save = save;
  entry.result = game.phase === 'over' ? { winner: game.winner ?? 'none', reason: game.endReason ?? '', round: game.round } : null;
  writeJournal(j);
  // The development server keeps the whole game as a file (vite.config.ts, `make gry`).
  if (import.meta.env.DEV && import.meta.env.MODE !== 'test') {
    const plan = plannedGame(save.setup.seed);
    void fetch('/__game', { method: 'POST', body: JSON.stringify({ ...entry, id, ...(plan ? { plan } : {}) }) }).catch(() => undefined);
  }
}

const PLAN_KEY = 'skd-plan';
/** Which game of the plan (planGames.ts) a seed belongs to; kept for the page's reloads. */
function plannedGame(seed: number): string | null {
  const [id, of] = (localStorage.getItem(PLAN_KEY) ?? '').split(':');
  return Number(of) === seed ? id : null;
}
export const markPlanned = (id: string, seed: number) => localStorage.setItem(PLAN_KEY, `${id}:${seed}`);

export interface JournalStats {
  played: number;
  finished: number;
  coop: { won: number; lost: number };
  pvp: { dawn: number; horde: number };
  /** Skirmishes against the computer, whichever faction was played. */
  skirmish: { won: number; lost: number };
  /** Arena matches against the computer (two people at one screen count only as played). */
  arena: { won: number; lost: number };
  /** Finished games against the automaton or bots, where the humans played one side only. */
  won: number;
  lost: number;
  /** Share of won games among `won + lost`, 0–100; null before the first such game. */
  winRate: number | null;
  points: number;
  reports: number;
}

/**
 * The humans' result, or null when there is nobody to credit: an unfinished game, a bots-only game,
 * or a PvP game with humans on both sides (someone won, but so did "you" lose).
 */
export function outcomeOf(g: JournalGame): 'won' | 'lost' | null {
  const side = humanSide(g);
  if (!g.result || !side) return null;
  return g.result.winner === side ? 'won' : 'lost';
}

/** The one faction the humans played, or null (bots only, or humans on both sides). */
function humanSide(g: JournalGame): TeamId | null {
  const sides = [...new Set(g.save.setup.seats.filter((s) => s.controller === 'human').map((s) => s.faction))];
  return sides.length === 1 ? sides[0] : null;
}

/** Points the game scored: nothing unless the humans won it. */
export const gamePoints = (g: JournalGame) => (outcomeOf(g) === 'won' ? pointsFor(g.save.setup, g.level, humanSide(g)!) : 0);

const rate = (won: number, lost: number) => (won + lost ? Math.round((100 * won) / (won + lost)) : null);

export function journalStats(j: Journal = readJournal()): JournalStats {
  const s: JournalStats = { played: j.games.length, finished: 0, coop: { won: 0, lost: 0 }, pvp: { dawn: 0, horde: 0 }, skirmish: { won: 0, lost: 0 }, arena: { won: 0, lost: 0 }, won: 0, lost: 0, winRate: null, points: 0, reports: 0 };
  for (const g of j.games) {
    s.reports += g.save.reports?.length ?? 0;
    if (!g.result) continue;
    s.finished++;
    const o = outcomeOf(g);
    if (g.save.setup.mode === 'coop') {
      if (g.result.winner === 'dawn') s.coop.won++;
      else s.coop.lost++;
    } else if (g.save.setup.mode === 'arena') {
      if (o === 'won') s.arena.won++;
      else if (o === 'lost') s.arena.lost++;
    } else {
      if (g.result.winner === 'dawn') s.pvp.dawn++;
      else s.pvp.horde++;
      if (o) s.skirmish[o]++;
    }
    if (o === 'won') {
      s.won++;
      s.points += gamePoints(g);
    } else if (o === 'lost') s.lost++;
  }
  s.winRate = rate(s.won, s.lost);
  return s;
}

export interface BreakdownRow {
  mode: SetupOptions['mode'];
  mapSize: MapSize;
  /** Arena only: the full 6 on 6 match (counted apart from the quick 3 on 3). */
  arena6?: boolean;
  level: LevelName;
  played: number;
  won: number;
  lost: number;
  winRate: number | null;
  points: number;
}

const MAP_ORDER: MapSize[] = MAP_SIZE_ORDER;
const LEVEL_ORDER: LevelName[] = ['zero', ...BOT_LEVELS, 'custom'];

/** Finished games per mode × map × level (only combinations played at least once), in menu order. */
export function journalBreakdown(j: Journal = readJournal()): BreakdownRow[] {
  const rows = new Map<string, BreakdownRow>();
  for (const g of j.games) {
    // Unfinished games are not part of the record.
    if (!g.result) continue;
    const { mode, mapSize } = g.save.setup;
    const arena6 = mode === 'arena' && g.save.setup.rules.arenaSize === 6;
    const key = `${mode}:${mapSize}:${arena6 ? '6:' : ''}${g.level}`;
    let row = rows.get(key);
    if (!row) rows.set(key, (row = { mode, mapSize, ...(arena6 ? { arena6 } : {}), level: g.level, played: 0, won: 0, lost: 0, winRate: null, points: 0 }));
    row.played++;
    const o = outcomeOf(g);
    if (o === 'won') {
      row.won++;
      row.points += gamePoints(g);
    } else if (o === 'lost') row.lost++;
  }
  const order = (r: BreakdownRow) => ({ coop: 0, pvp: 100, arena: 200 })[r.mode] + MAP_ORDER.indexOf(r.mapSize) * 10 + (r.arena6 ? 5 : 0) + LEVEL_ORDER.indexOf(r.level);
  return [...rows.values()].map((r) => ({ ...r, winRate: rate(r.won, r.lost) })).sort((a, b) => order(a) - order(b));
}

export interface FactionRow { faction: FactionId; played: number; won: number; lost: number; winRate: number | null }

/** Finished games of the humans' side by the faction it played (a side of several factions counts for each), the most played first. */
export function journalFactions(j: Journal = readJournal()): FactionRow[] {
  const rows = new Map<FactionId, FactionRow>();
  for (const g of j.games) {
    const o = outcomeOf(g);
    if (!o) continue;
    for (const f of new Set(g.save.setup.seats.filter((s) => s.controller === 'human').map((s) => (s.race ?? s.faction) as FactionId))) {
      const row = rows.get(f) ?? { faction: f, played: 0, won: 0, lost: 0, winRate: null };
      row.played++;
      row[o]++;
      rows.set(f, row);
    }
  }
  return [...rows.values()].map((r) => ({ ...r, winRate: rate(r.won, r.lost) })).sort((a, b) => b.played - a.played);
}

/** The games of the player's record in the menu: skirmishes and arena matches (no campaigns, trainings or cooperation; the battles of a tournament count as its run). */
export function recordedGames(j: Journal = readJournal()): Journal {
  return { ...j, games: j.games.filter(({ save: { setup: s } }) => s.mode !== 'coop' && !s.campaign && !s.training && !s.expedition) };
}

export interface Tally { won: number; lost: number }
export interface PlayerRecord { skirmish: Tally; arena: Tally; tournament: Tally & { best: number; points: number }; finished: number; won: number; lost: number; winRate: number | null; points: number }

/** "Twoje partie": the three modes of the menu. A tournament is won when every stage is cleared; each of its won battles still gives points. */
export function playerRecord(j: Journal = readJournal()): PlayerRecord {
  const s = journalStats(recordedGames(j));
  const runs = readProfile();
  const points = j.games.filter((g) => g.save.setup.expedition).reduce((n, g) => n + gamePoints(g), 0);
  const tournament = { won: runs.finished, lost: runs.runs - runs.finished, best: runs.bestCleared, points };
  const won = s.won + tournament.won;
  const lost = s.lost + tournament.lost;
  return { skirmish: s.skirmish, arena: s.arena, tournament, finished: s.finished + runs.runs, won, lost, winRate: rate(won, lost), points: s.points + points };
}

export function buildExport(name: string, feedback: string): TesterExport {
  const j = readJournal();
  return {
    kind: 'skd-tester-export',
    exportedAt: new Date().toISOString(),
    testerId: j.testerId,
    name: name.trim(),
    feedback: feedback.trim(),
    userAgent: navigator.userAgent,
    stats: journalStats(j),
    games: j.games,
  };
}
