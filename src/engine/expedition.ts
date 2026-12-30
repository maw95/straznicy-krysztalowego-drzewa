// "Turniej" (until 29.12.2026 "Ekspedycja"): a roguelike run made of the 6 on 6 arena matches. A run is a row of STAGES; the person has one life (the first lost battle ends the run), the
// computer's side grows stronger stage by stage, and after each won battle the person picks one of three RELICS that stay for the rest of the run. Everything
// here is plain data and pure functions: `expeditionSetup` turns a stage into the set-up of an ordinary arena game, marked with `setup.expedition`, and the
// engine plays it as any other (the relics are `rules.arenaBoost`, the computer's growth is `rules.arenaHandicap`). The run itself (which relics, how far) is
// kept by the screen (src/ui/expeditionRun.ts); the same seed always gives the same opponents and the same offers, which is what the daily run relies on.

import { FACTION_HEROES, raceOfHero, SECRET_HEROES, type FactionId, type ItemKind, type TeamId } from './data';
import { PLAYABLE_IDS } from './factions';
import { Rng } from './rng';
import { seatTable } from './teams';
import { arenaSetup, type ArenaHandicap, type SetupOptions } from './types';

/**
 * What the person's side gets on top in the 6 on 6 arena (the first three mirror `ArenaHandicap`, which the computer's side gets at the high difficulties).
 * Życie and Atak are the numbers of the cards, which the arena plays with. The units get theirs in `relicsAtStart` (battle.ts).
 */
export interface ArenaBoost {
  /** More mana for the hero. */
  mana: number;
  /** More spells for the hero (taken as the best of the pool the hero did not choose). */
  spells: number;
  /** More artifacts for the hero (of other slots than the ones worn). */
  gear: number;
  heroHp?: number;
  heroAttack?: number;
  /** Every blow on the hero is this much weaker. */
  heroArmor?: number;
  /** The first blow on the hero does nothing. */
  heroShield?: number;
  /** Życie a melee attacker of the hero loses, and Życie the hero regains at the start of every round. */
  heroThorns?: number;
  heroRegen?: number;
  supportHp?: number;
  supportAttack?: number;
  /** Szybkość of every unit. */
  speed?: number;
  /** Atak of every unit at its first attack. */
  firstAttack?: number;
  /** The enemy: Szybkość every unit lacks in its first activation, and Życie its hero has lost before the battle. */
  foeSlow?: number;
  foeHeroHp?: number;
  /** Treasures the side holds in every battle. */
  items?: ItemKind[];
}

export const NO_BOOST: ArenaBoost = { mana: 0, spells: 0, gear: 0 };

export interface Relic {
  id: string;
  name: string;
  text: string;
  boost: Partial<ArenaBoost>;
  /** A second one would add nothing, so it is not offered again. */
  once?: true;
}

export const RELICS: Relic[] = [
  { id: 'manaCrystal', name: 'Kryształ Many', text: 'Bohater ma o 1 punkt many i 2 Ż więcej.', boost: { mana: 1, heroHp: 2 } },
  { id: 'manaSpring', name: 'Źródło Many', text: 'Bohater ma o 2 punkty many więcej.', boost: { mana: 2 } },
  { id: 'spareBook', name: 'Zapasowa Księga', text: 'Bohater zna dwa dodatkowe czary.', boost: { spells: 2 } },
  { id: 'masterChest', name: 'Skrzynia Mistrza', text: 'Bohater zakłada dwa dodatkowe artefakty.', boost: { gear: 2 } },
  { id: 'sageSatchel', name: 'Torba Mędrca', text: 'Bohater ma o 1 punkt many więcej i zna jeden dodatkowy czar.', boost: { mana: 1, spells: 1 } },
  { id: 'wanderersKit', name: 'Rynsztunek Wędrowca', text: 'Jeden dodatkowy artefakt i o 1 punkt many więcej.', boost: { gear: 1, mana: 1 } },
  { id: 'oakHeart', name: 'Serce Dębu', text: 'Bohater ma o 4 Ż więcej.', boost: { heroHp: 4 } },
  { id: 'lionFang', name: 'Kieł Lwa', text: 'Bohater ma o 1 A więcej.', boost: { heroAttack: 1 } },
  { id: 'wardStone', name: 'Kamień Strażnika', text: 'Każdy cios zadaje bohaterowi o 1 obrażenie mniej.', boost: { heroArmor: 1 }, once: true },
  { id: 'silverMirror', name: 'Srebrne Zwierciadło', text: 'Pierwszy cios wymierzony w bohatera nic mu nie robi.', boost: { heroShield: 1 }, once: true },
  { id: 'thornCrown', name: 'Cierniowa Korona', text: 'Kto zrani bohatera wręcz, traci 2 Ż.', boost: { heroThorns: 2 } },
  { id: 'livingSpring', name: 'Czara Żywej Wody', text: 'Bohater odzyskuje 1 Ż na początku każdej rundy.', boost: { heroRegen: 1 } },
  { id: 'oathBanner', name: 'Sztandar Przysięgi', text: 'Pomocnicy mają o 1 A więcej.', boost: { supportAttack: 1 } },
  { id: 'roadBread', name: 'Chleb Wędrowców', text: 'Pomocnicy mają o 1 Ż więcej.', boost: { supportHp: 1 } },
  { id: 'windFeather', name: 'Pióro Wiatru', text: 'Wszystkie Twoje jednostki mają o 1 S więcej.', boost: { speed: 1 } },
  { id: 'warDrum', name: 'Bęben Wojny', text: 'Pierwszy atak każdej Twojej jednostki ma o 2 A więcej.', boost: { firstAttack: 2 } },
  { id: 'winterBell', name: 'Dzwon Zimy', text: 'Wrogowie mają o 2 S mniej w swojej pierwszej aktywacji.', boost: { foeSlow: 2 } },
  { id: 'shadowSeal', name: 'Pieczęć Cienia', text: 'Wrogi bohater zaczyna bitwę bez 3 Ż.', boost: { foeHeroHp: 3 } },
  { id: 'phoenixAsh', name: 'Popiół Feniksa', text: 'W każdej bitwie masz Pióro Feniksa.', boost: { items: ['phoenix_feather'] } },
  { id: 'stormFlask', name: 'Butla Burz', text: 'W każdej bitwie masz Błyskawicę w Butelce.', boost: { items: ['lightning'] } },
];

export const RELIC_BY_ID: Record<string, Relic> = Object.fromEntries(RELICS.map((r) => [r.id, r]));

/** The boosts of all the relics held, added up. */
export function boostOf(relics: string[]): ArenaBoost {
  const sum: ArenaBoost = { ...NO_BOOST };
  for (const id of relics) {
    const { items, ...numbers } = RELIC_BY_ID[id]?.boost ?? {};
    for (const [k, n] of Object.entries(numbers) as Array<[Exclude<keyof ArenaBoost, 'items'>, number]>) sum[k] = (sum[k] ?? 0) + n;
    if (items) sum.items = [...(sum.items ?? []), ...items];
  }
  return sum;
}

/** How many battles a run has: the last one is the boss fight. */
export const STAGES = 8;

export interface Stage {
  /** 0-based. */
  index: number;
  /** The computer's difficulty in the arena's own terms (flags: who counts as "hard" for the bot's play). */
  level: 'kids' | 'normal' | 'hard' | 'veryHard';
  /** What the computer's side gets on top, growing with the stage. */
  handicap: ArenaHandicap;
  name: string;
  boss: boolean;
}

const STAGE_NAMES = ['Brama Lasu', 'Rozstaje', 'Zgliszcza', 'Kamienny Bród', 'Bagna Cienia', 'Przełęcz Wilków', 'Czarna Fosa', 'Ostatni Tron'];
const LEVELS: Stage['level'][] = ['kids', 'normal', 'normal', 'hard', 'hard', 'hard', 'veryHard', 'veryHard'];

/** The computer's growth: mana every second stage, a spell and an artifact from the middle of the run on, the most at the boss. */
export function stageOf(index: number): Stage {
  const i = Math.max(0, Math.min(STAGES - 1, index));
  const handicap: ArenaHandicap = { mana: Math.floor(i / 2), spells: i >= 4 ? 1 : 0, gear: i >= 3 ? Math.floor((i - 1) / 2) : 0, playerLess: 0 };
  return { index: i, level: LEVELS[i], handicap, name: STAGE_NAMES[i], boss: i === STAGES - 1 };
}

/** The run as the screen keeps it. */
export interface Run {
  /** The seed of the run: opponents and offers follow from it. */
  seed: number;
  hero: string;
  /** Won stages so far (= the index of the stage to play). */
  cleared: number;
  relics: string[];
  /** Set when a battle was lost: the run is over. */
  lost?: boolean;
  /** A run of the day (the same seed for everybody on that date). */
  daily?: string;
}

export const newRun = (seed: number, hero: string, daily?: string): Run => ({ seed, hero, cleared: 0, relics: [], ...(daily ? { daily } : {}) });

/** The faction a hero leads: the side of its card, so a saved run keeps its faction even when its hero has since moved to the tavern (unknown ids count as Przymierze). */
export const factionOfHero = raceOfHero;

/** The boss of a faction: its leader, the first of its heroes (the Horde's Black Dragon, the Przymierze's Gold Dragon, ...). */
export const bossOf = (f: FactionId): string => FACTION_HEROES[f][0];

/** Heroes the person can start a run with: every hero of every playable faction, and the Brave Duck. */
export const expeditionHeroes = (): string[] => [...PLAYABLE_IDS.flatMap((f) => FACTION_HEROES[f]), ...PLAYABLE_IDS.flatMap((f) => SECRET_HEROES[f])];

export interface Foe {
  faction: FactionId;
  hero: string;
}

/**
 * The computer's side at a stage: a faction drawn from the playable ones other than the person's (never the same one twice in a row), and one of its heroes;
 * at the last stage that faction's boss. The draw follows the seed and the person's faction, so a run of the day is the same for everybody with that faction.
 */
export function opponentOf(run: Run, stage: number): Foe {
  const mine = factionOfHero(run.hero);
  const others = PLAYABLE_IDS.filter((f) => f !== mine);
  const rng = new Rng(run.seed * 31 + 7);
  let faction = others[0];
  let prev: FactionId | null = null;
  for (let i = 0; i <= stage; i++) {
    const pool = others.filter((f) => f !== prev);
    faction = pool[rng.int(pool.length)];
    prev = faction;
  }
  if (stage === STAGES - 1) return { faction, hero: bossOf(faction) };
  const heroes = FACTION_HEROES[faction].filter((h) => h !== bossOf(faction));
  return { faction, hero: heroes[new Rng(run.seed * 31 + stage).int(heroes.length)] };
}

/** Three different relics to choose from after a stage: at most two of the same, and one of those a second would add nothing to. */
export function relicOffer(run: Run, stage: number): Relic[] {
  const rng = new Rng(run.seed * 17 + stage * 101 + 7);
  const held = (id: string) => run.relics.filter((r) => r === id).length;
  const pool = RELICS.filter((r) => held(r.id) < (r.once ? 1 : 2));
  return rng.shuffle(pool).slice(0, 3);
}

/** The set-up of the arena game of the run's current stage. */
export function expeditionSetup(run: Run, name = 'Gracz'): SetupOptions {
  const stage = stageOf(run.cleared);
  const foe = opponentOf(run, stage.index);
  const base = arenaSetup(
    seatTable([
      { name, faction: 'dawn', race: factionOfHero(run.hero), controller: 'human', heroId: run.hero },
      { name: 'Komputer', faction: 'horde', race: foe.faction, controller: 'bot', heroId: foe.hero },
    ]),
    run.seed * 13 + stage.index,
    stage.level === 'veryHard' ? 'veryHard' : stage.level,
    6,
  );
  const boost = boostOf(run.relics);
  return {
    ...base,
    rules: {
      ...base.rules,
      // The Expedition belongs to the digital edition: the wide arena, sprites and digital unit numbers, as in the menu's Arena.
      ruleset: 'digital',
      arenaHandicap: stage.handicap,
      ...(run.relics.length ? { arenaBoost: boost } : {}),
    },
    expedition: { stage: stage.index, seed: run.seed, relics: run.relics, ...(run.daily ? { daily: run.daily } : {}) },
  };
}

/** The run read back from the set-up of one of its games (to continue it after a win). */
export function runOf(setup: SetupOptions): Run | null {
  const e = setup.expedition;
  if (!e) return null;
  const hero = setup.seats.find((s) => s.controller === 'human')?.heroId;
  if (!hero) return null;
  return { seed: e.seed, hero, cleared: e.stage, relics: e.relics, ...(e.daily ? { daily: e.daily } : {}) };
}

/** Points of a run (for the daily ranking and the profile): 100 per cleared stage, a bonus for the whole run. */
export const runScore = (cleared: number): number => cleared * 100 + (cleared >= STAGES ? 200 : 0);

/** A date as the seed of that day's run: the same for everybody (YYYY-MM-DD, in UTC). */
export function dailySeed(day: string): number {
  let h = 2166136261;
  for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return (h % 900000) + 1000;
}

export const today = (now = new Date()): string => now.toISOString().slice(0, 10);

/** The side (slot) the person plays in a game of the run: it wins the battle when `state.winner` is this. */
export const personTeam = (setup: SetupOptions): TeamId => setup.seats.find((s) => s.controller === 'human')?.faction ?? 'dawn';
