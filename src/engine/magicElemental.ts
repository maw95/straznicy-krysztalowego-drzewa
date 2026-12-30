// Experimental magic (backlog 96, docs/zasady/MAGIA_ZYWIOLOW.md): what the new spells do in a battle and on the map, and how a bot picks one.
// magic.ts checks the cast (mana, target, once per activation) and calls castElemental; the numbers are ELEM in spellsElemental.ts.

import { UNITS } from './data';
import { battleFx, cellsOf, dealDamage, fitsAt, hpScaleOf, livingUnits, nearestFreeCell, placeUnit, unitAt, resistsStatus, scaleOf, stepOnFields, unitAttackBase, unitDistance, unitName, unitSpeed, unitsAdjacent } from './battle';
import { canBeMoved, drainMana, pushAway } from './primitives';
import { log } from './log';
import { manaOf, SPELLS, spellCost, spellPower, spellTargets, fallenSupport, castableInBattle, type SpellId } from './magic';
import { ELEM } from './spellsElemental';
import type { BattleUnit, GameState, HeroState } from './types';
import { layoutCells } from './arenaLayout';
import { distance, parseKey, type HexKey } from './hex';

const E = ELEM;

/** Distance between two units counted from their nearest cells (a big unit has two). */
const dist = (a: BattleUnit, b: BattleUnit) => unitDistance(a, b);

/** The enemies a Zew Wiatru lands against: the ones on the field the caster sees (no mirages). */
export const windFoes = (state: GameState, hero: BattleUnit): BattleUnit[] => livingUnits(state.battle!).filter((u) => u.side !== hero.side && u.pos && !u.status.mirage);

/** Free cells at most ELEM.windCallRange from the hero that the ally fits on (and with an enemy on the field): where Zew Wiatru may land it. */
function windCandidates(state: GameState, ally: BattleUnit, hero: BattleUnit, foes: BattleUnit[]): HexKey[] {
  const b = state.battle!;
  if (!foes.some((e) => e.pos)) return [];
  const from = parseKey(hero.pos!);
  return layoutCells(b).filter((k) => !(distance(from, parseKey(k)) > ELEM.windCallRange || b.obstacles.includes(k) || (unitAt(b, k) && unitAt(b, k) !== ally) || !fitsAt(state, ally, k)));
}

/**
 * The cells a player may choose for Zew Wiatru (the cells windLanding picks from, without the one the ally already stands on): none when the ally
 * cannot be moved. Choosing one on screen is optional for the engine: an action without a cell falls back to windLanding (bots, simulations).
 */
export function windCells(state: GameState, ally: BattleUnit, hero: BattleUnit, foes: BattleUnit[] = windFoes(state, hero)): HexKey[] {
  if (!hero.pos || !canBeMoved(state, ally) || ally.status.steadfast) return [];
  return windCandidates(state, ally, hero, foes).filter((k) => k !== ally.pos);
}

/**
 * Zew Wiatru (author 3.12): where the ally lands when the caster does not choose. A free cell at most ELEM.windCallRange from the hero; next to an
 * enemy when one is in reach (the enemy with the most Atak for its Życie first, the glass cannon), else as near to the nearest enemy as it can get.
 * Ties: nearer to where the ally stood, then the cell's key. The engine picks it for bots; a human chooses the cell on screen (windCells).
 */
export function windLanding(state: GameState, ally: BattleUnit, hero: BattleUnit, foes: BattleUnit[]): HexKey | null {
  const from = parseKey(hero.pos!);
  const here = ally.pos ? parseKey(ally.pos) : from;
  const worth = (e: BattleUnit) => unitAttackBase(e) / Math.max(1, e.hp);
  let best: { k: HexKey; score: number; near: number } | null = null;
  for (const k of windCandidates(state, ally, hero, foes)) {
    const cell = parseKey(k);
    const gaps = foes.filter((e) => e.pos).map((e) => ({ e, d: Math.min(...cellsOf(e).map((c) => distance(cell, parseKey(c)))) }));
    const next = gaps.filter((g) => g.d === 1);
    // Next to an enemy: 1000 + the best glass cannon's worth; otherwise minus the distance to the nearest enemy.
    const score = next.length ? 1000 + Math.max(...next.map((g) => worth(g.e))) : -Math.min(...gaps.map((g) => g.d));
    const near = distance(here, cell);
    if (!best || score > best.score || (score === best.score && (near < best.near || (near === best.near && k < best.k)))) best = { k, score, near };
  }
  return best && best.k !== ally.pos ? best.k : null;
}

function heal(state: GameState, u: BattleUnit, amount: number): number {
  const healed = Math.min(amount, u.maxHp - u.hp);
  if (healed > 0) {
    u.hp += healed;
    (state.battle!.heals ??= []).push({ unitId: u.id, amount: healed });
  }
  return healed;
}

/** Atak the unit may still lose before it drops to 1 point of the board game's scale. */
const attackRoom = (state: GameState, u: BattleUnit) => Math.max(0, unitAttackBase(u) - scaleOf(state));

/** Statuses a spell may hold a unit in that resists slows and roots (Serce Góry too). */
const holds = (state: GameState, u: BattleUnit) => resistsStatus(state, u, true) || Boolean(u.status.steadfast);

/** What an experimental spell does; `caster` is the hero's unit, `target` the chosen unit (the caster for the spells without a target of their own). */
export function castElemental(state: GameState, spell: SpellId, caster: BattleUnit, target: BattleUnit, power: number, spellName: string, cell?: HexKey): void {
  const b = state.battle!;
  const k = scaleOf(state);
  const hk = hpScaleOf(state);
  const enemiesOf = (side: string) => livingUnits(b).filter((u) => u.side !== side && u.pos && !u.status.mirage);
  const foes = enemiesOf(caster.side);
  const own = livingUnits(b, caster.side).filter((u) => u.pos);
  const hit = (u: BattleUnit, n: number) => {
    if (u.alive) dealDamage(state, u, n * k, spellName);
  };
  switch (spell) {
    // ---------------------------------------------------------------- fire
    case 'sparkSwarm': {
      const near = enemiesOf(caster.side).filter((u) => u.id !== target.id && unitsAdjacent(u, target));
      hit(target, E.sparkDamage + power);
      for (const u of near) hit(u, E.sparkSplash);
      break;
    }
    case 'wrathEmber':
      target.status.battleAttackBonus += E.wrathAttack * k;
      target.status.damageReduction -= E.wrathFrail * k;
      break;
    case 'blazeRing':
      for (const u of foes.filter((x) => unitsAdjacent(x, caster))) hit(u, E.blazeDamage + power);
      break;
    case 'flameCry':
      for (const u of own.filter((x) => x.id === target.id || unitsAdjacent(x, target))) u.status.nextAttackBonus += E.flameCryAttack * k;
      break;
    case 'ashBrand':
      if (resistsStatus(state, target, false)) log(state, 'ability', `${unitName(target)} nie zajmuje się ogniem.`);
      else target.status.burning = { ticks: E.ashTicks, damage: (E.ashDamage + power) * k };
      break;
    case 'battleFever':
      for (const u of own) {
        u.status.battleAttackBonus += E.feverAttack * k;
        u.hp = Math.max(1, u.hp - E.feverCost * hk);
      }
      break;
    case 'sunWrath': {
      const inner = foes.filter((u) => u.id === target.id || unitsAdjacent(u, target));
      const outer = foes.filter((u) => !inner.includes(u) && dist(u, target) === 2);
      for (const u of inner) hit(u, E.sunDamage + power);
      for (const u of outer) hit(u, E.sunOuter + power);
      break;
    }
    case 'emberRebirth':
      for (const u of own) u.status.rebirth = true;
      break;
    // ---------------------------------------------------------------- water
    case 'clearDew': {
      const st = target.status;
      st.slowNext = 0;
      st.slowLater = 0;
      st.rootedNext = false;
      delete st.rootLater;
      st.cursedNext = 0;
      delete st.poisoned;
      delete st.burning;
      delete st.stunned;
      if (st.battleAttackBonus < 0) st.battleAttackBonus = 0;
      if (st.battleSpeedBonus < 0) st.battleSpeedBonus = 0;
      if (st.damageReduction < 0) st.damageReduction = 0;
      heal(state, target, (E.dewHeal + power) * hk);
      break;
    }
    case 'frostTouch': {
      const cut = Math.min(E.frostTouchAttack * k, attackRoom(state, target));
      target.status.battleAttackBonus -= cut;
      heal(state, target, E.frostTouchHeal * hk);
      break;
    }
    case 'rimeBreath':
      for (const u of foes.filter((x) => x.id === target.id || unitsAdjacent(x, target))) {
        hit(u, E.rimeDamage + power);
        if (u.alive && !holds(state, u)) u.status.slowNext += E.rimeSlow;
      }
      break;
    case 'lakeMirror':
      target.status.rangedWard = true;
      break;
    case 'renewRain':
      for (const u of own) heal(state, u, (E.rainHeal + power) * hk);
      break;
    case 'iceShackles':
      if (holds(state, target)) log(state, 'ability', `${unitName(target)} nie daje się skuć lodem.`);
      else target.status.stunned = true;
      if (E.shacklesDamage) hit(target, E.shacklesDamage + power);
      break;
    case 'soulTide': {
      (b.soulTide ??= []).push(caster.side);
      for (let i = 0; i < E.tideRaise; i++) {
        const u = fallenSupport(state, caster.side);
        const cell = u && caster.pos ? nearestFreeCell(state, u, caster.pos) : null;
        if (!u || !cell) break;
        u.alive = true;
        u.status.risen = true;
        u.hp = u.maxHp;
        placeUnit(state, u, cell);
        delete u.corpse;
        delete u.corpseTail;
        battleFx(state, 'odrodzenie', cell);
        log(state, 'ability', `${unitName(u)} wraca na pole bitwy (Ż ${u.hp}/${u.maxHp}).`);
      }
      if (E.tideHeal) for (const u of own) heal(state, u, (E.tideHeal + power) * hk);
      break;
    }
    case 'deepFreeze':
      for (const u of foes) {
        hit(u, E.freezeDamage + power);
        if (!u.alive || holds(state, u)) continue;
        u.status.battleSpeedBonus -= E.freezeSpeed;
        u.status.rootedNext = true;
      }
      break;
    // ---------------------------------------------------------------- air
    case 'lightStep':
      target.status.battleSpeedBonus += E.lightStepSpeed;
      target.status.battleAttackBonus -= Math.min(E.lightStepAttack * k, attackRoom(state, target));
      break;
    case 'gust':
      if (!canBeMoved(state, target) || target.status.steadfast) log(state, 'ability', `${unitName(target)} nie daje się odepchnąć.`);
      else {
        const out = pushAway(state, target, caster, E.gustSteps);
        if (out.moved > 0) stepOnFields(state, target);
      }
      if (E.gustDamage) hit(target, E.gustDamage + power);
      break;
    case 'windCall': {
      const landing = caster.pos && canBeMoved(state, target) && !target.status.steadfast ? (cell && windCells(state, target, caster, foes).includes(cell) ? cell : windLanding(state, target, caster, foes)) : null;
      if (!landing) {
        log(state, 'ability', `${unitName(target)} nie może przylecieć z wiatrem.`);
        break;
      }
      placeUnit(state, target, landing);
      stepOnFields(state, target);
      break;
    }
    case 'sparkBeam': {
      const others = foes.filter((u) => u.id !== target.id).sort((x, y) => dist(x, target) - dist(y, target) || (x.id < y.id ? -1 : 1)).slice(0, E.beamTargets - 1);
      for (const u of [target, ...others]) hit(u, E.beamDamage + power);
      break;
    }
    case 'chargeWind':
      for (const u of own) {
        u.status.battleSpeedBonus += E.chargeSpeed;
        u.status.nextAttackBonus += E.chargeAttack * k;
      }
      break;
    case 'tempest':
      for (const u of foes) hit(u, E.tempestDamage + power);
      break;
    case 'twinWinds': {
      const allies = own.filter((u) => u.id !== caster.id).sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1));
      for (const u of allies) u.status.nextAttackBonus += E.windsAttack * k;
      b.extra.unshift(...allies.map((u) => ({ unitId: u.id, moveOnly: false })));
      break;
    }
    // ---------------------------------------------------------------- earth
    case 'stoneFeet':
      target.status.damageReduction += E.stoneFeetArmor * k;
      target.status.battleSpeedBonus -= E.stoneFeetSpeed;
      break;
    case 'rootGrip':
      if (holds(state, target)) log(state, 'ability', `${unitName(target)} wyrywa się korzeniom.`);
      else target.status.rootedNext = true;
      if (E.rootDamage) hit(target, E.rootDamage + power);
      break;
    case 'crystalScale':
      target.maxHp += E.scaleHp * hk;
      target.hp += E.scaleHp * hk;
      break;
    case 'crystalDust':
      for (const u of E.dustArea ? foes.filter((x) => x.id === target.id || unitsAdjacent(x, target)) : [target]) u.status.cursedNext += E.dustMinus * k;
      break;
    case 'groundTremor':
      for (const u of foes.filter((x) => dist(x, target) <= E.tremorRange && UNITS[x.defId].movement !== 'fly')) hit(u, E.tremorDamage + power);
      break;
    case 'mountainHeart':
      target.status.steadfast = true;
      target.status.unmovable = true;
      target.status.damageReduction += E.heartArmor * k;
      target.status.slowNext = 0;
      target.status.rootedNext = false;
      delete target.status.stunned;
      break;
    case 'crystalCitadel':
      for (const u of own) {
        u.status.damageReduction += E.citadelArmor * k;
        u.maxHp += E.citadelHp * hk;
        u.hp += E.citadelHp * hk;
      }
      break;
    case 'rockVerdict':
      if (target.hp <= (E.verdictHp + power) * hk) {
        log(state, 'ability', `${unitName(target)} zostaje zmiażdżony przez skałę.`);
        dealDamage(state, target, target.hp, spellName);
      } else hit(target, E.verdictDamage + power);
      break;
    // ---------------------------------------------------------------- general
    case 'unweave': {
      const st = target.status;
      if (target.side === caster.side) {
        st.slowNext = 0;
        st.rootedNext = false;
        st.cursedNext = 0;
        delete st.burning;
        delete st.stunned;
        if (st.battleAttackBonus < 0) st.battleAttackBonus = 0;
        if (st.battleSpeedBonus < 0) st.battleSpeedBonus = 0;
        if (st.damageReduction < 0) st.damageReduction = 0;
      } else {
        if (st.battleAttackBonus > 0) st.battleAttackBonus = 0;
        if (st.battleSpeedBonus > 0) st.battleSpeedBonus = 0;
        if (st.damageReduction > 0) st.damageReduction = 0;
        st.nextAttackBonus = 0;
        st.shieldArmed = false;
        delete st.rangedWard;
        delete st.rebirth;
        delete st.steadfast;
      }
      break;
    }
    case 'manaDrain': {
      const lost = drainMana(state, target.id, E.drainMana);
      const me = state.heroes[caster.id];
      if (me) me.mana = manaOf(me) + Math.min(lost, E.drainGain);
      log(state, 'ability', `${unitName(target)} traci ${lost} many.`);
      break;
    }
    default:
      break;
  }
}

/** The experimental map spells. */
export function mapElemental(state: GameState, hero: HeroState, spell: SpellId): void {
  if (spell === 'windTrail') {
    hero.windTrail = true;
    log(state, 'ability', `${UNITS[hero.id].name} rzuca czar ${SPELLS[spell].name}: w tej turze każde pole kosztuje 1 punkt ruchu.`, undefined, { type: 'fx', kind: 'mapa_przyspieszenie', hex: hero.pos });
  }
}

/**
 * A bot's experimental spell: every castable one gets a score (about the damage it is worth on the battle's small scale), the best one above a
 * threshold is cast. Kept apart from botSpell so the old spells (and the golden games) keep their own choices.
 */
export function botElemental(state: GameState): { spell: SpellId; targetId: string; score: number } | null {
  const b = state.battle!;
  const hero = state.heroes[b.activation!.unitId];
  const me = b.units[hero.id];
  const can = castableInBattle(state).filter((id) => SPELLS[id].experimental);
  if (!can.length) return null;
  const k = scaleOf(state);
  const hk = hpScaleOf(state);
  const foes = livingUnits(b).filter((u) => u.side !== me.side && u.pos && !u.status.veiled);
  const own = livingUnits(b, me.side).filter((u) => u.pos);
  if (!foes.length) return null;
  const leader = (u: BattleUnit) => (state.heroes[u.id] ? 2 : UNITS[u.defId].kind === 'support' ? 1 : 1.5);
  // Damage worth: a kill counts the unit's whole remaining strength, otherwise the damage itself.
  const dmgWorth = (u: BattleUnit, n: number) => (u.hp <= n ? u.hp + unitAttackBase(u) * 2 : n) * leader(u) / k;
  const wounds = (u: BattleUnit) => (u.maxHp - u.hp) / hk;
  const early = b.round <= 2;
  const best: Array<{ spell: SpellId; targetId: string; score: number }> = [];
  const add = (spell: SpellId, t: BattleUnit | undefined, score: number) => {
    // Mana is a cost: about a third of a point of damage for each, more when it is running low.
    if (t && score > 0) best.push({ spell, targetId: t.id, score: score - spellCost(hero, spell) * (manaOf(hero) - spellCost(hero, spell) < 2 ? 0.5 : 0.3) });
  };
  const pick = <T>(xs: T[], f: (x: T) => number): [T | undefined, number] => {
    let bx: T | undefined;
    let bs = -Infinity;
    for (const x of xs) {
      const v = f(x);
      if (v > bs) (bx = x), (bs = v);
    }
    return [bx, bs];
  };
  for (const spell of can) {
    const p = spellPower(hero, spell);
    const targets = spellTargets(state, spell);
    const enemyT = targets.filter((u) => u.side !== me.side);
    const ownT = targets.filter((u) => u.side === me.side);
    const near = (t: BattleUnit) => foes.filter((u) => u.id !== t.id && unitsAdjacent(u, t));
    switch (spell) {
      case 'sparkSwarm': add(spell, ...pick(enemyT, (t) => dmgWorth(t, (E.sparkDamage + p) * k) + near(t).reduce((s, u) => s + dmgWorth(u, E.sparkSplash * k), 0))); break;
      case 'blazeRing': add(spell, me, foes.filter((u) => unitsAdjacent(u, me)).reduce((s, u) => s + dmgWorth(u, (E.blazeDamage + p) * k), 0)); break;
      case 'sunWrath': add(spell, ...pick(enemyT, (t) => [t, ...near(t)].reduce((s, u) => s + dmgWorth(u, (E.sunDamage + p) * k), 0) + foes.filter((u) => dist(u, t) === 2).reduce((s, u) => s + dmgWorth(u, (E.sunOuter + p) * k), 0))); break;
      case 'tempest': add(spell, me, foes.reduce((s, u) => s + dmgWorth(u, (E.tempestDamage + p) * k), 0)); break;
      case 'sparkBeam': add(spell, ...pick(enemyT, (t) => [t, ...foes.filter((u) => u.id !== t.id).sort((x, y) => dist(x, t) - dist(y, t)).slice(0, E.beamTargets - 1)].reduce((s, u) => s + dmgWorth(u, (E.beamDamage + p) * k), 0))); break;
      case 'groundTremor': add(spell, ...pick(enemyT, (t) => foes.filter((u) => dist(u, t) <= E.tremorRange && UNITS[u.defId].movement !== 'fly').reduce((s, u) => s + dmgWorth(u, (E.tremorDamage + p) * k), 0))); break;
      case 'rimeBreath': add(spell, ...pick(enemyT, (t) => [t, ...near(t)].reduce((s, u) => s + dmgWorth(u, (E.rimeDamage + p) * k) + 0.5, 0))); break;
      case 'ashBrand': add(spell, ...pick(enemyT.filter((t) => !t.status.burning), (t) => Math.min(t.hp, E.ashTicks * (E.ashDamage + p) * k) * leader(t) / k * 0.8)); break;
      case 'rockVerdict': add(spell, ...pick(enemyT, (t) => (t.hp <= (E.verdictHp + p) * hk ? ((t.hp + unitAttackBase(t) * 2) / k) * 1.5 : dmgWorth(t, (E.verdictDamage + p) * k)))); break;
      case 'iceShackles': add(spell, ...pick(enemyT.filter((t) => !t.status.stunned), (t) => unitAttackBase(t) / k * leader(t) * 1.3 + (E.shacklesDamage ? dmgWorth(t, (E.shacklesDamage + p) * k) : 0))); break;
      case 'rootGrip': add(spell, ...pick(enemyT.filter((t) => !t.status.rootedNext && UNITS[t.defId].attackType === 'melee' && !own.some((o) => unitsAdjacent(o, t))), (t) => unitAttackBase(t) / k * 0.6 + (E.rootDamage ? dmgWorth(t, (E.rootDamage + p) * k) : 0))); break;
      case 'crystalDust': add(spell, ...pick(enemyT.filter((t) => !t.status.cursedNext), (t) => (E.dustArea ? [t, ...near(t)] : [t]).reduce((s, u) => s + Math.min(E.dustMinus * k, unitAttackBase(u)) / k * leader(u) * 0.8, 0))); break;
      case 'frostTouch': add(spell, ...pick(enemyT.filter((t) => t.hp >= t.maxHp - E.frostTouchHeal * hk), (t) => Math.min(E.frostTouchAttack * k, attackRoom(state, t)) / k * (early ? 2 : 1))); break;
      // Podmuch: a melee enemy pushed off a shooter, a wounded hero or a weak support of ours wastes its next blow.
      case 'gust': add(spell, ...pick(enemyT.filter((t) => UNITS[t.defId].attackType === 'melee'), (t) => {
        const threatened = own.filter((o) => unitsAdjacent(o, t) && (UNITS[o.defId].attackType === 'ranged' || o.hp <= o.maxHp / 2));
        // Not when a melee fighter of ours stands at it too and would lose its target.
        const fighters = own.filter((o) => unitsAdjacent(o, t) && UNITS[o.defId].attackType === 'melee' && o.hp > o.maxHp / 2);
        return (threatened.length && !fighters.length ? 1.2 + (unitAttackBase(t) / k) * 0.6 * Math.max(...threatened.map(leader)) / 1.5 : 0) + (E.gustDamage && dist(me, t) <= E.gustRange ? dmgWorth(t, (E.gustDamage + p) * k) : 0);
      })); break;
      case 'deepFreeze': add(spell, me, foes.reduce((s, u) => s + dmgWorth(u, (E.freezeDamage + p) * k), 0) + foes.filter((u) => UNITS[u.defId].attackType === 'melee' && !own.some((o) => unitsAdjacent(o, u))).reduce((s, u) => s + unitAttackBase(u) / k * 0.6, 0) + (early ? foes.length * 0.8 : 0)); break;
      // Wyssanie Many: only against a hero that has battle spells to cast with it.
      case 'manaDrain': add(spell, ...pick(enemyT.filter((t) => state.heroes[t.id].spells?.some((id) => SPELLS[id].where === 'battle')), (t) => Math.min(manaOf(state.heroes[t.id]), E.drainMana) * 1.1)); break;
      case 'unweave': add(spell, ...pick(targets, (t) => (t.side === me.side ? Math.max(0, -t.status.battleAttackBonus) + Math.max(0, -t.status.damageReduction) * 2 + (t.status.burning ? 2 : 0) + (t.status.stunned ? 3 : 0) : Math.max(0, t.status.battleAttackBonus) + Math.max(0, t.status.damageReduction) * 2 + (t.status.shieldArmed ? 2 : 0)) / k)); break;
      // Support of the own side.
      case 'wrathEmber': add(spell, ...pick(ownT.filter((t) => t.status.battleAttackBonus <= 0 && t.hp > t.maxHp / 2), (t) => (early ? 3 : 1.5) * (t.id === me.id ? 0.8 : 1))); break;
      case 'flameCry': add(spell, ...pick(ownT, (t) => own.filter((x) => x.id === t.id || unitsAdjacent(x, t)).length * 1.6)); break;
      case 'battleFever': add(spell, me, early ? own.length * 1.3 : 0); break;
      case 'emberRebirth': add(spell, me, own.filter((u) => !u.status.rebirth).reduce((s, u) => s + (leader(u) >= 2 ? 4 : unitAttackBase(u) / k) * 0.5, 0) * (b.round <= 3 ? 1 : 0.7)); break;
      case 'clearDew': add(spell, ...pick(ownT, (t) => (t.status.stunned ? 4 : 0) + (t.status.burning ? 2 : 0) + (t.status.poisoned ? 1.5 : 0) + (t.status.rootedNext ? 1 : 0) + Math.min(wounds(t), E.dewHeal + p) * 0.6)); break;
      // Tafla Jeziora: worth one shot of the strongest enemy shooter on the ally the shooters most likely aim at (the hero, or the most wounded).
      case 'lakeMirror': {
        const shooters = foes.filter((u) => UNITS[u.defId].attackType === 'ranged');
        const shot = shooters.length ? Math.max(...shooters.map(unitAttackBase)) / k : 0;
        add(spell, ...pick(ownT.filter((t) => !t.status.rangedWard), (t) => (shot ? shot * 0.55 * (leader(t) / 1.5) * (1 + (shooters.length - 1) * 0.25) * (t.hp < t.maxHp * 0.6 ? 1.3 : 1) : 0)));
        break;
      }
      case 'renewRain': add(spell, me, own.reduce((s, u) => s + Math.min(wounds(u), E.rainHeal + p), 0) * 0.9); break;
      case 'soulTide': { const fallen = Object.values(b.units).filter((u) => !u.alive && u.side === me.side && !state.heroes[u.id] && UNITS[u.defId].kind === 'support' && !u.status.risen).slice(-E.tideRaise); const healed = E.tideHeal ? own.reduce((s, u) => s + Math.min(wounds(u), E.tideHeal + p), 0) * 0.9 : 0; add(spell, me, fallen.length || healed >= 2 * (E.tideHeal + p) ? fallen.reduce((s, f) => s + (f.maxHp / hk) * 0.5 + unitAttackBase(f) / k, 0) + healed : 0); break; }
      // Lekki Krok: a melee ally that cannot reach an enemy now but can with +2 S strikes this round (worth its blow); on an enemy, the Atak it loses.
      case 'lightStep': add(spell, ...pick(targets.filter((t) => t.status.battleSpeedBonus <= 0), (t) => {
        if (t.side !== me.side) return early ? Math.min(E.lightStepAttack * k, attackRoom(state, t)) / k * leader(t) * 0.8 : 0;
        if (UNITS[t.defId].attackType !== 'melee' || t.id === me.id) return 0;
        const gap = Math.min(...foes.map((u) => dist(t, u))) - 1;
        return gap > unitSpeed(t) && gap <= unitSpeed(t) + E.lightStepSpeed ? (unitAttackBase(t) / k) * 0.7 : 0;
      })); break;
      // Zew Wiatru: a melee ally far from the fight lands next to a hero that stands near enemies (it strikes this round), or a shooter caught in melee is taken out.
      // Zew Wiatru: a melee ally that cannot reach an enemy this round lands next to one (the glass cannon first) and strikes; a shooter caught in melee is taken out.
      case 'windCall': add(spell, ...pick(ownT, (t) => {
        const gap = Math.min(...foes.map((u) => dist(t, u))) - 1;
        const heroGap = Math.min(...foes.map((u) => dist(me, u)));
        if (UNITS[t.defId].attackType === 'melee') return gap > unitSpeed(t) && heroGap <= E.windCallRange + 1 ? (unitAttackBase(t) / k) * 0.9 : 0;
        return gap === 0 && heroGap >= 3 ? (unitAttackBase(t) / k) * 0.6 : 0;
      })); break;
      case 'chargeWind': add(spell, me, (early ? own.length * 0.9 : 0) + own.filter((u) => foes.some((e) => unitDistance(u, e) <= unitSpeed(u) + 1 + E.chargeSpeed || UNITS[u.defId].attackType === 'ranged')).length * E.chargeAttack * 0.8); break;
      case 'twinWinds': add(spell, me, own.filter((u) => u.id !== me.id).sort((x, y) => unitAttackBase(y) - unitAttackBase(x)).reduce((s, u) => s + ((unitAttackBase(u) + E.windsAttack * k) / k) * (foes.some((e) => unitDistance(u, e) <= unitSpeed(u) + 1 || UNITS[u.defId].attackType === 'ranged') ? 0.9 : 0), 0)); break;
      case 'stoneFeet': add(spell, ...pick(ownT.filter((t) => t.status.damageReduction <= 0 && foes.some((u) => unitsAdjacent(u, t))), (t) => (t.id === me.id ? 2.5 : 1.5))); break;
      case 'crystalScale': add(spell, ...pick(ownT, (t) => (foes.some((u) => unitsAdjacent(u, t)) ? E.scaleHp * leader(t) * 0.7 : 0))); break;
      case 'mountainHeart': add(spell, ...pick(ownT.filter((t) => !t.status.steadfast), (t) => (foes.some((u) => unitsAdjacent(u, t)) ? 2.5 * leader(t) * 0.7 : 0))); break;
      case 'crystalCitadel': add(spell, me, early || b.round <= 3 ? own.length * 1.6 : 0); break;
      default: break;
    }
  }
  best.sort((x, y) => y.score - x.score || (x.spell < y.spell ? -1 : 1));
  return best[0] && best[0].score > 1 ? best[0] : null;
}
