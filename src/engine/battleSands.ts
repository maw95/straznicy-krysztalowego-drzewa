// The Desert Empire in battle: mirages, the buried Queen, the watch, the dormant guardian, moving its own. Part of the battle engine (battle.ts re-exports it); functions change the GameState passed in.

import { raceOf } from './teams';
import { ABILITY, supportTier, UNITS, type TeamId, type Side } from './data';
import { distance, neighborKeys, parseKey, type HexKey } from './hex';
import { log } from './log';
import { Rng } from './rng';
import { ARENA_COLUMNS, WIDE_COLUMNS, layoutCells, inLayout } from './arenaLayout';
import { type BattleState, type BattleUnit, type GameState } from './types';
import { taunter, canBeMoved, pushAway } from './primitives';
import { FACTION_MECHANICS, hasSpark } from './empire';
import { copyState } from './copy';
import { abilityActive, abilityOf, adjacent, battleFx, cellsOf, dealDamage, deployCells, deployHeads, endActivation, enemiesOf, fitsAt, footprintAt, hasLineOfSight, headCovered, isLarge, livingUnits, mechLevel, obstacleSet, occupancy, placeUnit, scaleOf, stepOnFields, unitAt, unitAttackBase, unitName, unitsAdjacent } from './battle';
import { columnOf } from './battleFree';

/** The level of the Pałac Mirażu (the Desert Empire's mechanic) a side has: 0 for any other faction or without the building. */
export const mirageLevel = (state: GameState, side: Side): number => (side !== 'neutral' && raceOf(state, side) === 'sands' ? mechLevel(state, side) : 0);

/** How many mirages a side puts up when a battle begins (none in a duel, none without abilities). */
export function mirageSlots(state: GameState, side: Side): number {
  if (side === 'neutral' || !abilityActive(state) || state.battle?.duel) return 0;
  const level = mirageLevel(state, side);
  return level ? FACTION_MECHANICS.mirageCount[Math.min(level, 4) - 1] : 0;
}

/** Whether the unit is a mirage (only the engine and its own side know it). */
export const isMirage = (u: BattleUnit): boolean => Boolean(u.status.mirage);

/** The living units of a side that are not mirages (the ones that count for the end of the battle). */
export const realUnits = (b: BattleState, side: Side): BattleUnit[] => livingUnits(b, side).filter((x) => !x.status.mirage);

/** The mirages of a unit on the field. */
export const miragesOf = (b: BattleState, realId: string): BattleUnit[] => Object.values(b.units).filter((x) => x.alive && x.status.mirage?.of === realId);

/** The status the other sides see on the unit: a mirage shows that of the unit it copies (hidden.ts), so a rule about what an enemy's target has must read this. */
export const shownStatus = (b: BattleState, u: BattleUnit): BattleUnit['status'] => (u.status.mirage && b.units[u.status.mirage.of]?.status) || u.status;

/** How much a unit is worth guarding with a mirage (the bots and the default choice): its Życie and Atak, shooters a bit more. */
const mirageWorth = (u: BattleUnit): number => u.maxHp + unitAttackBase(u) * 2 + (UNITS[u.defId].attackType === 'ranged' ? 2 : 0) + supportTier(u.defId);

/** Draws a new mix-up of the ids every body of the group of `realId` is shown under to the other sides (the Rng of the game: the same game replays the same). */
function realiasGroup(state: GameState, realId: string): void {
  const b = state.battle!;
  const bodies = [realId, ...miragesOf(b, realId).map((m) => m.id)].filter((id) => b.units[id]);
  const rng = new Rng(state.rng);
  const shown = rng.shuffle(bodies);
  state.rng = rng.state;
  b.mirageAlias ??= {};
  bodies.forEach((id, i) => (b.mirageAlias![id] = shown[i]));
}

/** A mirage of `real` standing with its head on `head` (and its tail on `tail`); null when it does not fit there. */
export function makeMirage(state: GameState, real: BattleUnit, head: HexKey, tail?: HexKey): BattleUnit | null {
  const b = state.battle!;
  let n = 1;
  while (b.units[`${real.id}~m${n}`]) n++;
  const id = `${real.id}~m${n}`;
  const copy: BattleUnit = { ...structuredClone(real), id, ability: 'decoy', pos: null, status: { ...structuredClone(real.status), mirage: { of: real.id } } };
  delete copy.tail;
  delete copy.facing;
  b.units[id] = copy;
  if (!placeUnit(state, copy, head, tail)) {
    delete b.units[id];
    return null;
  }
  realiasGroup(state, real.id);
  return copy;
}

/**
 * Pałac Mirażu: when a battle begins (before the sides deploy) every side with the palace gets its mirages: of its most valuable units that are not heroes, on free
 * cells of its start columns; a coin decides whether the mirage or the unit stands on the cell given to the copy (so the default places tell nothing either).
 */
export function setUpMirages(state: GameState): void {
  const b = state.battle!;
  for (const side of [b.attacker, b.defender]) {
    const slots = mirageSlots(state, side);
    if (!slots) continue;
    placeMirages(state, side, defaultMirageUnits(state, side).slice(0, slots));
  }
}

/** The units the mirages of a side copy by default (the bots keep them): its most valuable supports first. */
export function defaultMirageUnits(state: GameState, side: Side): BattleUnit[] {
  return mirageCandidates(state.battle!, side).sort((x, y) => mirageWorth(y) - mirageWorth(x) || (x.id < y.id ? -1 : 1));
}

/** The units of a side a mirage may copy: its living supports (not the heroes, not mirages). */
export const mirageCandidates = (b: BattleState, side: Side): BattleUnit[] => livingUnits(b, side).filter((x) => UNITS[x.defId].kind === 'support' && !x.status.mirage);

/** One mirage of each of `picks` on a free cell of the side's start columns; a coin decides whether the mirage or the unit stands on the cell given to the copy. */
function placeMirages(state: GameState, side: Side, picks: BattleUnit[]): void {
  const b = state.battle!;
  for (const real of picks) {
    const used = new Set(Object.values(b.units).filter((x) => x.alive).flatMap(cellsOf));
    const cell = deployCells(b, side).find((k) => !used.has(k) && (!isLarge(state, real) || deployHeads(b, side, k).some((h) => !used.has(h))));
    if (!cell) break;
    const head = isLarge(state, real) ? deployHeads(b, side, cell).find((h) => !used.has(h))! : cell;
    const m = makeMirage(state, real, head, isLarge(state, real) ? cell : undefined);
    if (!m) continue;
    const rng = new Rng(state.rng);
    if (rng.int(2) === 1) swapPlaces(m, real);
    state.rng = rng.state;
  }
}

/**
 * Pałac Mirażu: the player picks the units his mirages copy (in his deployment step, before the units are placed; the bots keep the default choice). The old
 * mirages go and new ones stand on free cells of the start columns, each a coin away from its unit, so the placement tells the opponent nothing.
 */
export function pickMirages(state: GameState, faction: TeamId, unitIds: string[]): void {
  const b = state.battle!;
  if (b.stage !== 'deploy' || b.needsDeploy[0] !== faction || b.rearrange) throw new Error('Miraże wybiera się przy ustawianiu wojsk.');
  const slots = mirageSlots(state, faction);
  if (!slots) throw new Error('Ta strona nie ma mirażów.');
  if (unitIds.length > slots) throw new Error(`Pałac Mirażu daje najwyżej ${slots} miraży.`);
  if (new Set(unitIds).size !== unitIds.length) throw new Error('Każda jednostka może mieć tylko jeden miraż.');
  const allowed = new Map(mirageCandidates(b, faction).map((u) => [u.id, u]));
  const picks = unitIds.map((id) => allowed.get(id));
  if (picks.some((u) => !u)) throw new Error('Miraż może skopiować tylko twojego pomocnika.');
  // Tried on a copy first: a pick that does not fit on the free start cells changes nothing.
  const trial = copyState(state);
  const tb = trial.battle!;
  for (const m of Object.values(tb.units))
    if (m.side === faction && m.status.mirage) {
      removeMirage(tb, m);
      if (tb.mirageAlias) delete tb.mirageAlias[m.status.mirage.of];
    }
  placeMirages(trial, faction, picks.map((u) => tb.units[u!.id]));
  const made = Object.values(tb.units).filter((m) => m.side === faction && m.status.mirage).length;
  if (made < picks.length) throw new Error(`Na polach startowych zmieści się tylko ${made} ${made === 1 ? 'miraż' : 'miraże'}.`);
  if (tb.mirageAlias && !Object.keys(tb.mirageAlias).length) delete tb.mirageAlias;
  state.battle = tb;
  state.rng = trial.rng;
}

export const swapPlaces = (x: BattleUnit, y: BattleUnit): void => {
  const [pos, tail] = [x.pos, x.tail];
  x.pos = y.pos;
  if (y.tail) x.tail = y.tail;
  else delete x.tail;
  y.pos = pos;
  if (tail) y.tail = tail;
  else delete y.tail;
};

/**
 * A mirage is struck (any blow or damage): it vanishes and whatever hit it is wasted. With the fourth level of the palace the enemy unit that broke it is blinded
 * (−A at its attacks in its next activation). The mirage leaves the battle at once (nothing of it is counted after the battle).
 */
export function dispelMirage(state: GameState, m: BattleUnit, by: BattleUnit | null): void {
  const b = state.battle!;
  if (!b.units[m.id]) return;
  log(state, 'ability', `To był miraż! ${unitName(m)} rozwiewa się w powietrzu.`);
  battleFx(state, 'miraz_rozwiany', m.pos);
  if (by && by.alive && by.side !== m.side && mirageLevel(state, m.side) >= FACTION_MECHANICS.mirageBlindLevel) {
    by.status.blindLater = (by.status.blindLater ?? 0) + FACTION_MECHANICS.mirageBlind * scaleOf(state);
    log(state, 'ability', `${unitName(by)} jest oślepiony: −${FACTION_MECHANICS.mirageBlind * scaleOf(state)} A w następnej aktywacji (Pałac Mirażu).`);
  }
  removeMirage(b, m);
}

function removeMirage(b: BattleState, m: BattleUnit): void {
  m.alive = false;
  m.pos = null;
  delete m.tail;
  delete b.units[m.id];
  const at = b.order.indexOf(m.id);
  if (at >= 0) {
    b.order.splice(at, 1);
    if (at < b.index || (at === b.index && b.activation?.unitId === m.id)) b.index -= 1;
  }
  b.extra = b.extra.filter((e) => e.unitId !== m.id);
  if (b.mirageAlias) delete b.mirageAlias[m.id];
}

/** The unit has fallen: its mirages fade with it. */
export function fadeMiragesOf(state: GameState, real: BattleUnit): void {
  const b = state.battle!;
  const gone = miragesOf(b, real.id);
  if (!gone.length) return;
  for (const m of gone) removeMirage(b, m);
  log(state, 'ability', `Miraże ${unitName(real)} rozwiewają się.`);
}

/** The battle is over: every mirage leaves it (they are never counted among the fallen or the survivors). */
export function purgeMirages(b: BattleState): void {
  for (const m of Object.values(b.units)) if (m.status.mirage) removeMirage(b, m);
  delete b.mirageAlias;
}

/** Pałac Mirażu (third level): whether the active unit may swap places with a mirage of its own now. */
export function mirageSwapReady(state: GameState, u: BattleUnit): boolean {
  const b = state.battle!;
  return Boolean(b.activation?.unitId === u.id && !u.status.mirage && u.pos && mirageLevel(state, u.side) >= FACTION_MECHANICS.mirageSwapLevel && !(b.mirageSwapped ?? []).includes(u.side) && miragesOf(b, u.id).some((m) => m.pos));
}

/** The swap itself: the unit and its mirage exchange their cells (the enemy sees two alike figures change places). */
export function battleMirageSwap(state: GameState, mirageId?: string): void {
  const b = state.battle!;
  const u = b.units[b.activation!.unitId];
  if (!mirageSwapReady(state, u)) throw new Error('Zamiana z mirażem jest niedostępna.');
  const m = miragesOf(b, u.id).find((x) => !mirageId || x.id === mirageId);
  if (!m || !m.pos) throw new Error('Ta jednostka nie ma takiego mirażu.');
  swapPlaces(u, m);
  (b.mirageSwapped ??= []).push(u.side);
  log(state, 'ability', `${unitName(u)} zamienia się miejscami ze swoim mirażem (Pałac Mirażu).`, u.side as TeamId);
  stepOnFields(state, u);
  if (!u.alive) endActivation(state);
}

/** Within each mirage group the bodies take their turns in a fresh order every round (the order of the units would otherwise give the real one away). */
export function shuffleMirageTurns(state: GameState): void {
  const b = state.battle!;
  if (!b.mirageAlias) return;
  const rng = new Rng(state.rng);
  const groups = new Map<string, number[]>();
  b.order.forEach((id, i) => {
    const u = b.units[id];
    if (!u || !(id in b.mirageAlias!)) return;
    const g = u.status.mirage?.of ?? id;
    groups.set(g, [...(groups.get(g) ?? []), i]);
  });
  for (const slots of groups.values()) {
    if (slots.length < 2) continue;
    const ids = rng.shuffle(slots.map((i) => b.order[i]));
    slots.forEach((i, j) => (b.order[i] = ids[j]));
  }
  state.rng = rng.state;
}

/** Zasadzka Spod Piasku: the cells of its own half of the arena where the Queen may lie buried (not the middle column, no obstacles). */
export function ambushCells(b: BattleState, side: Side): HexKey[] {
  const last = (b.layout === 'wide' ? WIDE_COLUMNS : ARENA_COLUMNS) - 1;
  const middle = last / 2;
  const attacking = side === b.attacker;
  return layoutCells(b).filter((k) => !b.obstacles.includes(k) && (attacking ? columnOf(b, k) < middle : columnOf(b, k) > middle));
}

/** Whether the unit may be deployed anywhere on its half (the buried Queen of Scorpions). */
export const buriesAtDeploy = (state: GameState, u: BattleUnit): boolean => abilityOf(u) === 'sandAmbush' && abilityActive(state) && !state.battle?.duel && !isLarge(state, u);

/**
 * Czujność, Czujna Drzemka, Przebudzenie: an enemy has just stepped up next to units of the other side (`before`: the units it stood next to before the move).
 * A watching Jackal (once a round) and the lying Bastia (once a lie-down) strike it at once; a dormant stone guardian wakes up.
 */
export function steppedUp(state: GameState, mover: BattleUnit, before: Set<string>): void {
  const b = state.battle!;
  if (!abilityActive(state) || b.duel || !mover.alive || !mover.pos) return;
  for (const w of livingUnits(b)) {
    if (!mover.alive) return;
    if (w.side === mover.side || w.status.mirage || before.has(w.id) || !unitsAdjacent(w, mover)) continue;
    const ab = abilityOf(w);
    if (w.status.dormant) wake(state, w);
    const jackal = ab === 'jackalWatch' && w.status.watchRound !== b.round;
    const nap = ab === 'napWatch' && Boolean(w.status.dugIn) && !w.status.napStruck;
    if (!jackal && !nap) continue;
    if (jackal) w.status.watchRound = b.round;
    if (nap) w.status.napStruck = true;
    log(state, 'ability', `${unitName(w)} czuwa: cios w ${unitName(mover)} (${UNITS[w.defId].abilityName}).`);
    dealDamage(state, mover, ABILITY.watchDamage * scaleOf(state), unitName(w));
  }
}

/** The units of the other sides the unit stands next to now (taken before a move, for `steppedUp`). */
export const neighboursOf = (b: BattleState, u: BattleUnit): Set<string> => new Set(livingUnits(b).filter((x) => x.side !== u.side && unitsAdjacent(x, u)).map((x) => x.id));

/** Przebudzenie: the stone guardian wakes for the rest of the battle with more Atak. */
export function wake(state: GameState, u: BattleUnit): void {
  if (!u.status.dormant) return;
  delete u.status.dormant;
  u.status.battleAttackBonus += ABILITY.awakeningBonus * scaleOf(state);
  log(state, 'ability', `${unitName(u)} budzi się: +${ABILITY.awakeningBonus * scaleOf(state)} A do końca bitwy (${UNITS[u.defId].abilityName}).`);
}

/** Rzut Sztyletem: the enemies the unit may throw its dagger at from `from`: in sight and not next to it (a neighbour is struck in melee). */
export function throwTargets(state: GameState, u: BattleUnit, from: HexKey | null = u.pos): BattleUnit[] {
  const b = state.battle!;
  if (!from || abilityOf(u) !== 'daggerThrow' || u.abilityUsed || !abilityActive(state) || u.status.riddled || u.status.mirage) return [];
  const mine = footprintAt(state, u, from);
  const challenger = taunter(state, u);
  return enemiesOf(b, u).filter((e) => !headCovered(state, e) && (!challenger || e.id === challenger.id) && !cellsOf(e).some((c) => mine.some((m) => adjacent(m, c))) && cellsOf(e).some((c) => hasLineOfSight(state, from, c)));
}

/** Piaskowa Brama: the free cells within the Wezyr's radius an ally may be put down on. */
export function portalCells(state: GameState, u: BattleUnit, ally: BattleUnit): HexKey[] {
  const b = state.battle!;
  if (!u.pos || b.duel) return [];
  const obstacles = obstacleSet(b);
  const units = occupancy(b, ally);
  return layoutCells(b).filter((k) => k !== ally.pos && !obstacles.has(k) && !units.has(k) && distance(parseKey(u.pos!), parseKey(k)) <= ABILITY.gateRadius && fitsAt(state, ally, k));
}

/** Lustro Wydm: the free cells near the Dancer where a mirage may appear. */
export function mirageMakeCells(state: GameState, u: BattleUnit, ally: BattleUnit): HexKey[] {
  const b = state.battle!;
  if (!u.pos || b.duel) return [];
  const obstacles = obstacleSet(b);
  const units = occupancy(b);
  // The mirage is a unit of its own: the tail of a large ally's mirage cannot lie on the ally itself.
  const copy: BattleUnit = { ...ally, pos: null, tail: undefined };
  return layoutCells(b).filter((k) => !obstacles.has(k) && !units.has(k) && distance(parseKey(u.pos!), parseKey(k)) <= ABILITY.mirageReach && fitsAt(state, copy, k));
}

/** The allies a free ability of the Desert Empire may be used on: Piaskowa Brama (any but the Wezyr), Lustro Wydm (no heroes), Lot ze Skrzydłem (a small neighbour). */
export function sandsAllyTargets(state: GameState, u: BattleUnit): BattleUnit[] {
  const b = state.battle!;
  const ab = abilityOf(u);
  const own = livingUnits(b, u.side).filter((x) => x.id !== u.id && !x.status.mirage);
  if (ab === 'sandPortal') return own.filter((x) => portalCells(state, u, x).length);
  if (ab === 'mirageMake') return own.filter((x) => UNITS[x.defId].kind === 'support' && mirageMakeCells(state, u, x).length);
  if (ab === 'rocLift') return own.filter((x) => !isLarge(state, x) && unitsAdjacent(x, u) && !b.activation?.moved);
  return [];
}

/** Lot ze Skrzydłem: the Rok has landed; its passenger lands on the free cell next to it nearest to where it was carried from. */
export function landPassenger(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  const act = b.activation!;
  const p = act.lift ? b.units[act.lift] : undefined;
  delete act.lift;
  if (!p || !p.alive || !p.pos || !u.pos) return;
  const from = parseKey(p.pos);
  const spots = [...new Set(cellsOf(u).flatMap(neighborKeys))].filter((k) => inLayout(b, k) && !obstacleSet(b).has(k) && !unitAt(b, k)).sort((x, y) => distance(from, parseKey(x)) - distance(from, parseKey(y)) || (x < y ? -1 : 1));
  if (!spots.length) return log(state, 'ability', `${unitName(p)} nie ma gdzie wylądować i zostaje na miejscu.`);
  const before = neighboursOf(b, p);
  p.pos = spots[0];
  log(state, 'ability', `${unitName(p)} ląduje obok ${unitName(u)} (${UNITS[u.defId].abilityName}).`);
  stepOnFields(state, p);
  steppedUp(state, p, before);
}

/** Spod Piasku: the Czerw comes up and pushes the enemies next to it one cell away. */
export function wyrmRises(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  for (const x of livingUnits(b).filter((e) => e.side !== u.side && unitsAdjacent(e, u))) {
    if (!canBeMoved(state, x)) continue;
    const out = pushAway(state, x, u, 1);
    if (out.moved) {
      log(state, 'ability', `${unitName(x)} zostaje odepchnięty o 1 pole (${UNITS[u.defId].abilityName}).`);
      stepOnFields(state, x);
    }
  }
}

/** Iskra of the Desert Empire: after both sides have deployed, the side may move up to this many of its units within its zone (once a battle). */
export const rearrangeDue = (state: GameState): TeamId | null => {
  const b = state.battle!;
  if (b.duel) return null;
  for (const side of [b.attacker, b.defender]) if (side !== 'neutral' && raceOf(state, side) === 'sands' && hasSpark(state, side) && !(b.rearranged ?? []).includes(side)) return side;
  return null;
};
