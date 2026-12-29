// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UNITS } from '../src/engine/data';
import { emitRelease, onImpact, onRelease } from '../src/ui/impact';
import { flightMs, markFlown, shotKind, takeFlown } from '../src/ui/projectiles';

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
  });
});
