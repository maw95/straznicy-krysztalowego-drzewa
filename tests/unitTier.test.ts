import { describe, expect, it } from 'vitest';
import { supportTier, UNITS } from '../src/engine/data';
import { TOP_TIER, unitTier } from '../src/engine/unitTier';
import { UNIT_POTENTIAL } from '../src/engine/unitPotential';

describe('levels of units on the cards', () => {
  it('a support keeps the level of its dwelling, a hero has none', () => {
    for (const u of Object.values(UNITS).filter((x) => x.kind !== 'neutral')) expect(unitTier(u.id)).toBe(supportTier(u.id));
    expect(unitTier('goldDragon')).toBe(0);
  });

  it('a guardian has a level by its strength: never lower than that of a weaker one, and VII only above every support', () => {
    const guards = Object.values(UNITS).filter((u) => u.kind === 'neutral').sort((a, b) => UNIT_POTENTIAL[a.id] - UNIT_POTENTIAL[b.id]);
    const strongest = Math.max(...Object.values(UNITS).filter((u) => supportTier(u.id) === 6).map((u) => UNIT_POTENTIAL[u.id]));
    guards.forEach((u, i) => {
      expect(unitTier(u.id)).toBeGreaterThanOrEqual(i ? unitTier(guards[i - 1].id) : 1);
      expect(unitTier(u.id) === TOP_TIER).toBe(UNIT_POTENTIAL[u.id] > strongest);
    });
    expect(unitTier('stormKing')).toBe(TOP_TIER);
  });
});
