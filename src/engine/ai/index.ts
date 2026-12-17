import { applyActionInPlace, currentActor, switchTargets } from '../game';
import { copyState } from '../copy';
import type { Action, GameState } from '../types';
import { adventureAction } from './adventureAi';
import { chooseBattleAction } from './battleAi';

/** Next action for whoever must act now (bot seat, automaton or a human on autoplay). */
export function chooseAction(state: GameState): Action | null {
  if (currentActor(state).kind === 'none') return null;
  if (state.phase === 'battle') return legalInBattle(state, chooseBattleAction(state));
  const action = adventureAction(state);
  // A bot leads its heroes one after another: when one is done, the turn goes to a hero of the same player that has not acted yet.
  if (action?.type === 'endTurn') {
    const next = switchTargets(state).find((h) => h.turnMoves === undefined);
    if (next) return { type: 'switchHero', heroId: next.id };
  }
  return action;
}

/**
 * The bot plans a battle without what it may not see (mirages, buried and veiled units), so a cell it thinks free may hold a hidden unit and the
 * action then fails. While anything is hidden the action is tried on a copy first; one that fails ends the activation instead of crashing the game.
 */
function legalInBattle(state: GameState, action: Action): Action {
  const b = state.battle!;
  if (b.stage !== 'fight' || !Object.values(b.units).some((x) => x.alive && (x.status.mirage || x.status.veiled))) return action;
  try {
    applyActionInPlace(copyState(state), action);
    return action;
  } catch {
    return { type: 'endActivation' };
  }
}
