// A note is one text of the narrator (`text`), or a scene (`lines`): pages of the narrator and of the characters, one after another.
//
// Story notes on hand-made maps: a window with text that opens when a trigger fires. A map lists its notes (customMaps.ts), the engine
// fires each at most once after an action and records it in the log (event "story") and in `state.storyFired`, so replays and online
// games see the same notes. The triggers of one note all have to hold:
//   round     the game has reached that round (1 = the first)
//   faction   it is that faction's turn (adventure), or, with `enter`, that faction's hero stands there
//   enter     a hero stands on the hex at [row, column] of the map's rows
//   beaten    the last battle was between heroes and the hero of that side fell in it
//   defeated  the last battle ended with a unit of this kind (unit id, e.g. "hydra", "cyclops") fallen
//
// The notes of the players' own maps (`when.on`, drawn in the map editor) work side by side: a note is told to the side that set it off, once to each
// side, or once to everybody (`all`):
//   round     the game has reached that round: everybody reads it (or only `faction`)
//   enter     a hero has come to one of the hexes `at`
//   battle    a battle on one of the hexes `at` begins (none given: any battle); `ended`: it is over; `won` / `lost`: over, for the sides that won / lost
//   faction   only this side sets it off

import { mapOf } from './customMaps';
import { key } from './hex';
import { activeHero } from './game';
import { log, logStory } from './log';
import { UNITS, type TeamId } from './data';
import { ALL_TEAM_IDS } from './teams';
import type { GameState } from './types';

export interface StoryWhen {
  round?: number;
  faction?: TeamId;
  enter?: [number, number];
  defeated?: string;
  beaten?: TeamId;
  /** The notes of the players' maps: what sets the note off, on which hexes ([row, column]), and whether everybody reads it. */
  on?: StoryEvent;
  at?: Array<[number, number]>;
  all?: boolean;
}

export const STORY_EVENTS = ['round', 'enter', 'battle', 'ended', 'won', 'lost'] as const;
export type StoryEvent = (typeof STORY_EVENTS)[number];

/** One page of a scene. */
export interface StoryLine {
  /** Who speaks: a unit id, a side = the hero that side plays with in this game, or 'hero' = the one who set the note off (the players' maps). Nobody = the narrator. */
  who?: string;
  text: string;
}

export interface StoryNote {
  id: string;
  title?: string;
  text?: string;
  lines?: StoryLine[];
  when: StoryWhen;
}

const hexAt = ([row, col]: [number, number]) => key({ q: col - Math.floor(row / 2), r: row });

function due(state: GameState, when: StoryWhen): boolean {
  if (when.round === undefined && !when.faction && !when.enter && !when.defeated && !when.beaten) return false;
  if (when.round !== undefined && state.round < when.round) return false;
  const heroes = Object.values(state.heroes).filter((h) => h.alive);
  if (when.enter) {
    const k = hexAt(when.enter);
    if (!heroes.some((h) => h.pos === k && (!when.faction || h.faction === when.faction))) return false;
  } else if (when.faction) {
    const active = state.phase === 'adventure' ? activeHero(state) : null;
    if (!active || active.faction !== when.faction) return false;
  }
  if (when.defeated && !state.lastBattle?.units.some((u) => u.defId === when.defeated && !u.alive)) return false;
  if (when.beaten) {
    const b = state.lastBattle;
    if (b?.kind !== 'heroes' || !b.units.some((u) => !u.alive && state.heroes[u.defId]?.faction === when.beaten)) return false;
  }
  return true;
}

const isTeam = (who: string): who is TeamId => (ALL_TEAM_IDS as readonly string[]).includes(who);
/** Who speaks a line in this game: a side stands for its first hero. */
const speaker = (state: GameState, who: string) => (isTeam(who) ? state.setup.seats?.find((s) => s.faction === who)?.heroId ?? Object.values(state.heroes).find((h) => h.faction === who)?.id : who);

/** What the notes of a player's map need to know from before an action. */
export interface StoryBefore {
  pos: Record<string, string>;
  battle: { mapHex: string; sides: Array<{ side: TeamId; hero?: string }> } | null;
  report?: number;
}

const battleOf = (state: GameState): StoryBefore['battle'] => {
  const b = state.battle;
  if (!b) return null;
  return { mapHex: b.mapHex, sides: [{ side: b.attacker, hero: b.attackerHero }, { side: b.defender, hero: b.defenderHero ?? undefined }].flatMap((s) => (s.side === 'neutral' ? [] : [{ side: s.side, hero: s.hero }])) };
};

/** Taken before an action; nothing on the maps without such notes. */
export function storyBefore(state: GameState): StoryBefore | undefined {
  if (!state.setup.customMap?.story?.some((n) => n.when.on)) return undefined;
  return { pos: Object.fromEntries(Object.values(state.heroes).filter((h) => h.alive).map((h) => [h.id, h.pos])), battle: battleOf(state), report: state.lastBattle?.id };
}

/** The sides that set a note off with the last action, and their heroes. */
function witnesses(state: GameState, before: StoryBefore | undefined, w: StoryWhen): Array<{ side: TeamId; hero?: string }> {
  const heroes = Object.values(state.heroes);
  if (w.on === 'round') return state.round >= (w.round ?? 1) ? [...new Set(heroes.map((h) => h.faction))].map((side) => ({ side })) : [];
  if (!before) return [];
  const hexes = new Set((w.at ?? []).map(hexAt));
  if (w.on === 'enter') return heroes.filter((h) => h.alive && hexes.has(h.pos) && before.pos[h.id] !== h.pos).map((h) => ({ side: h.faction, hero: h.id }));
  const over = before.battle && state.lastBattle && state.lastBattle.id !== before.report;
  const battle = w.on === 'battle' ? (!before.battle || over ? battleOf(state) : null) : over ? before.battle : null;
  if (!battle || (hexes.size && !hexes.has(battle.mapHex))) return [];
  const winner = state.lastBattle?.winner;
  return battle.sides.filter((s) => (w.on === 'won' ? winner === s.side : w.on === 'lost' ? winner !== s.side && winner !== 'draw' : true));
}

/** Tells a note of a player's map to those who have just set it off. */
function tell(state: GameState, before: StoryBefore | undefined, n: StoryNote): void {
  const fired = state.storyFired ?? [];
  if (fired.includes(n.id) || !n.lines?.length) return;
  const all = n.when.all || (n.when.on === 'round' && !n.when.faction);
  const seen = (side: TeamId) => `${n.id}@${side}`;
  const now = witnesses(state, before, n.when).filter((s) => (!n.when.faction || s.side === n.when.faction) && !fired.includes(seen(s.side)));
  if (!now.length) return;
  state.storyFired = [...fired, ...(all ? [n.id] : [...new Set(now.map((s) => seen(s.side)))])];
  const lines = n.lines.map((l) => {
    const who = l.who === 'hero' ? now.find((s) => s.hero)?.hero : l.who && speaker(state, l.who);
    return { ...(who ? { who } : {}), text: l.text };
  });
  const by = all ? undefined : now.map((s) => s.side);
  lines.forEach((l, i) => logStory(state, l.who ? `${UNITS[l.who]?.name ?? l.who}: ${l.text}` : l.text, by, i ? undefined : { type: 'story', id: n.id, lines }));
}

/** Fires the notes whose triggers hold now and that have not been shown yet (called after every action, with what `storyBefore` took before it). */
export function fireStory(state: GameState, before?: StoryBefore): void {
  const notes = mapOf(state.setup)?.story;
  if (!notes?.length || state.setup.mapShape !== 'custom') return;
  const fired = state.storyFired ?? [];
  for (const n of notes) {
    if (n.when.on) {
      tell(state, before, n);
      continue;
    }
    if (fired.includes(n.id) || !due(state, n.when)) continue;
    state.storyFired = [...(state.storyFired ?? []), n.id];
    if (n.lines) {
      const lines = n.lines.map((l) => {
        const who = l.who && speaker(state, l.who);
        return { ...(who ? { who } : {}), text: l.text };
      });
      // The event opens the scene; the log keeps it line by line.
      lines.forEach((l, i) => log(state, 'info', l.who ? `${UNITS[l.who]?.name ?? l.who}: ${l.text}` : l.text, undefined, i ? undefined : { type: 'story', id: n.id, lines }));
      continue;
    }
    const text = n.text ?? '';
    // On a player's map the words at the start are for everybody at the table.
    if (state.setup.customMap) logStory(state, n.title ? `${n.title}: ${text}` : text, undefined, { type: 'story', id: n.id, ...(n.title ? { title: n.title } : {}), text });
    else log(state, 'info', n.title ? `${n.title}: ${text}` : text, undefined, { type: 'story', id: n.id, ...(n.title ? { title: n.title } : {}), text });
  }
}
