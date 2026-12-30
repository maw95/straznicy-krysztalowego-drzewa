// The abilities of the wild neutrals (backlog 122: the Bazyliszek, the Utopiec, the Topielica, the forest, the fire and the wild light) in battle. Part of the
// battle engine (battle.ts re-exports it); functions change the GameState passed in. Every one of them works by itself, with nothing to click.

import { ABILITY, UNITS } from './data';
import { distance, neighborKeys, parseKey, type HexKey } from './hex';
import { log } from './log';
import { canBeMoved } from './primitives';
import { type BattleUnit, type GameState } from './types';
import { abilityActive, abilityOf, cellsOf, enemiesOf, hpScaleOf, inLayout, isLarge, obstacleSet, pushCell, resistsStatus, scaleOf, stepOnFields, unitAt, unitDistance, unitName } from './battle';
import { tidePull } from './battleTides';

const nameOf = (u: BattleUnit) => UNITS[u.defId].abilityName;
/** The nearest enemy that can be seen (of equally near ones the first by id: the same battle goes the same way every time). */
const nearestFoe = (state: GameState, u: BattleUnit): BattleUnit | undefined =>
  enemiesOf(state.battle!, u)
    .filter((e) => e.pos && !e.status.veiled)
    .sort((x, y) => unitDistance(u, x) - unitDistance(u, y) || (x.id < y.id ? -1 : 1))[0];

/** Zew Topieli (the Topielica): at the start of each of her activations the nearest enemy takes a step towards her. */
export function lure(state: GameState, u: BattleUnit): void {
  const t = nearestFoe(state, u);
  if (state.battle!.duel || !t || !u.pos) return;
  const d = unitDistance(u, t);
  if (d < 2 || d > ABILITY.lureRange) return;
  tidePull(state, t, u, 1, nameOf(u));
}

/** Whether the unit stands next to an obstacle (the Leszy is as hard as a trunk among trees). */
export const amongTrees = (state: GameState, u: BattleUnit): boolean =>
  !!u.pos && cellsOf(u).some((c) => neighborKeys(c).some((k) => obstacleSet(state.battle!).has(k)));

/** Rosnący Las: the free cell beside the nearest enemy where the Leszy's next tree grows: the one behind the enemy, never one that would shut anybody in (null: no room). */
export function treeCell(state: GameState, u: BattleUnit): HexKey | null {
  const b = state.battle!;
  const t = nearestFoe(state, u);
  if (!t || !u.pos) return null;
  const blocked = obstacleSet(b);
  const free = (k: HexKey) => inLayout(b, k) && !blocked.has(k) && !unitAt(b, k);
  const roomy = (k: HexKey) =>
    Object.values(b.units).every((x) => !x.alive || !x.pos || !cellsOf(x).some((c) => neighborKeys(c).includes(k)) || new Set(cellsOf(x).flatMap((c) => neighborKeys(c)).filter((n) => n !== k && free(n))).size >= 2);
  const own = new Set(cellsOf(t));
  const gap = (k: HexKey) => Math.min(...cellsOf(u).map((c) => distance(parseKey(c), parseKey(k))));
  const open = [...new Set(cellsOf(t).flatMap((c) => neighborKeys(c)))].filter((k) => !own.has(k) && free(k) && roomy(k));
  return open.sort((x, y) => gap(y) - gap(x) || (x < y ? -1 : 1))[0] ?? null;
}

/** Rosnący Las (the Leszy): in every second round of the battle a tree grows beside the nearest enemy and stands to the end. */
export function growForest(state: GameState, u: BattleUnit): void {
  const b = state.battle!;
  if (b.duel || b.siege || b.round % ABILITY.forestEvery !== 1 % ABILITY.forestEvery || (u.status.treesGrown ?? 0) >= ABILITY.forestMax) return;
  const cell = treeCell(state, u);
  if (!cell) return;
  u.status.treesGrown = (u.status.treesGrown ?? 0) + 1;
  b.obstacles = [...b.obstacles, cell];
  b.raised = [...(b.raised ?? []), cell];
  log(state, 'ability', `${unitName(u)}: z ziemi wyrasta drzewo (${nameOf(u)}).`);
}

/** Topiel (the Utopiec): after a hit he steps one cell back and drags the one he hit onto the cell he stood on. */
export function dragUnder(state: GameState, u: BattleUnit, t: BattleUnit): void {
  const b = state.battle!;
  if (b.duel || !u.pos || !t.pos || isLarge(state, u) || isLarge(state, t) || unitDistance(u, t) !== 1) return;
  if (!canBeMoved(state, t) || !canBeMoved(state, u)) return;
  const back = pushCell(state, t.pos, u.pos);
  if (!back) return;
  const stood = u.pos;
  u.pos = back;
  t.pos = stood;
  log(state, 'ability', `${unitName(u)} wciąga jednostkę ${unitName(t)} na swoje pole (${nameOf(u)}).`);
  stepOnFields(state, t);
  if (u.alive) stepOnFields(state, u);
}

/** Podkradanie (the Kikimora): a hit takes some Atak off the enemy's next attack (all of a bonus it had waiting) and adds it to hers. Called after her own attack is over. */
export function snatch(state: GameState, u: BattleUnit, t: BattleUnit): void {
  if (resistsStatus(state, t, false)) return;
  const bonus = Math.max(0, t.status.nextAttackBonus);
  const taken = Math.max(bonus, ABILITY.snatchAttack * scaleOf(state));
  t.status.nextAttackBonus -= bonus;
  t.status.cursedNext = Math.max(t.status.cursedNext, taken - bonus);
  u.status.nextAttackBonus += taken;
  log(state, 'ability', `${unitName(u)} kradnie ${taken} A jednostce ${unitName(t)} (${nameOf(u)}).`);
}

/** Kamienne Spojrzenie (the Bazyliszek): whoever strikes it in melee from the front does not move in its next activation. */
export function stoneGaze(state: GameState, victim: BattleUnit, att: BattleUnit): void {
  if (resistsStatus(state, att, true)) return;
  att.status.rootLater = true;
  log(state, 'ability', `${unitName(att)} spogląda w oczy: nie ruszy się w swojej następnej aktywacji (${nameOf(victim)}).`);
}

/** Lawowy Ślad: the cells the snail leaves behind burn for some rounds (its own lava does not hurt it). */
export function leaveLava(state: GameState, u: BattleUnit, path: HexKey[]): void {
  const b = state.battle!;
  const under = new Set(cellsOf(u));
  const cells = [...new Set(path)].filter((c) => !under.has(c));
  if (!cells.length) return;
  b.fields = [...(b.fields ?? []).filter((f) => !cells.includes(f.cell)), ...cells.map((cell) => ({ cell, until: b.round + ABILITY.lavaRounds - 1, kind: 'lava' as const }))];
  log(state, 'ability', `${unitName(u)} zostawia za sobą lawę.`);
}

/** Uczta Światła (the Światłożerca): every spell, and every ability used once a battle, of the other side makes it grow. */
export function feedOnLight(state: GameState, source: BattleUnit | undefined): void {
  if (!source || !abilityActive(state)) return;
  const b = state.battle!;
  for (const u of enemiesOf(b, source)) {
    if (abilityOf(u) !== 'lightFeast' || (u.status.lightFed ?? 0) >= ABILITY.feastMax) continue;
    u.status.lightFed = (u.status.lightFed ?? 0) + 1;
    u.status.battleAttackBonus += ABILITY.feastAttack * scaleOf(state);
    const healed = Math.min(ABILITY.feastHeal * hpScaleOf(state), u.maxHp - u.hp);
    u.hp += healed;
    if (healed) (b.heals ??= []).push({ unitId: u.id, amount: healed });
    log(state, 'ability', `${unitName(u)} pożera światło: +${ABILITY.feastAttack * scaleOf(state)} A do końca bitwy${healed ? ` i ${healed} Ż` : ''} (${nameOf(u)}).`);
  }
}
