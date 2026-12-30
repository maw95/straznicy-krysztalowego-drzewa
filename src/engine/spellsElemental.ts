// Experimental magic (backlog 96, docs/zasady/MAGIA_ZYWIOLOW.md): the schools of the elements and the new spells. Only with `rules.experimental`
// (simulations, the test panel): without it no tower teaches them and no list shows them. Data only; the effects are in magicElemental.ts.
// Numbers are the board game's scale, like the rest of the spells, and provisional: tune them with the simulations.

import type { SpellDef } from './magic';

export type School = 'fire' | 'water' | 'air' | 'earth';
export const SCHOOLS: School[] = ['fire', 'water', 'air', 'earth'];
export const SCHOOL_NAMES: Record<School, string> = { fire: 'Ogień', water: 'Woda', air: 'Powietrze', earth: 'Ziemia' };
/** The genitive for "czary ognia" and the like. */
export const SCHOOL_OF: Record<School, string> = { fire: 'ognia', water: 'wody', air: 'powietrza', earth: 'ziemi' };

export type ElementalSpellId =
  | 'sparkSwarm' | 'wrathEmber' | 'blazeRing' | 'flameCry' | 'ashBrand' | 'battleFever' | 'sunWrath' | 'emberRebirth'
  | 'clearDew' | 'frostTouch' | 'rimeBreath' | 'lakeMirror' | 'renewRain' | 'iceShackles' | 'soulTide' | 'deepFreeze'
  | 'lightStep' | 'gust' | 'windCall' | 'sparkBeam' | 'chargeWind' | 'windTrail' | 'tempest' | 'twinWinds'
  | 'stoneFeet' | 'rootGrip' | 'crystalScale' | 'crystalDust' | 'groundTremor' | 'mountainHeart' | 'crystalCitadel' | 'rockVerdict'
  | 'unweave' | 'manaDrain';

/** The schools of the spells that were there before (the general ones, Magiczny Pocisk, Wizja and Wrota, have none). */
export const OLD_SPELL_SCHOOLS: Record<string, School> = {
  fireball: 'fire', inspire: 'fire',
  mend: 'water', slow: 'water', curse: 'water',
  haste: 'air', thunder: 'air', quicken: 'air',
  stoneskin: 'earth', shield: 'earth',
};

export const ELEM = {
  /** Price of learning a spell of circle IV. */
  price4: { gold: 12, dust: 3 },
  /** The fourth level of the mage tower (Kryształowa Iglica). */
  tower4Cost: { gold: 14, ore: 5, dust: 6 },
  tower4Name: 'Kryształowa Iglica',
  sparkDamage: 2, sparkSplash: 1,
  wrathAttack: 2, wrathFrail: 1,
  blazeDamage: 4,
  flameCryAttack: 2,
  ashDamage: 2, ashTicks: 2,
  feverAttack: 1, feverCost: 1,
  sunDamage: 6, sunOuter: 3,
  dewHeal: 2,
  frostTouchAttack: 2, frostTouchHeal: 3,
  rimeDamage: 1, rimeSlow: 2,
  rainHeal: 3,
  freezeSpeed: 2, freezeDamage: 2,
  lightStepSpeed: 2, lightStepAttack: 1,
  /** Zew Wiatru: how far from the hero the ally may land (author 3.12: an attacking leap, next to an enemy too). */
  windCallRange: 4,
  gustRange: 3, gustSteps: 2, gustDamage: 2,
  beamDamage: 1, beamTargets: 3,
  chargeSpeed: 1, chargeAttack: 2,
  tempestDamage: 4,
  stoneFeetArmor: 2, stoneFeetSpeed: 2,
  scaleHp: 3,
  dustMinus: 3, dustArea: 1,
  rootDamage: 1, shacklesDamage: 2,
  tremorDamage: 3, tremorRange: 3,
  heartArmor: 2,
  citadelArmor: 1, citadelHp: 1,
  verdictHp: 9, verdictDamage: 4,
  /** Przypływ Dusz: fallen supports that stand up; Wichry Przeznaczenia: Atak on the next blow of the allies that act again. */
  tideRaise: 3, tideHeal: 3, windsAttack: 3,
  drainMana: 3, drainGain: 2,
  /** Wtajemniczenie (the school skills): rank III extras. */
  loreFireAttack: 1, loreWaterHeal: 2,
};
const E = ELEM;

const s = (id: ElementalSpellId, name: string, school: School | undefined, circle: 1 | 2 | 3 | 4, mana: number, target: SpellDef['target'], text: string, where: 'battle' | 'map' = 'battle'): SpellDef =>
  ({ id, name, circle, mana, where, target, text, experimental: true, ...(school ? { school } : {}) }) as SpellDef;

export const ELEMENTAL_SPELLS: Record<ElementalSpellId, SpellDef> = {
  // Fire: attack, damage, risk.
  sparkSwarm: s('sparkSwarm', 'Rój Iskier', 'fire', 1, 2, 'enemy', `Wybrany wróg dostaje ${E.sparkDamage} punkty obrażeń, a każdy wróg obok niego ${E.sparkSplash} punkt obrażeń.`),
  wrathEmber: s('wrathEmber', 'Żar Gniewu', 'fire', 1, 1, 'any', `Wymiana: wybrana jednostka ma +${E.wrathAttack} A do końca bitwy, ale każdy cios w nią zadaje o ${E.wrathFrail} więcej.`),
  blazeRing: s('blazeRing', 'Płonący Krąg', 'fire', 2, 3, 'self', `Każdy wróg stojący obok bohatera dostaje ${E.blazeDamage} punkty obrażeń.`),
  flameCry: s('flameCry', 'Okrzyk Płomienia', 'fire', 2, 2, 'ally', `Wybrany sojusznik i sojusznicy obok niego mają +${E.flameCryAttack} A w swoim następnym ataku.`),
  ashBrand: s('ashBrand', 'Piętno Popiołu', 'fire', 3, 3, 'enemy', `Wybrany wróg płonie: na początku ${E.ashTicks} swoich następnych aktywacji traci po ${E.ashDamage} Ż.`),
  battleFever: s('battleFever', 'Gorączka Bitwy', 'fire', 3, 4, 'self', `Wszyscy sojusznicy mają +${E.feverAttack} A do końca bitwy, ale każdy traci ${E.feverCost} Ż (nikt od tego nie pada).`),
  sunWrath: s('sunWrath', 'Gniew Słońca', 'fire', 4, 6, 'enemy', `Wybrany wróg i wrogowie obok niego dostają po ${E.sunDamage} punkty obrażeń, wrogowie dwa pola dalej po ${E.sunOuter} punkty obrażeń. Sojusznikom nic się nie dzieje.`),
  emberRebirth: s('emberRebirth', 'Żar Odrodzenia', 'fire', 4, 5, 'self', 'Każdy sojusznik, który padnie w tej bitwie, raz wstaje z pełnym Ż.'),
  // Water: healing, cold, control.
  clearDew: s('clearDew', 'Czysta Rosa', 'water', 1, 2, 'ally', `Wybrany sojusznik odzyskuje ${E.dewHeal} Ż i pozbywa się spowolnień, korzeni, trucizny, płomieni, ogłuszenia i osłabień.`),
  frostTouch: s('frostTouch', 'Mroźny Dotyk', 'water', 1, 2, 'any', `Wymiana: wybrana jednostka ma −${E.frostTouchAttack} A do końca bitwy (nie mniej niż 1), ale odzyskuje ${E.frostTouchHeal} Ż.`),
  rimeBreath: s('rimeBreath', 'Szronowy Oddech', 'water', 2, 3, 'enemy', `Wybrany wróg i wrogowie obok niego dostają po ${E.rimeDamage} punkcie obrażeń i mają −${E.rimeSlow} S w następnej aktywacji.`),
  lakeMirror: s('lakeMirror', 'Tafla Jeziora', 'water', 2, 1, 'ally', 'Najbliższy atak z dystansu w wybranego sojusznika nie zadaje obrażeń.'),
  renewRain: s('renewRain', 'Ulewa Odnowy', 'water', 3, 2, 'self', `Każdy sojusznik odzyskuje ${E.rainHeal} Ż.`),
  iceShackles: s('iceShackles', 'Okowy Lodu', 'water', 3, 3, 'enemy', `Wybrany wróg dostaje ${E.shacklesDamage} punkty obrażeń i traci swoją następną aktywację.`),
  soulTide: s('soulTide', 'Przypływ Dusz', 'water', 4, 4, 'self', `Do ${E.tideRaise} ostatnio poległych pomocników wstaje z pełnym Ż obok bohatera, a każdy sojusznik odzyskuje ${E.tideHeal} Ż. Raz na bitwę.`),
  deepFreeze: s('deepFreeze', 'Wielka Zmarzlina', 'water', 4, 6, 'self', `Każdy wróg dostaje ${E.freezeDamage} punkty obrażeń, nie może się ruszyć w swojej następnej aktywacji, a do końca bitwy ma −${E.freezeSpeed} S.`),
  // Air: speed, movement, lightning.
  lightStep: s('lightStep', 'Lekki Krok', 'air', 1, 1, 'any', `Wymiana: wybrana jednostka ma +${E.lightStepSpeed} S, ale −${E.lightStepAttack} A do końca bitwy.`),
  gust: s('gust', 'Podmuch', 'air', 1, 1, 'enemy', `Wróg w odległości do ${E.gustRange} pól od bohatera dostaje ${E.gustDamage} punkty obrażeń i zostaje odepchnięty o ${E.gustSteps} pola.`),
  windCall: s('windCall', 'Zew Wiatru', 'air', 2, 1, 'ally', `Wybrany sojusznik przelatuje na wolne pole w odległości do ${E.windCallRange} od bohatera, najlepiej tuż obok wroga (najchętniej groźnego i kruchego).`),
  sparkBeam: s('sparkBeam', 'Wiązka Iskier', 'air', 2, 3, 'enemy', `Wybrany wróg i dwaj najbliżsi mu inni wrogowie dostają po ${E.beamDamage} punkcie obrażeń.`),
  chargeWind: s('chargeWind', 'Wicher Natarcia', 'air', 3, 3, 'self', `Wszyscy sojusznicy mają +${E.chargeSpeed} S do końca bitwy i +${E.chargeAttack} A w swoim następnym ataku.`),
  windTrail: s('windTrail', 'Szlak Wiatru', 'air', 3, 3, 'none', 'Na mapie: w tej turze każde pole kosztuje bohatera 1 punkt ruchu.', 'map'),
  tempest: s('tempest', 'Nawałnica', 'air', 4, 6, 'self', `Każdy wróg dostaje ${E.tempestDamage} punkty obrażeń.`),
  twinWinds: s('twinWinds', 'Wichry Przeznaczenia', 'air', 4, 4, 'self', `Każdy sojusznik (nie bohater) dostaje zaraz dodatkową aktywację, jeden po drugim, i ma +${E.windsAttack} A w swoim następnym ataku.`),
  // Earth: defence, endurance, roots.
  stoneFeet: s('stoneFeet', 'Kamienne Stopy', 'earth', 1, 2, 'any', `Wymiana: ciosy w wybraną jednostkę są o ${E.stoneFeetArmor} słabsze do końca bitwy, ale ma ona −${E.stoneFeetSpeed} S.`),
  rootGrip: s('rootGrip', 'Uścisk Korzeni', 'earth', 1, 1, 'enemy', `Wybrany wróg dostaje ${E.rootDamage} punkt obrażeń i nie może się ruszyć w swojej następnej aktywacji.`),
  crystalScale: s('crystalScale', 'Kryształowa Łuska', 'earth', 2, 2, 'ally', `Do końca bitwy wybrany sojusznik ma o ${E.scaleHp} większe maksimum Ż i od razu odzyskuje ${E.scaleHp} Ż.`),
  crystalDust: s('crystalDust', 'Pył Kryształu', 'earth', 2, 2, 'enemy', `Następny atak wybranego wroga i każdego wroga obok niego jest o ${E.dustMinus} słabszy.`),
  groundTremor: s('groundTremor', 'Drżenie Ziemi', 'earth', 3, 3, 'enemy', `Każdy nielatający wróg w odległości do ${E.tremorRange} pól od wybranego wroga dostaje ${E.tremorDamage} punkty obrażeń.`),
  mountainHeart: s('mountainHeart', 'Serce Góry', 'earth', 3, 3, 'ally', `Do końca bitwy wybrany sojusznik jest odporny na spowolnienie, korzenie, ogłuszenie i przesunięcie, a ciosy w niego są o ${E.heartArmor} słabsze.`),
  crystalCitadel: s('crystalCitadel', 'Kryształowa Cytadela', 'earth', 4, 6, 'self', `Do końca bitwy każdy sojusznik ma o ${E.citadelHp} większe maksimum Ż i od razu odzyskuje ${E.citadelHp} Ż, a ciosy w niego są o ${E.citadelArmor} słabsze.`),
  rockVerdict: s('rockVerdict', 'Wyrok Skały', 'earth', 4, 5, 'enemy', `Pomocnik wroga (nie bohater), który ma najwyżej ${E.verdictHp} Ż, pada od razu; silniejszy dostaje ${E.verdictDamage} punkty obrażeń.`),
  // General: every tower teaches them.
  unweave: s('unweave', 'Zgaszenie Uroku', undefined, 2, 2, 'any', 'Zdejmuje z wybranej jednostki działanie czarów: z wroga wzmocnienia, z sojusznika osłabienia.'),
  manaDrain: s('manaDrain', 'Wyssanie Many', undefined, 3, 2, 'enemyHero', `Wrogi bohater traci ${E.drainMana} many, a twój odzyskuje ${E.drainGain}.`),
};

/** What a spell is worth to a bot choosing for an arena battle. */
export const ELEMENTAL_VALUE: Record<ElementalSpellId, number> = {
  sparkSwarm: 5, wrathEmber: 3, blazeRing: 4, flameCry: 4, ashBrand: 4, battleFever: 5, sunWrath: 8, emberRebirth: 6,
  clearDew: 3, frostTouch: 3, rimeBreath: 4, lakeMirror: 3, renewRain: 5, iceShackles: 6, soulTide: 7, deepFreeze: 6,
  lightStep: 3, gust: 3, windCall: 2, sparkBeam: 5, chargeWind: 4, windTrail: 0, tempest: 8, twinWinds: 7,
  stoneFeet: 3, rootGrip: 4, crystalScale: 4, crystalDust: 4, groundTremor: 5, mountainHeart: 4, crystalCitadel: 7, rockVerdict: 7,
  unweave: 3, manaDrain: 3,
};

/** The two schools a settlement's mage tower teaches (fixed for the game, drawn from its seed and the settlement). */
const PAIRS: [School, School][] = [['fire', 'water'], ['fire', 'air'], ['fire', 'earth'], ['water', 'air'], ['water', 'earth'], ['air', 'earth']];
export function towerSchoolsOf(seed: number, settlementId: string): [School, School] {
  let h = (seed ^ 0x5bd1e995) | 0;
  for (const ch of settlementId) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0;
  return PAIRS[((h % PAIRS.length) + PAIRS.length) % PAIRS.length];
}
