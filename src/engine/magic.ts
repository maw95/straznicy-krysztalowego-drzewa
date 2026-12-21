// Level 5 "Królestwo" (rule `realm`): magic. Heroes have mana, learn spells in the mage tower of a settlement (building `magic`) and cast them
// in a battle (the hero's unit, once per activation, on top of its move and attack) or on the map (in the hero's turn). Every number is provisional.
// Spells are the same for both factions; the sage commanders are the better casters. Design: docs/ZASADY_CYFROWE.md ("Poziom 5", "Magia").

import { UNITS, type TeamId } from './data';
import { battleFx, cellsOf, checkBattleEnd, dealDamage, endActivation, hpScaleOf, livingUnits, resistsStatus, scaleOf, unitAttackBase, unitDistance } from './battle';
import { distance, parseKey, type HexKey } from './hex';
import { levelOf } from './growth';
import { log } from './log';
import { revealAround } from './map';
import type { BattleUnit, GameState, HeroState, SpellFx } from './types';
import { specialtyOf, typeMana } from './heroTypes';
import { ELEM, ELEMENTAL_SPELLS, ELEMENTAL_VALUE, OLD_SPELL_SCHOOLS, towerSchoolsOf, type ElementalSpellId, type School } from './spellsElemental';
import { gearMagic } from './artifactsElemental';
import { botElemental, castElemental, mapElemental, windCells } from './magicElemental';

export type SpellId = 'bolt' | 'mend' | 'slow' | 'stoneskin' | 'fireball' | 'haste' | 'vision' | 'portal' | 'quicken' | 'thunder' | 'curse' | 'shield' | 'inspire' | ElementalSpellId;

/** How many circles of spells there are: the mage tower has this many levels (one circle each). Going up to five later is data only (SPELLS, MAGIC.price, the tower's cost and texts). */
export const SPELL_CIRCLES = 3;

export interface SpellDef {
  id: SpellId;
  name: string;
  /** Circle I spells are in every mage tower, each next circle needs the tower one level higher. */
  circle: 1 | 2 | 3 | 4;
  mana: number;
  where: 'battle' | 'map';
  /** Whom a battle spell is cast on: `any` = any unit (the trade spells), `self` = the caster (spells with no target of their own), `enemyHero` = the enemy hero. */
  target: 'enemy' | 'ally' | 'none' | 'any' | 'self' | 'enemyHero';
  /** The element the spell belongs to (experimental magic; missing = a general spell). */
  school?: School;
  /** Only with `rules.experimental` (docs/MAGIA_ZYWIOLOW.md). */
  experimental?: true;
  /** Rule text in the board game's numbers (the screen scales "N obrażeń" and "N Ż"). */
  text: string;
}

export const MAGIC = {
  /** Mana a hero holds at most: this much, plus one for each level; the sages hold more. Mana comes back by `regen` at the end of every round. */
  manaBase: 3,
  manaPerLevel: 1,
  sageMana: 3,
  regen: 1,
  /** A night in an own settlement with a Krąg Gaju fills the mana to this many times the maximum. */
  groveOverflow: 2,
  /** A hero's spells grow with it: +1 damage or healing for every this many levels (and +1 for a sage). */
  powerLevels: 3,
  /** Price of learning a spell, by circle (gold; circle II also a Gwiezdny Pył). */
  price: [{ gold: 3 }, { gold: 5, dust: 1 }, { gold: 8, dust: 2 }, ELEM.price4],
  boltDamage: 3,
  mendHeal: 4,
  slowSpeed: 2,
  /** Spowolnienie lasts the round it is cast in and the next ones, this many in all (author 3.12; before: the next activation only). */
  slowRounds: 3,
  stoneskin: 1,
  fireballDamage: 2,
  visionRadius: 3,
  /** Przyspieszenie (map): movement points added for this turn. */
  quickenPoints: 2,
  /** Grom: the target's damage, then the damage of the jump to the nearest other enemy. */
  thunderDamage: 5,
  thunderJump: 2,
  /** Klątwa: Atak the enemy loses to the end of the battle (never below 1 point of the board game's scale). */
  curseAttack: 1,
  /** Natchnienie: Atak the ally gains in its next activation. */
  inspireAttack: 2,
};

export const SPELLS: Record<SpellId, SpellDef> = {
  bolt: { id: 'bolt', name: 'Magiczny Pocisk', circle: 1, mana: 2, where: 'battle', target: 'enemy', text: `Wybrany wróg, gdziekolwiek stoi, dostaje ${MAGIC.boltDamage} punktów obrażeń.` },
  mend: { id: 'mend', name: 'Leczenie', circle: 1, mana: 2, where: 'battle', target: 'ally', text: `Wybrany sojusznik odzyskuje ${MAGIC.mendHeal} Ż, do maksimum.` },
  slow: { id: 'slow', name: 'Spowolnienie', circle: 1, mana: 1, where: 'battle', target: 'enemy', text: `Wybrany wróg ma −${MAGIC.slowSpeed} S w tej i w dwóch następnych rundach bitwy (rusza się też później w kolejce).` },
  vision: { id: 'vision', name: 'Wizja', circle: 1, mana: 2, where: 'map', target: 'none', text: `Na mapie: odkrywa pola w promieniu ${MAGIC.visionRadius} od bohatera.` },
  stoneskin: { id: 'stoneskin', name: 'Kamienna Skóra', circle: 2, mana: 2, where: 'battle', target: 'ally', text: `Do końca bitwy każdy cios w wybranego sojusznika zadaje o ${MAGIC.stoneskin} mniej obrażeń (ale co najmniej 1).` },
  fireball: { id: 'fireball', name: 'Kula Ognia', circle: 2, mana: 3, where: 'battle', target: 'enemy', text: `Wybrany wróg i wszyscy stojący obok niego (także twoi) dostają po ${MAGIC.fireballDamage} punktów obrażeń.` },
  haste: { id: 'haste', name: 'Zryw', circle: 2, mana: 3, where: 'battle', target: 'ally', text: 'Wybrany sojusznik (nie sam bohater) dostaje zaraz dodatkową aktywację.' },
  quicken: { id: 'quicken', name: 'Przyspieszenie', circle: 1, mana: 2, where: 'map', target: 'none', text: `Na mapie: bohater dostaje +${MAGIC.quickenPoints} punkty ruchu w tej turze.` },
  thunder: { id: 'thunder', name: 'Grom', circle: 3, mana: 4, where: 'battle', target: 'enemy', text: `Wybrany wróg dostaje ${MAGIC.thunderDamage} punktów obrażeń, a piorun przeskakuje na najbliższego innego wroga (${MAGIC.thunderJump} punkty obrażeń).` },
  curse: { id: 'curse', name: 'Klątwa', circle: 3, mana: 3, where: 'battle', target: 'enemy', text: `Wybrany wróg ma −${MAGIC.curseAttack} A do końca bitwy (nie mniej niż 1).` },
  shield: { id: 'shield', name: 'Tarcza', circle: 3, mana: 3, where: 'battle', target: 'ally', text: 'Pierwszy cios w wybranego sojusznika zostaje całkowicie pochłonięty.' },
  inspire: { id: 'inspire', name: 'Natchnienie', circle: 3, mana: 3, where: 'battle', target: 'ally', text: `Wybrany sojusznik ma +${MAGIC.inspireAttack} A w swojej następnej aktywacji.` },
  portal: { id: 'portal', name: 'Wrota', circle: 2, mana: 4, where: 'map', target: 'none', text: 'Na mapie: przenosi bohatera do najbliższej własnej osady. Kończy jego ruch w tej turze.' },
  ...ELEMENTAL_SPELLS,
};
/** The spells of the game as it is played (the experimental ones are left out). */
export const SPELL_IDS = (Object.keys(SPELLS) as SpellId[]).filter((id) => !SPELLS[id].experimental);
/** Every spell, the experimental ones too (simulations, the test panel). */
export const ALL_SPELL_IDS = Object.keys(SPELLS) as SpellId[];
/** The spells of this game. */
export const spellIdsOf = (state: Pick<GameState, 'rules'>): SpellId[] => (state.rules.experimental ? ALL_SPELL_IDS : SPELL_IDS);
/** The school of a spell in experimental magic (undefined: a general spell). */
export const schoolOf = (spell: SpellId): School | undefined => SPELLS[spell].school ?? OLD_SPELL_SCHOOLS[spell];
/** The spells a main hero knows from the start of a level 5 game (a commander learns in a tower). */
export const START_SPELLS: SpellId[] = ['bolt'];

/** The commanders of the sage archetype are born casters (in level 5 every sage-type hero also gains mana with its levels, heroTypes.ts). */
const isSage = (heroId: string) => heroId === 'dawnSage' || heroId === 'hordeShadow';

export const maxMana = (hero: HeroState): number => MAGIC.manaBase + MAGIC.manaPerLevel * levelOf(hero) + (isSage(hero.id) ? MAGIC.sageMana : 0) + typeMana(hero) + (hero.manaBonus ?? 0) + gearMagic(hero).mana;
export const manaOf = (hero: HeroState): number => hero.mana ?? maxMana(hero);
/** Extra damage and healing of the hero's spells. */
export const spellPower = (hero: HeroState, spell?: SpellId): number =>
  Math.floor(levelOf(hero) / MAGIC.powerLevels) + (hero.kind === 'sage' || isSage(hero.id) ? 1 : 0) + (specialtyOf(hero)?.spellPower ?? 0) + schoolPower(hero, spell);

/** The light effect of a spell: its own sheet, or for an experimental spell (no pictures yet) the sheet of an old spell of its school. */
const SCHOOL_FX: Record<School, SpellFx> = { fire: 'czar_plomienie', water: 'czar_lod', air: 'czar_wicher', earth: 'czar_krysztal' };
/** The magic of the elements: the effect of each spell where the school sheet would not fit (the rest take SCHOOL_FX). */
const ELEMENTAL_FX: Partial<Record<SpellId, SpellFx>> = {
  sparkSwarm: 'czar_iskry', wrathEmber: 'czar_fireball', sunWrath: 'czar_fireball', flameCry: 'czar_okrzyk', battleFever: 'czar_goraczka',
  clearDew: 'czar_rosa', renewRain: 'czar_rosa', soulTide: 'czar_rosa', lakeMirror: 'czar_shield', iceShackles: 'czar_slow',
  sparkBeam: 'czar_thunder', tempest: 'czar_thunder',
  rootGrip: 'czar_korzenie', stoneFeet: 'czar_stoneskin', mountainHeart: 'czar_stoneskin',
  unweave: 'czar_curse', manaDrain: 'czar_curse',
};
export const spellFx = (spell: SpellId): SpellFx => {
  const def = SPELLS[spell];
  if (!def.experimental) return `czar_${spell}` as SpellFx;
  return ELEMENTAL_FX[spell] ?? (def.school ? SCHOOL_FX[def.school] : 'czar_bolt');
};

/** The icon of a spell (public/assets/ikony/czary/<id>.webp): every spell, the experimental ones too, has its own. */
export const spellIconId = (spell: SpellId): SpellId => spell;

/** Wtajemniczenie (the school skills of experimental magic): the rank of the hero's skill of the school. */
export const LORE_OF: Record<School, 'fireLore' | 'waterLore' | 'airLore' | 'earthLore'> = { fire: 'fireLore', water: 'waterLore', air: 'airLore', earth: 'earthLore' };
export const loreRank = (hero: Pick<HeroState, 'skills'>, school: School | undefined): number => (school ? (hero.skills ?? []).filter((x) => x === LORE_OF[school]).length : 0);
/** Power the artifacts and the school skill add to this spell (0 for a game without experimental magic: nobody has them there). */
function schoolPower(hero: HeroState, spell?: SpellId): number {
  const g = gearMagic(hero);
  const school = spell ? schoolOf(spell) : undefined;
  return g.power + (school ? (g.school[school] ?? 0) + (loreRank(hero, school) >= 1 ? 1 : 0) : 0);
}
/** Mana the spell costs this hero: rank II of the school skill takes one off (never below 1). */
export const spellCost = (hero: HeroState, spell: SpellId): number => {
  const def = SPELLS[spell];
  return loreRank(hero, schoolOf(spell)) >= 2 ? Math.max(1, def.mana - 1) : def.mana;
};

/** 6 on 6 arena: the battle spells of circles I-II a hero may choose from, and how many it takes. */
/** What a spell is worth to a bot choosing for an arena battle (and the computer's bonus spell at "Bardzo trudny"). */
export const SPELL_VALUE: Record<SpellId, number> = { fireball: 6, bolt: 5, haste: 4, stoneskin: 4, mend: 3, slow: 3, thunder: 6, curse: 4, shield: 4, inspire: 4, vision: 0, portal: 0, quicken: 0, ...ELEMENTAL_VALUE };
export const ARENA_SPELL_POOL: SpellId[] = SPELL_IDS.filter((id) => SPELLS[id].where === 'battle' && SPELLS[id].circle <= 2);
export const ARENA_SPELL_PICKS = 2;

/** The spells a mage tower of this level teaches. */
export const towerSpells = (level: number): SpellId[] => SPELL_IDS.filter((id) => SPELLS[id].circle <= level);

/**
 * What the mage tower of a settlement teaches. Experimental magic: each settlement has two schools of its own (fixed for the game), its tower
 * teaches those and the general spells, up to its level (the fourth level teaches circle IV). Otherwise every tower teaches the same circles.
 */
export function teachableSpells(state: Pick<GameState, 'rules' | 'setup'>, s: { id: string; buildings: Partial<Record<string, number>> }): SpellId[] {
  const level = s.buildings.magic ?? 0;
  if (!state.rules.experimental) return towerSpells(level);
  const schools = towerSchoolsOf(state.setup.seed, s.id);
  return ALL_SPELL_IDS.filter((id) => SPELLS[id].circle <= level && (!schoolOf(id) || schools.includes(schoolOf(id)!)));
}
export const towerSchools = (state: Pick<GameState, 'setup'>, settlementId: string) => towerSchoolsOf(state.setup.seed, settlementId);

/** Spells of one circle, in the order of the book. */
export const circleSpells = (circle: number): SpellId[] => SPELL_IDS.filter((id) => SPELLS[id].circle === circle);

/**
 * A night in a settlement (author 1.12): a hero that ends its turn in an own settlement gets all its mana back; with a Krąg Gaju there (level 6,
 * the Przymierze) it is filled to twice the maximum (the overflow is spent first and does not come back by itself).
 */
export function restInSettlement(state: GameState, hero: HeroState, grove: boolean): void {
  if (!state.rules.realm || !hero.alive) return;
  const full = grove ? MAGIC.groveOverflow * maxMana(hero) : maxMana(hero);
  if (manaOf(hero) >= full) return;
  hero.mana = full;
  log(state, 'info', grove ? `${UNITS[hero.id].name} nocuje przy Kręgu Gaju: mana ${full} (podwójna).` : `${UNITS[hero.id].name} nocuje w osadzie: pełna mana (${full}).`, hero.faction);
}

/** The end of a round: every living hero gets some mana back. */
export function regenMana(state: GameState): void {
  if (!state.rules.realm) return;
  // Mana above the maximum (a night at a Krąg Gaju) is kept, it only does not grow.
  for (const h of Object.values(state.heroes)) if (h.alive && h.mana !== undefined && h.mana < maxMana(h)) h.mana = Math.min(maxMana(h), h.mana + MAGIC.regen + (specialtyOf(h)?.regen ?? 0) + gearMagic(h).regen);
}

function spend(state: GameState, hero: HeroState, spell: SpellId): SpellDef {
  const def = SPELLS[spell];
  if (!state.rules.realm) throw new Error('Czary są dopiero na poziomie Królestwo.');
  if (!def || !hero.spells?.includes(spell)) throw new Error('Bohater nie zna tego czaru.');
  const cost = spellCost(hero, spell);
  if (manaOf(hero) < cost) throw new Error(`Za mało many (potrzeba ${cost}).`);
  hero.mana = manaOf(hero) - cost;
  return def;
}

/** What the hero whose unit is active may cast now in the battle (empty: not a hero, no spells, already cast in this activation). */
export function castableInBattle(state: GameState): SpellId[] {
  const b = state.battle;
  if (!state.rules.realm || !b || b.stage !== 'fight' || !b.activation) return [];
  const hero = state.heroes[b.activation.unitId];
  if (!hero || b.units[hero.id]?.side !== hero.faction) return [];
  if (b.activation.spell && !secondCastLeft(state, hero)) return [];
  return (hero.spells ?? []).filter((id) => SPELLS[id].where === 'battle' && manaOf(hero) >= spellCost(hero, id) && (!SPELLS[id].experimental || spellTargets(state, id).length > 0));
}

/**
 * A second spell in the same activation, once per battle: the full Szaty Kręgu Gwiazd, and rank III of Wtajemniczenie Powietrza after a spell
 * of the air (experimental magic).
 */
function secondCastLeft(state: GameState, hero: HeroState): boolean {
  const b = state.battle!;
  if (b.secondCast?.includes(hero.id)) return false;
  const first = b.activation?.firstSpell;
  return Boolean(b.units[hero.id]?.gear?.secondCast) || (loreRank(hero, 'air') >= 3 && !!first && schoolOf(first) === 'air');
}

/** The units a battle spell may be cast on by the active hero. */
export function spellTargets(state: GameState, spell: SpellId): BattleUnit[] {
  const b = state.battle!;
  const caster = b.units[b.activation!.unitId];
  const def = SPELLS[spell];
  if (def.experimental) return elementalTargets(state, spell, caster);
  if (def.target === 'enemy') return livingUnits(b).filter((u) => u.side !== caster.side && u.pos);
  if (def.target === 'ally') return livingUnits(b, caster.side).filter((u) => u.pos && (spell !== 'haste' || u.id !== caster.id) && (spell !== 'mend' || u.hp < u.maxHp) && (spell !== 'shield' || !u.status.shieldArmed));
  return [];
}

/** Targets of the experimental spells (veiled and mirage units are left out like everywhere: the cast is aimed at what the caster sees). */
function elementalTargets(state: GameState, spell: SpellId, caster: BattleUnit): BattleUnit[] {
  const b = state.battle!;
  const def = SPELLS[spell];
  const enemies = livingUnits(b).filter((u) => u.side !== caster.side && u.pos && !u.status.veiled);
  const own = livingUnits(b, caster.side).filter((u) => u.pos);
  switch (def.target) {
    case 'self':
      if (spell === 'soulTide' && (b.soulTide?.includes(caster.side) || (!fallenSupport(state, caster.side) && !(ELEM.tideHeal && own.some((u) => u.hp < u.maxHp))))) return [];
      if (spell === 'twinWinds' && !own.some((u) => u.id !== caster.id)) return [];
      return [caster];
    case 'enemyHero':
      return enemies.filter((u) => state.heroes[u.id] && manaOf(state.heroes[u.id]) > 0);
    case 'any':
      return [...own, ...enemies];
    case 'enemy':
      if (spell === 'gust') return enemies.filter((u) => unitDistance(caster, u) <= ELEM.gustRange);
      if (spell === 'rockVerdict') return enemies.filter((u) => !state.heroes[u.id] && UNITS[u.defId].kind !== 'hero');
      return enemies;
    case 'ally':
      if (spell === 'windCall') return own.filter((u) => u.id !== caster.id);
      if (spell === 'clearDew') return own;
      return own;
    default:
      return [];
  }
}

/** The last fallen support of the side that may stand up again (Przypływ Dusz). */
export function fallenSupport(state: GameState, side: string): BattleUnit | undefined {
  const b = state.battle!;
  return Object.values(b.units).filter((u) => !u.alive && u.side === side && !state.heroes[u.id] && UNITS[u.defId].kind === 'support' && !u.status.risen).slice(-1)[0];
}

/**
 * Damage (or healing, for Leczenie) a battle spell deals to its target on the screen's scale; `jump` is Grom's second blow.
 * The one place the number comes from, so the cast and the preview over the target always agree.
 */
export function spellAmount(state: GameState, spell: SpellId, power: number, jump = false): number {
  switch (spell) {
    case 'bolt': return (MAGIC.boltDamage + power) * scaleOf(state);
    case 'fireball': return (MAGIC.fireballDamage + power) * scaleOf(state);
    case 'thunder': return ((jump ? MAGIC.thunderJump : MAGIC.thunderDamage) + power) * scaleOf(state);
    case 'mend': return (MAGIC.mendHeal + power) * hpScaleOf(state);
    default: return 0;
  }
}

/** What the spell would do to `target` now (shown over it while aiming); null for spells without a number. Spells ignore armour and reductions. */
export function spellPreview(state: GameState, spell: SpellId, target: BattleUnit): { text: string; lethal: boolean } | null {
  const b = state.battle;
  const hero = b?.activation ? state.heroes[b.activation.unitId] : undefined;
  if (!hero) return null;
  const amount = spellAmount(state, spell, spellPower(hero));
  if (spell === 'mend') {
    const healed = Math.min(amount, target.maxHp - target.hp);
    return { text: `+${healed} → ${target.hp + healed} Ż`, lethal: false };
  }
  if (spell !== 'bolt' && spell !== 'fireball' && spell !== 'thunder') return null;
  const tail = spell === 'fireball' ? ' · i sąsiedzi' : spell === 'thunder' ? ` · skok −${spellAmount(state, spell, spellPower(hero), true)}` : '';
  return target.hp <= amount
    ? { text: `−${amount} · pokona${tail}`, lethal: true }
    : { text: `−${amount} → ${target.hp - amount} Ż${tail}`, lethal: false };
}

/** The active hero casts a spell in the battle: once per activation, before or after its move and attack. */
export function battleSpell(state: GameState, spell: SpellId, targetId?: string, cell?: HexKey): void {
  const b = state.battle!;
  const act = b.activation!;
  if (!castableInBattle(state).includes(spell)) {
    const hero = state.heroes[act.unitId];
    if (hero && act.spell) throw new Error('W tej aktywacji bohater już czarował.');
    if (hero?.spells?.includes(spell) && SPELLS[spell].where === 'battle') throw new Error(`Za mało many (potrzeba ${spellCost(hero, spell)}).`);
    throw new Error('Tego czaru nie można teraz rzucić.');
  }
  const hero = state.heroes[act.unitId];
  const picked = targetId ? b.units[targetId] : undefined;
  if (!picked || !spellTargets(state, spell).some((u) => u.id === picked.id)) throw new Error('Wybierz właściwy cel czaru.');
  // Zew Wiatru: the landing cell is the caster's choice (without one the engine picks it); it must be one the spell could pick.
  if (cell !== undefined && (spell !== 'windCall' || !windCells(state, picked, b.units[act.unitId]).includes(cell))) throw new Error('Wybierz właściwe pole lądowania.');
  const def = spend(state, hero, spell);
  if (act.spell) (b.secondCast ??= []).push(hero.id);
  act.spell = true;
  act.firstSpell ??= spell;
  const who = UNITS[hero.id].name;
  let power = spellPower(hero, spell);
  const name = (u: BattleUnit) => UNITS[u.defId].name;
  log(state, 'ability', `${who} rzuca czar: ${def.name} (${name(picked)}).`);
  (b.spells ??= []).push({ spell, casterId: hero.id, targetId: picked.id });
  battleFx(state, spellFx(spell), picked.pos);
  const caster = b.units[hero.id];
  // Experimental artifacts (Strój Łowcy Czarów and the like): every hostile spell angers the wearer; a spell aimed at it may be weakened, stopped or turned back.
  for (const u of livingUnits(b)) if (u.side !== caster.side && u.gear?.spellRage) u.status.battleAttackBonus += u.gear.spellRage;
  let target = picked;
  if (picked.side !== caster.side && picked.gear) {
    if (picked.gear.spellWard) {
      delete picked.gear.spellWard;
      log(state, 'ability', `${name(picked)}: czar rozprasza się, nie czyniąc szkody.`);
      return afterCast(state, hero, spell);
    }
    if (picked.gear.spellReflect) {
      delete picked.gear.spellReflect;
      log(state, 'ability', `${name(picked)}: czar odbija się i trafia rzucającego.`);
      target = caster;
    }
    if (picked.gear.spellDampen) power = Math.max(0, power - picked.gear.spellDampen);
  }
  if (def.experimental) {
    castElemental(state, spell, caster, target, power, def.name, cell);
    return afterCast(state, hero, spell);
  }
  switch (spell) {
    case 'bolt':
      dealDamage(state, target, spellAmount(state, spell, power), def.name);
      break;
    case 'mend': {
      const healed = Math.min(spellAmount(state, spell, power), target.maxHp - target.hp);
      target.hp += healed;
      (b.heals ??= []).push({ unitId: target.id, amount: healed });
      log(state, 'ability', `${name(target)} odzyskuje ${healed} Ż.`);
      break;
    }
    case 'slow':
      if (resistsStatus(state, target, true)) log(state, 'ability', `${name(target)} nie daje się spowolnić.`);
      else {
        // −2 S, more with the hero's power of the water school (its artifacts, Wtajemniczenie Wody); a new cast does not stack, it renews.
        const by = Math.max(MAGIC.slowSpeed + schoolPower(hero, spell), target.status.spellSlow?.by ?? 0);
        target.status.spellSlow = { by, until: b.round + MAGIC.slowRounds - 1 };
      }
      break;
    case 'stoneskin':
      target.status.damageReduction += MAGIC.stoneskin * scaleOf(state);
      break;
    case 'fireball': {
      const centre = cellsOf(target);
      const near = livingUnits(b).filter((u) => u.id !== target.id && u.pos && cellsOf(u).some((c) => centre.some((k) => distance(parseKey(k), parseKey(c)) === 1)));
      for (const u of [target, ...near]) if (u.alive) dealDamage(state, u, spellAmount(state, spell, power), def.name);
      break;
    }
    case 'haste':
      b.extra.unshift({ unitId: target.id, moveOnly: false });
      break;
    case 'thunder': {
      dealDamage(state, target, spellAmount(state, spell, power), def.name);
      const from = cellsOf(target);
      const reach = (u: BattleUnit) => Math.min(...cellsOf(u).flatMap((c) => from.map((x) => distance(parseKey(x), parseKey(c)))));
      const next = livingUnits(b).filter((u) => u.id !== target.id && u.side === target.side && u.pos).sort((x, y) => reach(x) - reach(y) || (x.id < y.id ? -1 : 1))[0];
      if (next) {
        battleFx(state, 'czar_thunder', next.pos);
        dealDamage(state, next, spellAmount(state, spell, power, true), def.name);
      }
      break;
    }
    case 'curse': {
      const cut = Math.min(MAGIC.curseAttack * scaleOf(state), Math.max(0, unitAttackBase(target) - scaleOf(state)));
      target.status.battleAttackBonus -= cut;
      if (!cut) log(state, 'ability', `${name(target)} nie może już słabnąć.`);
      break;
    }
    case 'shield':
      target.status.shieldArmed = true;
      break;
    case 'inspire':
      target.status.nextAttackBonus += MAGIC.inspireAttack * scaleOf(state);
      break;
    default:
      break;
  }
  afterCast(state, hero, spell);
}

/** After a cast: a hero killed by its own spell turned back (Zbroja Odbicia) ends its activation, or the battle. */
function afterCast(state: GameState, hero: HeroState, spell: SpellId): void {
  schoolBonus(state, hero, spell);
  if (state.battle!.units[hero.id]?.alive !== false) return;
  if (!checkBattleEnd(state)) endActivation(state);
}

/** Rank III of a school skill (experimental magic): what the hero gets after casting a spell of its school. */
function schoolBonus(state: GameState, hero: HeroState, spell: SpellId): void {
  const school = schoolOf(spell);
  if (!school || loreRank(hero, school) < 3) return;
  const me = state.battle!.units[hero.id];
  if (!me?.alive) return;
  const k = scaleOf(state);
  if (school === 'fire') me.status.nextAttackBonus += ELEM.loreFireAttack * k;
  else if (school === 'water') {
    const healed = Math.min(ELEM.loreWaterHeal * hpScaleOf(state), me.maxHp - me.hp);
    if (healed > 0) {
      me.hp += healed;
      (state.battle!.heals ??= []).push({ unitId: me.id, amount: healed });
    }
  } else if (school === 'earth') me.status.anchored = true;
}

/** The active hero casts a map spell in its turn. */
export function mapSpell(state: GameState, hero: HeroState, spell: SpellId): void {
  if (SPELLS[spell]?.where !== 'map') throw new Error('Tego czaru używa się w bitwie.');
  const who = UNITS[hero.id].name;
  if (SPELLS[spell].experimental) {
    spend(state, hero, spell);
    return mapElemental(state, hero, spell);
  }
  if (spell === 'portal') {
    const target = portalTarget(state, hero);
    if (!target) throw new Error('Nie ma wolnej własnej osady, do której prowadzą Wrota.');
    spend(state, hero, spell);
    hero.pos = target;
    state.movePoints = 0;
    revealAround(state, target, 1, hero.faction);
    log(state, 'ability', `${who} rzuca czar Wrota i staje w swojej osadzie.`, undefined, { type: 'fx', kind: 'mapa_portal', hex: target });
    return;
  }
  if (spell === 'quicken') {
    spend(state, hero, spell);
    state.movePoints += MAGIC.quickenPoints;
    log(state, 'ability', `${who} rzuca czar Przyspieszenie (+${MAGIC.quickenPoints} ruchu).`, undefined, { type: 'fx', kind: 'mapa_przyspieszenie', hex: hero.pos });
    return;
  }
  spend(state, hero, spell);
  const revealed = revealAround(state, hero.pos, MAGIC.visionRadius, hero.faction);
  log(state, 'ability', `${who} rzuca czar Wizja (odkryto ${revealed.length}).`, undefined, { type: 'fx', kind: 'mapa_wizja', hex: hero.pos });
}

/** Where Wrota would take the hero: the nearest settlement of its faction with no other hero on it (its base may hold several), not the hex it stands on. */
export function portalTarget(state: GameState, hero: HeroState): string | null {
  const k = state.kingdom;
  if (!k) return null;
  const f: TeamId = hero.faction;
  const taken = (hex: string) => Object.values(state.heroes).some((h) => h.alive && !h.entering && h.id !== hero.id && h.pos === hex && (h.faction !== f || state.tiles[hex].home !== f));
  const at = parseKey(hero.pos);
  const open = Object.values(k.settlements).filter((s) => s.owner === f && s.at !== hero.pos && !taken(s.at));
  return open.sort((a, b) => distance(at, parseKey(a.at)) - distance(at, parseKey(b.at)) || (a.id < b.id ? -1 : 1))[0]?.at ?? null;
}

/** A battle bot's spell for the active hero, if one is worth its mana now. */
export function botSpell(state: GameState): { spell: SpellId; targetId: string } | null {
  const can = castableInBattle(state);
  if (!can.length) return null;
  // Experimental magic: the new spells are scored apart; one worth more than the old choice below is cast instead.
  if (can.some((id) => SPELLS[id].experimental)) {
    const pick = botElemental(state);
    if (pick && (pick.score >= 2.5 || !botSpellOld(state, can))) return { spell: pick.spell, targetId: pick.targetId };
  }
  return botSpellOld(state, can);
}

function botSpellOld(state: GameState, can: SpellId[]): { spell: SpellId; targetId: string } | null {
  const b = state.battle!;
  const hero = state.heroes[b.activation!.unitId];
  const me = b.units[hero.id];
  const power = spellPower(hero);
  const k = scaleOf(state);
  const enemies = livingUnits(b).filter((u) => u.side !== me.side && u.pos);
  const own = livingUnits(b, me.side).filter((u) => u.pos);
  const leader = (u: BattleUnit) => (UNITS[u.defId].kind === 'support' ? 0 : 1);
  if (can.includes('fireball')) {
    // Worth it when it burns two enemies or more and no friend.
    const dmg = (MAGIC.fireballDamage + power) * k;
    const best = enemies
      .map((t) => {
        const near = livingUnits(b).filter((u) => u.id !== t.id && u.pos && cellsOf(u).some((c) => cellsOf(t).some((x) => distance(parseKey(x), parseKey(c)) === 1)));
        return { t, foes: 1 + near.filter((u) => u.side !== me.side).length, friends: near.filter((u) => u.side === me.side).length, kills: [t, ...near].filter((u) => u.side !== me.side && u.hp <= dmg).length };
      })
      .filter((x) => x.friends === 0 && x.foes >= 2)
      .sort((x, y) => y.kills - x.kills || y.foes - x.foes || (x.t.id < y.t.id ? -1 : 1))[0];
    if (best) return { spell: 'fireball', targetId: best.t.id };
  }
  if (can.includes('thunder')) {
    // A kill with the jump counted: the best of the two hits (a leader first), else when the first target is wounded enough to matter.
    const dmg = (MAGIC.thunderDamage + power) * k;
    const kill = enemies.filter((u) => u.hp <= dmg).sort((x, y) => leader(y) - leader(x) || y.hp - x.hp || (x.id < y.id ? -1 : 1))[0];
    if (kill) return { spell: 'thunder', targetId: kill.id };
    // Mana to spare: the jump makes it worth it against two enemies or more.
    const t = manaOf(hero) > SPELLS.thunder.mana && enemies.length >= 2 ? enemies.slice().sort((x, y) => leader(y) - leader(x) || x.hp - y.hp || (x.id < y.id ? -1 : 1))[0] : null;
    if (t) return { spell: 'thunder', targetId: t.id };
  }
  if (can.includes('curse') && b.round === 1 && !enemies.some((u) => u.status.battleAttackBonus < 0)) {
    const strong = enemies.filter((u) => u.status.battleAttackBonus >= 0 && unitAttackBase(u) > k).sort((x, y) => leader(y) - leader(x) || unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (strong) return { spell: 'curse', targetId: strong.id };
  }
  if (can.includes('shield') && b.round >= 2 && b.round <= 5) {
    const guarded = own.filter((u) => !u.status.shieldArmed).sort((x, y) => leader(y) - leader(x) || (x.id < y.id ? -1 : 1))[0];
    if (guarded) return { spell: 'shield', targetId: guarded.id };
  }
  if (can.includes('inspire') && enemies.length) {
    const best = own.filter((u) => u.id !== me.id && u.status.nextAttackBonus === 0).sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (best && b.round <= 6) return { spell: 'inspire', targetId: best.id };
  }
  if (can.includes('bolt')) {
    const dmg = (MAGIC.boltDamage + power) * k;
    // A kill first (a leader before a support), else the enemy leader once it is wounded.
    const kill = enemies.filter((u) => u.hp <= dmg).sort((x, y) => leader(y) - leader(x) || y.hp - x.hp || (x.id < y.id ? -1 : 1))[0];
    if (kill) return { spell: 'bolt', targetId: kill.id };
  }
  // Zryw: the hardest hitter of the team (not the hero) at an enemy strikes again at once.
  if (can.includes('haste')) {
    const hitter = own.filter((u) => u.id !== me.id && enemies.some((e) => unitDistance(u, e) === 1 || UNITS[u.defId].attackType === 'ranged')).sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (hitter && unitAttackBase(hitter) >= 2 * k) return { spell: 'haste', targetId: hitter.id };
  }
  if (can.includes('mend')) {
    const heal = (MAGIC.mendHeal + power) * hpScaleOf(state);
    const hurt = own.filter((u) => u.maxHp - u.hp >= heal).sort((x, y) => leader(y) - leader(x) || x.hp - y.hp || (x.id < y.id ? -1 : 1))[0];
    if (hurt) return { spell: 'mend', targetId: hurt.id };
  }
  if (can.includes('stoneskin') && b.round === 1 && me.status.damageReduction === 0) return { spell: 'stoneskin', targetId: me.id };
  // Spowolnienie: the strongest enemy fighter still on its way to us loses its reach in the first rounds.
  if (can.includes('slow') && b.round <= 3) {
    const runner = enemies.filter((u) => UNITS[u.defId].attackType === 'melee' && !u.status.spellSlow && !resistsStatus(state, u, true) && !own.some((o) => unitDistance(o, u) === 1)).sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (runner) return { spell: 'slow', targetId: runner.id };
  }
  if (can.includes('bolt') && manaOf(hero) >= SPELLS.bolt.mana + 2) {
    const t = enemies.slice().sort((x, y) => leader(y) - leader(x) || x.hp - y.hp || (x.id < y.id ? -1 : 1))[0];
    if (t) return { spell: 'bolt', targetId: t.id };
  }
  return null;
}
