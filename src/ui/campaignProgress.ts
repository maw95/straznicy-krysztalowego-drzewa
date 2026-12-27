// The player's progress in the story campaigns, kept in this browser (localStorage): which scenarios are won, what the heroes took out of each won
// scenario (their growth goes on into the next ones), and the difficulty of the computer. A scenario opens when the one before it is won.

import { aidFor, burdenOf, CAMPAIGNS, type Campaign, type Scenario } from '../engine/campaign';
import { isBotLevel, type BotLevel, type HeroStart } from '../engine/types';

const KEY = 'skd-campaign';
const HEROES_KEY = 'skd-campaign-heroes';
const CHOICES_KEY = 'skd-campaign-choices';
const LEVEL_KEY = 'skd-campaign-level';
const NAME_KEY = 'skd-campaign-name';
const SCORES_KEY = 'skd-campaign-scores';
const HALL_KEY = 'skd-campaign-hall';

function readAll(key: string): Record<string, unknown> {
  try {
    const all = JSON.parse(localStorage.getItem(key) ?? '{}') as unknown;
    return all && typeof all === 'object' && !Array.isArray(all) ? (all as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function writeAll(key: string, all: Record<string, unknown>): void {
  try {
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    /* private mode: the progress lives for this visit only */
  }
}

export function readDone(campaignId: string): string[] {
  const done = readAll(KEY)[campaignId];
  return Array.isArray(done) ? done.filter((x): x is string => typeof x === 'string') : [];
}

/** Remembers a won scenario (once). */
export function markDone(campaignId: string, scenarioId: string): void {
  const done = readDone(campaignId);
  if (done.includes(scenarioId)) return;
  writeAll(KEY, { ...readAll(KEY), [campaignId]: [...done, scenarioId] });
}

type Carried = Record<string, Record<string, HeroStart>>;

/** What the heroes took out of each won scenario of a campaign, by scenario id. */
function readCarried(campaignId: string): Carried {
  const c = readAll(HEROES_KEY)[campaignId];
  return c && typeof c === 'object' && !Array.isArray(c) ? (c as Carried) : {};
}

/** Remembers what the heroes took out of a won scenario (a replay overwrites it). */
export function saveCarry(campaignId: string, scenarioId: string, heroes: Record<string, HeroStart>): void {
  writeAll(HEROES_KEY, { ...readAll(HEROES_KEY), [campaignId]: { ...readCarried(campaignId), [scenarioId]: heroes } });
}

/** The heroes' growth going into a scenario: what each hero took out of the latest won scenario before this one in which it fought. In the finale the
 * heroes come from the campaigns of their factions and from the finale campaigns before this one. */
export function carryBefore(campaign: Campaign, scenario: Scenario): Record<string, HeroStart> {
  const out: Record<string, HeroStart> = {};
  if (campaign.finale)
    for (const c of CAMPAIGNS.slice(0, CAMPAIGNS.indexOf(campaign))) {
      const before = readCarried(c.id);
      for (const s of c.scenarios) Object.assign(out, before[s.id] ?? {});
    }
  const carried = readCarried(campaign.id);
  for (const s of campaign.scenarios.slice(0, Math.max(0, campaign.scenarios.indexOf(scenario)))) Object.assign(out, carried[s.id] ?? {});
  return out;
}

/** The difficulty of the computer in the campaigns (Równy bój until the player picks another). */
export function readLevel(): BotLevel {
  try {
    const v = localStorage.getItem(LEVEL_KEY);
    return isBotLevel(v) ? v : 'normal';
  } catch {
    return 'normal';
  }
}

export function saveLevel(level: BotLevel): void {
  try {
    localStorage.setItem(LEVEL_KEY, level);
  } catch {
    /* private mode */
  }
}

/** What the player chose after the scenarios of a campaign: the option taken (0 or 1), by scenario id. */
export function readChoices(campaignId: string): Record<string, number> {
  const c = readAll(CHOICES_KEY)[campaignId];
  return c && typeof c === 'object' && !Array.isArray(c) ? (Object.fromEntries(Object.entries(c).filter(([, v]) => v === 0 || v === 1)) as Record<string, number>) : {};
}

export function saveChoice(campaignId: string, scenarioId: string, option: number): void {
  writeAll(CHOICES_KEY, { ...readAll(CHOICES_KEY), [campaignId]: { ...readChoices(campaignId), [scenarioId]: option } });
}

/** What the player's choices do to a scenario: the price of the one before it, or the help in the last battle of the story (below zero). */
export const burdenBefore = (campaign: Campaign, scenario: Scenario): number =>
  burdenOf(campaign, scenario, readChoices(campaign.id)) - aidFor(campaign, scenario, readChoices);

/** Every scenario of the campaign is won. */
export const isFinished = (campaign: Campaign): boolean => {
  const done = readDone(campaign.id);
  return campaign.scenarios.every((s) => done.includes(s.id));
};

/** Starting again: the progress, the heroes, the choices, the name and the scores go; the run's line in the hall of fame stays as it was. */
export function resetProgress(campaignId: string): void {
  for (const key of [KEY, HEROES_KEY, NAME_KEY, SCORES_KEY, CHOICES_KEY]) {
    const all = readAll(key);
    delete all[campaignId];
    writeAll(key, all);
  }
}

/** The name the player signed this campaign's run with, with the id of the run (a new run starts after "Zacznij kampanię od nowa"). */
export interface Signature {
  name: string;
  run: string;
  /** When the run was signed (ms). */
  at: number;
}

export const NAME_MIN = 2;
export const NAME_MAX = 16;
/** The name as it is kept: single spaces, at most NAME_MAX characters. */
export const cleanName = (name: string): string => name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);

export function readSignature(campaignId: string): Signature | null {
  const s = readAll(NAME_KEY)[campaignId] as Partial<Signature> | undefined;
  return s && typeof s.name === 'string' && typeof s.run === 'string' ? { name: s.name, run: s.run, at: Number(s.at) || 0 } : null;
}

export function sign(campaignId: string, name: string): Signature {
  const sig: Signature = { name: cleanName(name), run: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, at: Date.now() };
  writeAll(NAME_KEY, { ...readAll(NAME_KEY), [campaignId]: sig });
  return sig;
}

/** The player changes the name of the current run (or signs a new run): the run's line in the hall of fame follows. */
export function rename(campaignId: string, name: string): Signature {
  const old = readSignature(campaignId);
  if (!old) return sign(campaignId, name);
  const sig = { ...old, name: cleanName(name) };
  writeAll(NAME_KEY, { ...readAll(NAME_KEY), [campaignId]: sig });
  try {
    localStorage.setItem(HALL_KEY, JSON.stringify(readHall().map((e) => (e.run === sig.run ? { ...e, name: sig.name } : e))));
  } catch {
    /* private mode */
  }
  return sig;
}

/** The best score of each won scenario of the current run, by scenario id. */
export function readScores(campaignId: string): Record<string, number> {
  const s = readAll(SCORES_KEY)[campaignId];
  return s && typeof s === 'object' && !Array.isArray(s) ? Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v === 'number')) as Record<string, number> : {};
}

/** One line of the hall of fame kept in this browser: a run of a campaign, finished or still going. */
export interface HallEntry {
  run: string;
  campaign: string;
  name: string;
  /** Scenarios won so far. */
  won: number;
  points: number;
  /** When the line last changed (ms). */
  at: number;
}

export function readHall(): HallEntry[] {
  try {
    const all = JSON.parse(localStorage.getItem(HALL_KEY) ?? '[]') as unknown;
    return Array.isArray(all) ? all.filter((e): e is HallEntry => Boolean(e) && typeof e.run === 'string' && typeof e.campaign === 'string' && typeof e.name === 'string' && typeof e.points === 'number') : [];
  } catch {
    return [];
  }
}

/** The hall of fame of one campaign: the most points first, then the most scenarios, then the earliest. */
export const hallOf = (campaignId: string, hall = readHall()): HallEntry[] =>
  hall.filter((e) => e.campaign === campaignId).sort((a, b) => b.points - a.points || b.won - a.won || a.at - b.at);

/**
 * A won scenario: its score is kept if it beats the best one of this run, and the run's line in the hall of fame is brought up to date
 * (a run without a signature, from before the names, gets one under the default name). Returns the run's line.
 */
export function recordScore(campaignId: string, scenarioId: string, total: number, fallbackName = 'Gracz'): HallEntry {
  const scores = readScores(campaignId);
  if (!(scores[scenarioId] >= total)) writeAll(SCORES_KEY, { ...readAll(SCORES_KEY), [campaignId]: { ...scores, [scenarioId]: total } });
  const best = readScores(campaignId);
  const sig = readSignature(campaignId) ?? sign(campaignId, fallbackName);
  const line: HallEntry = { run: sig.run, campaign: campaignId, name: sig.name, won: readDone(campaignId).length, points: Object.values(best).reduce((a, b) => a + b, 0), at: Date.now() };
  const hall = readHall().filter((e) => e.run !== sig.run);
  try {
    localStorage.setItem(HALL_KEY, JSON.stringify([...hall, line]));
  } catch {
    /* private mode */
  }
  return line;
}

/** A scenario can be played when it is the first or the one before it is won. */
export const isOpen = (campaign: Campaign, scenario: Scenario, done: string[]): boolean => {
  const i = campaign.scenarios.indexOf(scenario);
  return i === 0 || done.includes(campaign.scenarios[i - 1].id);
};
