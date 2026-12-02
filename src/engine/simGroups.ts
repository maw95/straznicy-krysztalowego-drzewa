// The parts of simul.ts the rest of the engine calls from its hot paths (game.ts, growth.ts): kept in a file of their own, with no imports of the
// engine's modules, so that importing them creates no cycle.

import { Rng } from './rng';
import type { GameState } from './types';

/** The seed of the random draws of a group in a round: the same in its branch and in the merge. */
export function simSeed(state: Pick<GameState, 'setup' | 'round'>, group: number): number {
  const r = new Rng((state.setup.seed ^ Math.imul(state.round + 1, 0x9e3779b1) ^ Math.imul(group + 1, 0x85ebca6b)) | 0);
  r.next();
  return r.state;
}

/** The index of the group whose heroes include the turn index (null: past the last one, or no simultaneous round). */
function groupAt(state: GameState, index: number): number | null {
  const sim = state.sim;
  if (!sim) return null;
  for (let g = sim.groupStart.length - 1; g >= 0; g--) if (index >= sim.groupStart[g]) return index < state.turnOrder.length ? g : null;
  return null;
}

/** The group that plays now: on a branch its own, else the one the turn index is in. */
export function simGroup(state: GameState): number | null {
  const sim = state.sim;
  if (!sim) return null;
  return sim.branch ?? groupAt(state, state.turnIndex);
}

/** Where the active group's heroes end in `turnOrder` (exclusive). */
export function simGroupEnd(state: GameState): number {
  const sim = state.sim!;
  const g = sim.branch ?? groupAt(state, state.turnIndex) ?? sim.groupStart.length - 1;
  return sim.groupStart[g + 1] ?? state.turnOrder.length;
}

/** Called when the turn passes on to `turnIndex`: the first hero of a group starts with the group's own random numbers. */
export function simEnterGroup(state: GameState): void {
  const sim = state.sim;
  if (!sim || sim.branch !== undefined) return;
  const g = sim.groupStart.indexOf(state.turnIndex);
  if (g >= 0) state.rng = simSeed(state, g);
}

/** Whether the state is the start of a simultaneous round (what `splitRound` takes): not a branch, and no group has played yet. */
export function simAtRoundStart(state: GameState): boolean {
  const sim = state.sim;
  return Boolean(sim) && sim!.branch === undefined && state.phase !== 'over' && state.turnIndex < (sim!.groupStart[1] ?? Infinity);
}

/** The id of a new item in a simultaneous round (null: the usual `it{n}`): it names the round and the group, so a branch and the merge number alike. */
export function simItemId(state: GameState): string | null {
  const sim = state.sim;
  const g = sim ? simGroup(state) : null;
  if (!sim || g === null) return null;
  sim.itemSeq[g] = (sim.itemSeq[g] ?? 0) + 1;
  return `it-r${state.round}g${g}-${sim.itemSeq[g]}`;
}

/** The items a group may count (rules about unique treasures): not those another group made in this round, which only the merge has. */
export function simItems(state: GameState): GameState['items'][string][] {
  const items = Object.values(state.items);
  const sim = state.sim;
  const g = sim ? simGroup(state) : null;
  if (!sim || g === null) return items;
  const round = `it-r${state.round}g`;
  const own = `${round}${g}-`;
  return items.filter((i) => !i.id.startsWith(round) || i.id.startsWith(own));
}

