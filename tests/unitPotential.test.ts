import { describe, expect, it } from 'vitest';
import { UNITS } from '../src/engine/data';
import { UNIT_POTENTIAL } from '../src/engine/unitPotential';

describe('unit potential table', () => {
  it('has a measured potential for every unit (rerun scripts/sim/potencjal.ts --write after adding one)', () => {
    const missing = Object.keys(UNITS).filter((id) => !(UNIT_POTENTIAL[id] > 0));
    expect(missing).toEqual([]);
  });

  it('holds no unit that no longer exists', () => {
    expect(Object.keys(UNIT_POTENTIAL).filter((id) => !UNITS[id])).toEqual([]);
  });
});
