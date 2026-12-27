// The trial of a player's map: Normal bots play it against each other, to see whether one base is much better than the other. It runs in a worker
// (mapTrial.worker.ts), so the editor stays quick; the games themselves are here.

import { chooseAction } from '../engine/ai';
import { applyAction, createGame } from '../engine/game';
import { trialSetup, trialSides, type PlayerMap } from '../engine/playerMaps';

/** How many games a trial has: every faction plays from every base equally often, so three sides need one more than two or four. */
export const trialGames = (sides: number): number => (sides === 3 ? 21 : 20);
/** A bot game ends long before this many moves; one that does not is counted as a draw. */
const MAX_MOVES = 20000;

export interface TrialResult {
  games: number;
  /** Games won from each base, in the order of the sides, and by nobody. */
  wins: number[];
  draws: number;
  /** All rounds together. */
  rounds: number;
}

export const emptyTrial = (sides: number): TrialResult => ({ games: 0, wins: Array(sides).fill(0), draws: 0, rounds: 0 });

/** The results with game number `i` added. One seed is played as many times as there are sides, with the factions moved round the bases. */
export function playTrial(map: PlayerMap, i: number, sum: TrialResult): TrialResult {
  const sides = trialSides(map, map.play);
  let s = createGame(trialSetup(map, map.play, 1000 + Math.floor(i / sides.length), i % sides.length));
  for (let n = 0; n < MAX_MOVES && s.phase !== 'over'; n++) s = applyAction(s, chooseAction(s)!);
  const winner = s.phase === 'over' ? sides.findIndex((t) => t === s.winner) : -1;
  return {
    games: sum.games + 1,
    wins: sum.wins.map((n, j) => n + (j === winner ? 1 : 0)),
    draws: sum.draws + (winner < 0 ? 1 : 0),
    rounds: sum.rounds + s.round,
  };
}

const STRONG = ['Pierwsza strona (niebieska baza) ma wyraźną przewagę.', 'Druga strona (czerwona baza) ma wyraźną przewagę.', 'Trzecia strona (zielona baza) ma wyraźną przewagę.', 'Czwarta strona (fioletowa baza) ma wyraźną przewagę.'];
const WEAK = ['Pierwsza strona (niebieska baza) jest wyraźnie słabsza.', 'Druga strona (czerwona baza) jest wyraźnie słabsza.', 'Trzecia strona (zielona baza) jest wyraźnie słabsza.', 'Czwarta strona (fioletowa baza) jest wyraźnie słabsza.'];

/** What the games say. Twenty of them tell only a big difference (between two sides 15 to 5 happens by chance once in about 25 even maps). */
export function trialVerdict(r: TrialResult): string {
  if (r.draws > r.games / 2) return 'Większość partii kończy się bez zwycięzcy: mapa może być za duża albo za trudna do przejścia dla tego celu.';
  const [top, low] = [Math.max(...r.wins), Math.min(...r.wins)];
  const n = r.wins.length;
  if (n === 2) return top - low < r.games / 2 ? 'Nie widać wyraźnej przewagi żadnej ze stron.' : STRONG[r.wins.indexOf(top)];
  // As rare by chance as the difference above: a bit over two standard deviations from an even share.
  const spread = 2.2 * Math.sqrt((r.games / n) * (1 - 1 / n));
  if (top >= r.games / n + spread) return STRONG[r.wins.indexOf(top)];
  if (low <= (r.games - r.draws) / n - spread) return WEAK[r.wins.indexOf(low)];
  return 'Nie widać wyraźnej przewagi żadnej ze stron.';
}
