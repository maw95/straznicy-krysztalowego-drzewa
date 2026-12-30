import { existsSync } from 'node:fs';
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

  it('every state has a picture on disk, none is drawn in code', () => {
    const u = makeBattleUnit('toadGunner', 'A' as never);
    Object.assign(u.status, {
      burning: { damage: 1, ticks: 2 }, tauntedBy: 'x', stunned: true, brittle: true, auraChill: 1, veiled: true, dugIn: 1, rootLater: true,
      riddled: true, blinded: 1, dormant: true, winged: true, pearl: 2, shelled: true, damageReduction: 1,
    });
    const markers = statusList(u).map((s) => s.marker);
    expect(new Set(markers).size).toBe(15);
    for (const m of markers) expect(existsSync(`public/assets/markers/${m}.png`), m).toBe(true);
  });

  it('the badge writes the real bonus, whatever gave it', () => {
    const u = makeBattleUnit('goldDragon', 'A' as never);
    u.maxHp += 4;
    Object.assign(u.status, { nextAttackBonus: 1, battleSpeedBonus: 3, cursedNext: 1 });
    const value = (m: string) => statusList(u).find((s) => s.marker === m)?.value;
    expect([value('vitality'), value('attack_up'), value('speed_up'), value('cursed')]).toEqual(['+4', '+1', '+3', '−1']);
    u.maxHp += 5;
    expect(value('vitality')).toBe('+9');
  });
});
