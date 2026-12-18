import { describe, expect, it } from 'vitest';
import { makeBattleUnit } from '../src/engine/battle';
import { statusList } from '../src/ui/battleStatus';

describe('markers of the new factions', () => {
  it('frost, mirage and the buried Queen get their painted markers', () => {
    const lynx = makeBattleUnit('snowLynx', 'A' as never);
    lynx.status.frost = 2;
    expect(statusList(lynx).find((s) => s.value === '2')?.marker).toBe('frost_chill');
    const decoy = makeBattleUnit('scorpionQueen', 'A' as never);
    decoy.status.mirage = { of: 'x' };
    expect(statusList(decoy).map((s) => s.marker)).toContain('mirage');
    const queen = makeBattleUnit('scorpionQueen', 'A' as never);
    queen.status.veiled = true;
    expect(statusList(queen).map((s) => s.marker)).toContain('buried');
    const spy = makeBattleUnit('snowLynx', 'A' as never);
    spy.status.veiled = true;
    expect(statusList(spy).map((s) => s.marker)).not.toContain('buried');
  });
});
