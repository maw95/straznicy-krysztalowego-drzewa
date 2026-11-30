// copyState (src/engine/copy.ts) stands in for structuredClone of game states: the copy must be equal to structuredClone's, keep the objects
// the state shares (state.rules is state.setup.rules) shared, and be independent of the original.
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { copyState } from '../src/engine/copy';
import { FACTION_HEROES } from '../src/engine/data';
import { applyActionInPlace, createGame } from '../src/engine/game';
import { assignSlots } from '../src/engine/teams';
import { DEFAULT_RULES, type GameState, type SetupOptions } from '../src/engine/types';

function empireGame(seed: number): SetupOptions {
  const races = ['herds', 'clans'] as const;
  const slots = assignSlots([...races]);
  return {
    mode: 'pvp', mapSize: 'medium', battleMode: 'arena', seed, mapShape: 'rectangle',
    seats: races.map((race, i) => ({ name: race, faction: slots[i], race, controller: 'bot' as const, heroId: FACTION_HEROES[race][seed % 3] })),
    rules: { ...DEFAULT_RULES, ruleset: 'digital', heroGrowth: true, objective: 'control', kingdom: true, economy: true, realm: true, empire: true },
  };
}

describe('copyState', () => {
  it('copies game states as structuredClone does, keeping shared objects shared', () => {
    let checked = 0;
    for (const seed of [1, 2, 3]) {
      const s: GameState = createGame(empireGame(seed));
      for (let i = 0; i < 3000 && s.phase !== 'over'; i++) {
        if (i % 10 === 0) {
          const c = copyState(s);
          expect(isDeepStrictEqual(c, structuredClone(s))).toBe(true);
          expect(c.rules === c.setup.rules).toBe(s.rules === s.setup.rules);
          expect(c.tiles).not.toBe(s.tiles);
          checked++;
        }
        applyActionInPlace(s, chooseAction(s)!);
      }
    }
    expect(checked).toBeGreaterThan(10);
  });

  it('keeps keys holding undefined, and the copy is independent', () => {
    const shared = { n: 1 };
    const x = { a: undefined, b: [shared, shared], c: { d: shared } };
    const c = copyState(x);
    expect('a' in c).toBe(true);
    expect(c.b[0]).toBe(c.b[1]);
    expect(c.c.d).toBe(c.b[0]);
    c.b[0].n = 2;
    expect(shared.n).toBe(1);
  });
});
