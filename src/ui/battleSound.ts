// The sound that comes with a battle's result, heard from the side of the people at this screen: a battle always has a winner and a loser.

import type { Side } from '../engine/data';
import type { BattleReport } from '../engine/types';

/**
 * One side of the battle is a person's: victory when it wins, defeat when it loses (a draw is a defeat). Two people fought each other: victory,
 * somebody at the table has just won (a draw: defeat). Nobody of this screen fought: nothing.
 */
export function battleSound(report: Pick<BattleReport, 'attacker' | 'defender' | 'winner'>, people: ReadonlySet<Side>): 'victory' | 'defeat' | null {
  const mine = [report.attacker, report.defender].filter((side) => people.has(side));
  if (!mine.length) return null;
  return report.winner !== 'draw' && mine.includes(report.winner) ? 'victory' : 'defeat';
}
