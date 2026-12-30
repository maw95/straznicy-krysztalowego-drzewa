// Experimental artifacts and sets (backlog 97, docs/zasady/MAGIA_ZYWIOLOW.md), and what a hero's gear does for its magic. Data and pure functions with no
// runtime imports: magic.ts reads gearMagic without pulling in sites.ts (whose imports lead back to magic.ts). sites.ts re-exports all of it.

import type { ArtifactDef, SetDef, SetId, SetTier } from './sites';
import type { School } from './spellsElemental';
import type { HeroState } from './types';

/** Experimental sets (only with `rules.experimental`): neutral, with a bonus already for part of the pieces. */
export const EXPERIMENTAL_SETS: Partial<Record<SetId, SetDef>> = {
  starCircle: { id: 'starCircle', name: 'Szaty Kręgu Gwiazd', experimental: true, pieces: ['seerHood', 'starCloak', 'rootStaff'], bonusText: '2 części: +1 moc czarów. Komplet: raz na bitwę drugi czar w tej samej aktywacji.', tiers: [{ count: 2, text: '+1 moc czarów', spellPower: 1 }, { count: 3, text: 'raz na bitwę drugi czar w tej samej aktywacji', secondCast: true }] },
  elementGems: { id: 'elementGems', name: 'Klejnoty Żywiołów', experimental: true, pieces: ['emberSceptre', 'tideRobe', 'galeSandals', 'boulderShield'], bonusText: '2 części: +2 many. Komplet: +1 moc wszystkich czarów.', tiers: [{ count: 2, text: '+2 many', mana: 2 }, { count: 4, text: '+1 moc wszystkich czarów', spellPower: 1 }] },
  bloodOath: { id: 'bloodOath', name: 'Krwawa Przysięga', experimental: true, pieces: ['wrathMask', 'bloodBlade', 'rushBoots'], bonusText: '2 części: +2 A. Komplet: bohater, który pokona wroga, odzyskuje 6 Ż.', tiers: [{ count: 2, text: '+2 A', attack: 2 }, { count: 3, text: 'pokonanie wroga: +6 Ż', killHeal: 6 }] },
  spellHunter: { id: 'spellHunter', name: 'Strój Łowcy Czarów', experimental: true, pieces: ['silenceHood', 'mirrorBuckler', 'mistBoots'], bonusText: '2 części: wrogi bohater zaczyna bitwę z 2 manami mniej. Komplet: każdy czar wroga daje bohaterowi +1 A do końca bitwy.', tiers: [{ count: 2, text: 'wrogi bohater −2 many na początku bitwy', manaDrain: 2 }, { count: 3, text: 'każdy czar wroga: +1 A do końca bitwy', spellRage: 1 }] },
  pilgrim: { id: 'pilgrim', name: 'Strój Pielgrzyma', experimental: true, pieces: ['pilgrimHat', 'travelCloak', 'pilgrimBoots'], bonusText: '2 części: kapliczki i obozy dają +1 PD. Komplet: +1 punkt ruchu na mapie.', tiers: [{ count: 2, text: 'kapliczki i obozy +1 PD', siteXp: 1 }, { count: 3, text: '+1 punkt ruchu', move: 1 }] },
};

const X = { experimental: true as const };
/** Experimental artifacts (docs/zasady/MAGIA_ZYWIOLOW.md): in the game only with `rules.experimental`. */
export const EXPERIMENTAL_ARTIFACTS: ArtifactDef[] = [
  // Szaty Kręgu Gwiazd
  { ...X, id: 'seerHood', slot: 'helmet', rarity: 2, set: 'starCircle', name: 'Kaptur Wieszcza', mana: 2, hp: 2, text: '+2 many, +2 Ż.' },
  { ...X, id: 'starCloak', slot: 'armor', rarity: 2, set: 'starCircle', name: 'Płaszcz Gwiazd', manaRegen: 1, text: '+1 many na koniec każdej rundy.' },
  { ...X, id: 'rootStaff', slot: 'weapon', rarity: 2, set: 'starCircle', name: 'Kostur Korzenia', attack: -1, spellPower: 2, text: 'Czary bohatera są o 2 silniejsze, ale bohater ma −1 A.' },
  // Klejnoty Żywiołów
  { ...X, id: 'emberSceptre', slot: 'weapon', rarity: 2, set: 'elementGems', name: 'Berło Żaru', attack: 1, school: 'fire', schoolPower: 1, text: '+1 A; czary ognia są o 1 silniejsze.' },
  { ...X, id: 'tideRobe', slot: 'armor', rarity: 2, set: 'elementGems', name: 'Szata Toni', hp: 1, school: 'water', schoolPower: 1, text: '+1 Ż; czary wody są o 1 silniejsze.' },
  { ...X, id: 'galeSandals', slot: 'boots', rarity: 2, set: 'elementGems', name: 'Sandały Wichru', speed: 1, school: 'air', schoolPower: 1, text: '+1 S; czary powietrza są o 1 silniejsze.' },
  { ...X, id: 'boulderShield', slot: 'shield', rarity: 2, set: 'elementGems', name: 'Tarcza Głazu', defense: 1, school: 'earth', schoolPower: 1, text: 'Obrona 1; czary ziemi są o 1 silniejsze.' },
  // Krwawa Przysięga
  { ...X, id: 'wrathMask', slot: 'helmet', rarity: 2, set: 'bloodOath', name: 'Maska Gniewu', attack: 2, firstStrike: 2, speed: -1, text: '+2 A, a pierwszy atak w bitwie jeszcze +2 A; −1 S.' },
  { ...X, id: 'bloodBlade', slot: 'weapon', rarity: 2, set: 'bloodOath', name: 'Ostrze Krwi', attack: 3, hp: -1, text: '+3 A, ale −1 Ż.' },
  { ...X, id: 'rushBoots', slot: 'boots', rarity: 2, set: 'bloodOath', name: 'Buty Pędu', speed: 2, attack: 1, hp: -1, text: '+2 S, +1 A, ale −1 Ż.' },
  // Strój Łowcy Czarów
  { ...X, id: 'silenceHood', slot: 'helmet', rarity: 2, set: 'spellHunter', name: 'Kaptur Ciszy', spellDampen: 1, text: 'Wrogie czary rzucone w bohatera są o 1 słabsze.' },
  { ...X, id: 'mirrorBuckler', slot: 'shield', rarity: 2, set: 'spellHunter', name: 'Lustrzany Puklerz', defense: 1, spellWard: true, text: 'Obrona 1; pierwszy wrogi czar rzucony w bohatera w bitwie nie działa.' },
  { ...X, id: 'mistBoots', slot: 'boots', rarity: 2, set: 'spellHunter', name: 'Buty Mgły', speed: 1, rangedDefense: 1, text: '+1 S; ataki z dystansu zadają bohaterowi o 1 mniej (ale co najmniej 1).' },
  // Strój Pielgrzyma
  { ...X, id: 'pilgrimHat', slot: 'helmet', rarity: 1, set: 'pilgrim', name: 'Kapelusz Pielgrzyma', reveal: 1, text: 'Na początku tury odkrywa pola w promieniu 1 od bohatera.' },
  { ...X, id: 'travelCloak', slot: 'armor', rarity: 1, set: 'pilgrim', name: 'Płaszcz Podróżny', hp: 1, manaRegen: 1, text: '+1 Ż; +1 many na koniec każdej rundy.' },
  { ...X, id: 'pilgrimBoots', slot: 'boots', rarity: 1, set: 'pilgrim', name: 'Buty Pielgrzyma', move: 1, text: '+1 punkt ruchu na mapie.' },
  // Single pieces
  { ...X, id: 'noviceBand', slot: 'helmet', rarity: 1, name: 'Opaska Nowicjusza', mana: 2, text: '+2 many.' },
  { ...X, id: 'zealotHelm', slot: 'helmet', rarity: 1, name: 'Hełm Zapaleńca', attack: 2, speed: -1, text: '+2 A, ale −1 S.' },
  { ...X, id: 'branchCrown', slot: 'helmet', rarity: 3, name: 'Korona Gałęzi', spellPower: 2, mana: 2, text: 'Czary bohatera są o 2 silniejsze; +2 many.' },
  { ...X, id: 'hazelWand', slot: 'weapon', rarity: 1, name: 'Różdżka z Leszczyny', spellPower: 1, text: 'Czary bohatera są o 1 silniejsze.' },
  { ...X, id: 'cleaverAxe', slot: 'weapon', rarity: 1, name: 'Topór Rozłupania', attack: 2, speed: -1, text: '+2 A, ale −1 S.' },
  { ...X, id: 'viperDagger', slot: 'weapon', rarity: 2, name: 'Sztylet Żmii', attack: 1, poisonHit: true, text: '+1 A; każdy cios bohatera zatruwa wroga.' },
  { ...X, id: 'thunderMaul', slot: 'weapon', rarity: 3, name: 'Młot Gromu', attack: 3, stunFirst: true, text: '+3 A; pierwszy cios bohatera w bitwie ogłusza cel (traci następną aktywację).' },
  { ...X, id: 'focusCloak', slot: 'armor', rarity: 1, name: 'Płaszcz Skupienia', manaRegen: 1, text: '+1 many na koniec każdej rundy.' },
  { ...X, id: 'turtleShell', slot: 'armor', rarity: 2, name: 'Skorupa Żółwia', defense: 2, speed: -1, text: 'Obrona 2: każdy cios w bohatera jest o 2 słabszy (ale co najmniej 1); −1 S.' },
  { ...X, id: 'mirrorMail', slot: 'armor', rarity: 3, name: 'Zbroja Odbicia', hp: 2, spellReflect: true, text: '+2 Ż; pierwszy wrogi czar rzucony w bohatera trafia rzucającego.' },
  { ...X, id: 'spikedBuckler', slot: 'shield', rarity: 1, name: 'Puklerz z Kolcami', defense: 1, thorns: 1, attack: -1, text: 'Obrona 1; wróg, który trafi bohatera w zwarciu, traci 1 Ż; −1 A.' },
  { ...X, id: 'heavyBoots', slot: 'boots', rarity: 1, name: 'Ciężkie Buty', defense: 1, speed: -1, text: 'Obrona 1, ale −1 S.' },
  { ...X, id: 'shadowBoots', slot: 'boots', rarity: 2, name: 'Buty Cienia', speed: 1, rangedDefense: 1, text: '+1 S; ataki z dystansu zadają bohaterowi o 1 mniej (ale co najmniej 1).' },
];


const EXPERIMENTAL_BY_ID: Record<string, ArtifactDef> = Object.fromEntries(EXPERIMENTAL_ARTIFACTS.map((a) => [a.id, a]));
/** The experimental artifacts the hero wears (the old ones do nothing for magic). */
const worn = (hero: Pick<HeroState, 'gear'>): ArtifactDef[] => Object.values(hero.gear ?? {}).map((id) => EXPERIMENTAL_BY_ID[id!]).filter(Boolean);

/** The steps of the experimental sets the hero has reached (each step counts once it wears enough pieces). */
export const setTiers = (hero: Pick<HeroState, 'gear'> | undefined): SetTier[] =>
  hero?.gear ? (Object.values(EXPERIMENTAL_SETS) as SetDef[]).flatMap((d) => (d.tiers ?? []).filter((t) => worn(hero).filter((a) => a.set === d.id).length >= t.count)) : [];

/** What the hero's gear does for its magic (all zero without experimental artifacts). */
export function gearMagic(hero: Pick<HeroState, 'gear'>): { mana: number; regen: number; power: number; school: Partial<Record<School, number>> } {
  const out = { mana: 0, regen: 0, power: 0, school: {} as Partial<Record<School, number>> };
  if (!hero.gear) return out;
  for (const a of worn(hero)) {
    if (!a.experimental) continue;
    out.mana += a.mana ?? 0;
    out.regen += a.manaRegen ?? 0;
    out.power += a.spellPower ?? 0;
    if (a.school) out.school[a.school] = (out.school[a.school] ?? 0) + (a.schoolPower ?? 0);
  }
  for (const t of setTiers(hero)) {
    out.mana += t.mana ?? 0;
    out.power += t.spellPower ?? 0;
  }
  return out;
}
