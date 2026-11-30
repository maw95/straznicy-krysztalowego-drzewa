import { describe, expect, it } from 'vitest';
import { UNITS } from '../src/engine/data';
import { UNIT_CARD_POTENTIAL, UNIT_POTENTIAL } from '../src/engine/unitPotential';

describe('unit potential table', () => {
  it.each([['digital numbers', UNIT_POTENTIAL], ['card numbers', UNIT_CARD_POTENTIAL]])('has a measured potential for every unit with its %s (rerun scripts/sim/potencjal.ts --write after adding one)', (_, table) => {
    expect(Object.keys(UNITS).filter((id) => !(table[id] > 0))).toEqual([]);
    expect(Object.keys(table).filter((id) => !UNITS[id])).toEqual([]);
  });
});
