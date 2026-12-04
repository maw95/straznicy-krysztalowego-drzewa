// A two-sided rivalry in a goal both sides play alike gives neither seat a privilege (backlog 105).
import { describe, expect, it } from 'vitest';
import { applyAction, createGame } from '../src/engine/game';
import type { GameState, RulesConfig } from '../src/engine/types';
import { pvpSeats, setup } from './helpers/engine';

const duel = (objective: RulesConfig['objective'], mapSize: 'medium' | 'long' = 'medium') =>
  // As the game sets up a digital rivalry: the difficulty sits at the bots, so no tuning levers apply to these goals.
  createGame(setup({ mode: 'pvp', mapSize, battleMode: 'arena', seats: pvpSeats('goldDragon', 'blackDragon'), seatLevels: true }, { ruleset: 'digital', heroGrowth: true, objective }));

/** Kills the heroes of `dead` and ends the turn, which makes the engine look for a winner. */
const afterDeaths = (s: GameState, dead: string[], battleWinner?: 'dawn' | 'horde' | 'draw'): GameState => {
  for (const id of dead) s.heroes[id].alive = false;
  if (battleWinner) s.lastBattle = { id: 1, kind: 'heroes', duel: false, attacker: 'dawn', defender: 'horde', winner: battleWinner, rounds: 1, units: [] };
  return applyAction(s, { type: 'endTurn' });
};

describe('a rivalry of two sides in an even goal', () => {
  for (const objective of ['control', 'artifact'] as const) {
    it(`${objective}: the side that has lost its heroes loses, whichever seat it sits in`, () => {
      expect(afterDeaths(duel(objective), ['blackDragon']).winner).toBe('dawn');
      expect(afterDeaths(duel(objective), ['goldDragon']).winner).toBe('horde');
    });
  }

  it('boss: beating the other side does not end the game, only a lost last hero of both sides does (a draw)', () => {
    const fallen = afterDeaths(duel('boss'), ['blackDragon']);
    expect(fallen.phase).not.toBe('over');
    expect(fallen.winner).toBeFalsy();
    const all = afterDeaths(duel('boss'), ['goldDragon', 'blackDragon']);
    expect(all.phase).toBe('over');
    expect(all.winner).toBeNull();
  });

  it('gives the game to the winner of the battle in which both last heroes fell, a drawn battle to the second side', () => {
    const both = ['goldDragon', 'blackDragon'];
    expect(afterDeaths(duel('control'), both, 'dawn').winner).toBe('dawn');
    expect(afterDeaths(duel('control'), both, 'horde').winner).toBe('horde');
    expect(afterDeaths(duel('control'), both, 'draw').winner).toBe('horde');
  });

  it('gives the first seat no treasures of the map', () => {
    expect(duel('control', 'long').factions.dawn.inventory).toHaveLength(0);
    expect(duel('crystals', 'long').factions.dawn.inventory.length).toBeGreaterThan(0);
  });

  it('gives the second side no experience at the end of a round', () => {
    const round = (s: GameState) => applyAction(applyAction(s, { type: 'endTurn' }), { type: 'endTurn' });
    expect(round(duel('control')).heroes.blackDragon.xp ?? 0).toBe(0);
    expect(round(duel('crystals')).heroes.blackDragon.xp).toBeGreaterThan(0);
  });

  it('leaves the crystals as they were: the death of the second side does not end the game', () => {
    expect(afterDeaths(duel('crystals'), ['blackDragon']).phase).not.toBe('over');
  });
});
