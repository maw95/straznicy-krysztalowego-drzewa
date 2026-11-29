// The player's progress in the story campaigns, kept in this browser (localStorage): which scenarios are won, what the heroes took out of each won
// scenario (their growth goes on into the next ones), and the difficulty of the computer. A scenario opens when the one before it is won.

import type { Campaign, Scenario } from '../engine/campaign';
import { isBotLevel, type BotLevel, type HeroStart } from '../engine/types';

const KEY = 'skd-campaign';
const HEROES_KEY = 'skd-campaign-heroes';
const LEVEL_KEY = 'skd-campaign-level';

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

/** The heroes' growth going into a scenario: what each hero took out of the latest won scenario before this one in which it fought. */
export function carryBefore(campaign: Campaign, scenario: Scenario): Record<string, HeroStart> {
  const carried = readCarried(campaign.id);
  const out: Record<string, HeroStart> = {};
  for (const s of campaign.scenarios.slice(0, Math.max(0, campaign.scenarios.indexOf(scenario)))) Object.assign(out, carried[s.id] ?? {});
  return out;
}

/** The difficulty of the computer in the campaigns (Normalny until the player picks another). */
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

export function resetProgress(campaignId: string): void {
  const all = readAll(KEY);
  delete all[campaignId];
  writeAll(KEY, all);
  const heroes = readAll(HEROES_KEY);
  delete heroes[campaignId];
  writeAll(HEROES_KEY, heroes);
}

/** A scenario can be played when it is the first or the one before it is won. */
export const isOpen = (campaign: Campaign, scenario: Scenario, done: string[]): boolean => {
  const i = campaign.scenarios.indexOf(scenario);
  return i === 0 || done.includes(campaign.scenarios[i - 1].id);
};
