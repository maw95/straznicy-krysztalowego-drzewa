import { describe, expect, it } from 'vitest';
import { bossStartTreasures, type SetupOptions } from '../src/engine/types';

const table = (level: 'normal' | 'hard' | 'veryHard', seatLevels = true) => ({
  setup: {
    mode: 'pvp',
    seatLevels,
    seats: [
      { name: 'a', faction: 'dawn', controller: 'human', heroId: 'goldDragon' },
      { name: 'b', faction: 'horde', controller: 'bot', heroId: 'werewolfLord', botLevel: level },
    ],
  } as unknown as Pick<SetupOptions, 'mode' | 'seats' | 'seatLevels'>,
});

describe('Boss: start treasures of a Hard computer side (backlog 113 f)', () => {
  it('gives the computer side its level treasures, never the people', () => {
    expect(bossStartTreasures(table('hard'), 'boss', 'adventure', 'horde')).toBe(1);
    expect(bossStartTreasures(table('veryHard'), 'boss', 'realm', 'horde')).toBe(1);
    expect(bossStartTreasures(table('hard'), 'boss', 'adventure', 'dawn')).toBe(0);
    expect(bossStartTreasures(table('normal'), 'boss', 'adventure', 'horde')).toBe(0);
  });
  it('keeps Wyprawa Hard, other goals and tables without levels at the bots as they were', () => {
    expect(bossStartTreasures(table('hard'), 'boss', 'expedition', 'horde')).toBe(0);
    expect(bossStartTreasures(table('hard'), 'control', 'adventure', 'horde')).toBe(0);
    expect(bossStartTreasures(table('hard', false), 'boss', 'adventure', 'horde')).toBe(0);
  });
});
