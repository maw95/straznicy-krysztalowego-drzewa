import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SPRITES, clipCell, clipHitMs, clipMs, clipPos } from '../src/ui/sprites';
import { fireFrame } from '../src/ui/dragonFire';

const set = { frames: { atak: 4, chod: 8 }, fps: 12, spec: { dir: '', speed: { atak: 2, chod: 1 } }, timing: { atak: { ms: [100, 50, 20, 230], hit: 150 } }, boxes: { atak: { frame: [300, 200] as [number, number], at: [40, 60] as [number, number] } }, cols: 2, sheetW: 100, sheetH: 50, frameW: 200, frameH: 100 };

describe('clips with a rhythm of their own', () => {
  it('last as long as their frames and ignore the speed of the unit', () => {
    expect(clipMs(set, 'atak')).toBe(400);
    expect(clipHitMs(set, 'atak')).toBe(150);
    expect(clipMs(set, 'chod')).toBeCloseTo(8000 / 12);
    expect(clipHitMs(set, 'chod')).toBeCloseTo((8000 / 12) * 0.45);
  });
  it('show whole frames, each for its own time', () => {
    expect([0, 0.24, 0.26, 0.37, 0.38, 0.42, 0.43, 1].map((t) => clipPos(set, 'atak', t))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(clipPos(set, 'chod', 0.5)).toBeCloseTo(3.5);
  });
  it('are drawn from their own bigger frame, with the standing frame in its place', () => {
    expect(clipCell(set, 'atak', 3, 100, 50)).toEqual({ sx: 150, sy: 100, sw: 150, sh: 100, dx: -20, dy: -30, dw: 150, dh: 100 });
    expect(clipCell(set, 'chod', 3, 100, 50)).toEqual({ sx: 100, sy: 50, sw: 100, sh: 50, dx: 0, dy: 0, dw: 100, dh: 50 });
  });
  it('have a time for every frame, and the blow inside the clip', () => {
    for (const [id, spec] of Object.entries(SPRITES)) {
      const file = `public/${spec.dir}/anim.json`;
      if (!existsSync(file)) continue;
      const meta = JSON.parse(readFileSync(file, 'utf8'));
      for (const [clip, t] of Object.entries<{ ms: number[]; hit: number }>(meta.timing ?? {})) {
        expect(t.ms.length, `${id} ${clip}`).toBe(meta.clips[clip]);
        expect(t.ms.reduce((a, b) => a + b, 0), `${id} ${clip}`).toBeGreaterThan(t.hit);
      }
    }
  });
});

describe('the breath of a dragon', () => {
  it('lights up, burns as long as the flame lasts and goes out', () => {
    expect(fireFrame(-1, 900)).toBeNull();
    expect(fireFrame(0, 900)).toBe(0);
    expect(fireFrame(300, 900)).toBe(8);
    expect(fireFrame(899, 900)).toBeLessThan(24);
    expect(fireFrame(900, 900)).toBe(24);
    expect(fireFrame(1229, 900)).toBeLessThan(30);
    expect(fireFrame(1230, 900)).toBeNull();
  });
});
