import { describe, expect, it } from 'vitest';
import { arenaCell, attackTargets, hasLineOfSight, unitReach } from '../src/engine/battle';
import { createGame } from '../src/engine/game';
import { battleFixture, setup } from './helpers/engine';

describe('the reach shown while Ctrl is held', () => {
  const fight = (foe: [number, number], obstacles: string[] = []) => battleFixture(createGame(setup()), [{ id: 'elfDruid', side: 'dawn', col: 2, half: 4 }, { id: 'caveSpider', side: 'horde', col: foe[0], half: foe[1] }], { obstacles });

  it('of a shooter is what it can hit from where it stands: nothing behind an obstacle, even where a step aside would see it', () => {
    const open = fight([10, 4]);
    const shooter = open.battle!.units.elfDruid;
    const hidden = arenaCell(10, 4);
    const wall = arenaCell(6, 4);
    expect(unitReach(open, shooter).hit.has(hidden)).toBe(true);
    const walled = fight([10, 4], [wall]);
    const u = walled.battle!.units.elfDruid;
    expect(hasLineOfSight(walled, u.pos!, hidden)).toBe(false);
    expect(unitReach(walled, u).hit.has(hidden)).toBe(false);
    expect(attackTargets(walled, u)).toHaveLength(0);
    for (const c of unitReach(walled, u).hit) expect(hasLineOfSight(walled, u.pos!, c), c).toBe(true);
  });

  it('of a shooter marks its line of fire also on the cells it could walk to', () => {
    const s = fight([10, 4]);
    const { walk, hit, from } = unitReach(s, s.battle!.units.elfDruid);
    expect(from).toBe('stand');
    expect(walk.size).toBeGreaterThan(0);
    for (const c of walk) if (hasLineOfSight(s, s.battle!.units.elfDruid.pos!, c)) expect(hit.has(c), c).toBe(true);
    const spider = unitReach(s, s.battle!.units.caveSpider);
    if (spider.from === 'walk') for (const c of spider.walk) expect(spider.hit.has(c)).toBe(false);
  });

  it('of a shooter with an enemy beside it is only the cells around it', () => {
    const s = fight([3, 5]);
    const u = s.battle!.units.elfDruid;
    const { hit } = unitReach(s, u);
    expect(hit.size).toBeGreaterThan(0);
    expect(hit.size).toBeLessThanOrEqual(6);
    expect(hit.has(s.battle!.units.caveSpider.pos!)).toBe(true);
  });
});
