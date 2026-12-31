// Finished games go to the game's server (set-up and moves, no names), so that the balance and the computer can be studied; the player may switch it off.

import { submitGame } from '../online/api';
import type { GameState } from '../engine/types';
import { store } from './storage';

const KEY = 'skd-share-games';

/** Whether finished games may be kept for the study (Opcje, the first page of the menu). */
export function shareGames(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    // The choice could not be kept, so nothing is sent.
    return false;
  }
}

export const setShareGames = (on: boolean): void => void store(KEY, on ? 'on' : 'off');

/** A finished local game of somebody who is not signed in (a signed-in player's goes with the ranking result). Quietly: the player is never told of a failure. */
export function sendGame(game: GameState, actions: unknown[]): void {
  // The development server keeps its games as files already (journal.ts).
  if (!shareGames() || import.meta.env.DEV) return;
  if (game.setup.customMap || game.setup.expedition || !game.setup.seats.some((s) => s.controller === 'human')) return;
  const setup = { ...game.setup, seats: game.setup.seats.map((s, i) => ({ ...s, name: `Gracz ${i + 1}` })) };
  submitGame(setup, actions).catch(() => undefined);
}

