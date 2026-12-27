import { describe, expect, it } from 'vitest';
import type { GameState } from '../src/engine/types';
import { followTrails, marksAlong, stretches, trailPath, type HeroTrails } from '../src/ui/heroTrails';

const at = (pos: string, actionCount: number, round = 1) =>
  ({ round, actionCount, players: [{ name: 'Ala' }], tiles: {}, heroes: { bear: { id: 'bear', alive: true, pos } } }) as unknown as GameState;
const way = (t: HeroTrails) => t.steps.bear.map((s) => s.hex);

describe('the ways walked this round', () => {
  it('grows step by step and keeps its object when nobody moved', () => {
    let t = followTrails(null, at('0,0', 0));
    t = followTrails(t, at('1,0', 1));
    const same = followTrails(t, at('1,0', 2));
    expect(same).toBe(t);
    expect(way(followTrails(t, at('0,0', 3)))).toEqual(['0,0', '1,0', '0,0']);
  });

  it('takes an undone move off instead of drawing the way back', () => {
    let t = followTrails(null, at('0,0', 0));
    t = followTrails(t, at('1,0', 1));
    t = followTrails(t, at('2,0', 2));
    expect(way(followTrails(t, at('1,0', 1)))).toEqual(['0,0', '1,0']);
  });

  it('starts anew in the next round', () => {
    const t = followTrails(followTrails(null, at('0,0', 0)), at('1,0', 1));
    expect(way(followTrails(t, at('1,0', 5, 2)))).toEqual(['1,0']);
  });

  it('leaves a gap at a jump', () => {
    expect(stretches(['0,0', '1,0', '5,0', '6,0', '6,1'])).toEqual([['0,0', '1,0'], ['5,0', '6,0', '6,1']]);
    expect(stretches(['0,0'])).toEqual([]);
  });

  it('draws the way back beside the way there', () => {
    const { d, tip } = trailPath([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 0 }], 5, 40);
    expect(d.startsWith('M0.0,5.0')).toBe(true);
    expect(tip.x).toBeCloseTo(40);
    expect(tip.y).toBeCloseTo(-5);
    expect(d).not.toContain('NaN');
  });
});

describe('marksAlong', () => {
  it('sets marks evenly along the way, pointing the way of the walk', () => {
    const marks = marksAlong('M0,0 L100,0', 20);
    expect(marks.map((m) => m.x)).toEqual([10, 30, 50, 70, 90]);
    expect(marks.every((m) => m.angle === 0)).toBe(true);
    const bend = marksAlong(trailPath([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }], 0, 0).d, 10);
    for (let i = 1; i < bend.length; i++) expect(Math.hypot(bend[i].x - bend[i - 1].x, bend[i].y - bend[i - 1].y)).toBeGreaterThan(8);
    expect(bend[bend.length - 1].angle).toBeCloseTo(90);
  });
});
