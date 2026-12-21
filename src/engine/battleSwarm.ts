// The Swarm of the Wilds in battle: the mycelium, the group, the change of form. Part of the battle engine (battle.ts re-exports it); functions change the GameState passed in.

import { raceOf } from './teams';
import { ABILITY, UNITS, type Side } from './data';
import { distance, neighborKeys, parseKey, type HexKey } from './hex';
import { log } from './log';
import { ARENA_COLUMNS, columnCells, WIDE_COLUMNS, layoutCells, inLayout, wideColumnCells } from './arenaLayout';
import { type BattleState, type BattleUnit, type GameState } from './types';
import { FACTION_MECHANICS, hasSpark, SPARK_NAMES } from './empire';
import { abilityActive, abilityOf, adjacent, battleFx, cellsOf, deployCells, enemiesOf, hpScaleOf, livingUnits, mechLevel, obstacleSet, resistsPoison, scaleOf, unitName, unitsAdjacent } from './battle';

/** The level of the Serce Grzybni (the Swarm's mechanic) a side has: 0 for any other faction or without the building. */
export const myceliumLevel = (state: GameState, side: Side): number => (side !== 'neutral' && raceOf(state, side) === 'swarm' ? mechLevel(state, side) : 0);

/** Whether the cell is mycelium of `side`. */
export const myceliumAt = (b: BattleState, side: Side, cell: HexKey): boolean => (b.ground ?? []).some((g) => g.kind === 'claimed' && g.owner === side && g.cell === cell);

/** The cells of the mycelium of a side. */
export const myceliumOf = (b: BattleState, side: Side): HexKey[] => (b.ground ?? []).filter((g) => g.kind === 'claimed' && g.owner === side).map((g) => g.cell);

/** Whether the unit stands on the mycelium of its own side (a large one: with its head or its tail). */
export const onOwnMycelium = (b: BattleState, u: BattleUnit): boolean => Boolean(u.pos) && cellsOf(u).some((c) => myceliumAt(b, u.side, c));

/** The mycelium of `side` grows over the cells (only cells of the arena that are not obstacles; a cell is claimed once). */
export function claimCells(state: GameState, side: Side, cells: readonly HexKey[]): number {
  const b = state.battle!;
  const blocked = obstacleSet(b);
  let n = 0;
  for (const c of cells) {
    if (!inLayout(b, c) || blocked.has(c) || myceliumAt(b, side, c)) continue;
    (b.ground ??= []).push({ cell: c, owner: side, kind: 'claimed', power: 0 });
    n++;
  }
  return n;
}

/** The middle column of the arena (the Swarm's Spark covers it). */
function middleColumn(b: BattleState): HexKey[] {
  const wide = b.layout === 'wide';
  const mid = Math.floor(((wide ? WIDE_COLUMNS : ARENA_COLUMNS) - 1) / 2);
  return wide ? wideColumnCells(mid) : columnCells(mid);
}

/** When the fight begins: the Serce Grzybni grows over the deploy cells of the Swarm, and its Spark (Matecznik) over them and the middle column of the arena. */
export function myceliumAtStart(state: GameState): void {
  const b = state.battle!;
  if (b.duel) return;
  for (const side of [b.attacker, b.defender]) {
    if (side === 'neutral' || raceOf(state, side) !== 'swarm') continue;
    const spark = hasSpark(state, side);
    if (myceliumLevel(state, side) >= 1 || spark) claimCells(state, side, deployCells(b, side));
    if (spark) {
      claimCells(state, side, middleColumn(b));
      log(state, 'ability', `${SPARK_NAMES.swarm}: grzybnia pokrywa pola Roju i środek areny.`);
    }
  }
}

/** A unit has fallen on `cells`: the mycelium of every Swarm with the Serce Grzybni grows there. */
export function myceliumOnDeath(state: GameState, cells: readonly HexKey[]): void {
  const b = state.battle!;
  if (b.duel) return;
  for (const side of [b.attacker, b.defender]) if (myceliumLevel(state, side) >= 1) claimCells(state, side, cells);
}

/** How many allies (not mirages) stand next to the unit, at most `ABILITY.groupMax` (Mrowisko, Chitynowa Ściana). */
export const groupMates = (b: BattleState, u: BattleUnit): number =>
  Math.min(ABILITY.groupMax, livingUnits(b, u.side).filter((x) => x.id !== u.id && !x.status.mirage && x.pos && unitsAdjacent(x, u)).length);

/** Whether the unit flies: by its card, or as the butterfly of the Gąsienica Korzenna. */
export const flies = (u: BattleUnit): boolean => UNITS[u.defId].movement === 'fly' || Boolean(u.status.winged);

/** Poisons the unit unless it resists (the poison of the Swarm: Pyłek, Zarodniki Snu, Oplot, the mycelium of the third level). */
export function swarmPoison(state: GameState, t: BattleUnit, source: string): void {
  if (!t.alive) return;
  if (resistsPoison(state, t)) log(state, 'ability', `${unitName(t)} jest odporny na truciznę.`);
  else {
    t.status.poisoned = ABILITY.poisonTicks;
    log(state, 'ability', `${unitName(t)} zostaje zatruty (${source}): straci ${ABILITY.poisonDamage * scaleOf(state)} Ż na początku ${ABILITY.poisonTicks} następnych aktywacji.`);
  }
}

/** Pyłek: the fallen Purchawka poisons every unit next to the cells it lay on, its allies as well as the enemies. */
export function puffballBurst(state: GameState, dead: BattleUnit, cells: readonly HexKey[]): void {
  const b = state.battle!;
  const near = livingUnits(b).filter((x) => x.pos && cellsOf(x).some((c) => cells.some((k) => adjacent(k, c))));
  if (near.length) log(state, 'ability', `${unitName(dead)} pęka chmurą pyłku (${UNITS[dead.defId].abilityName}).`);
  for (const x of near) swarmPoison(state, x, UNITS[dead.defId].abilityName);
}

/** Przepoczwarzenie: the first time the caterpillar drops to half its Życie (and lives) it turns into a butterfly: Życie back and flight. */
export function metamorphose(state: GameState, u: BattleUnit): void {
  if (!u.alive || u.abilityUsed || u.hp * 2 > u.maxHp || abilityOf(u) !== 'metamorphosis' || !abilityActive(state)) return;
  u.abilityUsed = true;
  const healed = Math.min(ABILITY.morphHeal * hpScaleOf(state), u.maxHp - u.hp);
  u.hp += healed;
  u.status.winged = true;
  log(state, 'ability', `${unitName(u)} przepoczwarza się w Motyla Korzennego: +${healed} Ż i od teraz lata.`);
  battleFx(state, 'przemiana_motyl', u.pos);
  if (state.battle && healed > 0) (state.battle.heals ??= []).push({ unitId: u.id, amount: healed });
}

/** At the start of a unit's activation: Na Swojej Ziemi and the fourth level of the Serce Grzybni heal a unit of the Swarm on its mycelium. */
export function myceliumHeal(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  if (!u.alive || u.hp >= u.maxHp || !onOwnMycelium(b, u)) return;
  let heal = 0;
  if (abilityOf(u) === 'homeGround' && abilityActive(state)) heal += ABILITY.homeHeal;
  if (myceliumLevel(state, u.side) >= FACTION_MECHANICS.myceliumHealLevel) heal += FACTION_MECHANICS.myceliumHeal;
  if (!heal) return;
  const healed = Math.min(heal * hpScaleOf(state), u.maxHp - u.hp);
  u.hp += healed;
  log(state, 'ability', `${unitName(u)} odzyskuje ${healed} Ż na grzybni.`);
  (b.heals ??= []).push({ unitId: u.id, amount: healed });
}

/** The third level of the Serce Grzybni: an enemy that ends its move on the mycelium is poisoned. */
export function myceliumPoisons(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  if (!u.alive || !u.pos || b.duel || u.status.mirage) return;
  for (const side of [b.attacker, b.defender]) {
    if (side === u.side || myceliumLevel(state, side) < FACTION_MECHANICS.myceliumPoisonLevel) continue;
    if (cellsOf(u).some((c) => myceliumAt(b, side, c))) return swarmPoison(state, u, 'Grzybnia');
  }
}

/** Rozsiew: the cells the mycelium of the Matka covers when she picks `cell`: the cell and its nearest free neighbours, `ABILITY.sporeCells` in all. */
export function sporeArea(state: GameState, u: BattleUnit, cell: HexKey): HexKey[] {
  const b = state.battle!;
  const blocked = obstacleSet(b);
  const near = neighborKeys(cell)
    .filter((k) => inLayout(b, k) && !blocked.has(k))
    .sort((x, y) => Number(myceliumAt(b, u.side, x)) - Number(myceliumAt(b, u.side, y)) || (x < y ? -1 : 1));
  return [cell, ...near].slice(0, ABILITY.sporeCells);
}

/** Rozsiew: the cells the Matka may pick (in her range, on the arena, no obstacle). */
export function sporeCells(state: GameState, u: BattleUnit): HexKey[] {
  const b = state.battle!;
  if (!u.pos) return [];
  const blocked = obstacleSet(b);
  return layoutCells(b).filter((k) => !blocked.has(k) && Math.min(...cellsOf(u).map((c) => distance(parseKey(c), parseKey(k)))) <= ABILITY.sporeRange);
}

/** Rozsiew without a chosen cell: the one whose new mycelium lies under the most units of the side (then the most new cells, then the nearest to the enemy). */
export function bestSporeCell(state: GameState, u: BattleUnit): HexKey | null {
  const b = state.battle!;
  const own = livingUnits(b, u.side).flatMap(cellsOf);
  const foes = enemiesOf(b, u).flatMap(cellsOf);
  const gap = (k: HexKey) => Math.min(99, ...foes.map((f) => distance(parseKey(f), parseKey(k))));
  const value = (k: HexKey) => {
    const fresh = sporeArea(state, u, k).filter((c) => !myceliumAt(b, u.side, c));
    return fresh.filter((c) => own.includes(c)).length * 3 + fresh.length;
  };
  return sporeCells(state, u).sort((x, y) => value(y) - value(x) || gap(x) - gap(y) || (x < y ? -1 : 1))[0] ?? null;
}
