// The player's rank by points (menu, "Twoje partie").
import { describe, expect, it } from 'vitest';
import { rankOf, RANKS } from '../src/ui/rank';

describe('rankOf', () => {
  it('starts at bronze, changes exactly at the thresholds and ends at the Crystal Tree', () => {
    expect(rankOf(0)).toMatchObject({ step: 0, way: 0 });
    for (const [i, r] of RANKS.entries()) {
      expect(rankOf(r.from).step).toBe(i);
      if (i) expect(rankOf(r.from - 1).step).toBe(i - 1);
    }
    expect(rankOf(99999)).toMatchObject({ step: RANKS.length - 1, next: null, way: 1 });
  });
});
