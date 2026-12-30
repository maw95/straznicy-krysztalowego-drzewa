// Level 5 "Królestwo" (digital, rule `realm`, built on level 4): the second hero. A player hires one commander in the tavern of an own settlement:
// an archetype (warrior, archer, sage) with a drawn name, its own pawn, experience, skills and artifacts. It fights with the faction's supports
// like the main hero does (supports are shared by the faction since level 3). A fallen hero (commander or main) can be bought back in a tavern,
// any number of times; a side that has lost its heroes stays in the game while it holds a settlement (author's decision 1.12, backlog 105).
// Every number is provisional. Design: docs/zasady/MECHANIKI_I_POZIOMY.md ("Poziom 5").

import { raceOf } from './teams';
import { FACTION_NAMES, UNITS, type FactionId, type TeamId } from './data';
import { levelOf } from './growth';
import { log } from './log';
import type { GameState, HeroState } from './types';

export const REALM = {
  /** Gold a commander costs in the tavern. */
  hireGold: 8,
  /** Buying a fallen commander back: this much gold plus so much for each of its levels. */
  ransomBase: 3,
  ransomPerLevel: 2,
  /** Buying a fallen main hero back: dearer, so that a risky fight is a real choice (author 1.12: "cena niemała, zależna od poziomu"). */
  mainRansomBase: 8,
  mainRansomPerLevel: 3,
  /** Rounds a fallen hero is away before it can be bought back. */
  ransomRounds: 1,
};

export type Archetype = 'warrior' | 'archer' | 'sage';
export const ARCHETYPE_NAMES: Record<Archetype, string> = { warrior: 'wojownik', archer: 'łucznik', sage: 'mędrzec' };

/** The commanders of each faction, by archetype (unit definitions in data.ts). */
export const COMMANDERS: Record<FactionId, Record<Archetype, string>> = {
  dawn: { warrior: 'dawnKnight', archer: 'dawnHuntress', sage: 'dawnSage' },
  horde: { warrior: 'hordeWarlord', archer: 'hordeCrossbow', sage: 'hordeShadow' },
  herds: { warrior: 'aurochsScout', archer: 'eagleHunter', sage: 'planetnik' },
  undead: { warrior: 'wardCaptain', archer: 'spectralArcher', sage: 'penitentMonk' },
  clans: { warrior: 'clanWarrior', archer: 'mountainCrossbow', sage: 'forgePriest' },
  frost: { warrior: 'iceKnight', archer: 'ermineHuntress', sage: 'frostWitch' },
  free: { warrior: 'martenSlasher', archer: 'foxCaptain', sage: 'hareHerbalist' },
  sands: { warrior: 'sphinxWarden', archer: 'caravanArcher', sage: 'desertAstrologer' },
  swarm: { warrior: 'beetleGuard', archer: 'fireflyArcher', sage: 'mushroomSeer' },
  tides: { warrior: 'tritonGuard', archer: 'harpooneer', sage: 'sirenSinger' },
};

export const archetypeOf = (unitId: string): Archetype | null => {
  for (const f of Object.keys(COMMANDERS) as FactionId[]) for (const a of Object.keys(COMMANDERS[f]) as Archetype[]) if (COMMANDERS[f][a] === unitId) return a;
  return null;
};

/** What a hero is called on the screen: the name of its card (commanders have no names of their own; an old save may still hold one, it is not shown). */
export const heroLabel = (hero: Pick<HeroState, 'id'>): string => UNITS[hero.id].name;

/** The player's commander (alive or fallen), if it has hired one. */
export const commanderOf = (state: GameState, playerId: string | null): HeroState | undefined =>
  playerId ? Object.values(state.heroes).find((h) => h.secondary && h.playerId === playerId) : undefined;

/** The commanders a player of this faction may still hire (each archetype serves one player of the faction). */
export const freeCommanders = (state: GameState, f: TeamId): string[] => Object.values(COMMANDERS[raceOf(state, f)]).filter((id) => !state.heroes[id]);

export const ransomPrice = (hero: HeroState): number =>
  hero.secondary ? REALM.ransomBase + REALM.ransomPerLevel * levelOf(hero) : REALM.mainRansomBase + REALM.mainRansomPerLevel * levelOf(hero);

/**
 * Whether a side whose heroes have all fallen is still in the game (levels Królestwo and Imperium, any goal but Survival, where holding out with a
 * living hero is the goal itself): it holds a settlement, so it can buy a hero back and still reach its goal.
 */
export function mayComeBack(state: GameState, f: TeamId): boolean {
  if (!state.rules.realm || state.rules.objective === 'survival') return false;
  return Object.values(state.kingdom?.settlements ?? {}).some((s) => s.owner === f);
}

/**
 * A fallen main hero of a player that can come back and has no living commander (whose turn would serve): it keeps its place in the turn order,
 * and in its turn the player may only buy a hero back, hire or build.
 */
export const awaitsRansom = (state: GameState, hero: HeroState | null | undefined): boolean =>
  Boolean(hero && !hero.alive && !hero.secondary && hero.playerId && hero.fallen !== undefined && mayComeBack(state, hero.faction)) &&
  !Object.values(state.heroes).some((c) => c.secondary && c.alive && c.playerId === hero!.playerId);

/** Whether a fallen hero can be bought back now: a round has passed since it fell and its side is still in the game. */
export function mayRansom(state: GameState, hero: HeroState): boolean {
  if (hero.alive || hero.fallen === undefined || !hero.playerId) return false;
  if (state.round - hero.fallen < REALM.ransomRounds) return false;
  return mayComeBack(state, hero.faction);
}

/** The fallen heroes a player could buy back now or later (main hero first). */
export const fallenOf = (state: GameState, playerId: string | null): HeroState[] =>
  playerId ? Object.values(state.heroes).filter((h) => h.playerId === playerId && !h.alive && h.fallen !== undefined).sort((a, b) => Number(Boolean(a.secondary)) - Number(Boolean(b.secondary))) : [];

/** A hero falls (a commander always; a main hero when its side can come back): it keeps its level, skills and spells, loses what it carried. */
export function heroFalls(state: GameState, hero: HeroState): void {
  hero.fallen = state.round;
  // A skill or treasure still to be chosen is lost with the fall.
  delete hero.offer;
  delete hero.treasurePick;
  if (Object.keys(hero.gear ?? {}).length || hero.pack?.length) log(state, 'info', `${heroLabel(hero)} traci swoje artefakty.`);
  hero.gear = {};
  hero.pack = [];
  log(state, 'info', `${FACTION_NAMES[raceOf(state, hero.faction)]}: ${heroLabel(hero)} może wrócić za wykupem w karczmie (${ransomPrice(hero)} zł, od następnej rundy).`, hero.faction);
}
