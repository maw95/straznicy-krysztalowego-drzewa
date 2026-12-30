// The level a unit is worth: a support has the level of its dwelling (I–VI); a neutral guardian gets the level whose supports are as strong as it is in the
// simulated battles (unitPotential.ts), and VII when it is stronger than every support of the highest level.

import { supportTier, UNITS } from './data';
import { UNIT_POTENTIAL } from './unitPotential';

export const TOP_TIER = 7;

let steps: number[] | null = null;

/** The strength from which a guardian counts as level 2, 3, … 7: halfway (as a ratio) between the middle supports of two levels, and the strongest support for the last. */
function tierSteps(): number[] {
  if (steps) return steps;
  const byTier = [1, 2, 3, 4, 5, 6].map((t) => Object.keys(UNITS).filter((id) => supportTier(id) === t).map((id) => UNIT_POTENTIAL[id] ?? 0).sort((a, b) => a - b));
  const middle = byTier.map((v) => v[v.length >> 1]);
  steps = [...middle.slice(1).map((m, i) => Math.sqrt(m * middle[i])), byTier[5][byTier[5].length - 1] + 0.001];
  return steps;
}

/** 1–7 for supports and guardians, 0 for heroes (they grow by their own levels). */
export function unitTier(unitId: string): number {
  if (UNITS[unitId]?.kind !== 'neutral') return supportTier(unitId);
  const worth = UNIT_POTENTIAL[unitId] ?? 0;
  return 1 + tierSteps().filter((s) => worth >= s).length;
}
