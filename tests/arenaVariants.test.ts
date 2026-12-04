import { describe, expect, it } from 'vitest';
import { WIDE_OBSTACLES, wideCell, wideObstacleGroups, wideLayoutCount, wideLayoutIndex, type ArenaId } from '../src/engine/arenaLayout';
import { WIDE_OBSTACLE_LAYOUTS } from '../src/engine/arenaVariants';
import { distance, parseKey } from '../src/engine/hex';
import { measure } from '../scripts/arena/uklady';

const ARENAS = Object.keys(WIDE_OBSTACLES) as ArenaId[];

// Backlog 114: every digital arena has 8-10 obstacle layouts made of its own pieces, chosen by the battle's seed.
describe('arena obstacle layouts', () => {
  it.each(ARENAS)('%s: 8-10 layouts, each with every piece in its shape, all cells reachable, even sides, free start columns', (arena) => {
    const layouts = WIDE_OBSTACLE_LAYOUTS[arena];
    expect(layouts.length).toBeGreaterThanOrEqual(8);
    expect(layouts.length).toBeLessThanOrEqual(10);
    expect(wideLayoutCount(arena)).toBe(layouts.length);
    for (let i = 0; i < layouts.length; i++) {
      const groups = wideObstacleGroups(arena, i);
      expect(groups.map((g) => g.art)).toEqual(WIDE_OBSTACLES[arena].map((g) => g.art));
      const cells = groups.flatMap((g) => g.cells);
      expect(new Set(cells).size).toBe(cells.length);
      groups.forEach((g, n) => {
        const base = WIDE_OBSTACLES[arena][n].cells;
        expect(g.cells.length).toBe(base.length);
        if (g.cells.length === 2) expect(distance(parseKey(g.cells[0]), parseKey(g.cells[1]))).toBe(1);
      });
      for (const [c] of layouts[i].flat()) expect(c >= 2 && c <= 10, `${arena} ${i}: column ${c}`).toBe(true);
      expect(measure(cells).ok, `${arena} layout ${i}`).toBe(true);
    }
  });

  it('the layouts of one arena differ from each other', () => {
    for (const arena of ARENAS) {
      const sets = WIDE_OBSTACLE_LAYOUTS[arena].map((l) => new Set(l.flat().map(([c, r]) => wideCell(c, r))));
      for (let a = 0; a < sets.length; a++) for (let b = a + 1; b < sets.length; b++) expect([...sets[a]].filter((k) => sets[b].has(k)).length).toBeLessThanOrEqual(sets[a].size / 2);
    }
  });

  it('a seed picks a layout the same way every time, and the seeds spread over all layouts', () => {
    const seen = new Set<number>();
    for (let s = 0; s < 400; s++) {
      const i = wideLayoutIndex('dawn', s * 7919 + 13);
      expect(wideLayoutIndex('dawn', s * 7919 + 13)).toBe(i);
      seen.add(i);
    }
    expect(seen.size).toBe(wideLayoutCount('dawn'));
  });
});
