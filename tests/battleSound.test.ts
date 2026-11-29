import { describe, expect, it } from 'vitest';
import type { Side } from '../src/engine/data';
import { battleSound } from '../src/ui/battleSound';

const people = (...s: Side[]) => new Set<Side>(s);
const fight = (winner: Side | 'draw', defender: Side = 'horde') => ({ attacker: 'dawn' as Side, defender, winner });

describe('the sound of a battle result', () => {
  it('follows the one person in the fight, whether they attacked or defended', () => {
    expect(battleSound(fight('dawn'), people('dawn'))).toBe('victory');
    expect(battleSound(fight('horde'), people('dawn'))).toBe('defeat');
    expect(battleSound(fight('horde'), people('horde'))).toBe('victory');
    expect(battleSound(fight('dawn'), people('horde'))).toBe('defeat');
    expect(battleSound(fight('neutral', 'neutral'), people('dawn'))).toBe('defeat');
  });

  it('is the fanfare when two people at one screen fight', () => {
    expect(battleSound(fight('dawn'), people('dawn', 'horde'))).toBe('victory');
    expect(battleSound(fight('horde'), people('dawn', 'horde'))).toBe('victory');
  });

  it('is defeat for a draw, and silence when nobody here fought', () => {
    expect(battleSound(fight('draw'), people('dawn'))).toBe('defeat');
    expect(battleSound(fight('draw'), people('dawn', 'horde'))).toBe('defeat');
    expect(battleSound(fight('dawn'), people('third'))).toBeNull();
  });
});
