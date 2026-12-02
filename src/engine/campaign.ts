// The story campaigns: one per playable faction, each a list of scenarios on hand-drawn maps with their own goal, level of complexity, hero, enemy faction
// and story (docs/KAMPANIA.md). The content lives in src/engine/campaigns/<faction>.ts; this file holds the shapes and turns a scenario into the set-up of
// an ordinary game (`scenarioSetup`), marked with `setup.campaign` so that the screen tells the story and keeps the progress.
//
// A hero's growth goes on from one scenario to the next: what a hero of the campaign's faction had at the end of a won scenario (experience, skills, worn
// artifacts, spells) comes back the next time it leads a scenario, through `setup.heroStart`. Each chapter bounds it: a level cap (so a hero that grew
// fast does not run away with the campaign) and a floor (a hero that joins late, or a player who lost a hero, still starts at the chapter's level, choosing
// the missing skills at the start). The enemy's hero starts with the chapter's experience too. The rules know nothing more of the campaign.

import { registerCustomMap, type CustomMap } from './customMaps';
import { FACTION_HEROES, FACTION_NAMES, type FactionId, type TeamId } from './data';
import { GROWTH } from './growth';
import { resolveTier, withRuleset, type Tier } from './presets';
import { raceOf, seatTable } from './teams';
import { levelSettings, type BotLevel, type GameState, type HeroStart, type ObjectiveId, type RulesConfig, type SeatSetup, type SetupOptions } from './types';
import { DAWN_CAMPAIGN } from './campaigns/dawn';
import { HORDE_CAMPAIGN } from './campaigns/horde';
import { HERDS_CAMPAIGN } from './campaigns/herds';
import { CLANS_CAMPAIGN } from './campaigns/clans';
import { TIDES_CAMPAIGN } from './campaigns/tides';

export interface Scenario {
  id: string;
  title: string;
  /** One line for the list of scenarios. */
  tagline: string;
  /** What is told before the game, a paragraph at a time. */
  intro: string[];
  /** What is told after a win and after a loss. */
  win: string[];
  lose: string[];
  /** The rules of the game: a level of the ladder (with hero growth) and the goal. */
  tier: Exclude<Tier, 'adventure' | 'custom'>;
  objective: ObjectiveId;
  /** The hero the player leads (a hero of the campaign's faction): its growth goes on through the campaign. */
  hero: string;
  /** The faction of the computer. */
  enemy: FactionId;
  /** Goals with two roles (crystals, survival): the player takes the second one (the ritual at the Tree, the waves) instead of the first. */
  second?: boolean;
  /** The map of the scenario (registered in `CUSTOM_MAPS`, flagged `campaign`) and the size its numbers (guardians, treasures, rounds) follow. */
  map: CustomMap;
  size: SetupOptions['mapSize'];
  /**
   * The scenario's own balance lever (2.12, measured with `scripts/sim/kampania-stroj.ts`): above 0 it helps the player, below 0 the computer.
   * See `balanceOf`. Missing = 0.
   */
  balance?: number;
}

export interface Campaign {
  id: string;
  /** The faction the player leads in every scenario. */
  faction: FactionId;
  name: string;
  tagline: string;
  /** A few sentences for the campaign's page. */
  description: string[];
  scenarios: Scenario[];
  /** What is told when the last scenario is won. */
  ending: string[];
}

/** The campaigns of the game, one for each finished faction (the order of the buttons). */
export const CAMPAIGNS: Campaign[] = [DAWN_CAMPAIGN, HORDE_CAMPAIGN, HERDS_CAMPAIGN, CLANS_CAMPAIGN, TIDES_CAMPAIGN];
for (const c of CAMPAIGNS) for (const s of c.scenarios) registerCustomMap(s.map);

export const campaignById = (id: string): Campaign | undefined => CAMPAIGNS.find((c) => c.id === id);

/**
 * The growth of a chapter (the scenario's place in its campaign): the highest level a hero brings into it, the experience a hero starts with at least,
 * and the experience of the computer's hero. Experience for level n is GROWTH.thresholds[n - 2].
 */
export const CHAPTER_GROWTH: Array<{ cap: number; floor: number; enemy: number }> = [
  { cap: 1, floor: 0, enemy: 0 },
  { cap: 3, floor: 0, enemy: 3 },
  { cap: 4, floor: 3, enemy: 7 },
  { cap: 5, floor: 7, enemy: 12 },
  { cap: 6, floor: 12, enemy: 18 },
  { cap: 7, floor: 18, enemy: 26 },
  { cap: 8, floor: 26, enemy: 38 },
  { cap: 9, floor: 38, enemy: 56 },
];
export const chapterOf = (campaign: Campaign, scenario: Scenario) => CHAPTER_GROWTH[Math.min(campaign.scenarios.indexOf(scenario), CHAPTER_GROWTH.length - 1)];

/** Experience a hero needs for a level (0 for level 1). */
const xpFor = (level: number) => (level <= 1 ? 0 : GROWTH.thresholds[level - 2]);

/** What a hero brings into a scenario: its growth so far (`carried`), cut to the chapter's level cap and lifted to its floor. */
export function heroStartFor(campaign: Campaign, scenario: Scenario, carried: HeroStart | undefined): HeroStart {
  const { cap, floor } = chapterOf(campaign, scenario);
  const skills = (carried?.skills ?? []).slice(0, Math.max(0, cap - 1));
  const xp = Math.max(floor, Math.min(carried?.xp ?? 0, xpFor(cap)), xpFor(skills.length + 1));
  return { xp, ...(skills.length ? { skills } : {}), ...(carried?.gear ? { gear: { ...carried.gear } } : {}), ...(carried?.spells?.length ? { spells: [...carried.spells] } : {}) };
}

/** The levels of the computer at a campaign table, by the difficulty chosen on the campaign's page. */
export const CAMPAIGN_LEVELS: Array<{ level: BotLevel; name: string }> = [
  { level: 'kids', name: 'Łatwy' },
  { level: 'normal', name: 'Normalny' },
  { level: 'hard', name: 'Trudny' },
];

/**
 * The set-up of the game of a scenario: the rules of its level of the ladder on its own map, the player's faction and hero against a bot of the enemy
 * faction (a hero of it by the seed), the heroes' growth from `carry` (by hero id) bounded by the chapter. `playerName` is the name the player
 * signed the campaign with (the seat's name at the table).
 */
export function scenarioSetup(campaign: Campaign, scenario: Scenario, seed: number, carry: Record<string, HeroStart> = {}, botLevel: BotLevel = 'normal', playerName = 'Gracz'): SetupOptions {
  const preset = levelSettings('normal', 'pvp');
  const sw = resolveTier(scenario.tier, { objective: scenario.objective, shape: 'custom', customMapId: scenario.map.id, growth: true });
  const enemyHero = FACTION_HEROES[scenario.enemy][seed % FACTION_HEROES[scenario.enemy].length];
  const player: SeatSetup = { name: playerName.trim() || 'Gracz', faction: 'dawn', race: campaign.faction, controller: 'human', heroId: scenario.hero };
  const bot: SeatSetup = { name: FACTION_NAMES[scenario.enemy], faction: 'horde', race: scenario.enemy, controller: 'bot', heroId: enemyHero, botLevel };
  const base: SetupOptions = {
    mode: 'pvp',
    mapSize: scenario.size,
    battleMode: preset.battleMode,
    seed,
    seatLevels: true,
    seats: seatTable(scenario.second ? [bot, player] : [player, bot]),
    rules: preset.rules,
  };
  const setup = withRuleset(base, true, sw.objective, 'custom', scenario.map.id, sw.growth, sw.kingdom, sw.economy, sw.realm, sw.empire);
  const tune = balanceOf(chapterOf(campaign, scenario).enemy, scenario.balance ?? 0, Boolean(scenario.second));
  const enemyXp = tune.enemyXp;
  return {
    ...setup,
    ...(tune.rules ? { rules: { ...setup.rules, ...tune.rules } } : {}),
    campaign: { id: campaign.id, scenario: scenario.id },
    heroStart: { [scenario.hero]: heroStartFor(campaign, scenario, carry[scenario.hero]), ...(enemyXp ? { [enemyHero]: { xp: enemyXp } } : {}) },
  };
}

/**
 * A scenario's balance lever (`second`: the player takes the goal's second role, so it sits on the second team). Helping the player
 * (1-3) the enemy hero starts with less of the chapter's experience (two thirds, a third, none), then (4-8) the player gets 1-5 random treasures.
 * Helping the computer (-1 to -4) the enemy hero starts with 35% more experience a step, then (-5 to -9) the computer gets 1-5 random treasures.
 */
export function balanceOf(chapterEnemyXp: number, k: number, second = false): { enemyXp: number; rules?: Partial<RulesConfig> } {
  const none = { resurrections: 0, others: 0 };
  const treasures = (forPlayer: boolean, n: number): Partial<RulesConfig> =>
    forPlayer !== second ? { dawnStartTreasures: { ...none, random: n } } : { hordeStartTreasures: { ...none, random: n } };
  if (k > 0) {
    const enemyXp = Math.round(chapterEnemyXp * Math.max(0, 1 - k / 3));
    return { enemyXp, ...(k > 3 ? { rules: treasures(true, Math.min(5, k - 3)) } : {}) };
  }
  if (k < 0) {
    const up = Math.min(4, -k);
    const enemyXp = Math.round(Math.max(chapterEnemyXp, 3) * (1 + 0.35 * up));
    return { enemyXp, ...(-k > 4 ? { rules: treasures(false, Math.min(5, -k - 4)) } : {}) };
  }
  return { enemyXp: chapterEnemyXp };
}

/** The side the player of a campaign game sits on. */
export const playerSide = (setup: Pick<SetupOptions, 'seats'>): TeamId => setup.seats.find((s) => s.controller === 'human')?.faction ?? 'dawn';

/** Whether the player won the game of a scenario. */
export const campaignWon = (state: Pick<GameState, 'setup' | 'winner' | 'phase'>): boolean => state.phase === 'over' && state.winner === playerSide(state.setup);

/**
 * What the scenario's hero takes into the next scenario: its experience, skills, worn artifacts and spells. Commanders stay behind, and so does a
 * hero that replaced a fallen one (a role-tuning lever of some maps): only the hero the story is about carries its growth on.
 */
export function carryFrom(state: GameState, campaign: Campaign): Record<string, HeroStart> {
  const out: Record<string, HeroStart> = {};
  const hero = scenarioOf(state.setup)?.scenario.hero;
  for (const h of Object.values(state.heroes)) {
    if (h.secondary || raceOf(state, h.faction) !== campaign.faction || (hero && h.id !== hero)) continue;
    const gear = Object.fromEntries(Object.entries(h.gear ?? {}).filter(([, id]) => Boolean(id)));
    out[h.id] = { xp: h.xp ?? 0, ...(h.skills?.length ? { skills: [...h.skills] } : {}), ...(Object.keys(gear).length ? { gear } : {}), ...(h.spells?.length ? { spells: [...h.spells] } : {}) };
  }
  return out;
}

/** The scenario after this one, or null at the end of the campaign. */
export const nextScenario = (campaign: Campaign, scenario: Scenario): Scenario | null => campaign.scenarios[campaign.scenarios.indexOf(scenario) + 1] ?? null;

/** Where the setup of a game says it came from: the campaign and the scenario, or null for an ordinary game. */
export function scenarioOf(setup: Pick<SetupOptions, 'campaign'>): { campaign: Campaign; scenario: Scenario } | null {
  if (!setup.campaign) return null;
  const campaign = campaignById(setup.campaign.id);
  const scenario = campaign?.scenarios.find((s) => s.id === setup.campaign!.scenario);
  return campaign && scenario ? { campaign, scenario } : null;
}
