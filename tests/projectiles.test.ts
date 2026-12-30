// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UNITS } from '../src/engine/data';
import { emitRelease, onImpact, onRelease } from '../src/ui/impact';
import { flightMs, markFlown, muzzle, releaseFrame, shotKind, takeFlown } from '../src/ui/projectiles';

afterEach(() => void vi.useRealTimers());

describe('shots', () => {
  it('the impact waits until the shot lands, and comes at once for a blow at close quarters', () => {
    vi.useFakeTimers();
    const hits: string[] = [];
    const offImpact = onImpact((id) => hits.push(id));
    const offRelease = onRelease((id) => (id === 'archer' ? 300 : 0));
    emitRelease('knight');
    emitRelease('archer');
    expect(hits).toEqual(['knight']);
    vi.advanceTimersByTime(299);
    expect(hits).toEqual(['knight']);
    vi.advanceTimersByTime(1);
    expect(hits).toEqual(['knight', 'archer']);
    // With the arena gone nothing flies any more.
    offRelease();
    emitRelease('archer');
    expect(hits).toHaveLength(3);
    offImpact();
  });

  it('a shot already seen is told once', () => {
    markFlown('a');
    expect(takeFlown('a')).toBe(true);
    expect(takeFlown('a')).toBe(false);
  });

  it('every shooter has a shot, and a far one flies longer', () => {
    for (const u of Object.values(UNITS)) if (u.attackType === 'ranged') expect(flightMs(shotKind(u.id), 600), u.id).toBeGreaterThan(flightMs(shotKind(u.id), 100));
    expect(shotKind('centaur')).toBe('arrow');
    // Nobody is left with the plain golden ball, and only the Alliance's casters shoot from the chest.
    const shooters = Object.values(UNITS).filter((u) => u.attackType === 'ranged').map((u) => u.id);
    expect(shooters.filter((id) => shotKind(id) === 'orb')).toEqual([]);
    expect(shooters.filter((id) => !muzzle(id, { x: 0, y: 0 }, 1)).sort()).toEqual(['dawnSage', 'elfDruid']);
  });

  it('an arrow leaves from the bow, on the side of the target; every archer has a bow and the frame that lets go', () => {
    for (const u of Object.values(UNITS)) if (u.attackType === 'ranged' && shotKind(u.id) === 'arrow') expect(releaseFrame(u.id), u.id).toBeGreaterThan(0);
    const feet = { x: 500, y: 300 };
    const right = muzzle('foxCaptain', feet, 900)!;
    const left = muzzle('foxCaptain', feet, 100)!;
    expect(right.x).toBeGreaterThan(feet.x);
    expect(left.x).toBe(2 * feet.x - right.x);
    expect(left.y).toBe(right.y);
    expect(right.y).toBeLessThan(feet.y);
    expect(muzzle('elfDruid', feet, 900)).toBeNull();
  });
});
