// The map bot in a rivalry plays by the seat it holds, not by the faction that usually holds it (backlog 105 B).
import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/game';
import { FACTION_HEROES, type FactionId } from '../src/engine/data';
import { seatTable } from '../src/engine/teams';
import { DEFAULT_RULES, type SetupOptions } from '../src/engine/types';
import { playOut } from './helpers/engine';

const crystals = (first: FactionId, second: FactionId, seed: number): SetupOptions => ({
  mode: 'pvp',
  mapSize: 'medium',
  battleMode: 'arena',
  seed,
  seatLevels: true,
  seats: seatTable([first, second].map((race, i) => ({ name: race, faction: i ? ('horde' as const) : ('dawn' as const), race, controller: 'bot' as const, heroId: FACTION_HEROES[race][0] }))),
  rules: { ...DEFAULT_RULES, ruleset: 'digital', heroGrowth: true, objective: 'crystals' },
});

describe('the crystals goal with any two factions', () => {
  for (const [first, second] of [['clans', 'dawn'], ['horde', 'dawn']] as const) {
    it(`the bot of ${first} on the first seat carries crystals to the Tree`, () => {
      const delivered = [1, 2, 3, 4, 5, 6].reduce((a, seed) => a + playOut(createGame(crystals(first, second, seed))).factions.dawn.delivered, 0);
      expect(delivered).toBeGreaterThan(0);
    });
  }
});
