// The computer's move with a safety net: a fault in the bot or in the engine must not stop the game for good (the bots are deterministic, so it would stop at the
// same place after every reload). In a sound game this is `chooseAction` and nothing else.

import { applyAction, currentActor } from '../game';
import type { Action, GameState } from '../types';
import { chooseAction } from './index';

export interface MachineMove {
  action: Action;
  next: GameState;
  /** Set when the bot's own choice failed and the move only passes the turn on. */
  fault?: unknown;
}

/** The computer's move and the game after it; when its choice fails, it gives up the activation or the turn. Null: nobody to move for, or nothing helps. */
export function machineMove(state: GameState, choose: (s: GameState) => Action | null | undefined = chooseAction): MachineMove | null {
  if (state.phase === 'over' || currentActor(state).kind === 'none') return null;
  let fault: unknown;
  try {
    const action = choose(state);
    if (action) return { action, next: applyAction(state, action) };
    fault = new Error('the computer has no move');
  } catch (e) {
    fault = e;
  }
  const action: Action = state.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' };
  try {
    return { action, next: applyAction(state, action), fault };
  } catch {
    return null;
  }
}
