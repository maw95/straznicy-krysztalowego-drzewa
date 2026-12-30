// Hero gear (artifacts in five slots, three rarities, a backpack for the ones not worn) and sites on the adventure map (shrines, mercenary camps, chests); both belong to hero growth
// (rule `heroGrowth`, growth.ts) and are off without it. A site is used once, by the first hero that steps on it.

import { planned, plannedHexes, propsAt } from './customMaps';
import { STAT_SCALE, UNITS } from './data';
import { distance, parseKey } from './hex';
import { awardXp, growthOn } from './growth';
import { activeHero, findTreasure, scoutAround } from './game';
import { log } from './log';
import { Rng } from './rng';
import { tileCost } from './map';
import { isDigital, type BattleGear, type BattleUnit, type GameState, type HeroState, type Tile } from './types';
import type { School } from './spellsElemental';
import { EXPERIMENTAL_ARTIFACTS, EXPERIMENTAL_SETS, gearMagic, setTiers } from './artifactsElemental';
export { EXPERIMENTAL_ARTIFACTS, EXPERIMENTAL_SETS, gearMagic, setTiers };

export type Slot = 'helmet' | 'weapon' | 'armor' | 'shield' | 'boots';
/** The five places of a hero's gear, in the order of the hero's sheet: the helmet on top, weapon - armour - shield in the middle, the boots below. */
export const SLOTS: Slot[] = ['helmet', 'weapon', 'armor', 'shield', 'boots'];
export type SiteKind = 'shrine' | 'camp' | 'chest' | 'fire' | 'wagon';
/** The small finds of the level Wyprawa. */
export const isFind = (kind: SiteKind): boolean => kind === 'fire' || kind === 'wagon';
/** 1 common (zwykły), 2 rare (rzadki), 3 legendary (legendarny). */
export type Rarity = 1 | 2 | 3;
export const RARITY_NAMES: Record<Rarity, string> = { 1: 'zwykły', 2: 'rzadki', 3: 'legendarny' };

/**
 * An artifact: it sits in a slot of a hero and works the same for every hero (one name and one picture, whatever the faction). A higher rarity
 * beats a lower one of the same slot. Życie and Atak numbers are the board game's (the battle scale multiplies them); `defense` is in
 * points of the digital Expedition (scale 3), see `defenseOf`.
 */
export interface ArtifactDef {
  id: string;
  slot: Slot;
  rarity: Rarity;
  name: string;
  text: string;
  /** Bonuses of the hero in a battle. */
  attack?: number;
  hp?: number;
  speed?: number;
  /** Extra move points on the map. */
  move?: number;
  /** Życie added to each of the hero's supports. */
  supportHp?: number;
  /** Radius of the hexes revealed around the hero (like the skill Zwiadowca). */
  reveal?: number;
  /** Życie an enemy loses when it hits the hero in melee. */
  thorns?: number;
  /** Extra Atak against a wounded enemy. */
  vsWounded?: number;
  /** Every blow on the hero is this much weaker (never below 1). */
  defense?: number;
  /** The first blow on the hero in a battle does half its damage. */
  firstHit?: true;
  /** Every hex of the map costs the hero 1 move point. */
  trapper?: true;
  /** Set pieces (level 3 and higher, docs/zasady/ZESTAWY_ARTEFAKTOW.md): the set this artifact belongs to; its bonus works with all three pieces worn. */
  set?: SetId;
  /** Set effects of the single piece. Pomocnicy +S (Wianek Gajowy). */
  supportSpeed?: number;
  /** The hero regains this much Życie at the start of every round (Płaszcz z Mchu). */
  regen?: number;
  /** Immune to being rooted or slowed (Trzewiki z Kory). */
  unbound?: true;
  /** The hero's first attack in a battle deals this much more (Diadem Brzasku). */
  firstStrike?: number;
  /** A blow of the hero also hurts one more enemy next to the target by this much (Miecz Jutrzenki). */
  cleave?: number;
  /** Ranged attacks on the hero are this much weaker, in digital Expedition points (Tarcza Zorzy). */
  rangedDefense?: number;
  /** Once per battle the hero is left with 1 Życie instead of falling (Zbroja Wartownika). */
  lastStand?: true;
  /** An enemy that hits the hero in melee has this much less S in its next activation (Tarcza Wartownika). */
  slowAttacker?: number;
  /** After an activation without moving, blows on the hero are 1 weaker until its next activation (Buty Wartownika). */
  anchor?: true;
  /** Market artifacts cost this much less (Kapelusz Kupca), a chest gives this much gold on top (Kaftan Poborcy), the first place taken pays this (Buty Handlarza). */
  marketDiscount?: number;
  chestGold?: number;
  firstPlaceGold?: number;
  /** Experimental artifacts (docs/zasady/MAGIA_ZYWIOLOW.md), only with `rules.experimental`. */
  experimental?: true;
  /** Most mana +n, mana back at the end of every round +n, power of every spell +n, power of the spells of one school +n. */
  mana?: number;
  manaRegen?: number;
  spellPower?: number;
  school?: School;
  schoolPower?: number;
  /** Every blow on the hero is this much harder (the price of a trade artifact). */
  frail?: number;
  /** The hero's hits poison (Sztylet Żmii); its first hit in a battle stuns (Młot Gromu). */
  poisonHit?: true;
  stunFirst?: true;
  /** The first hostile spell aimed at the hero does nothing / hits its caster; hostile spells at the hero are this much weaker. */
  spellWard?: true;
  spellReflect?: true;
  spellDampen?: number;
}

export type SetId = 'grove' | 'dawnArms' | 'sentinel' | 'merchant' | 'starCircle' | 'elementGems' | 'bloodOath' | 'spellHunter' | 'pilgrim';

/** A step of an experimental set: what it gives once the hero wears `count` of its pieces (the steps add up). */
export interface SetTier {
  count: number;
  text: string;
  spellPower?: number;
  mana?: number;
  attack?: number;
  /** The enemy hero starts the battle with this much less mana. */
  manaDrain?: number;
  /** Every hostile spell cast in the battle gives the hero this much Atak. */
  spellRage?: number;
  /** The hero regains this much Życie when it defeats an enemy. */
  killHeal?: number;
  /** Once per battle a second spell in the same activation. */
  secondCast?: true;
  /** XP on top from a shrine or a mercenary camp; move points on the map. */
  siteXp?: number;
  move?: number;
}

/** The set bonus (all three pieces worn); the numbers are small-scale like the rest of the gear. */
export interface SetDef {
  id: SetId;
  name: string;
  pieces: string[];
  bonusText: string;
  /** Sight +1 and supports +2 Życie. */
  reveal?: number;
  supportHp?: number;
  /** The first attack of every unit of the team deals this much more. */
  teamFirstStrike?: number;
  /** Supports next to the hero take blows this much weaker (min 1), while the hero stands. */
  guardAura?: number;
  /** Income of the faction, once. */
  income?: number;
  /** Experimental sets: bonuses by the number of pieces worn (docs/zasady/MAGIA_ZYWIOLOW.md). */
  tiers?: SetTier[];
  experimental?: true;
}

export const SETS: Record<'grove' | 'dawnArms' | 'sentinel' | 'merchant', SetDef> = {
  grove: { id: 'grove', name: 'Strój Gajowego', pieces: ['groveWreath', 'mossCloak', 'barkShoes'], bonusText: 'Komplet: pole widzenia +1, a pomocnicy mają +2 Ż.', reveal: 1, supportHp: 2 },
  dawnArms: { id: 'dawnArms', name: 'Rynsztunek Brzasku', pieces: ['dawnDiadem', 'dawnSword', 'dawnShield'], bonusText: 'Komplet: pierwszy atak każdej jednostki drużyny w bitwie zadaje +1 A.', teamFirstStrike: 1 },
  sentinel: { id: 'sentinel', name: 'Pancerz Wartownika', pieces: ['sentinelMail', 'sentinelShield', 'sentinelBoots'], bonusText: 'Komplet: sąsiedni pomocnicy dostają ciosy o 1 słabsze (min. 1), dopóki bohater stoi.', guardAura: 1 },
  merchant: { id: 'merchant', name: 'Strój Kupca', pieces: ['merchantHat', 'merchantCoat', 'merchantBoots'], bonusText: 'Komplet: dochód frakcji +1 zł na rundę (raz na frakcję).', income: 1 },
};

/** Every set, the experimental ones too (what a hero wears is read from here). */
export const ALL_SETS: Record<SetId, SetDef> = { ...SETS, ...EXPERIMENTAL_SETS } as Record<SetId, SetDef>;

export const ARTIFACTS: ArtifactDef[] = [
  { id: 'helm1', slot: 'helmet', rarity: 1, name: 'Hełm Dowódcy', supportHp: 1, text: 'Pomocnicy bohatera mają +1 Ż w bitwie.' },
  { id: 'scoutCrown', slot: 'helmet', rarity: 2, name: 'Korona Zwiadowcy', hp: 1, reveal: 2, text: '+1 Ż bohatera w bitwie. Na początku tury odkrywa pola w promieniu 2 od bohatera.' },
  { id: 'giantHelm', slot: 'helmet', rarity: 3, name: 'Hełm Olbrzyma', hp: 6, speed: -1, text: '+6 Ż bohatera w bitwie, ale −1 S.' },
  { id: 'blade1', slot: 'weapon', rarity: 1, name: 'Stalowy Miecz', attack: 1, text: '+1 A bohatera w bitwie.' },
  { id: 'hunterBlade', slot: 'weapon', rarity: 2, name: 'Ostrze Łowcy', attack: 1, vsWounded: 1, text: '+1 A bohatera w bitwie, a przeciw rannym wrogom jeszcze +1 A.' },
  { id: 'blade2', slot: 'weapon', rarity: 3, name: 'Ostrze Zorzy', attack: 2, vsWounded: 1, text: '+2 A bohatera w bitwie, a przeciw rannym wrogom jeszcze +1 A.' },
  { id: 'mail1', slot: 'armor', rarity: 1, name: 'Kolczuga', hp: 2, text: '+2 Ż bohatera w bitwie.' },
  { id: 'thornMail', slot: 'armor', rarity: 2, name: 'Kolczuga Cierni', hp: 2, thorns: 1, text: '+2 Ż bohatera w bitwie. Wróg, który trafi bohatera w zwarciu, sam traci 1 Ż.' },
  { id: 'mail2', slot: 'armor', rarity: 3, name: 'Zbroja Strażnika', hp: 4, thorns: 1, text: '+4 Ż bohatera w bitwie. Wróg, który trafi bohatera w zwarciu, sam traci 1 Ż.' },
  { id: 'buckler', slot: 'shield', rarity: 1, name: 'Puklerz', defense: 1, text: 'Obrona 1: każdy cios zadany bohaterowi jest o 1 słabszy (ale zabiera co najmniej 1).' },
  { id: 'watchShield', slot: 'shield', rarity: 2, name: 'Tarcza Czujności', defense: 2, text: 'Obrona 2: każdy cios zadany bohaterowi jest o 2 słabszy (ale zabiera co najmniej 1).' },
  { id: 'treeAegis', slot: 'shield', rarity: 3, name: 'Egida Drzewa', defense: 3, firstHit: true, text: 'Obrona 3: każdy cios zadany bohaterowi jest o 3 słabszy (ale zabiera co najmniej 1). Pierwszy cios w bitwie zabiera mu tylko połowę.' },
  { id: 'boots1', slot: 'boots', rarity: 1, name: 'Buty Wędrowca', speed: 2, text: '+2 S bohatera w bitwie.' },
  { id: 'trapperBoots', slot: 'boots', rarity: 2, name: 'Trzewiki Trapera', trapper: true, text: 'Na mapie każde pole kosztuje bohatera 1 punkt ruchu: trudny teren go nie spowalnia.' },
  { id: 'boots2', slot: 'boots', rarity: 3, name: 'Skrzydlate Sandały', speed: 2, move: 1, text: '+2 S w bitwie i +1 punkt ruchu na mapie.' },
  // Set pieces (rare; only in the Osada level and higher). Bonuses for three of three: SETS.
  { id: 'groveWreath', slot: 'helmet', rarity: 2, set: 'grove', name: 'Wianek Gajowy', supportSpeed: 1, text: 'Pomocnicy bohatera mają +1 S w bitwie.' },
  { id: 'mossCloak', slot: 'armor', rarity: 2, set: 'grove', name: 'Płaszcz z Mchu', regen: 1, text: 'Na początku każdej rundy bitwy bohater odzyskuje 1 Ż.' },
  { id: 'barkShoes', slot: 'boots', rarity: 2, set: 'grove', name: 'Trzewiki z Kory', unbound: true, text: 'Bohater jest odporny na korzenie, sidła, chwyt i spowolnienie (trucizna i klątwy działają na niego jak zwykle).' },
  { id: 'dawnDiadem', slot: 'helmet', rarity: 2, set: 'dawnArms', name: 'Diadem Brzasku', firstStrike: 2, text: 'Pierwszy atak bohatera w bitwie zadaje +2 A.' },
  { id: 'dawnSword', slot: 'weapon', rarity: 2, set: 'dawnArms', name: 'Miecz Jutrzenki', cleave: 1, text: 'Fala Ostrza: cios rani też o 1 Ż jednego innego wroga sąsiadującego z celem.' },
  { id: 'dawnShield', slot: 'shield', rarity: 2, set: 'dawnArms', name: 'Tarcza Zorzy', rangedDefense: 2, text: 'Ataki z dystansu zadają bohaterowi o 2 mniej (ale co najmniej 1).' },
  { id: 'sentinelMail', slot: 'armor', rarity: 2, set: 'sentinel', name: 'Zbroja Wartownika', lastStand: true, text: 'Ostatnia Szansa: raz na bitwę, gdy bohater miałby paść, zostaje mu 1 Ż.' },
  { id: 'sentinelShield', slot: 'shield', rarity: 2, set: 'sentinel', name: 'Tarcza Wartownika', slowAttacker: 1, text: 'Wróg, który trafi bohatera w zwarciu, ma −1 S w swojej następnej aktywacji.' },
  { id: 'sentinelBoots', slot: 'boots', rarity: 2, set: 'sentinel', name: 'Buty Wartownika', anchor: true, text: 'Zakotwiczenie: jeśli bohater nie ruszał się w swojej aktywacji, otrzymuje ciosy o 1 słabsze do swojej następnej aktywacji.' },
  { id: 'merchantHat', slot: 'helmet', rarity: 2, set: 'merchant', name: 'Kapelusz Kupca', marketDiscount: 1, text: 'Artefakty w Targu są o 1 zł tańsze (nie mniej niż 1 zł).' },
  { id: 'merchantCoat', slot: 'armor', rarity: 2, set: 'merchant', name: 'Kaftan Poborcy', chestGold: 1, text: 'Otwarcie skrzyni daje dodatkowo +1 zł, także gdy gracz wybiera artefakt.' },
  { id: 'merchantBoots', slot: 'boots', rarity: 2, set: 'merchant', name: 'Buty Handlarza', firstPlaceGold: 1, text: 'Za pierwsze zajęcie osady lub kopalni bohater dostaje jednorazowo +1 zł.' },
];

/** The artifacts that can turn up in a chest, a market or as a trophy of this rarity: set pieces only in the Osada level. */
export const artifactPool = (state: Pick<GameState, 'kingdom' | 'rules'>, rarity: number): ArtifactDef[] =>
  (state.rules.experimental ? ALL_ARTIFACTS : ARTIFACTS).filter((a) => a.rarity === rarity && (!a.set || Boolean(state.kingdom)));
/** Every artifact, the experimental ones too (a worn one is looked up here; the test panel lists them). */
export const ALL_ARTIFACTS: ArtifactDef[] = [...ARTIFACTS, ...EXPERIMENTAL_ARTIFACTS];

/** How many pieces of the set the hero wears. */
export const setCount = (hero: Pick<HeroState, 'gear'> | undefined, id: SetId): number => (hero ? gearOf(hero).filter((a) => a.set === id).length : 0);
/** The sets the hero wears complete (three of three). */
export const completeSets = (hero: Pick<HeroState, 'gear'> | undefined): SetDef[] => (Object.values(SETS) as SetDef[]).filter((d) => setCount(hero, d.id) >= d.pieces.length);
export const ARTIFACT_BY_ID: Record<string, ArtifactDef> = Object.fromEntries([...ARTIFACTS, ...EXPERIMENTAL_ARTIFACTS].map((a) => [a.id, a]));

/** The icon of an artifact (public/assets/ikony/artefakty/<id>.webp): every artifact, the experimental ones too, has its own. */
export const artifactIconId = (art: ArtifactDef): string => art.id;


/** How often each rarity turns up (common, rare, legendary), by where the artifact comes from. Provisional: tune with the simulations. */
export const ARTIFACT_ODDS = {
  chest: [60, 30, 10],
  guardian: [70, 25, 5],
} as const;

/** Rarity odds of the artifact the highest difficulty gives the computer at the start: common and rare only. */
export const COMPUTER_ARTIFACT_ODDS = [60, 40, 0] as const;

/** `defense` of an artifact in this battle's numbers: it is written for the digital Expedition (scale 3). */
export const defenseOf = (points: number, scale: number) => Math.max(1, Math.round((points * scale) / STAT_SCALE));

export const SITE = {
  /** How many sites a map has, by map size, when hero growth is on. */
  count: { short: 2, medium: 3, long: 5, veryLong: 7, huge: 9, giant: 11, colossal: 14 } as Record<string, number>,
  /** Experience from a shrine. */
  shrineXp: 2,
  /** Wyprawa only, where nothing is built or hired between the fights (audit of 23.12, G4): small finds on free hexes, and chests kept by a weak group of guards. */
  finds: { short: 3, medium: 5, long: 9, veryLong: 13, huge: 18, giant: 24, colossal: 32 } as Record<string, number>,
  guarded: { short: 1, medium: 1, long: 2, veryLong: 3, huge: 4, giant: 5, colossal: 7 } as Record<string, number>,
  /** Experience from a campfire, and from a wagon when no treasure is left in the box. */
  fireXp: 1,
  names: { shrine: 'Kapliczka', camp: 'Obóz najemników', chest: 'Skrzynia', fire: 'Ognisko', wagon: 'Porzucony wóz' } as Record<SiteKind, string>,
  texts: {
    shrine: 'Pierwszy bohater, który tu stanie, dostaje 2 PD.',
    camp: 'Pierwszy bohater, który tu stanie, przywraca jednego poległego pomocnika swojej frakcji (albo dostaje 1 PD, gdy nikt nie poległ).',
    chest: 'Pierwszy bohater, który tu stanie, dostaje artefakt (albo skarb, gdy nie ma co założyć).',
    fire: 'Pierwszy bohater, który tu stanie, dostaje 1 PD.',
    wagon: 'Pierwszy bohater, który tu stanie, znajduje skarb (albo 1 PD, gdy skarbów już zabrakło).',
  } as Record<SiteKind, string>,
};

export const gearOf = (hero: Pick<HeroState, 'gear'>): ArtifactDef[] => Object.values(hero.gear ?? {}).map((id) => ARTIFACT_BY_ID[id]).filter(Boolean);

const SITE_KINDS = ['chest', 'shrine', 'camp'] as const;

/** Puts the sites on free passable hexes (not the bases, the Tree, a treasure or a lair), drawn from the game's seed. */
export function placeSites(state: GameState): void {
  if (!growthOn(state) || state.setup.mode === 'arena') return;
  const rng = new Rng((state.setup.seed ^ 0x7f4a7c15) | 0);
  const blocked = new Set<string>();
  for (const t of Object.values(state.tiles)) if (t.home || t.tree || t.crystalId || t.treasureId || tileCost(t) === null) blocked.add(t.key);
  // A player's own map: its sites stand where it says, and nothing drawn takes the place of what comes later.
  const own = SITE_KINDS.flatMap((kind) => planned(state.setup, kind).map((k) => ({ k, kind })));
  for (const { k, kind } of own) state.tiles[k].site = { kind, used: false };
  if (own.length) return;
  for (const k of plannedHexes(state.setup)) blocked.add(k);
  const free = rng.shuffle(Object.values(state.tiles).filter((t) => !blocked.has(t.key)));
  const n = Math.min(SITE.count[state.setup.mapSize] ?? 2, free.length);
  for (let i = 0; i < n; i++) free[i].site = { kind: SITE_KINDS[i % SITE_KINDS.length], used: false };
}

/** Wyprawa: the small finds, campfires and wagons in turn, on free hexes (after the encounters, from a stream of their own: nothing else on the map moves). */
export function placeFinds(state: GameState): void {
  if (!hasFinds(state)) return;
  const own = (['fire', 'wagon'] as const).flatMap((kind) => planned(state.setup, kind).map((k) => ({ k, kind })));
  for (const { k, kind } of own) state.tiles[k].site = { kind, used: false };
  if (own.length) return;
  const kept = plannedHexes(state.setup);
  const rng = new Rng((state.setup.seed ^ 0x3c6ef35f) | 0);
  const free = rng.shuffle(Object.values(state.tiles).filter((t) => !t.home && !t.tree && !t.crystalId && !t.treasureId && !t.site && !t.place && !kept.has(t.key) && t.terrain !== 'bridge' && !state.control?.points.includes(t.key) && tileCost(t) !== null));
  const n = Math.min(SITE.finds[state.setup.mapSize] ?? 3, free.length);
  for (let i = 0; i < n; i++) free[i].site = { kind: i % 2 ? 'wagon' : 'fire', used: false };
}

/** The level Wyprawa of the digital game: heroes grow, and there are no settlements yet. A training map is laid out by hand. */
export const hasFinds = (state: GameState): boolean =>
  growthOn(state) && isDigital(state.rules) && !state.rules.kingdom && state.setup.mode !== 'arena' && state.setup.battleMode === 'arena' && !state.setup.training;

/** What a hero finds on arriving at a hex with an unused site. */
export function visitSite(state: GameState, hero: HeroState, tile: Tile): void {
  const site = tile.site;
  if (!site || site.used) return;
  site.used = true;
  const name = UNITS[hero.id].name;
  if (site.kind === 'shrine') {
    log(state, 'info', `${name} modli się w kapliczce.`);
    awardXp(state, hero, SITE.shrineXp + siteXpBonus(hero), 'kapliczka');
  } else if (site.kind === 'camp') {
    const f = state.factions[hero.faction];
    const fallen = f.supportsDead[0];
    if (fallen) {
      f.supportsDead.splice(0, 1);
      f.supportsAlive.push(fallen);
      log(state, 'info', `${name} wynajmuje najemników: wraca ${UNITS[fallen].name}.`);
    } else {
      log(state, 'info', `${name} zagląda do obozu najemników, ale nikt nie poległ.`);
      awardXp(state, hero, 1 + siteXpBonus(hero), 'obóz najemników');
    }
  } else if (site.kind === 'fire') {
    log(state, 'info', `${name} odpoczywa przy ognisku i słucha opowieści wędrowców.`);
    awardXp(state, hero, SITE.fireXp + siteXpBonus(hero), 'ognisko');
  } else if (site.kind === 'wagon') {
    log(state, 'info', `${name} przeszukuje porzucony wóz.`);
    if (!findTreasure(state, hero)) awardXp(state, hero, SITE.fireXp + siteXpBonus(hero), 'porzucony wóz');
  } else if (state.kingdom) {
    // Level 3: the player chooses what the chest gives, an artifact or gold (kingdom.ts, action chestTake).
    const settled = settledArtifact(state, tile);
    state.kingdom.chest = { heroId: hero.id, ...(settled ? { artifact: settled.id } : {}) };
    log(state, 'info', `${name} otwiera skrzynię: artefakt albo złoto?`);
  } else {
    giveArtifact(state, hero, settledArtifact(state, tile) ?? drawArtifact(state, hero, ARTIFACT_ODDS.chest, 0x2545f491), 'skrzynia');
  }
}

/** The artifact the author of a player's map has put in this chest, if this game has it. */
function settledArtifact(state: GameState, tile: Tile): ArtifactDef | undefined {
  const id = propsAt(state.setup, tile.key)?.artifact;
  return id ? [1, 2, 3].flatMap((rarity) => artifactPool(state, rarity)).find((a) => a.id === id) : undefined;
}

/** An artifact drawn from the game's seed (not from the game's own generator, so it never shifts the rest): first the rarity by `odds`, then one of that rarity. */
export function drawArtifact(state: GameState, hero: HeroState, odds: readonly number[], salt: number): ArtifactDef {
  const rng = new Rng((state.setup.seed ^ salt ^ (state.round * 131 + hero.id.length * 17 + Object.keys(hero.gear ?? {}).length)) | 0);
  let roll = rng.int(odds.reduce((a, b) => a + b, 0));
  let rarity = 1;
  for (let i = 0; i < odds.length; i++) {
    if (roll < odds[i]) {
      rarity = i + 1;
      break;
    }
    roll -= odds[i];
  }
  return rng.pick(artifactPool(state, rarity));
}

/** Whether an artifact does anything in a battle (those that only help on the map, like the Trzewiki Trapera, are no use in the arena). */
const BATTLE_KEYS = ['attack', 'hp', 'speed', 'supportHp', 'thorns', 'vsWounded', 'defense', 'firstHit', 'regen', 'unbound', 'firstStrike', 'cleave', 'rangedDefense', 'lastStand', 'slowAttacker', 'anchor', 'spellPower', 'schoolPower', 'mana', 'poisonHit', 'stunFirst', 'spellWard', 'spellReflect', 'spellDampen', 'frail'] as const;
export const worksInBattle = (a: ArtifactDef): boolean => BATTLE_KEYS.some((k) => Boolean((a as unknown as Record<string, unknown>)[k]));

/** 6 on 6 arena: how often each rarity is offered for the one artifact a hero chooses (common, rare, legendary). */
export const ARENA_GEAR_ODDS = [55, 35, 10] as const;
/** The three artifacts a side's hero may choose from in the 6 on 6 arena: of different slots, drawn from the game's seed (never from its own generator). */
export function arenaGearOffer(state: Pick<GameState, 'kingdom' | 'setup' | 'rules'>, faction: string): string[] {
  const rng = new Rng((state.setup.seed ^ 0x4a7e11c3 ^ (({ dawn: 7919, horde: 104729, third: 15485863, fourth: 32452843 } as Record<string, number>)[faction] ?? 104729)) | 0);
  const out: ArtifactDef[] = [];
  for (let guard = 0; out.length < 3 && guard < 80; guard++) {
    let roll = rng.int(ARENA_GEAR_ODDS.reduce((a, b) => a + b, 0));
    let rarity = 1;
    for (let i = 0; i < ARENA_GEAR_ODDS.length; i++) {
      if (roll < ARENA_GEAR_ODDS[i]) { rarity = i + 1; break; }
      roll -= ARENA_GEAR_ODDS[i];
    }
    const art = rng.pick(artifactPool(state, rarity).filter(worksInBattle));
    if (!out.some((o) => o.id === art.id || o.slot === art.slot)) out.push(art);
  }
  return out.map((a) => a.id);
}

/** Whether `art` is worth putting on: the slot is empty or holds something of a lower rarity. */
export function improves(hero: Pick<HeroState, 'gear'>, art: ArtifactDef): boolean {
  const current = hero.gear?.[art.slot] ? ARTIFACT_BY_ID[hero.gear[art.slot]!] : null;
  return !current || current.rarity < art.rarity;
}

/** The backpack holds any number of artifacts besides the five a hero wears. */
export const packOf = (hero: Pick<HeroState, 'pack'>): ArtifactDef[] => (hero.pack ?? []).map((id) => ARTIFACT_BY_ID[id]).filter(Boolean);

/** Puts the artifact on; what sat in the slot goes into the backpack. */
function wear(hero: HeroState, art: ArtifactDef): void {
  const old = hero.gear?.[art.slot];
  hero.gear = { ...hero.gear, [art.slot]: art.id };
  if (!old) return;
  hero.pack = [...(hero.pack ?? []), old];
}

/** A found artifact goes onto the hero (`worn`) or into its backpack; the screen shows it either way. */
function take(state: GameState, hero: HeroState, art: ArtifactDef, source: string, worn: boolean): void {
  if (worn) wear(hero, art);
  else hero.pack = [...(hero.pack ?? []), art.id];
  log(state, 'item', `${UNITS[hero.id].name} ${worn ? 'zakłada artefakt' : 'chowa do plecaka artefakt'}: ${art.name} (${art.text}) — źródło: ${source}.`, hero.faction, { type: 'artifact', heroId: hero.id, artifactId: art.id, source, kept: true, ...(worn ? {} : { packed: true }) });
  // What works on the map counts at once on the hero's own turn.
  if (worn && activeHero(state)?.id === hero.id) {
    if (art.reveal) scoutAround(state, hero);
    if (art.move) state.movePoints += art.move;
  }
}

/** The hero puts the artifact on if it beats what sits in its slot (a rarer one); otherwise it goes into the backpack. */
export function giveArtifact(state: GameState, hero: HeroState, art: ArtifactDef, source: string): void {
  take(state, hero, art, source, improves(hero, art));
}

/**
 * The winner of a fight between heroes takes the beaten hero's artifacts, worn and carried: those that improve its gear are put on, the
 * rest go into the backpack. Returns how many changed hands.
 */
export function captureGear(state: GameState, winner: HeroState, loser: HeroState): number {
  let taken = 0;
  const source = `zdobycz: ${UNITS[loser.id].name}`;
  for (const slot of SLOTS) {
    const art = loser.gear?.[slot] ? ARTIFACT_BY_ID[loser.gear[slot]!] : null;
    if (!art) continue;
    const rest = { ...loser.gear };
    delete rest[slot];
    loser.gear = rest;
    take(state, winner, art, source, improves(winner, art));
    taken++;
  }
  for (const art of packOf(loser)) {
    loser.pack = removeOne(loser.pack ?? [], art.id);
    take(state, winner, art, source, improves(winner, art));
    taken++;
  }
  return taken;
}

const removeOne = (ids: string[], id: string) => {
  const i = ids.indexOf(id);
  return i < 0 ? ids : [...ids.slice(0, i), ...ids.slice(i + 1)];
};

/** The active hero puts on an artifact from its backpack; what it wore in that slot goes into the backpack. */
export function equipArtifact(state: GameState, hero: HeroState, artifactId: string): void {
  const art = ARTIFACT_BY_ID[artifactId];
  if (!art || !hero.pack?.includes(artifactId)) throw new Error('Tego artefaktu nie ma w plecaku.');
  hero.pack = removeOne(hero.pack, artifactId);
  wear(hero, art);
  log(state, 'item', `${UNITS[hero.id].name} zakłada z plecaka: ${art.name}.`, hero.faction);
  if (art.reveal && activeHero(state)?.id === hero.id) scoutAround(state, hero);
}

/** The active hero takes an artifact off into its backpack. */
export function unequipArtifact(state: GameState, hero: HeroState, slot: Slot): void {
  const id = hero.gear?.[slot];
  if (!id) throw new Error('To miejsce jest puste.');
  const rest = { ...hero.gear };
  delete rest[slot];
  hero.gear = rest;
  hero.pack = [...(hero.pack ?? []), id];
  log(state, 'item', `${UNITS[hero.id].name} chowa do plecaka: ${ARTIFACT_BY_ID[id].name}.`, hero.faction);
}

/** Allies the hero can hand an artifact to: living heroes of its faction on the same or a neighbouring hex. */
export function passTargets(state: GameState, hero: HeroState): HeroState[] {
  if (!hero.pos) return [];
  return Object.values(state.heroes).filter((h) => h.id !== hero.id && h.alive && h.faction === hero.faction && h.pos && !h.entering && distance(parseKey(h.pos), parseKey(hero.pos)) <= 1);
}

/** Whether `to` can take the artifact: an empty slot (it is put on at once) or room in the backpack. */

/** The active hero hands an artifact (worn or from the backpack) to an ally next to it: put on at once when the ally's slot is empty, otherwise into the ally's backpack. */
export function passArtifact(state: GameState, hero: HeroState, artifactId: string, toHeroId: string): void {
  const art = ARTIFACT_BY_ID[artifactId];
  const to = passTargets(state, hero).find((h) => h.id === toHeroId);
  if (!to) throw new Error('Artefakt można przekazać tylko sojusznikowi na sąsiednim polu.');
  const worn = art && hero.gear?.[art.slot] === artifactId;
  if (!art || !(worn || hero.pack?.includes(artifactId))) throw new Error('Bohater nie ma tego artefaktu.');
  if (hero.pack?.includes(artifactId)) hero.pack = removeOne(hero.pack, artifactId);
  else {
    const rest = { ...hero.gear };
    delete rest[art.slot];
    hero.gear = rest;
  }
  if (!to.gear?.[art.slot]) to.gear = { ...to.gear, [art.slot]: art.id };
  else to.pack = [...(to.pack ?? []), art.id];
  log(state, 'item', `${UNITS[hero.id].name} przekazuje artefakt ${art.name}: ${UNITS[to.id].name}.`, hero.faction);
}

/** `passArtifact` with this id hands over all the shards of the Pierwotna Iskra the hero carries (the Iskra needs them all in one hero's hands). */
export const SHARDS_ID = 'shards';

export function passShards(state: GameState, hero: HeroState, toHeroId: string): void {
  const to = passTargets(state, hero).find((h) => h.id === toHeroId);
  if (!to) throw new Error('Odłamki można przekazać tylko sojusznikowi na sąsiednim polu.');
  const n = hero.shards ?? 0;
  if (!n) throw new Error('Bohater nie niesie Odłamków.');
  hero.shards = 0;
  to.shards = (to.shards ?? 0) + n;
  log(state, 'item', `${UNITS[hero.id].name} przekazuje Odłamki Pierwotnej Iskry (${n}): ${UNITS[to.id].name}.`, hero.faction);
}

/** Gear bonuses in battle (added to the skills' ones). */
export function applyGear(hero: HeroState | undefined, unit: BattleUnit): void {
  if (!hero) return;
  const k = unit.scale ?? 1;
  const worn = gearOf(hero);
  for (const a of worn) {
    unit.status.battleAttackBonus += (a.attack ?? 0) * k;
    unit.status.battleSpeedBonus += a.speed ?? 0;
    unit.hp += (a.hp ?? 0) * (unit.hpScale ?? k);
    unit.maxHp += (a.hp ?? 0) * (unit.hpScale ?? k);
  }
  // A hero is never slowed to a standstill by its helmet.
  unit.status.battleSpeedBonus = Math.max(unit.status.battleSpeedBonus, 1 - UNITS[unit.defId].speed);
  const sum = (f: (a: ArtifactDef) => number | undefined) => worn.reduce((s, a) => s + (f(a) ?? 0), 0);
  const defense = sum((a) => a.defense);
  const sets = completeSets(hero);
  const tiers = setTiers(hero);
  unit.status.battleAttackBonus += tiers.reduce((s, t) => s + (t.attack ?? 0), 0) * k;
  unit.status.damageReduction -= sum((a) => a.frail) * k;
  // A trade artifact never takes the hero below 1 Życie or 1 Atak.
  unit.maxHp = Math.max(1, unit.maxHp);
  unit.hp = Math.min(Math.max(1, unit.hp), unit.maxHp);
  const gear: BattleGear = {
    ...(sum((a) => a.regen) ? { regen: sum((a) => a.regen) * (unit.hpScale ?? k) } : {}),
    ...(worn.some((a) => a.unbound) ? { unbound: true as const } : {}),
    ...(sum((a) => a.firstStrike) || sets.some((d) => d.teamFirstStrike)
      ? { firstStrike: (sum((a) => a.firstStrike) + sets.reduce((s, d) => s + (d.teamFirstStrike ?? 0), 0)) * k }
      : {}),
    ...(sum((a) => a.cleave) ? { cleave: sum((a) => a.cleave) * k } : {}),
    ...(sum((a) => a.rangedDefense) ? { rangedDefense: defenseOf(sum((a) => a.rangedDefense), k) } : {}),
    ...(worn.some((a) => a.lastStand) ? { lastStand: true as const } : {}),
    ...(sum((a) => a.slowAttacker) ? { slowAttacker: sum((a) => a.slowAttacker) } : {}),
    ...(worn.some((a) => a.anchor) ? { anchor: true as const } : {}),
    ...(sets.some((d) => d.guardAura) ? { guardAura: defenseOf(sets.reduce((s, d) => s + (d.guardAura ?? 0), 0), k) } : {}),
    ...(defense ? { defense: defenseOf(defense, k) } : {}),
    ...(sum((a) => a.thorns) ? { thorns: sum((a) => a.thorns) * k } : {}),
    ...(sum((a) => a.vsWounded) ? { vsWounded: sum((a) => a.vsWounded) * k } : {}),
    ...(worn.some((a) => a.firstHit) ? { firstHit: true as const } : {}),
    // Experimental artifacts and sets.
    ...(worn.some((a) => a.poisonHit) ? { poisonHit: true as const } : {}),
    ...(worn.some((a) => a.stunFirst) ? { stunFirst: true as const } : {}),
    ...(worn.some((a) => a.spellWard) ? { spellWard: true as const } : {}),
    ...(worn.some((a) => a.spellReflect) ? { spellReflect: true as const } : {}),
    ...(sum((a) => a.spellDampen) ? { spellDampen: sum((a) => a.spellDampen) } : {}),
    ...(tiers.some((t) => t.spellRage) ? { spellRage: tiers.reduce((s, t) => s + (t.spellRage ?? 0), 0) * k } : {}),
    ...(tiers.some((t) => t.killHeal) ? { killHeal: tiers.reduce((s, t) => s + (t.killHeal ?? 0), 0) * (unit.hpScale ?? k) } : {}),
    ...(tiers.some((t) => t.secondCast) ? { secondCast: true as const } : {}),
  };
  if (Object.keys(gear).length) unit.gear = gear;
}

/** A hero's helmet may strengthen its supports. */
export function applySupportGear(hero: HeroState | undefined, unit: BattleUnit): void {
  if (!hero) return;
  const worn = gearOf(hero);
  const sets = completeSets(hero);
  const hp = (worn.reduce((s, a) => s + (a.supportHp ?? 0), 0) + sets.reduce((s, d) => s + (d.supportHp ?? 0), 0)) * (unit.hpScale ?? unit.scale ?? 1);
  unit.hp += hp;
  unit.maxHp += hp;
  unit.status.battleSpeedBonus += worn.reduce((s, a) => s + (a.supportSpeed ?? 0), 0);
  // Rynsztunek Brzasku: the whole team strikes harder with its first blow.
  const strike = sets.reduce((s, d) => s + (d.teamFirstStrike ?? 0), 0) * (unit.scale ?? 1);
  if (strike) unit.gear = { ...unit.gear, firstStrike: strike };
  // Pancerz Wartownika: supports next to the hero take weaker blows (the hero's own gear carries the aura, see battle.ts).
}

/** Radius of the hexes the hero's gear reveals (0 = none). */
export const gearReveal = (hero: HeroState | undefined) => {
  if (!hero) return 0;
  const base = gearOf(hero).reduce((s, a) => Math.max(s, a.reveal ?? 0), 0);
  const bonus = completeSets(hero).reduce((s, d) => s + (d.reveal ?? 0), 0);
  return base || bonus ? base + bonus : 0;
};

/** What a step onto `tile` costs this hero: the terrain's cost, or 1 everywhere in Trzewiki Trapera (null = impassable). */
export function heroTileCost(hero: Pick<HeroState, 'gear' | 'windTrail'> | undefined, tile: Tile): number | null {
  const c = tileCost(tile);
  return c !== null && c > 1 && hero && (hero.windTrail || gearOf(hero).some((a) => a.trapper)) ? 1 : c;
}

export const gearMoveBonus = (hero: HeroState | undefined) => (hero ? gearOf(hero).reduce((s, a) => s + (a.move ?? 0), 0) + setTiers(hero).reduce((s, t) => s + (t.move ?? 0), 0) : 0);
/** XP on top a shrine or a mercenary camp gives the hero (Strój Pielgrzyma). */
export const siteXpBonus = (hero: HeroState) => setTiers(hero).reduce((s, t) => s + (t.siteXp ?? 0), 0);
/** Mana the enemy hero loses at the start of a battle against this hero (Strój Łowcy Czarów). */
export const manaDrainOf = (hero: HeroState | undefined) => (hero ? setTiers(hero).reduce((s, t) => s + (t.manaDrain ?? 0), 0) : 0);
