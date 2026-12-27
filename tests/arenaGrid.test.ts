import { describe, expect, it } from 'vitest';
import { geometryOf } from '../src/ui/arenaGeometry';
import { borderOf, meshOf } from '../src/ui/arenaGrid';

describe('the grid of the digital arena', () => {
  const g = geometryOf('wide');
  const mesh = meshOf(g.cellPoints);

  it('shares corners and edges between neighbours', () => {
    // Euler: corners - edges + cells = 1 for a board in one piece without holes.
    expect(mesh.corners.length - mesh.edges.length + mesh.cells.size).toBe(1);
  });

  it('goes once round a lit area, and round a hole in it', () => {
    const [middle] = [...g.cells].sort((a, b) => Math.hypot(g.cellCenter(a).x - 500, g.cellCenter(a).y - 333) - Math.hypot(g.cellCenter(b).x - 500, g.cellCenter(b).y - 333));
    const c = g.cellCenter(middle);
    const ring = g.cells.filter((k) => k !== middle && Math.hypot(g.cellCenter(k).x - c.x, g.cellCenter(k).y - c.y) < 70);
    expect(ring).toHaveLength(6);
    expect(borderOf(mesh, [middle]).map((l) => l.length)).toEqual([6]);
    expect(borderOf(mesh, [...ring, middle]).map((l) => l.length)).toEqual([18]);
    expect(borderOf(mesh, ring).map((l) => l.length).sort((a, b) => a - b)).toEqual([6, 18]);
  });
});
