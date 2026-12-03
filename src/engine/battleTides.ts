// The Brotherhood of the Tide in battle: the swap of places, pulls, pushes without a collision, shields. Part of the battle engine (battle.ts re-exports it); functions change the GameState passed in.

import { raceOf } from './teams';
import { ABILITY, type Side } from './data';
import { log } from './log';
import { type BattleUnit, type GameState } from './types';
import { canBeMoved, pullIn } from './primitives';
import { FACTION_MECHANICS } from './empire';
import { endActivation, enemiesOf, hpScaleOf, isLarge, livingUnits, mechLevel, scaleOf, stepOnFields, unitDistance, unitName } from './battle';

/** The level of the Świątynia Pływów (the Tides' mechanic) a side has: 0 for any other faction or without the building. */
export const tideLevel = (state: GameState, side: Side): number => (side !== 'neutral' && raceOf(state, side) === 'tides' ? mechLevel(state, side) : 0);

/**
 * Przypływ, the wave (first level of the Świątynia Pływów): at the start of every battle round, the most wounded unit of each side of the Tides that stands
 * next to an enemy regains Życie, and when it has lost at least a quarter of it, it trades places with the healthiest ally within reach that stands next to
 * no enemy (the ally regains Życie too).
 */
export function tideWave(state: GameState): void {
  const b = state.battle!;
  if (b.duel) return;
  for (const side of [b.attacker, b.defender]) {
    if (tideLevel(state, side) < 1) continue;
    const share = (x: BattleUnit) => x.hp / x.maxHp;
    const engaged = (x: BattleUnit) => enemiesOf(b, x).some((e) => unitDistance(e, x) === 1);
    const mine = livingUnits(b, side).filter((x) => x.pos && !x.status.mirage);
    const hurt = mine.filter((x) => x.hp < x.maxHp && engaged(x)).sort((x, y) => share(x) - share(y) || (x.id < y.id ? -1 : 1))[0];
    if (!hurt) continue;
    const healed: BattleUnit[] = [hurt];
    const movable = (x: BattleUnit) => !isLarge(state, x) && canBeMoved(state, x);
    const fresh = share(hurt) <= 0.75 && movable(hurt)
      ? mine.filter((x) => x.id !== hurt.id && movable(x) && share(x) > share(hurt) && !engaged(x) && unitDistance(x, hurt) <= FACTION_MECHANICS.tideRange).sort((x, y) => y.hp - x.hp || (x.id < y.id ? -1 : 1))[0]
      : undefined;
    if (fresh && swapCells(hurt, fresh)) {
      log(state, 'ability', `Przypływ: ${unitName(hurt)} cofa się, ${unitName(fresh)} wchodzi na jego miejsce.`);
      healed.push(fresh);
    }
    for (const x of healed) {
      const got = Math.min(FACTION_MECHANICS.tideWaveHeal * hpScaleOf(state), x.maxHp - x.hp);
      if (got <= 0) continue;
      x.hp += got;
      (b.heals ??= []).push({ unitId: x.id, amount: got });
      log(state, 'ability', `${unitName(x)} odzyskuje ${got} Ż (Przypływ).`);
    }
  }
}

/** Two single-cell units trade their cells (false when one of them lies on two cells or off the board). */
export function swapCells(a: BattleUnit, c: BattleUnit): boolean {
  if (a.tail || c.tail || !a.pos || !c.pos || a.id === c.id) return false;
  [a.pos, c.pos] = [c.pos, a.pos];
  return true;
}

/** A pull of the Tides (Harpun, Pieśń Syreny, Oplot Głębin, Wir Głębin): the target goes up to `steps` cells towards `source` and steps on what lies there. */
export function tidePull(state: GameState, t: BattleUnit, source: BattleUnit, steps: number, label: string): number {
  if (!t.alive || !t.pos) return 0;
  if (!canBeMoved(state, t)) {
    log(state, 'ability', `${unitName(t)} nie da się przyciągnąć (${label}).`);
    return 0;
  }
  const { moved } = pullIn(state, t, source, steps);
  if (moved > 0) {
    log(state, 'ability', `${unitName(t)} zostaje przyciągnięty (pól: ${moved}; ${label}).`);
    stepOnFields(state, t);
  }
  return moved;
}

/** The allies the active unit of the Tides may swap places with now (Świątynia Pływów): single-cell, movable, within the temple's reach. */
export function tideTargets(state: GameState, u: BattleUnit): BattleUnit[] {
  const b = state.battle!;
  if (!u.pos || isLarge(state, u) || !canBeMoved(state, u)) return [];
  return livingUnits(b, u.side).filter((x) => x.id !== u.id && x.pos && !isLarge(state, x) && !x.status.mirage && unitDistance(u, x) <= FACTION_MECHANICS.tideRange && canBeMoved(state, x));
}

/** Przypływ: whether the active unit may swap places with an ally now (before it has moved or acted; once a battle, from the second level once a round). */
export function tideSwapReady(state: GameState, u: BattleUnit): boolean {
  const b = state.battle!;
  const level = tideLevel(state, u.side);
  const act = b.activation;
  if (level < 1 || b.duel || !act || act.unitId !== u.id || act.acted || act.moved || act.moveOnly || u.status.mirage) return false;
  const used = (b.tideSwaps ?? []).filter((x) => x.side === u.side);
  if (level >= FACTION_MECHANICS.tideRoundLevel ? used.some((x) => x.round === b.round) : used.length > 0) return false;
  return tideTargets(state, u).length > 0;
}

/**
 * Przypływ, the swap itself: the active unit and the ally trade cells, then the unit goes on with its activation. Third level: of the two, the one that took the
 * place of a wounded ally (the less hurt one, when the other is hurt) has armour to the end of the round. Fourth level: both regain Życie.
 */
export function battleTideSwap(state: GameState, targetId: string): void {
  const b = state.battle!;
  const u = b.units[b.activation!.unitId];
  if (!tideSwapReady(state, u)) throw new Error('Przypływ jest niedostępny.');
  const t = b.units[targetId];
  if (!t || !tideTargets(state, u).some((x) => x.id === t.id)) throw new Error(`Wybierz sojusznika w zasięgu ${FACTION_MECHANICS.tideRange} pól.`);
  swapCells(u, t);
  (b.tideSwaps ??= []).push({ side: u.side, round: b.round });
  log(state, 'ability', `${unitName(u)} i ${unitName(t)} zamieniają się miejscami (Przypływ).`);
  const level = tideLevel(state, u.side);
  if (level >= FACTION_MECHANICS.tideGuardLevel) {
    const share = (x: BattleUnit) => x.hp / x.maxHp;
    const [fresh, hurt] = share(u) >= share(t) ? [u, t] : [t, u];
    if (hurt.hp < hurt.maxHp && share(fresh) > share(hurt)) {
      fresh.status.oathRound = b.round;
      log(state, 'ability', `${unitName(fresh)} wchodzi na miejsce rannego: pancerz ${ABILITY.oathArmor * scaleOf(state)} do końca rundy (Świątynia Pływów).`);
    }
  }
  if (level >= FACTION_MECHANICS.tideHealLevel) {
    for (const x of [u, t]) {
      const healed = Math.min(FACTION_MECHANICS.tideHeal * hpScaleOf(state), x.maxHp - x.hp);
      if (healed <= 0) continue;
      x.hp += healed;
      (b.heals ??= []).push({ unitId: x.id, amount: healed });
      log(state, 'ability', `${unitName(x)} odzyskuje ${healed} Ż (Świątynia Pływów).`);
    }
  }
  stepOnFields(state, t);
  stepOnFields(state, u);
  if (!u.alive) endActivation(state);
}

/** Odpływ: the units the Morska Wiedźma may swap (single-cell, movable, not unseen, within her range; herself too). */
export function ebbTargets(state: GameState, u: BattleUnit): BattleUnit[] {
  const b = state.battle!;
  if (!u.pos) return [];
  return livingUnits(b).filter((x) => x.pos && !isLarge(state, x) && !(x.side !== u.side && x.status.veiled) && unitDistance(u, x) <= ABILITY.ebbRange && canBeMoved(state, x));
}

/** Odpływ without a second unit named: the partner of `first` is a unit of the other side (if any), the farthest from it. */
export function ebbPartner(state: GameState, u: BattleUnit, first: BattleUnit): BattleUnit | null {
  const all = ebbTargets(state, u).filter((x) => x.id !== first.id);
  const other = all.filter((x) => x.side !== first.side);
  return (other.length ? other : all).sort((x, y) => unitDistance(y, first) - unitDistance(x, first) || (x.id < y.id ? -1 : 1))[0] ?? null;
}

/** Wylinka: the bad states the Sefiran sheds with its skin. */
export function shedStatuses(u: BattleUnit): number {
  const s = u.status;
  let n = 0;
  const drop = (cond: unknown, f: () => void) => {
    if (cond) {
      f();
      n++;
    }
  };
  drop(s.poisoned, () => delete s.poisoned);
  drop(s.slowNext > 0, () => (s.slowNext = 0));
  drop(s.slowLater, () => delete s.slowLater);
  drop(s.spellSlow, () => delete s.spellSlow);
  drop(s.rootedNext, () => (s.rootedNext = false));
  drop(s.rootLater, () => delete s.rootLater);
  drop(s.cursedNext > 0, () => (s.cursedNext = 0));
  drop(s.tauntedBy, () => delete s.tauntedBy);
  drop(s.stunned, () => delete s.stunned);
  drop(s.frost, () => delete s.frost);
  drop(s.frostSlow, () => delete s.frostSlow);
  drop(s.brittle, () => delete s.brittle);
  drop(s.marked, () => delete s.marked);
  drop(s.riddled, () => delete s.riddled);
  drop(s.blindLater || s.blinded, () => {
    delete s.blindLater;
    delete s.blinded;
  });
  return n;
}
