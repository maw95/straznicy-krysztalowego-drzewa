import { describe, expect, it } from 'vitest';
import { resolveTier, TIERS, withRuleset, type Switches } from '../src/engine/presets';
import { DEFAULT_RULES, type SetupOptions } from '../src/engine/types';

const picks: Switches = { objective: 'boss', shape: 'ring', customMapId: 'dolina', growth: false };

describe('complexity levels', () => {
  it('level 1 fixes the goal, the map and no growth whatever was picked', () => {
    expect(resolveTier('adventure', picks)).toEqual({ objective: 'crystals', shape: 'triangle', growth: false });
  });
  it('level 2 keeps the picked goal and map and switches hero growth on', () => {
    expect(resolveTier('expedition', picks)).toEqual({ ...picks, growth: true });
  });
  it('custom leaves everything to the player', () => {
    expect(resolveTier('custom', picks)).toEqual(picks);
    expect(resolveTier('custom', { ...picks, growth: true }).growth).toBe(true);
  });
  it('every level has a name and a one-line summary', () => {
    for (const t of Object.values(TIERS)) expect(t.name && t.summary).toBeTruthy();
  });
});

describe('magic of the elements', () => {
  const base: SetupOptions = { mode: 'pvp', mapSize: 'short', seed: 1, seats: [], battleMode: 'arena', rules: { ...DEFAULT_RULES } } as unknown as SetupOptions;
  it('comes with magic (Królestwo and Imperium) and not below', () => {
    expect(withRuleset(base, true, 'crystals', 'triangle', undefined, true, true, true, true).rules.experimental).toBe(true);
    expect(withRuleset(base, true, 'crystals', 'triangle', undefined, true, true, true, true, true).rules.experimental).toBe(true);
    expect(withRuleset(base, true, 'crystals', 'triangle', undefined, true, true, true, false).rules.experimental).toBeUndefined();
    expect(withRuleset(base, false).rules.experimental).toBeUndefined();
  });
});
