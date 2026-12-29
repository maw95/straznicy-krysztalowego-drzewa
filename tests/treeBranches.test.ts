import { describe, expect, it } from 'vitest';
import { walk } from '../src/ui/TreeBranches';

describe('the painted lines of the building tree', () => {
  it('follow straight stretches and rounded corners without a gap', () => {
    const [run, stub] = walk('M 0 0 H 40 Q 50 0 50 10 V 60 M 50 30 H 80');
    expect(run[0]).toMatchObject({ x: 0, y: 0, at: 0 });
    for (let i = 1; i < run.length; i++) expect(Math.hypot(run[i].x - run[i - 1].x, run[i].y - run[i - 1].y)).toBeLessThan(0.51);
    expect(run.at(-1)!.x).toBeCloseTo(50);
    expect(run.at(-1)!.y).toBeGreaterThan(59);
    expect(run.at(-1)!.angle).toBeCloseTo(Math.PI / 2);
    expect(stub[0]).toMatchObject({ x: 50, y: 30, at: 0 });
    expect(stub.at(-1)!.x).toBeGreaterThan(79);
  });
});
