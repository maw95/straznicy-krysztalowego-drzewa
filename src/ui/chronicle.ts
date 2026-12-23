// The player's Chronicle: which entries are open and which have been read, kept in this browser (localStorage). An entry opens by playing: a people and a hero
// once the player leads them or meets them in battle, a creature once it stands in a battle of theirs, a place once a campaign scenario set there is won (or a
// game is won with the people whose Relic lies there). The won campaign scenarios are read from the campaign's own progress, so an old player starts with
// everything their campaigns have already shown.

import { PEOPLES, PLACES } from '../content/chronicle';
import { UNIT_QUOTES } from '../content/quotes';
import { CAMPAIGNS } from '../engine/campaign';
import { UNITS, type FactionId, type TeamId } from '../engine/data';
import { raceOf } from '../engine/teams';
import type { GameState } from '../engine/types';
import { readDone } from './campaignProgress';

/** `people:<faction>`, `unit:<id>` (heroes and creatures), `place:<id>`, `secrets` (the second page of every people). */
export type EntryId = string;

export const PEOPLE_IDS = Object.keys(PEOPLES) as FactionId[];
export const HERO_IDS = Object.keys(UNIT_QUOTES).filter((id) => UNITS[id]?.kind === 'hero');
/** The tentacle is a part of the Kraken, not a creature of its own. */
export const CREATURE_IDS = Object.keys(UNIT_QUOTES).filter((id) => UNITS[id] && UNITS[id].kind !== 'hero' && id !== 'tentacle');
export const ALL_ENTRIES: EntryId[] = [...PLACES.map((p) => `place:${p.id}`), ...PEOPLE_IDS.map((f) => `people:${f}`), ...[...HERO_IDS, ...CREATURE_IDS].map((id) => `unit:${id}`)];
const KNOWN = new Set<EntryId>([...ALL_ENTRIES, 'secrets']);
/** The campaign that gives the peoples' song back, and with it what happened a hundred years ago. */
const SECRETS_AFTER = 'piesn-kamieni';

const KEY = 'skd-chronicle';
const READ_KEY = 'skd-chronicle-read';
/** What a browser without storage remembers: this visit only. */
const memory = new Map<string, Set<EntryId>>();

function load(key: string): Set<EntryId> {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown;
    if (Array.isArray(list) && list.length) return new Set(list.filter((x): x is string => typeof x === 'string' && KNOWN.has(x)));
  } catch {
    // Unreadable or no storage: fall through.
  }
  return new Set(memory.get(key) ?? []);
}

function store(key: string, ids: Set<EntryId>): void {
  memory.set(key, ids);
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    // Private mode: `memory` holds it.
  }
}

/** What the won campaign scenarios open. */
function fromCampaigns(): EntryId[] {
  const out: EntryId[] = [];
  for (const c of CAMPAIGNS) {
    const done = new Set(readDone(c.id));
    if (!done.size) continue;
    for (const s of c.scenarios) {
      if (!done.has(s.id)) continue;
      out.push(`people:${s.faction ?? c.faction}`, `people:${s.enemy}`, `unit:${s.hero}`);
      if (s.foe) out.push(`unit:${s.foe}`);
      for (const p of PLACES) if (p.scenarios.includes(s.id)) out.push(`place:${p.id}`);
    }
    if (c.id === SECRETS_AFTER && c.scenarios.every((s) => done.has(s.id))) out.push('secrets');
  }
  return out;
}

/** The open entries. */
export const openEntries = (): Set<EntryId> => new Set([...load(KEY), ...fromCampaigns()].filter((id) => KNOWN.has(id)));

export const readEntries = (): Set<EntryId> => load(READ_KEY);

export function markRead(id: EntryId): void {
  const read = readEntries();
  if (read.has(id)) return;
  store(READ_KEY, read.add(id));
}

/** How many open entries wait to be read (the number on the menu's button). */
export function unreadCount(): number {
  const read = readEntries();
  return [...openEntries()].filter((id) => id !== 'secrets' && !read.has(id)).length;
}

/**
 * What a moment of a game shows the player who leads the sides in `mine`: their peoples and heroes, everyone in a battle one of their sides fights in, and after
 * a win the seat of their people. `state` must be the state as this player may see it (hidden units left out).
 */
export function entriesIn(state: GameState, mine: readonly TeamId[]): EntryId[] {
  if (!mine.length) return [];
  const out: EntryId[] = [];
  const unit = (id: string) => {
    out.push(`unit:${id}`);
    const side = UNITS[id]?.side;
    if (UNITS[id]?.kind === 'hero' && side) out.push(`people:${side}`);
  };
  for (const h of Object.values(state.heroes)) if (mine.includes(h.faction)) unit(h.id);
  for (const f of mine) out.push(`people:${raceOf(state, f)}`);
  const b = state.battle;
  if (b && (mine.includes(b.attacker as TeamId) || mine.includes(b.defender as TeamId))) for (const u of Object.values(b.units)) unit(u.defId);
  if (state.phase === 'over' && state.winner && mine.includes(state.winner as TeamId)) {
    const people = raceOf(state, state.winner as TeamId);
    for (const p of PLACES) if (p.seat === people) out.push(`place:${p.id}`);
  }
  return out;
}

/** Opens entries; returns those that were not open before. */
export function discover(ids: readonly EntryId[]): EntryId[] {
  const had = load(KEY);
  const fresh = [...new Set(ids)].filter((id) => KNOWN.has(id) && !had.has(id));
  if (!fresh.length) return [];
  const known = openEntries();
  store(KEY, new Set([...had, ...fresh]));
  return fresh.filter((id) => !known.has(id));
}

/** Where a closed place can be found: the campaign of the first scenario that opens it. */
export function placeCampaign(placeId: string): string | undefined {
  const place = PLACES.find((p) => p.id === placeId);
  return CAMPAIGNS.find((c) => c.scenarios.some((s) => place?.scenarios.includes(s.id)))?.name;
}
