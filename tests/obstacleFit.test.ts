import { describe, expect, it } from 'vitest';
import { wideObstacleGroups, wideLayoutCount, wideCellOf, WIDE_OBSTACLES, type ArenaId } from '../src/engine/arenaLayout';
import { OBSTACLE_FIT, obstacleStyle } from '../src/ui/obstacleFit';

describe('obstacle pictures', () => {
  it.each(Object.keys(WIDE_OBSTACLES) as ArenaId[])('%s: every obstacle of every layout has its picture fitted to its cells', (arena) => {
    for (const variant of [undefined, ...Array(wideLayoutCount(arena)).keys()])
      for (const g of wideObstacleGroups(arena, variant)) {
        const rows = new Set(g.cells.map((k) => wideCellOf(k).row));
        const shape = g.cells.length < 2 ? 'one' : rows.size === 1 ? 'row' : 'slant';
        expect(OBSTACLE_FIT[shape][g.art], `${g.art} (${shape})`).toBeDefined();
      }
  });

  it('a pair slanting the other way, in either order of its cells, is the mirror image', () => {
    const down = obstacleStyle('wall', [{ x: 0, y: 0 }, { x: 31, y: 54 }]);
    const up = obstacleStyle('wall', [{ x: 31, y: 0 }, { x: 0, y: 54 }]);
    expect(up.transform).toBe(`scaleX(-1) ${down.transform}`);
    expect(obstacleStyle('wall', [{ x: 0, y: 54 }, { x: 31, y: 0 }])).toEqual(up);
    expect(obstacleStyle('wall', [{ x: 31, y: 54 }, { x: 0, y: 0 }])).toEqual(down);
  });
});
