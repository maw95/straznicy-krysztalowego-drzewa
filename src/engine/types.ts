import type { CustomMap } from './customMaps';
import type { SkillId } from './growth';
import type { SpellId } from './magic';
/** The light effect sheets of the spells (public/assets/efekty). */
export type SpellFx = 'czar_bolt' | 'czar_mend' | 'czar_slow' | 'czar_stoneskin' | 'czar_fireball' | 'czar_haste' | 'czar_thunder' | 'czar_curse' | 'czar_shield' | 'czar_inspire'
  // the magic of the elements: a sheet of its own for a spell; blazeRing, frostTouch, gust, crystalScale (and windTrail) have the sheet of their school
  | 'czar_plomienie' | 'czar_lod' | 'czar_wicher' | 'czar_krysztal' | 'czar_korzenie' | `czar_${Exclude<ElementalSpellId, 'rootGrip'>}`;
import type { ElementalSpellId } from './spellsElemental';
import type { HeroType } from './heroTypes';
import type { SiteKind, Slot } from './sites';
import type { HexKey } from './hex';
import type { BuildingId, KingdomState } from './kingdom';
import type { ArenaId } from './arenaLayout';
import type { ArenaBoost } from './expedition';
import type { AbilityId, FactionId, TeamId, ItemKind, MapSize, Side, Terrain, TileSide } from './data';

/** coop and pvp play the adventure map; arena is a single 3-on-3 battle with drafted treasures. */
export type Mode = 'coop' | 'pvp' | 'arena';
export type BattleMode = 'arena' | 'board';
export type Controller = 'human' | 'bot';
export type InitiativeTieMode = 'rotating' | 'defender';
/**
 * `classic` = the board game's rules, frozen (golden.test.ts guards them). `digital` = the extended digital edition
 * (2-hex units, corpses that stay on the board, new maps and goals). Every change of the digital edition must be
 * gated with `isDigital(rules)`; a missing field means classic, so old saves and the online server keep working.
 */
export type Ruleset = 'classic' | 'digital';

/**
 * Rule switches and TEST parameters. Everything here can change without touching engine code.
 * The default game is the full one; switching off abilities or treasures, or switching on
 * hero replacement, are optional simplifications; the damage die and an extra Horde hero
 * are optional difficulties. All of them mix freely.
 */
/** What a game is played for: bring the crystals to the Tree (the board game's goal), or hold control points (digital ruleset). */
/** Shape of the adventure map: the board game's triangle, or (digital ruleset) a rectangle or a ring around a lake. */
export type MapShape = 'triangle' | 'rectangle' | 'ring' | 'islands' | 'custom';

export type ObjectiveId = 'crystals' | 'control' | 'survival' | 'boss' | 'artifact' | 'conquest' | 'relic';

export interface RulesConfig {
  /** Missing = classic. Read it only through `isDigital`. */
  ruleset?: Ruleset;
  /** Digital Expedition and higher: every Życie and Atak, and every bonus that adds or takes them, is this many times the board game's (missing = 1). Read it through `scaleOf`. */
  statScale?: number;
  /** Życie goes by its own scale (missing = the same as `statScale`; the digital Expedition plays with HP_SCALE). */
  hpScale?: number;
  /** Missing = 'crystals'. Read it only through `objectiveOf` (objectives.ts). */
  objective?: ObjectiveId;
  /** Objective 'control', digital tuning: rounds in a row the Przymierza needs on top of the map's number (missing = CONTROL.dawnExtraRounds). */
  controlDawnExtra?: number;
  heroMovePoints: number;
  /** Unit abilities, including the guardians'. */
  abilities: boolean;
  /** All treasures on the map; false = only a few Eliksiry Odrodzenia (MapVariant.onlyResurrections). */
  treasures: boolean;
  /** Damage die −1/0/+1 (a difficulty, off by default). */
  useDice: boolean;
  initiativeTie: InitiativeTieMode;
  /** Harder coop: the automaton fields one Horde hero more than there are Przymierze players. */
  extraEvilHero: boolean;
  /** Simplification: a dead hero's player takes over another unused hero of the faction. */
  heroReplacement: boolean;
  /** Coop: the automaton fields at least this many Horde heroes (more when there are more players). */
  minEvilHeroes: number;
  /** Coop: when the automaton's last living hero falls, another Horde hero appears in the Horde base. */
  hordeRespawn?: boolean;
  /** Coop, goal 'boss': no Horde heroes at all, every player is on the Przymierze side and the Boss is the only enemy (backlog 10.7). */
  noHorde?: boolean;
  /** Treasures the Horde holds from the start (difficulty): Eliksiry, other kinds, any random card. */
  hordeStartTreasures?: { resurrections: number; others: number; random?: number };
  /** Digital tuning: rounds added to the map's round limit (a game that would stall at the limit gets time to be decided). */
  roundLimitBonus?: number;
  /** Online games (backlog 109): sides that cannot meet yet play their rounds at the same time (simul.ts). Missing = off; the server sets it from the table. */
  simTurns?: boolean;
  /** Digital tuning: the treasures the Przymierza hold from the start instead of the map's (MapVariant.startTreasures). */
  dawnStartTreasures?: { resurrections: number; others: number; random?: number };
  /** Digital tuning, goal 'survival': rounds added to SURVIVAL.rounds[mapSize] (integer, may be negative: fewer rounds to survive = easier for the Przymierza; at least 1 round stays). Missing = 0. */
  survivalRoundsBonus?: number;
  /** Digital tuning, goal 'boss': the Boss's Życie is multiplied by this (below 1 = easier for the Przymierza; fine steps of about 0.05). Missing = 1. */
  bossHpFactor?: number;
  /** Digital tuning, hero growth only: every Przymierze hero starts with this much experience (levels up through the usual offers; see GROWTH.thresholds). Missing = 0. */
  dawnStartXp?: number;
  /** Level 4 and up: gold of the Przymierze on top of the usual start (the training: enough for the first building). Missing = 0. */
  dawnStartGold?: number;
  /** Level 5 and up: wood, ore and Pył of the Przymierze on top of the usual start (the trainings: enough for their buildings). Missing = none. */
  dawnStartRes?: Partial<Record<'wood' | 'ore' | 'dust', number>>;
  /** Levels with settlements, a lever of the goals with two roles (author 1.12): the second side's (the Horde's) start gold and resources are
   *  changed by these (negative takes them away, never below 0). Missing = the usual start. */
  hordeStartGold?: number;
  hordeStartRes?: Partial<Record<'wood' | 'ore' | 'dust', number>>;
  /** Digital tuning: a fallen Przymierze hero is replaced by an unused one (heroReplacement for the Przymierza side alone; the Horde's heroes stay dead). Missing = off. */
  dawnHeroReplacement?: boolean;
  /** Digital tuning, Easy: the factions (races) that fight without their digital balancing bonus (FACTION_DIGITAL_BONUS), e.g. ['horde'] for the bot of a Skirmish. Missing = every faction has it. */
  noFactionBonus?: FactionId[];
  /** Digital tuning, a graded `noFactionBonus`: these factions keep only `share` of their digital balancing bonus (e.g. 0.67 or 0.33; each stat rounded). */
  factionBonusShare?: { factions: FactionId[]; share: number };
  /**
   * Simulations only (scripts/sim/raport-frakcji.ts, to weigh what a part of a faction is worth): the buildings and recruits (ids) a faction may not
   * build or recruit in this game. Missing = everything is allowed.
   */
  unavailable?: Partial<Record<FactionId, string[]>>;
  /** Digital tuning, goal 'crystals', Easy, last resort: added to the crystals the Przymierze must bring to the Tree (e.g. -1: 2 of 3; at least 1). The guardians and their crystals stay on the map. Missing = 0. */
  crystalsNeededDelta?: number;
  /** Digital tuning, level 3: extra gold per round for the Przymierza (a start condition of Easy). */
  dawnGoldBonus?: number;
  /** Rounds that all living evil heroes must spend on the Tree to complete the ritual. */
  ritualRounds: number;
  /** The Horde's ritual at the Tree; off on the easy level (the Horde wins by the limit or by beating the heroes). */
  ritual?: boolean;
  /**
   * Safety net, not a design rule: after this many battle rounds the side with
   * more total remaining Ż wins and the other side's units fall.
   */
  battleRoundLimit: number;
  /** Experiment (backlog 4.2): units standing between shooter and target block the shot like obstacles. Off by default. */
  unitsBlockSight?: boolean;
  /**
   * Experimental content (backlog 96, 97, docs/zasady/MAGIA_ZYWIOLOW.md): the schools of magic, the new spells, the fourth level of the mage tower, the school
   * skills, the new artifacts and sets. On from level 5 (Królestwo) with magic (`withRuleset`); the simulations turn it on with EXPERIMENTAL=1.
   */
  experimental?: boolean;
  /** Digital ruleset: heroes earn experience, reach levels and choose skills (growth.ts). Off = as before. */
  heroGrowth?: boolean;
  /** Level 3 "Osada": gold, settlements and recruitment (kingdom.ts); needs hero growth. */
  kingdom?: boolean;
  /** Level 4 "Księstwo": wood, ore and Gwiezdny Pył, one building a round (economy.ts); needs `kingdom`. */
  economy?: boolean;
  /** Level 5 "Królestwo": a second hero hired in a tavern, magic, hero specialities (realm.ts); needs `economy`. */
  realm?: boolean;
  /** Arena only: 6 = the full match, 6 on 6 (the hero and 5 supports picked from the fixed pool of ARENA_POOL; 3 on 3 when missing). */
  arenaSize?: 6;
  /** Level 6 "Imperium": the Relic goal, faction mechanics (empire.ts); needs `realm`. */
  empire?: boolean;
  /** Difficulty "Łatwy" on levels 1-3: no rule differs, the flag only tells the level and selects the digital start-condition levers (tuning.ts). */
  easy?: boolean;
  /** Difficulty "Bardzo trudny": the Hard level with the computer's extra advantages below (COMPUTER_HANDICAP); the flag also tells the level. */
  veryHard?: boolean;
  /** Difficulty "Piekło" (on top of `veryHard`): the biggest advantages (COMPUTER_HANDICAP.hell); the flag tells the level. */
  hell?: boolean;
  /** The computer players' advantages (levels above Normal; missing = none, i.e. they play by the same rules as the people): their income is multiplied by `computerGold`, they start with `computerTreasures` more random treasures, `computerResources` more wood, ore and dust (levels with an economy) and `computerArtifacts` artifacts of rarity 1-2 for their main hero (levels with hero growth). Never more Życie: the units are the people's. */
  computerGold?: number;
  computerTreasures?: number;
  computerResources?: { wood?: number; ore?: number; dust?: number };
  computerArtifacts?: number;
  /** 6 on 6 arena at "Bardzo trudny": what the computer's side gets on top (see ARENA_HANDICAP); missing = nothing. */
  arenaHandicap?: ArenaHandicap;
  /** 6 on 6 arena in the Expedition: what the person's hero gets on top from the relics (expedition.ts); missing = nothing. */
  arenaBoost?: ArenaBoost;
  /** 3 on 3 arena at "Bardzo trudny": the computer drafts `picks` more treasures and is shown `offer` more cards at each pick (see ARENA_DRAFT_HANDICAP). */
  computerDraft?: { picks: number; offer: number };
}

/** The levers of the arena's highest difficulty: extra mana, spells and artifacts for the computer's hero, and fewer supports for the person. */
export interface ArenaHandicap { mana: number; spells: number; gear: number; playerLess: number }

export function isDigital(rules: Pick<RulesConfig, 'ruleset'>): boolean {
  return rules.ruleset === 'digital';
}

export const DEFAULT_RULES: RulesConfig = {
  heroMovePoints: 3,
  abilities: true,
  treasures: true,
  useDice: false,
  extraEvilHero: false,
  initiativeTie: 'defender',
  heroReplacement: false,
  minEvilHeroes: 1,
  hordeRespawn: true,
  ritualRounds: 3,
  battleRoundLimit: 40,
};

/** Ready-made levels: the setup screen offers these first, single switches only under "Własne". */
export type Level = 'zero' | 'kids' | 'normal' | 'hard' | 'veryHard' | 'hell';

/** The difficulty of the computer players of the digital game (backlog 94; one choice for the whole table since 27.12.2026), see BOT_LEVEL_NAMES. */
export type BotLevel = 'kids' | 'normal' | 'hard' | 'veryHard' | 'hell';
/** From the easiest; the order is what "a higher level" means. */
export const BOT_LEVELS: readonly BotLevel[] = ['kids', 'normal', 'hard', 'veryHard', 'hell'];
/** The names of the digital game (author 27.12.2026: what waits for the player). The board edition keeps its printed Łatwy, Normalny, Trudny. */
export const BOT_LEVEL_NAMES: Record<BotLevel, string> = { kids: 'Sielanka', normal: 'Równy bój', hard: 'Wyzwanie', veryHard: 'Udręka', hell: 'Piekło' };
/** The levels where the computer's side gets the advantages of COMPUTER_HANDICAP. */
export const hasAdvantage = (level: BotLevel | undefined): level is 'veryHard' | 'hell' => level === 'veryHard' || level === 'hell';
export const isBotLevel = (x: unknown): x is BotLevel => typeof x === 'string' && (BOT_LEVELS as readonly string[]).includes(x);

/**
 * What each level changes against DEFAULT_RULES. Level 0 ("zero", the old Easy): few rules to remember (duels on
 * the board, no abilities, no die, no ritual) and a fallen hero's player takes a reserve hero.
 * Easy ("kids"), Normal and Hard are difficulties of levels 1-3: the same rules, only the starting conditions differ (tuning.ts).
 * Hard exists for coop only: the automaton fields one Horde hero more (at least three), starts with two
 * random treasures and gets no reinforcements in its base.
 */
/**
 * One list of what the level changes for the computer's players (the Horde in coop, bots at a PvP table): income multiplier, extra random start
 * treasures, extra start resources and start artifacts for the main hero. Normal gives the computer exactly the people's conditions: the
 * balance of the levels up to Hard lives in the per-cell tuning (tuning.ts, tuningAuto.ts), measured as before, so those rows stay neutral here.
 * Very hard sits on top of the Hard cells. Tuned with `make sim-tabele` toward 15-30 percent wins of the Przymierza.
 */
const NO_RESOURCES = { wood: 0, ore: 0, dust: 0 };
export const COMPUTER_HANDICAP: Record<Level, { gold: number; treasures: number; resources: { wood: number; ore: number; dust: number }; artifacts: number }> = {
  zero: { gold: 1, treasures: 0, resources: NO_RESOURCES, artifacts: 0 },
  kids: { gold: 1, treasures: 0, resources: NO_RESOURCES, artifacts: 0 },
  normal: { gold: 1, treasures: 0, resources: NO_RESOURCES, artifacts: 0 },
  hard: { gold: 1, treasures: 0, resources: NO_RESOURCES, artifacts: 0 },
  veryHard: { gold: 1.5, treasures: 2, resources: { wood: 3, ore: 3, dust: 2 }, artifacts: 2 },
  hell: { gold: 2, treasures: 3, resources: { wood: 5, ore: 5, dust: 3 }, artifacts: 3 },
};

/** Tuned with `npx tsx scripts/sim/arena6.ts` to keep the person's wins at 15-30% (the band of the highest difficulty). */
export const ARENA_HANDICAP: ArenaHandicap = { mana: 2, spells: 1, gear: 2, playerLess: 0 };
/** The same for "Trudny" in the 6 on 6 arena (a light touch: its band is 30-45%). */
export const ARENA_HANDICAP_HARD: ArenaHandicap = { mana: 1, spells: 0, gear: 0, playerLess: 0 };
/** And for "Łatwy" (its band is 65-85%): one more artifact for the computer's hero, so that it is not quite a pushover. */
export const ARENA_HANDICAP_EASY: ArenaHandicap = { mana: 0, spells: 0, gear: 1, playerLess: 0 };
/** "Bardzo trudny" in the 3 on 3 arena (no spells or artifacts there): more treasures for the computer. */
export const ARENA_DRAFT_HANDICAP = { picks: 1, offer: 0 };
/** "Piekło" in both arenas. Measured 27.12.2026 (200-300 games): the person wins 13 percent of the quick arena and 20 of the full one, where more mana, spells and
 * artifacts change nothing any more (26 percent) and two supports less would leave the person no chance (0). */
export const ARENA_HANDICAP_HELL: ArenaHandicap = { mana: 4, spells: 3, gear: 5, playerLess: 1 };
export const ARENA_DRAFT_HANDICAP_HELL = { picks: 2, offer: 1 };

const HARD_RULES: Partial<RulesConfig> = { extraEvilHero: true, minEvilHeroes: 2, hordeRespawn: false, hordeStartTreasures: { resurrections: 0, others: 0, random: 2 } };

/** "Piekło" without settlements (Przygoda, Wyprawa): income and resources are worth nothing there, so more treasures (measured 27.12.2026: the stand-in 20 → 13 percent). */
export const HELL_TREASURES_NO_SETTLEMENTS = 6;

/** "Kontrola" on the long maps: three points far apart need more heroes than fighting strength, so the computer's side gets a few treasures more there
 *  (measured 30.12.2026, make sim-trudnosc: the stand-in won 21-40 percent in Piekło there and 7-12 on the medium map). */
export const CONTROL_LONG_TREASURES: Record<'veryHard' | 'hell', number> = { veryHard: 1, hell: 4 };

/** The rules that carry the computer's advantages of a level (COMPUTER_HANDICAP). */
export function advantageRules(level: Level): Partial<RulesConfig> {
  const h = COMPUTER_HANDICAP[level];
  return { computerGold: h.gold, computerTreasures: h.treasures, computerResources: h.resources, computerArtifacts: h.artifacts };
}

export const LEVEL_RULES: Record<Level, { battleMode: BattleMode; rules: Partial<RulesConfig> }> = {
  zero: { battleMode: 'board', rules: { abilities: false, useDice: false, heroReplacement: true, ritual: false } },
  kids: { battleMode: 'arena', rules: { easy: true } },
  normal: { battleMode: 'arena', rules: {} },
  hard: { battleMode: 'arena', rules: HARD_RULES },
  veryHard: { battleMode: 'arena', rules: { ...HARD_RULES, veryHard: true, ...advantageRules('veryHard') } },
  hell: { battleMode: 'arena', rules: { ...HARD_RULES, veryHard: true, hell: true, ...advantageRules('hell') } },
};

/**
 * Whether the computer's advantages of the highest difficulty (`computerGold` and the rest) go to this faction: a side played by the computer only, and
 * at a table with a level at each bot (`seatLevels`) only when one of its bots plays a level with them (hasAdvantage).
 */
export function advantagedFaction(state: { setup: Pick<SetupOptions, 'mode' | 'seats' | 'seatLevels'> }, f: TeamId): boolean {
  if (!computerFaction(state, f)) return false;
  return !state.setup.seatLevels || state.setup.seats.some((s) => s.faction === f && hasAdvantage(s.botLevel));
}

/**
 * Boss at a table with a level at each bot: random treasures in hand from the start for a computer side by its best bot's level (backlog 113 f,
 * author 4.12: first a better bot, then an advantage). The bot no longer waits for a safe win at the lair, but Hard still lost too often there.
 */
export const BOSS_HANDICAP: Record<string, Partial<Record<BotLevel, number>>> = {
  // Measured 4.12 (make sim-trudnosc cells of the Boss, 200 games, maps M/L): with one treasure Hard 38-44 percent on every level but Wyprawa,
  // where it fell to 28 (without it 41-46: Wyprawa keeps Hard as it is).
  default: { hard: 1, veryHard: 1, hell: 2 },
  expedition: { hard: 0, veryHard: 1, hell: 2 },
};

/** The extra start treasures of BOSS_HANDICAP for the side `f` (0 outside the Boss, for people, and at tables without levels at the bots). */
export function bossStartTreasures(state: { setup: Pick<SetupOptions, 'mode' | 'seats' | 'seatLevels'> }, objective: string | undefined, tier: string, f: TeamId): number {
  if (objective !== 'boss' || !state.setup.seatLevels || !computerFaction(state, f)) return 0;
  const best = Math.max(...state.setup.seats.filter((s) => s.faction === f).map((s) => BOT_LEVELS.indexOf(s.botLevel ?? 'normal')));
  return (BOSS_HANDICAP[tier] ?? BOSS_HANDICAP.default)[BOT_LEVELS[best]] ?? 0;
}

/** Whether the computer plays this faction: the Horde in coop (the automaton) or a PvP side whose seats are all bots. */
export function computerFaction(state: { setup: Pick<SetupOptions, 'mode' | 'seats'> }, f: TeamId): boolean {
  if (state.setup.mode === 'coop') return f === 'horde';
  const seats = state.setup.seats.filter((x) => x.faction === f);
  return seats.length > 0 && seats.every((x) => x.controller === 'bot');
}

export function levelSettings(level: Level, mode: Mode): { battleMode: BattleMode; rules: RulesConfig } {
  const { battleMode, rules } = LEVEL_RULES[level];
  const out = { ...DEFAULT_RULES, ...rules };
  if (mode !== 'coop') out.extraEvilHero = false;
  return { battleMode, rules: out };
}

/**
 * The helps a player may tick at the table (a child, a beginner): `strong` a stronger hero (`FAMILY` in data.ts), `hints` the hint button in its turn,
 * `autopilot` the computer runs its settlements (kingdom.ts `autopilotAction`).
 */
export type PlayerHelp = 'strong' | 'hints' | 'autopilot';

export interface SeatSetup {
  name: string;
  /** The SIDE the seat plays (a slot of the table; see `assignSlots` in teams.ts). */
  faction: TeamId;
  /**
   * The faction (race) of the seat: the key of its heroes, units, names and graphics. Missing = the faction of the side's own id (the old settings).
   * Only rivalries (pvp) of the digital game take other races than Przymierze and Horda; coop, the arena and the online game refuse them.
   */
  race?: FactionId;
  controller: Controller;
  heroId: string;
  /** The old single switch of the family mode (saves and tables before 28.12.2026): all the helps of `PlayerHelp` at once. */
  child?: boolean;
  /** Helps ticked for this player, each on its own. */
  help?: PlayerHelp[];
  /** A bot of a table with `seatLevels`: how well it plays (ai/slips.ts); missing = Normalny. */
  botLevel?: BotLevel;
}

/** What a hero brings into a game (SetupOptions.heroStart): plain JSON, so a campaign keeps it between games. */
export interface HeroStart {
  /** Experience; with `skills` the hero is at level 1 + skills, and experience past that level offers the next skills at the start. */
  xp?: number;
  skills?: SkillId[];
  /** Worn artifacts by slot (artifact ids). */
  gear?: Partial<Record<Slot, string>>;
  /** Spells known (level 5 and up; the starting spell is always known). */
  spells?: SpellId[];
}

export interface SetupOptions {
  mode: Mode;
  /** Shape of the adventure map (digital ruleset): missing = the triangle of the board game. */
  mapShape?: MapShape;
  /** Shape 'custom': the id of a hand-made map (src/engine/customMaps.ts). */
  customMapId?: string;
  /** Shape 'custom': a player's own map (playerMaps.ts), whole, so saves and rooms need nothing else. */
  customMap?: CustomMap;
  /** Arena: unused (the map is generated but never shown). */
  mapSize: MapSize;
  battleMode: BattleMode;
  seed: number;
  seats: SeatSetup[];
  rules: RulesConfig;
  /** Arena against the computer: how well the bot picks its supports and treasures. */
  botLevel?: Level;
  /**
   * The digital game's difficulty lives at the bots (backlog 94): each bot seat has its `botLevel`, the rules are those of the complexity level
   * (Normal's preset, or level 0's), and a table of people only plays with no difficulty at all. Missing = the old games: the level of the rules.
   */
  seatLevels?: boolean;
  /** A game of the story campaign (campaign.ts): which campaign and scenario it is, and the cost of the player's choice before it (0 left out). */
  campaign?: { id: string; scenario: string; burden?: number };
  /**
   * Heroes that do not start fresh (hero growth only): by hero id, the experience, skills, worn artifacts and spells they bring. The campaign carries a
   * hero's growth from one scenario to the next this way, and gives the computer's heroes a head start; nothing else sets it.
   */
  heroStart?: Record<string, HeroStart>;
  /** A game of the training (training.ts): which one. The screen shows its coach; the rules do not know about it. */
  training?: { id: string };
  /** A game of the Expedition (expedition.ts): the stage (0-based), the seed of the run, the relics held and the date of a run of the day. */
  expedition?: { stage: number; seed: number; relics: string[]; daily?: string };
}

/**
 * Arena setup: one Przymierze seat and one Horda seat, the full game's battle rules, and ties of
 * initiative taken in turn (there is no attacker or defender in an arena match).
 */
export function arenaSetup(seats: SeatSetup[], seed: number, botLevel: Level = 'normal', size: 3 | 6 = 3): SetupOptions {
  // The arena has no level 0: its easy computer is "kids".
  if (botLevel === 'zero') botLevel = 'kids';
  const full: Partial<Record<Level, ArenaHandicap>> = { kids: ARENA_HANDICAP_EASY, hard: ARENA_HANDICAP_HARD, veryHard: ARENA_HANDICAP, hell: ARENA_HANDICAP_HELL };
  const quick: Partial<Record<Level, { picks: number; offer: number }>> = { veryHard: ARENA_DRAFT_HANDICAP, hell: ARENA_DRAFT_HANDICAP_HELL };
  return {
    mode: 'arena', mapSize: 'short', battleMode: 'arena', seed, seats, botLevel,
    rules: {
      ...DEFAULT_RULES,
      initiativeTie: 'rotating',
      ...(botLevel === 'veryHard' || botLevel === 'hell' ? { veryHard: true } : {}),
      ...(botLevel === 'hell' ? { hell: true } : {}),
      ...(size === 6 ? { arenaSize: 6 as const, heroGrowth: true, realm: true, ...(full[botLevel] ? { arenaHandicap: full[botLevel] } : {}) } : quick[botLevel] ? { computerDraft: quick[botLevel] } : {}),
    },
  };
}

/** Arena treasure draft: a shared deck, picks in the order A, B, B, A, three cards offered each time. */
export interface ArenaDraft {
  /** Cards left (Eliksir Odrodzenia twice, every other battle treasure once). */
  deck: ItemKind[];
  /** Who picks next, front first. */
  order: TeamId[];
  /** Distinct kinds shown to the picker now. */
  offer: ItemKind[];
  /** 6 on 6 arena: before the supports each side chooses one of three artifacts for its hero (stage 'gear'); the picker now is `order[0]`. */
  gear?: { order: TeamId[]; offer: string[] };
  /** 6 on 6 arena: after the artifacts each side chooses its hero's spells (stage 'spells'); the picker now is `order[0]`. */
  spells?: { order: TeamId[] };
}

export interface Player {
  id: string;
  name: string;
  faction: TeamId;
  controller: Controller;
  child?: boolean;
  help?: PlayerHelp[];
  /** A bot of a table with `seatLevels`: its level (from its seat). */
  botLevel?: BotLevel;
}

export interface HeroState {
  id: string;
  faction: TeamId;
  /** null = controlled by the coop automaton. */
  playerId: string | null;
  pos: HexKey;
  alive: boolean;
  /** An Eliksir Odrodzenia has already brought this hero back once: a fallen hero rises by it only one time per game (map and battle alike). */
  revived?: true;
  /** The player this hero belonged to before a reserve hero took their place (heroReplacement): a revived hero goes back to them. */
  formerPlayerId?: string;
  crystals: string[];
  /**
   * A reserve hero not yet on the board: the free hexes nearest to where the fallen hero died.
   * On its first turn the player picks one of them (free move); until then `pos` is not used.
   */
  entering?: HexKey[];
  /** Hero growth (rule `heroGrowth`): experience, level (missing = 1), the skills chosen and the three on offer now (see growth.ts). */
  xp?: number;
  level?: number;
  skills?: SkillId[];
  offer?: SkillId[];
  /** Łowca skarbów: treasures shown after a guardian fight; the hero keeps `take` of them (growth.ts, `chooseTreasure`). */
  treasurePick?: { kinds: ItemKind[]; take: number };
  /** Artifacts worn, by slot (sites.ts). */
  gear?: Partial<Record<Slot, string>>;
  /** Artifacts carried but not worn (the backpack, at most `PACK_SIZE`; sites.ts). */
  pack?: string[];
  /** Buty Handlarza: the one-off gold for the first place taken has been paid. */
  placeGoldPaid?: true;
  /** Level 5: a commander hired in a tavern (the player's second hero); `fallen` is the round it fell in (it can be ransomed later). */
  secondary?: true;
  /** This turn: the move points and the battle flag a hero left when its player switched to another hero (`switchHero`); missing = it has not acted. */
  turnMoves?: number;
  turnBattle?: true;
  fallen?: number;
  /** Ostoja Wędrówek (the Herds): the round the hero last jumped between settlements (once a round). */
  refugeRound?: number;
  /** Level 5: the spells the hero knows and the mana it has left (missing: full, see magic.ts `manaOf`). */
  spells?: SpellId[];
  mana?: number;
  /** 6 on 6 arena, "Bardzo trudny": extra most mana the hero can hold. */
  manaBonus?: number;
  /** Experimental magic: Szlak Wiatru was cast in this turn (every hex costs the hero 1). */
  windTrail?: true;
  /** Level 6: Odłamki Pierwotnej Iskry the hero carries (empire.ts). */
  shards?: number;
  /** Level 5: the hero's type (heroTypes.ts): it grows by itself with the levels and switches the hero's speciality on. Missing in every other level. */
  kind?: HeroType;
}

export interface FactionState {
  id: TeamId;
  supportsAlive: string[];
  supportsDead: string[];
  inventory: string[];
  delivered: number;
  /** Main heroes not yet used by anyone (for the replacement variant). */
  unusedHeroes: string[];
  /** Dzwonnica Zaduszna (the Kingdom of the Dead): the round a fallen support last came back to the team after a win over the neutrals (once a round). */
  bellRound?: number;
  /**
   * Runiczna Kuźnia (the Iron Clans): the runes forged on the faction's supports, by the id of the unit (a faction has one unit of a kind), kept for good: a rune stays
   * with its unit when it falls and comes back to the pool. Plain JSON, so it survives a save.
   */
  runes?: Record<string, Rune[]>;
  /** The round a rune was last forged (the Runiczna Kuźnia forges one a round for the whole faction). */
  runeRound?: number;
  /** Paserka (the Free Companies): the round the second level last brought a random treasure. */
  fenceRound?: number;
  /** Szlaki Przemytnicze: the round of the last hero's walk through a guardian's hex, and how many there were in it. */
  trailRound?: number;
  trailUses?: number;
  /** Brama Wydm (the Desert Empire): the round a hero of the faction last stepped through the gate. */
  gateRound?: number;
}

/** A rune of the Runiczna Kuźnia: +1 A, +1 Ż or armour 1 in every battle of the unit. */
export type Rune = 'attack' | 'life' | 'armour';

export interface Tile {
  key: HexKey;
  row: number;
  col: number;
  terrain: Terrain;
  /** Which deck the tile comes from (back colour shown while hidden). */
  side: TileSide;
  /** Art variant, 1-based. */
  variant: number;
  /** Uncovered for somebody (the board edition: for everybody). Who may see it: `seenBy`. */
  revealed: boolean;
  /**
   * The fog of war of the digital edition (`fogOn`, hidden.ts): the factions that have uncovered the hex, each for itself; missing on a revealed hex = known
   * to everybody (the water, the Tree, the goal's points). Read it through `knowsHex`; the screens and the bots get a view with `revealed` set per viewer (`fogView`).
   */
  seenBy?: TeamId[];
  crystalId: string | null;
  treasureId: string | null;
  home: TeamId | null;
  tree: boolean;
  /** A site on the hex (shrine, camp, chest) and whether it has been used (sites.ts); only with hero growth. */
  site?: { kind: SiteKind; used: boolean };
  /** Level 3 "Osada": a settlement or a gold mine stands here (kingdom.ts). */
  place?: { kind: 'settlement' | 'mine' | 'hut' | 'object' | 'shard'; id: string };
}

export interface Crystal {
  id: string;
  guardian: string | null;
  /** Hex key while on the map, 'hero:<id>' when carried, 'tree' when delivered. */
  at: string;
  /** Objective 'survival': only the guardian is real; the beaten guardian leaves no crystal (and none is drawn or counted). */
  decoy?: boolean;
  /** Neutral encounter (encounters.ts): every unit of the group (`guardian` is the lead one, shown on the map). It leaves no crystal; a win gives the reward of its `tier`. */
  encounter?: string[];
  /** Reward and depth of an encounter: 0 common, 1 rare, 2 legendary. */
  tier?: 0 | 1 | 2;
}

export interface ItemInstance {
  id: string;
  kind: ItemKind;
  owner: TeamId | null;
  /** Hero who picked the treasure up (faction inventories are shared). */
  foundBy: string | null;
}

export interface UnitStatus {
  slowNext: number;
  rootedNext: boolean;
  cursedNext: number;
  nextAttackBonus: number;
  /** The unit did not move in its last activation (standShot: the bonus comes from the second still activation on). */
  stood?: boolean;
  battleAttackBonus: number;
  battleSpeedBonus: number;
  damageReduction: number;
  shieldArmed: boolean;
  /** Zatruty Pazur: activations left in which the unit loses life at the start. */
  poisoned?: number;
  /** Buty Wartownika: set after an activation without moving; blows are 1 weaker until the unit's next activation. */
  anchored?: boolean;
  /** Tarcza Wartownika: S this unit loses in its next activation (it takes effect when that activation begins). */
  slowLater?: number;
  /** Dzikie Stado: the round the unit was last pushed in (Lot na Strzelców). */
  pushedRound?: number;
  /** The round the unit last took damage from an enemy's blow, and the side that struck (Strzał z Gałęzi). */
  struck?: { by: TeamId | 'neutral'; round: number };
  /** Rykowisko: the unit that challenged this one; its next attack may only be at that unit. */
  tauntedBy?: string;
  /** Bęben Wędrówki: S the unit has from a drum in its neighbourhood (recounted at the start of every round and activation). */
  auraSpeed?: number;
  /** Królestwo Umarłych: immune to poison, curses, slows and roots (the Spark, or a unit that is hollow). */
  immune?: true;
  /** Rosnący Las: how many trees the Leszy has grown in this battle. */
  treesGrown?: number;
  /** Pierwszy Płomień: the Raróg that has already struck this unit (its later blows are plain). */
  flamedBy?: string[];
  /** Uczta Światła: how many times the Światłożerca has fed in this battle. */
  lightFed?: number;
  /** Kości Wracają: the unit fell and stands up at the end of the round. */
  reassemble?: true;
  /** The unit has already risen in this battle (the Wieczna Warta, a call, the bones): a Resurrection treasure does not raise it again. */
  risen?: true;
  /** Żelazny Klan. Przysięga Tarczy: armour until the end of this round (the number of the round). */
  oathRound?: number;
  /** Runa Kamienia: the unit cannot be pushed, pulled or moved. */
  unmovable?: true;
  /** Młot Przodków: the unit loses its next activation. */
  stunned?: true;
  /** Skok po Turniach: the unit has already used its leap in this battle (kept apart from `abilityUsed`, which the leap sets only when it has really jumped). */
  leapUsed?: true;
  /** Dwór Wiecznego Szronu. Szron: how many frosts the unit has (at the Court's threshold it freezes: `stunned`, and the frost goes). */
  frost?: number;
  /** Spowolnienie (author 3.12): S the unit loses, to the end of the round `until` (it counts in the order of the round too). */
  spellSlow?: { by: number; until: number };
  /** S the unit loses for each frost (set by a source with the fourth level of the Pałac Szronu). */
  frostSlow?: number;
  /** A frozen unit takes one more damage from the next blow (third level of the Pałac Szronu), until its lost activation passes. */
  brittle?: true;
  /** Zimne Światło: S the unit loses from an aura of the enemy next to it (recounted at the start of every round and activation). */
  auraChill?: number;
  /** Wolna Kompania. Oznaczenie: the side whose attacks hit this unit harder, and the round the mark lasts to the end of (Oko Kruka). */
  marked?: { by: Side; round: number };
  /** Ukryty (Jenot Szpieg): the unit is unseen by the enemy: it cannot be chosen as a target, and the enemy's screen and bots do not know where it stands. */
  veiled?: true;
  /** Zasadzka Spod Piasku: the buried Queen has had a turn of her own; until then she stays hidden even when she is all her side has left. */
  lurked?: true;
  /** Okop: activations of the unit left in which it has armour and cannot be moved. */
  dugIn?: number;
  /** Sidła (third level): the unit that was held by a trap cannot move in its next activation (set when the one it was caught in ends). */
  rootLater?: true;
  /** Experimental magic. Żar Odrodzenia: when the unit falls it stands up once with half its Życie. */
  rebirth?: true;
  /** Piętno Popiołu: activations left in which the unit burns at the start, and how much it loses each time. */
  burning?: { ticks: number; damage: number };
  /** Tafla Jeziora: the next ranged blow on the unit does nothing. */
  rangedWard?: true;
  /** Serce Góry: immune to slows, roots and stuns to the end of the battle (being moved: `unmovable`). */
  steadfast?: true;
  /** Ruchoma Twierdza: the round the turret last shot. */
  towerRound?: number;
  /**
   * Pustynne Cesarstwo. A mirage (Pałac Mirażu, Lustro Wydm): a decoy of the unit `of` of its side. Any blow or damage makes it vanish (the attack is wasted),
   * it never attacks; only its own side knows it (`redactHidden` shows it to the others as the unit it copies, with that unit's numbers and a mixed-up id).
   */
  mirage?: { of: string };
  /** Zagadka: the unit may not attack in its next activation (cleared when that activation ends). */
  riddled?: true;
  /** Przebudzenie: the stone guardian stands dormant (it loses its activations) until an enemy steps up next to it or hits it. */
  dormant?: true;
  /** Czujność: the round the Jackal last struck an enemy that stepped up. Czujna Drzemka: the blow of this lie-down was struck. */
  watchRound?: number;
  napStruck?: true;
  /** Pałac Mirażu (fourth level): A the unit loses at its attacks in its next activation (`blindLater` turns into `blinded` when it begins). */
  blindLater?: number;
  blinded?: number;
  /** Rój Puszczy. Przepoczwarzenie: the caterpillar has turned into a butterfly and flies to the end of the battle. */
  winged?: true;
  /** Bractwo Przypływu. Perłowa Tarcza (and the Spark): damage of the blows the shield still soaks up. */
  pearl?: number;
  /** Skorupa: the turtle hides in its shell and takes no damage until its next activation begins. */
  shelled?: true;
}

/**
 * A ground effect on a cell of the arena: a trap (Sidła of the Free Companies). A `hidden` one is known only to its owner's side and to the sides in `seenBy`
 * (the Oko Kruka uncovers it); `redactHidden` (hidden.ts) leaves it out of the state shown to everybody else. It goes off once, on the first enemy unit that steps on it.
 */
export interface GroundEffect {
  cell: HexKey;
  owner: Side;
  /** `claimed`: the mycelium of the Swarm (Grzybnia): a cell its owner has claimed for the whole battle (public, never hidden). */
  kind: 'trap' | 'mire' | 'claimed';
  /** Damage (trap), Szybkość lost (mire) or the bonus of the claim. */
  power: number;
  /** Trap only: the unit it holds (cannot move until the end of its next activation); the third level of the Warsztat Sideł. */
  hold?: boolean;
  hidden?: boolean;
  seenBy?: Side[];
  /** The round it ends after (missing = the whole battle). */
  until?: number;
}

/** What the artifacts do for a unit in this battle (sites.ts `applyGear`); numbers are in this battle's scale. */
export interface BattleGear {
  defense?: number;
  thorns?: number;
  vsWounded?: number;
  firstHit?: true;
  /** Regains this much Życie at the start of every round. */
  regen?: number;
  /** Cannot be rooted or slowed. */
  unbound?: true;
  /** The unit's first attack deals this much more (spent with the attack). */
  firstStrike?: number;
  /** A blow also hurts one more enemy next to the target by this much. */
  cleave?: number;
  /** Ranged attacks on the unit are this much weaker. */
  rangedDefense?: number;
  /** Once per battle the unit is left with 1 Życie instead of falling (spent when it fires). */
  lastStand?: true;
  /** An enemy that hits the unit in melee has this much less S in its next activation. */
  slowAttacker?: number;
  /** After an activation without moving the unit takes weaker blows until its next one. */
  anchor?: true;
  /** Supports next to this unit take blows this much weaker (min 1) while it stands. */
  guardAura?: number;
  /** Experimental artifacts. A hit of the unit poisons the target (Sztylet Żmii). */
  poisonHit?: true;
  /** The unit's first hit in the battle stuns the target (Młot Gromu; spent with the blow). */
  stunFirst?: true;
  /** The first hostile spell aimed at the unit does nothing (Lustrzany Puklerz), or hits its caster instead (Zbroja Odbicia); spent when it fires. */
  spellWard?: true;
  spellReflect?: true;
  /** Hostile spells aimed at the unit are this much weaker (Kaptur Ciszy). */
  spellDampen?: number;
  /** Every hostile spell cast in the battle gives the unit this much Atak (Strój Łowcy Czarów). */
  spellRage?: number;
  /** The unit regains this much Życie when it defeats an enemy (Krwawa Przysięga). */
  killHeal?: number;
  /** Once per battle a second spell in the same activation (Szaty Kręgu Gwiazd). */
  secondCast?: true;
}

export interface BattleUnit {
  id: string;
  defId: string;
  side: Side;
  hp: number;
  maxHp: number;
  /** Fights under the digital ruleset: its own hp, attack and speed (see `battleStats`). */
  digital?: true;
  /** No digital faction bonus (`FACTION_DIGITAL_BONUS`): true, or 3 / 6 in the arena of that size (it has its own, `ARENA_RULES.bonus`). */
  arena?: true | 3 | 6;
  /** The share of its faction's digital bonus this unit keeps (digital tuning `factionBonusShare`; missing = 1, rounded per stat). */
  bonusShare?: number;
  /** The complexity level whose own faction bonus this unit has (factionBonus.ts TIER_BONUS; missing = the Imperium's). */
  bonusTier?: string;
  /** Życie and Atak of this unit are this many times the board game's (missing = 1; see `scaleOf` in battle.ts). */
  scale?: number;
  /** Życie of this unit is this many times the board game's (missing = `scale`). */
  hpScale?: number;
  pos: HexKey | null;
  /** Digital ruleset: the cell where the unit fell. It lies there without occupying it (pos is null); a Resurrection stands it up there. */
  corpse?: HexKey;
  /** Digital ruleset, large unit: the second cell of a corpse. */
  corpseTail?: HexKey;
  /** Digital ruleset, large unit (UnitDef.size 2): the cell behind the head. The head is `pos`. */
  tail?: HexKey;
  alive: boolean;
  abilityUsed: boolean;
  /** Hero milestone reached (0-3, missing = 0): levels 3 / 6 / 9 strengthen the hero's own ability (`ABILITY_TIERS`). */
  tier?: number;
  /** Ognisty Oddech at milestone 3: one more breath left in this battle. */
  abilityExtra?: boolean;
  /** Left the battle through Róg Strażników (returns to the pool unharmed). */
  swappedOut: boolean;
  status: UnitStatus;
  /** What the hero's artifacts do in this battle (sites.ts): blows on it are `defense` weaker (never below 1), a melee attacker loses `thorns` Życie, its attacks on a wounded enemy are `vsWounded` stronger, the first blow on it is halved. */
  gear?: BattleGear;
  /** The ability of the card it fights with, when not its usual one (a guardian's duel card). */
  ability?: AbilityId;
  /** Digital ruleset: the direction (axial vector) the unit last moved or attacked in: its front (Zajście od tyłu). */
  facing?: { q: number; r: number };
}

export interface Activation {
  unitId: string;
  moved: boolean;
  movedDistance: number;
  attacked: boolean;
  acted: boolean;
  moveOnly: boolean;
  /** Post-attack hop allowance (Powietrzny Zryw / Łupieżczy Nalot). */
  hop: number;
  /** Level 5: the hero has cast a spell in this activation (one a turn). */
  spell?: boolean;
  /** Experimental magic: the first spell cast in this activation (rank III of Wtajemniczenie Powietrza allows a second after a spell of the air). */
  firstSpell?: SpellId;
  /** Siege: the unit was already hurt by the moat in this activation (it is hurt once, on entering or at the end of its turn). */
  moat?: boolean;
  /** Stratowanie: the move of this activation went in one straight line. */
  straight?: boolean;
  /** Szalony Skok: the unit has leaped in this activation (its blow is harder). */
  leaped?: true;
  /** Widmowa Szarża: the Rider has passed through units in this activation (his blow is the charge). */
  ghosted?: true;
  /** The activation was lost (a stunned or frozen unit): nothing of the unit's end-of-activation effects fires. */
  skipped?: true;
  /** Lot ze Skrzydłem: the ally the Rok carries on its move in this activation. */
  lift?: string;
  /** Rzut Sztyletem: the unit has thrown its dagger in this activation (it may still move afterwards). */
  thrown?: true;
}

/** A settlement's defences in a battle fought for it (level 4, wide arena): everything stands in front of the defender's side. */
export interface SiegeState {
  /** Level of the walls building: 1 the moat, 2 the wall as well (the screen draws rubble where a wall stood). */
  level: number;
  /** Wall cells still standing (the towers stand on two of them). Nobody stands on or walks through a wall; shots fly over it. */
  walls: HexKey[];
  /** The gate (a wall segment in the middle row) while it stands, and the catapult hits it still takes. */
  gate: HexKey | null;
  gateHp: number;
  /** Wall cells with an arrow tower still standing: each shoots an attacker at the start of every round. */
  towers: HexKey[];
  /** Moat cells: entering one ends the unit's turn and hurts it; so does ending a turn there. The catapult cannot destroy them. */
  moat: HexKey[];
  /** The battle round of the catapult's last shot (one a round). */
  shot: number;
}

export interface BattleState {
  kind: 'heroes' | 'neutral';
  /** Arena shape: missing = the classic painted arena (flat-topped hexes in columns); 'wide' = the digital one (pointy-topped hexes in rows, 13 × 9). */
  layout?: 'wide';
  /**
   * Board variant: a 1-on-1 duel fought on the adventure map. Only the two leaders
   * take part (no supports), they stand next to each other and nobody moves.
   */
  duel: boolean;
  mapHex: HexKey;
  /** Which painted arena is used: the half of the map where the fight broke out. */
  arena: ArenaId;
  attacker: Side;
  defender: Side;
  attackerHero: string;
  /** Hex the attacker came from (it steps back there if other enemies still hold the battle hex). */
  attackerFrom: HexKey;
  defenderHero: string | null;
  neutralId: string | null;
  /** Level 6: how many times the Horde's Żądza Krwi has fired in this battle. */
  bloodlust?: number;
  /** Wieczna Warta: how many times each side's Kurhan has raised a fallen support in this battle. */
  ward?: Record<string, number>;
  /** Sidła: the ground effects of this battle (hidden traps). Always read through `groundAt` and shown through `redactHidden`. */
  ground?: GroundEffect[];
  /**
   * Pustynne Cesarstwo, mirages: the id every body of a mirage group (a unit and its mirages) is shown under to the other sides, a mix-up drawn when the group is made
   * (`redactHidden` uses it; an action of another side names the shown id and `unmaskId` turns it back). Missing: no mirages in this battle.
   */
  mirageAlias?: Record<string, string>;
  /** Pałac Mirażu (third level): the sides that have swapped a unit with its mirage in this battle (once a battle). */
  mirageSwapped?: Side[];
  /** Świątynia Pływów (the Tides): the swaps of places each side has made, by round (I: once a battle, II: once a round). */
  tideSwaps?: Array<{ side: Side; round: number }>;
  /** Iskra of the Desert Empire: the side that may now move up to `left` of its units in its zone (after both sides deployed), and where they stood. */
  rearrange?: { side: TeamId; from: Record<string, HexKey> };
  /** The sides whose Iskra has already rearranged their units in this battle. */
  rearranged?: TeamId[];
  /** Fortyfikacja: the cells of wall the Kolos Kuźni has put up in this battle (they are in `obstacles` as well; the screen draws them). */
  raised?: HexKey[];
  /** Lodowa Ściana: the cells of ice wall (also in `obstacles` and `raised`) and the last round each stands in. */
  ice?: Array<{ cell: HexKey; until: number }>;
  /** Ślad Zamieci: the cells the Ryś Śnieżny has run through, the side whose enemies they slow and the round they last in. */
  trail?: Array<{ cell: HexKey; side: Side; until: number }>;
  /** Level 5: the spells cast in this battle, newest last (the screen plays them). */
  spells?: Array<{ spell: SpellId; casterId: string; targetId: string }>;
  /** Level 4: the battle is fought for this settlement (its garrison fights on the defender's side, with or without a hero). */
  garrison?: string;
  /** Level 4: the settlement's defences (moat, walls, gate, towers). */
  siege?: SiegeState;
  /** Króla Burzy's charged fields (digital ruleset): a unit that steps on `cell` takes damage while `round` <= `until`. */
  fields?: Array<{ cell: HexKey; until: number; /** The Lawowy Ślimak's lava (missing: a field of the Król Burzy). */ kind?: 'lava' }>;
  /** Arena only: 'draft' (treasures) comes between choosing the supports and deploying. */
  stage: 'gear' | 'spells' | 'select' | 'draft' | 'deploy' | 'fight' | 'over';
  /** Factions still to place their units (attacker first); neutral guardians stay where put. */
  needsDeploy: TeamId[];
  /** Extra columns a side may deploy in (the hero's skill Taktyk). */
  deployDepth?: Partial<Record<Side, number>>;
  needsSelection: TeamId[];
  obstacles: HexKey[];
  /** The digital arena's obstacle layout (backlog 114, arenaLayout.ts `wideLayoutIndex`); missing: the hand-made one (old saves). */
  obstacleLayout?: number;
  units: Record<string, BattleUnit>;
  round: number;
  order: string[];
  index: number;
  activation: Activation | null;
  /** Extra activations queued by items (Róg Strażników, Klepsydra). */
  extra: Array<{ unitId: string; moveOnly: boolean; /** Speed bonus for this activation only (Kacza Furia, milestone 3). */ speedBonus?: number }>;
  winner: Side | 'draw' | null;
  /** Damage dealt per unit id during this battle (treasures count as 'item'). */
  damageBy: Record<string, number>;
  /** The latest resolved attacks (newest last), so the screen can show every die roll. */
  rolls?: AttackRoll[];
  /** Life a unit regained by itself at the start of its activation (Odrastające Głowy, Bagienne Odrastanie), newest last: the screen shows it apart from the blow that came just before. */
  heals?: Array<{ unitId: string; amount: number }>;
  /** Experimental magic: heroes that have used their second spell in one activation in this battle, and the sides that have used Przypływ Dusz. */
  secondCast?: string[];
  soulTide?: string[];
  /** Jumps over the board (newest last): the screen plays a teleport instead of a walk. `kind`: Król Burzy, Podkop or the Zwój Teleportacji. */
  /** Light effects the screen plays (spells, the siege, a rebirth): `kind` is a sheet of public/assets/efekty, `cell` where it plays. Newest last. */
  fx?: Array<{ kind: SpellFx | 'oblezenie_kamien' | 'oblezenie_fosa' | 'odrodzenie' | 'miraz_rozwiany' | 'wielki_chor' | 'przemiana_motyl'; cell: HexKey }>;
  teleports?: Array<{ unitId: string; from: HexKey; to: HexKey; kind: 'storm' | 'burrow' | 'scroll' }>;
}

/** One resolved attack: the attack value, the die (null without dice) and the damage that landed. */
export interface AttackRoll {
  /** Grows with every attack in the battle, so the screen can tell new rolls apart. */
  seq: number;
  attackerId: string;
  /** The unit that took the blow (the bear when Opiekun Gaju steps in). */
  targetId: string;
  attack: number;
  die: number | null;
  damage: number;
}

export type LogKind = 'info' | 'move' | 'battle' | 'damage' | 'death' | 'item' | 'crystal' | 'round' | 'victory' | 'ability';

/** A structured happening behind a log line, for the screen to announce (experience gained, an artifact found). */
export type LogEvent =
  | { type: 'xp'; heroId: string; amount: number; reason: string }
  /** Gold and resources a hero just took from the map (a mill, a store, a chest, a hut): the screen floats them over the hero. */
  /** A light effect on the adventure map (a map spell, a shard picked up, the Iskra raised): everybody sees it, whatever their side. */
  | { type: 'fx'; kind: 'mapa_wizja' | 'mapa_portal' | 'mapa_przyspieszenie' | 'odlamek' | 'iskra'; hex: HexKey }
  | { type: 'loot'; heroId: string; gold?: number; res?: Partial<Record<'wood' | 'ore' | 'dust', number>> }
  | { type: 'artifact'; heroId: string; artifactId: string; source: string; kept: boolean; packed?: boolean }
  /** A story note of a hand-made map (story.ts). */
  | { type: 'story'; id: string; title?: string; text?: string; lines?: Array<{ who?: string; text: string }> };

export interface LogEntry {
  round: number;
  kind: LogKind;
  text: string;
  /** What this line announces, when the screen should say it louder than the log does. */
  event?: LogEvent;
  /** Visible only to this faction (private draws). */
  privateTo?: TeamId;
  /** The fog of war (`fogOn`): the factions this line is about (the one whose turn it was, the sides of a battle); missing = everybody's (rounds, the goal, victory). */
  by?: TeamId[];
}

export interface BattleReport {
  /** Increments with every finished battle, so the UI can tell reports apart. */
  id: number;
  kind: 'heroes' | 'neutral';
  duel: boolean;
  attacker: Side;
  defender: Side;
  winner: Side | 'draw';
  rounds: number;
  units: Array<{ defId: string; side: Side; hp: number; maxHp: number; alive: boolean; damage: number }>;
}

export interface GameStats {
  battles: number;
  heroDeaths: Record<TeamId, number>;
  supportDeaths: Record<TeamId, number>;
  treasuresCollected: Record<TeamId, number>;
  neutralBattles: number;
  neutralWipes: number;
  neutralSupportLosses: number;
}

export interface GameState {
  version: 1;
  setup: SetupOptions;
  rules: RulesConfig;
  rng: number;
  round: number;
  roundLimit: number;
  crystalsNeeded: number;
  phase: 'adventure' | 'battle' | 'over';
  players: Player[];
  heroes: Record<string, HeroState>;
  factions: Record<TeamId, FactionState>;
  tiles: Record<HexKey, Tile>;
  rows: number;
  /** Where the Tree and the two bases lie (missing in old saves = the triangle's corners: read them through treeOf / homeOf). */
  tree?: HexKey;
  homes?: Record<TeamId, HexKey>;
  crystals: Record<string, Crystal>;
  items: Record<string, ItemInstance>;
  turnOrder: string[];
  turnIndex: number;
  movePoints: number;
  /** Set once the active hero fought a battle this turn (a reserve taking over that turn waits for its own). */
  turnBattleDone: boolean;
  battle: BattleState | null;
  ritual: number;
  winner: Side | null;
  endReason: string | null;
  /** Ids of the story notes already shown (story.ts). */
  storyFired?: string[];
  /** Level 3 "Osada": gold, settlements, mines (kingdom.ts); absent in the other levels. */
  kingdom?: KingdomState;
  log: LogEntry[];
  actionCount: number;
  stats: GameStats;
  /** Summary of the most recently finished battle (for the after-battle screen). */
  lastBattle: BattleReport | null;
  /** Arena: the treasure draft while it lasts. */
  draft?: ArenaDraft | null;
  /** Objective 'control': the control points and who has led for how many rounds (see objectives.ts). */
  control?: ControlState;
  /** Objective 'survival': the rounds to hold out and the waves of the Horde that came so far. */
  survival?: { rounds: number; waves: number };
  /** Objective 'boss': the lair in the middle of the map, the Boss's Życie left (it keeps the wounds between fights) and who struck the last blow. */
  /** Objective 'artifact': the artifact is the crystal 'artifact' (free on a hex or in a hero's hands); this counts the times it changed hands. */
  /** Objective 'artifact': where it lay at the start, how often it was picked up, and for how many round ends each side has carried it (missing in older saves). */
  artifact?: { start: HexKey; handovers: number; held?: Partial<Record<TeamId, number>> };
  /** Objective 'conquest': the settlements each side held on the enemy's land, summed over the rounds (missing in older saves). */
  conquest?: { held: Partial<Record<TeamId, number>> };
  /** Simultaneous turns (simul.ts, only with `rules.simTurns`): which sides have been able to meet, the groups of this round and how the round is split. Missing = the turns go one after another. */
  sim?: SimState;
  boss?: { at: HexKey; guardian: string; hp: number; maxHp: number; slain: TeamId | null; hits: Record<TeamId, number> };
}

export interface SimState {
  /** Pairs of sides that could meet at the start of some round; a pair never leaves the list. */
  contacts: [TeamId, TeamId][];
  /** This round's groups: the connected parts of the contact graph (the sides without a hero to move included); the groups play at once. */
  groups: TeamId[][];
  /** Index in `turnOrder` where each group's heroes begin (the turn order of a simultaneous round lists the groups one after another). */
  groupStart: number[];
  /** Items made in this round by each group (their ids are `it-r{round}g{group}-{n}`). */
  itemSeq: number[];
  /** Set on a branch (the copy of the round's start in which one group plays): its group. */
  branch?: number;
  /** Branch only: the group has played its last hero. */
  done?: boolean;
}

export interface ControlState {
  points: HexKey[];
  /** The side that held more points at the end of the last round(s), and for how many rounds in a row. */
  lead: TeamId | null;
  streak: number;
  /** Rounds each side has led in all (decides when the round limit comes first). */
  led: Record<TeamId, number>;
}

export type Action =
  | { type: 'moveHero'; to: HexKey }
  | { type: 'endTurn' }
  /** Level 5: hand the rest of the player's turn to another of its heroes (the commander or back); each keeps its unspent move points. */
  | { type: 'switchHero'; heroId: string }
  | { type: 'chooseSkill'; skill: SkillId }
  | { type: 'chooseTreasure'; kind: ItemKind }
  /** The active hero's gear: put on an artifact from the backpack, take one off into the backpack, hand one to an ally on a neighbouring hex. */
  | { type: 'equipArtifact'; artifactId: string }
  | { type: 'unequipArtifact'; slot: Slot }
  | { type: 'passArtifact'; artifactId: string; toHeroId: string }
  | { type: 'useMapItem'; itemId: string; targets?: HexKey[]; unitId?: string }
  | { type: 'selectSupports'; faction: TeamId; supportIds: string[] }
  /** `traps`: where the Free Companies lay their hidden traps (cells of their half of the arena; fewer than they may lay: the rest is laid for them). */
  | { type: 'deployUnits'; faction: TeamId; positions: Record<string, HexKey>; traps?: HexKey[] }
  /** Pałac Mirażu: the units (ids of own supports) the side's mirages copy, picked in its deployment step before the units are placed. */
  | { type: 'pickMirages'; faction: TeamId; unitIds: string[] }
  | { type: 'draftPick'; faction: TeamId; kind: ItemKind }
  | { type: 'pickGear'; faction: TeamId; artifactId: string }
  | { type: 'pickSpells'; faction: TeamId; spells: SpellId[] }
  | { type: 'battleMove'; to: HexKey; tail?: HexKey }
  | { type: 'battleAttack'; targetId: string; secondTargetId?: string; useAbility?: boolean }
  /** `cell`: where a free ability that needs a cell works (Fortel: the trap; Tama: the obstacle; Ładunek: the own trap that goes off); `from`: the own trap Fortel moves. Missing: the best cell for the unit. */
  | { type: 'battleAbility'; targetId?: string; cell?: HexKey; from?: HexKey }
  | { type: 'battleHop'; to: HexKey }
  | { type: 'battleTeleport'; to: HexKey }
  | { type: 'battleItem'; itemId: string; targetId?: string; targetIds?: string[]; to?: HexKey; hornMode?: 'swap' | 'extra'; reserveId?: string }
  | { type: 'endActivation' }
  /** Level 3 "Osada": services of the settlement the active hero stands in. */
  | { type: 'kingdomBuild'; settlementId: string; building: BuildingId }
  | { type: 'kingdomRecruit'; settlementId: string; unitId: string }
  | { type: 'kingdomHeal'; settlementId: string; unitId: string }
  /** Level 6, the Herds' Ostoja Wędrówek: the active hero jumps from the settlement it stands in to another own one with an Ostoja (`settlementId` is where to). */
  | { type: 'kingdomRefuge'; settlementId: string }
  /** Level 6, the Iron Clans' Runiczna Kuźnia: a rune forged on a support of the faction's pool (in a settlement with the forge). */
  | { type: 'kingdomForgeRune'; settlementId: string; unitId: string; rune: Rune }
  /** `heroId` (here, in a sale and at the mage tower): another hero of the same player than the active one, to buy, sell or learn. */
  | { type: 'kingdomBuyArtifact'; settlementId: string; artifactId: string; heroId?: string }
  /** An artifact from the active hero's backpack sold: on a market for half its price, in the Free Companies' Paserka for the full price. */
  | { type: 'kingdomSellArtifact'; settlementId: string; artifactId: string; heroId?: string }
  /** Level 4: one unit of a resource bought for gold or sold on an own settlement's market (the bots' purchases). */
  | { type: 'kingdomTrade'; settlementId: string; res: 'wood' | 'ore' | 'dust'; dir: 'buy' | 'sell' }
  /** Level 4: one unit of a resource swapped for one of another on the market (sold and bought at the market's prices, one action). */
  | { type: 'kingdomSwap'; settlementId: string; from: 'wood' | 'ore' | 'dust'; to: 'wood' | 'ore' | 'dust' }
  /** Level 4: the market's exchange: `give` of one of gold, wood, ore, dust for as much of another as the market's prices allow (`exchangeQuote`). */
  | { type: 'kingdomExchange'; settlementId: string; from: 'gold' | 'wood' | 'ore' | 'dust'; to: 'gold' | 'wood' | 'ore' | 'dust'; give: number }
  /** Level 6: the next rank of the faction's tree, bought in an own settlement. */
  /** Level 6: the dwelling of one of the two units of a tier (it shuts the other out). */
  | { type: 'kingdomDwelling'; settlementId: string; unitId: string }
  /** Level 5: a spell learnt in the mage tower of an own settlement, cast in a battle by the active hero, cast on the map in the hero's turn. */
  | { type: 'kingdomLearn'; settlementId: string; spell: SpellId; heroId?: string }
  | { type: 'battleSpell'; spell: SpellId; targetId?: string; /** Zew Wiatru: where the ally lands (optional: without it the engine chooses). */ cell?: HexKey }
  | { type: 'mapSpell'; spell: SpellId }
  /** Level 5: a commander hired in the tavern of an own settlement, and a fallen commander bought back there. */
  | { type: 'kingdomHire'; settlementId: string; unitId: string }
  | { type: 'kingdomRansom'; settlementId: string; heroId: string }
  /** Level 4: a support left in the settlement the active hero stands in (or taken back into the team). */
  | { type: 'kingdomGarrison'; settlementId: string; unitId: string; dir: 'in' | 'out' }
  /** Siege: the attacker's catapult shoots a wall, the gate or a tower (once a round). */
  | { type: 'battleCatapult'; cell: HexKey }
  /** Szlaki Przemytnicze: the active hero walks through the hex of a guardian or neutrals without a fight (once a round). */
  | { type: 'sneakHero'; to: HexKey }
  /** Brama Wydm: the active hero, standing in a settlement with the gate, steps to a revealed free hex within reach (once in a few rounds for the faction). */
  | { type: 'gateHero'; to: HexKey }
  /** Pałac Mirażu (third level): the active unit swaps places with its mirage (`mirageId`: which one, when it has two), once a battle for the side. */
  | { type: 'battleMirageSwap'; mirageId?: string }
  /** Świątynia Pływów (the Tides): before it acts, the active unit swaps places with the ally `targetId` within reach. */
  | { type: 'battleTideSwap'; targetId: string }
  | { type: 'hutDeliver'; unitId?: string }
  | { type: 'chestTake'; what: 'artifact' | 'gold' };
