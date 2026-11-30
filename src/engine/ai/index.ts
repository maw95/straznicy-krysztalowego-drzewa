import { currentActor, switchTargets } from '../game';
import type { Action, GameState } from '../types';
import { adventureAction } from './adventureAi';
import { chooseBattleAction } from './battleAi';

/** Next action for whoever must act now (bot seat, automaton or a human on autoplay). */
export function chooseAction(state: GameState): Action | null {
  if (currentActor(state).kind === 'none') return null;
  if (state.phase === 'battle') return chooseBattleAction(state);
  const action = adventureAction(state);
  // A bot leads its heroes one after another: when one is done, the turn goes to a hero of the same player that has not acted yet.
  if (action?.type === 'endTurn') {
    const next = switchTargets(state).find((h) => h.turnMoves === undefined);
    if (next) return { type: 'switchHero', heroId: next.id };
  }
  return action;
}
