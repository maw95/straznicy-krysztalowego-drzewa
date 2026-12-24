// The trial of a player's map: Normal bots play it against each other, to see whether one base is much better than the other. It runs in a worker
// (mapTrial.worker.ts), so the editor stays quick; the games themselves are here.

import { chooseAction } from '../engine/ai';
import { applyAction, createGame } from '../engine/game';
import { trialSetup, type PlayerMap } from '../engine/playerMaps';

export const TRIAL_GAMES = 20;
/** A bot game ends long before this many moves; one that does not is counted as a draw. */
const MAX_MOVES = 20000;

export interface TrialResult {
  games: number;
  /** Games won by the side of the blue base, of the red base, and nobody. */
  dawn: number;
  horde: number;
  draws: number;
  /** All rounds together. */
  rounds: number;
}

export const emptyTrial = (): TrialResult => ({ games: 0, dawn: 0, horde: 0, draws: 0, rounds: 0 });

/** The results with game number `i` added. Games go in pairs on one seed, with the factions swapped between the bases. */
export function playTrial(map: PlayerMap, i: number, sum: TrialResult): TrialResult {
  let s = createGame(trialSetup(map, map.play, 1000 + (i >> 1), i % 2 === 1));
  for (let n = 0; n < MAX_MOVES && s.phase !== 'over'; n++) s = applyAction(s, chooseAction(s)!);
  const winner = s.phase === 'over' ? s.winner : null;
  return {
    games: sum.games + 1,
    dawn: sum.dawn + (winner === 'dawn' ? 1 : 0),
    horde: sum.horde + (winner === 'horde' ? 1 : 0),
    draws: sum.draws + (winner === 'dawn' || winner === 'horde' ? 0 : 1),
    rounds: sum.rounds + s.round,
  };
}

/** What the games say. Twenty of them tell only a big difference (15 to 5 happens by chance once in about 25 even maps). */
export function trialVerdict(r: TrialResult): string {
  const lead = Math.max(r.dawn, r.horde) - Math.min(r.dawn, r.horde);
  if (r.draws > r.games / 2) return 'Większość partii kończy się bez zwycięzcy: mapa może być za duża albo za trudna do przejścia dla tego celu.';
  if (lead < r.games / 2) return 'Nie widać wyraźnej przewagi żadnej ze stron.';
  return r.dawn > r.horde ? 'Pierwsza strona (niebieska baza) ma wyraźną przewagę.' : 'Druga strona (czerwona baza) ma wyraźną przewagę.';
}
