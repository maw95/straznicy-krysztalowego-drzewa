// The Free Companies in battle: hidden traps (Sidła), the mark, the veil. Part of the battle engine (battle.ts re-exports it); functions change the GameState passed in.

import { raceOf } from './teams';
import { ABILITY, type Side } from './data';
import { distance, neighborKeys, parseKey, type HexKey } from './hex';
import { log } from './log';
import { ARENA_COLUMNS, cellOf, WIDE_COLUMNS, wideCellOf, layoutCells, inLayout, middleDistance } from './arenaLayout';
import { type BattleState, type BattleUnit, type GameState, type GroundEffect } from './types';
import { FACTION_MECHANICS, hasSpark } from './empire';
import { abilityActive, abilityOf, cellsOf, dealDamage, enemiesOf, hasLineOfSight, isLarge, livingUnits, mechLevel, obstacleSet, occupancy, resistsStatus, scaleOf, startDepth, unitAt, unitDistance, unitName, unitSpeed, walkSearch } from './battle';

/** The level of the Warsztat Sideł (the Free Companies' mechanic) a side has: 0 for any other faction or without the building. */
export const trapLevel = (state: GameState, side: Side): number => (side !== 'neutral' && raceOf(state, side) === 'free' ? mechLevel(state, side) : 0);

/** How many hidden traps a side lays before a battle: the Warsztat Sideł by its level, and the Iskra's two on top (none in a duel, none without abilities). */
export function trapSlots(state: GameState, side: Side): number {
  if (side === 'neutral' || raceOf(state, side) !== 'free' || !abilityActive(state) || state.battle?.duel) return 0;
  const level = trapLevel(state, side);
  return (level ? FACTION_MECHANICS.trapCount[Math.min(level, 4) - 1] : 0) + (hasSpark(state, side) ? FACTION_MECHANICS.sparkTraps : 0);
}

export const columnOf = (b: BattleState, k: HexKey): number => (b.layout === 'wide' ? wideCellOf(k).col : cellOf(k).col);

/** The cells where a side may lay a trap: its own half of the arena, without its start columns (the units stand there) and the middle column, and without obstacles. */
export function trapZone(b: BattleState, side: Side): HexKey[] {
  const last = (b.layout === 'wide' ? WIDE_COLUMNS : ARENA_COLUMNS) - 1;
  const middle = last / 2;
  const depth = startDepth(b, side);
  const attacking = side === b.attacker;
  return layoutCells(b).filter((k) => {
    const col = columnOf(b, k);
    return !b.obstacles.includes(k) && (attacking ? col > depth && col < middle : col < last - depth && col > middle);
  });
}

/** The traps a side has in the field (its own: it always knows them). */
export const trapsOf = (b: BattleState, side: Side): GroundEffect[] => (b.ground ?? []).filter((g) => g.kind === 'trap' && g.owner === side);

/** Whether a trap of another side than `side` lies on the cell (the engine's knowledge: the rules decide with it, no bot and no screen reads it). */
export const enemyTrapAt = (b: BattleState, side: Side, cell: HexKey): boolean => (b.ground ?? []).some((g) => g.kind === 'trap' && g.owner !== side && g.cell === cell && (g.until === undefined || g.until >= b.round));

/** Whether a side may lay a trap on the cell now: in its zone, free of units, with no trap of its own there. */
export const mayLayTrap = (b: BattleState, side: Side, cell: HexKey): boolean => trapZone(b, side).includes(cell) && !unitAt(b, cell) && !trapsOf(b, side).some((g) => g.cell === cell);

export function layTrap(state: GameState, side: Side, cell: HexKey): void {
  const b = state.battle!;
  (b.ground ??= []).push({ cell, owner: side, kind: 'trap', power: ABILITY.trapDamage * scaleOf(state), hidden: true, ...(trapLevel(state, side) >= FACTION_MECHANICS.trapHoldLevel ? { hold: true } : {}) });
}

/**
 * Where a side lays `n` more traps when nobody tells it (the bots, and the humans who lay fewer than they may): in front of its own shooters (the units
 * the enemy wants to reach), near the middle, never next to each other. Reads only what is on the arena for everybody (positions of units), never another side's traps.
 */
export function autoTrapCells(state: GameState, side: Side, n: number): HexKey[] {
  const b = state.battle!;
  const foes = b.attacker === side ? b.defender : b.attacker;
  // Where the enemy is (positions are public) or, before it is deployed, where it will come from: the cells of its side of the arena.
  const foeCells = (foes === 'neutral' ? Object.values(b.units).filter((x) => x.side === 'neutral' && x.alive) : livingUnits(b, foes)).flatMap(cellsOf);
  const last = (b.layout === 'wide' ? WIDE_COLUMNS : ARENA_COLUMNS) - 1;
  const foeColumn = side === b.attacker ? last : 0;
  const chosen: HexKey[] = [];
  const zone = trapZone(b, side).filter((k) => mayLayTrap(b, side, k));
  for (let i = 0; i < n; i++) {
    let best: { k: HexKey; score: number } | null = null;
    for (const k of zone) {
      if (chosen.includes(k)) continue;
      const h = parseKey(k);
      // On the enemy's road: as close to the enemy as the own half allows (the cells just before the middle line), in front of its units rather than behind its flank.
      const toFoe = foeCells.length ? Math.min(...foeCells.map((g) => distance(parseKey(g), h))) : Math.abs(columnOf(b, k) - foeColumn);
      let score = -toFoe - Math.abs(wideOrHalfRow(b, k)) * 0.15;
      for (const c of chosen) { const d = distance(parseKey(c), h); if (d <= 1) score -= 8; else if (d <= 2) score -= 2; }
      if (!best || score > best.score + 1e-9 || (Math.abs(score - best.score) <= 1e-9 && k < best.k)) best = { k, score };
    }
    if (!best) break;
    chosen.push(best.k);
  }
  return chosen;
}

/** How far a cell lies from the middle row (signed distance is not needed: the middle rows are the ones traps are best laid in). */
const wideOrHalfRow = (b: BattleState, k: HexKey): number => middleDistance(b, k) / (b.layout === 'wide' ? 1 : 2);

/** The traps a side lays when it deploys: the cells it chose (checked) and the rest laid for it. */
export function layDeployTraps(state: GameState, side: Side, chosen: HexKey[] | undefined, slots: number): void {
  const b = state.battle!;
  const picks = chosen ?? [];
  if (new Set(picks).size !== picks.length) throw new Error('Dwie pułapki nie mogą leżeć na jednym polu.');
  if (picks.length > slots) throw new Error(`Można położyć najwyżej ${slots} pułapek.`);
  for (const k of picks) if (!mayLayTrap(b, side, k)) throw new Error('Pułapkę można położyć tylko na wolnym polu swojej połowy areny.');
  for (const k of picks) layTrap(state, side, k);
  for (const k of autoTrapCells(state, side, slots - picks.length)) layTrap(state, side, k);
}

/** A unit stands on a trap of the enemy: the trap goes off (it is spent and everybody sees it), hurts the unit and with the third level of the Warsztat holds it. */
export function triggerTraps(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  if (!b.ground?.length) return;
  const here = cellsOf(u);
  for (const g of [...b.ground]) {
    if (g.kind !== 'trap' || g.owner === u.side || !here.includes(g.cell) || (g.until !== undefined && g.until < b.round)) continue;
    b.ground = b.ground.filter((x) => x !== g);
    log(state, 'ability', `${unitName(u)} wpada w sidła!`);
    dealDamage(state, u, g.power, 'Sidła');
    if (u.alive && g.hold) {
      if (resistsStatus(state, u, true)) log(state, 'ability', `${unitName(u)} jest odporny na unieruchomienie.`);
      else {
        u.status.rootLater = true;
        log(state, 'ability', `${unitName(u)} zostaje unieruchomiony do końca swojej następnej aktywacji (sidła).`);
      }
    }
    if (!u.alive) return;
  }
}

/** Ukryty: the unit steps out of hiding (the enemy sees and may choose it from now on). */
export function unveil(state: GameState, u: BattleUnit): void {
  if (!u.status.veiled) return;
  delete u.status.veiled;
  delete u.status.lurked;
  log(state, 'ability', `${unitName(u)} wychodzi z ukrycia.`);
}

/** Ruchoma Twierdza: the turret on the Waran's back shoots the nearest enemy in its line of sight, once a round (at the end of the Waran's activation). */
export function towerFire(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  if (abilityOf(u) !== 'towerShot' || !abilityActive(state) || b.duel || !u.pos || u.status.towerRound === b.round) return;
  const sees = (e: BattleUnit) => cellsOf(e).some((c) => hasLineOfSight(state, u.pos!, c));
  const t = enemiesOf(b, u).filter(sees).sort((x, y) => unitDistance(u, x) - unitDistance(u, y) || x.hp - y.hp || (x.id < y.id ? -1 : 1))[0];
  if (!t) return;
  u.status.towerRound = b.round;
  log(state, 'ability', `${unitName(u)}: wieżyczka strzela do ${unitName(t)}.`);
  dealDamage(state, t, ABILITY.towerDamage * scaleOf(state), 'Wieżyczka');
}

/** Szalony Skok: Żbiczka may leap once per battle (not in a siege, not rooted). */
export const wildLeapReady = (state: GameState, u: BattleUnit): boolean =>
  abilityOf(u) === 'wildLeap' && abilityActive(state) && !u.status.leapUsed && !u.status.rootedNext && !state.battle?.siege && !state.battle?.duel && !isLarge(state, u);

/** How far Szalony Skok goes: the Szybkość the unit has now (slows and hastes counted) and a little more. */
export const leapRange = (u: BattleUnit): number => Math.max(0, unitSpeed(u) - u.status.slowNext + ABILITY.wildLeapExtra);

/** The cells the unit can reach only by a leap (Szalony Skok): within its range, free, and not already within its walk. */
export function leapOnlyCells(state: GameState, u: BattleUnit): Set<HexKey> {
  const b = state.battle!;
  const out = new Set<HexKey>();
  if (!wildLeapReady(state, u) || !u.pos) return out;
  const obstacles = obstacleSet(b);
  const walk = walkSearch(state, u).dist;
  const units = occupancy(b, u);
  for (const k of layoutCells(b)) {
    if (walk.has(k) || obstacles.has(k) || units.has(k) || distance(parseKey(u.pos), parseKey(k)) > leapRange(u)) continue;
    out.add(k);
  }
  return out;
}

/** Oko Kruka: marks the enemy to the end of the round and uncovers the traps and veiled units around the Raven (the traps stay hidden from everybody else). */
export function ravenEye(state: GameState, u: BattleUnit, t: BattleUnit): void {
  const b = state.battle!;
  t.status.marked = { by: u.side, round: b.round };
  log(state, 'ability', `${unitName(t)} jest oznaczony do końca rundy.`);
  const near = (c: HexKey) => cellsOf(u).some((m) => distance(parseKey(m), parseKey(c)) <= ABILITY.ravenRadius);
  let found = 0;
  for (const g of b.ground ?? []) {
    if (g.kind !== 'trap' || g.owner === u.side || !g.hidden || g.seenBy?.includes(u.side) || !near(g.cell)) continue;
    (g.seenBy ??= []).push(u.side);
    found++;
  }
  for (const x of Object.values(b.units)) if (x.alive && x.pos && x.side !== u.side && x.status.veiled && cellsOf(x).some(near)) (unveil(state, x), found++);
  if (found) log(state, 'ability', `${unitName(u)} odsłania ukryte ślady wokół siebie.`);
}

/** Tama: the free cell next to the unit nearest to the closest enemy (null: no room). */
export function damCell(state: GameState, u: BattleUnit): HexKey | null {
  const b = state.battle!;
  if (b.duel || !u.pos) return null;
  const obstacles = obstacleSet(b);
  const foes = enemiesOf(b, u).flatMap(cellsOf);
  const gap = (k: HexKey) => Math.min(...foes.map((f) => distance(parseKey(f), parseKey(k))), 99);
  return neighborKeys(u.pos).concat(u.tail ? neighborKeys(u.tail) : []).filter((k, i, all) => all.indexOf(k) === i && inLayout(b, k) && !obstacles.has(k) && !unitAt(b, k)).sort((x, y) => gap(x) - gap(y) || (x < y ? -1 : 1))[0] ?? null;
}

/** Ładunek: how much a blast on `cell` is worth to `u`'s side: damage to the enemies (kills count double) less damage to its own, in the unit's scale (for the bots and for the choice of a default trap). */
export function blastValue(state: GameState, u: BattleUnit, cell: HexKey): number {
  const b = state.battle!;
  const area = [cell, ...neighborKeys(cell)];
  const dmg = ABILITY.blastDamage * scaleOf(state);
  let value = 0;
  for (const x of Object.values(b.units)) {
    if (!x.alive || !x.pos || !cellsOf(x).some((c) => area.includes(c))) continue;
    const worth = Math.min(dmg, x.hp) + (dmg >= x.hp ? 3 * scaleOf(state) : 0);
    value += x.side === u.side ? -worth : worth;
  }
  return value;
}

/** The own trap the Petardnik blows up when nobody says which: the one whose blast is worth most to its side. */
export function bestBlastTrap(state: GameState, u: BattleUnit): HexKey | null {
  const traps = trapsOf(state.battle!, u.side).map((g) => g.cell).sort();
  return traps.sort((x, y) => blastValue(state, u, y) - blastValue(state, u, x) || (x < y ? -1 : 1))[0] ?? null;
}
