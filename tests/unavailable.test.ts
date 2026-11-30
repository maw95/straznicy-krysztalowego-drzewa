// rules.unavailable: what a simulation takes away from a faction (scripts/sim/raport-frakcji.ts), to weigh what that part is worth.
import { describe, expect, it } from 'vitest';
import { FACTION_HEROES } from '../src/engine/data';
import { createGame } from '../src/engine/game';
import { buildCost, recruitsOf } from '../src/engine/kingdom';
import { assignSlots } from '../src/engine/teams';
import { DEFAULT_RULES, type GameState, type RulesConfig } from '../src/engine/types';
import { playOut } from './helpers/engine';

const RACES = ['clans', 'dawn'] as const;
function game(seed: number, unavailable?: RulesConfig['unavailable']): GameState {
  const slots = assignSlots([...RACES]);
  return createGame({
    mode: 'pvp', mapSize: 'long', battleMode: 'arena', seed, mapShape: 'rectangle',
    seats: RACES.map((race, i) => ({ name: race, faction: slots[i], race, controller: 'bot' as const, heroId: FACTION_HEROES[race][0] })),
    rules: { ...DEFAULT_RULES, ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true, realm: true, empire: true, objective: 'conquest', unavailable },
  });
}

describe('a game with parts taken from a faction', () => {
  const without = { clans: ['shieldHall', 'armoredBear'] };

  it('offers that faction neither the building nor the recruit, and the other one is untouched', () => {
    const s = game(1, without);
    const [home] = Object.values(s.kingdom!.settlements).filter((x) => x.owner === 'dawn');
    expect(buildCost(s, home, 'shieldHall')).toBeNull();
    expect(buildCost(game(1), home, 'shieldHall')).not.toBeNull();
    expect(recruitsOf(s, 'dawn').map((r) => r.id)).not.toContain('armoredBear');
    expect(recruitsOf(s, 'horde')).toEqual(recruitsOf(game(1), 'horde'));
  });

  it('the bots play it to the end and never get what was taken away', () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = playOut(game(seed, without));
      expect(s.phase).toBe('over');
      expect(Object.values(s.kingdom!.settlements).some((x) => (x.buildings.shieldHall ?? 0) > 0)).toBe(false);
      expect([...s.factions.dawn.supportsAlive, ...s.factions.dawn.supportsDead]).not.toContain('armoredBear');
    }
  });
});
