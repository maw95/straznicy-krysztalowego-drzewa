// The reminder in the bottom bar: what it says can still be done must really be possible, and it goes quiet when nothing is left.

import { describe, expect, it } from 'vitest';
import { activeHero, applyAction, createGame } from '../src/engine/game';
import { buildingsFor, recruitsOf, settlementsOf } from '../src/engine/kingdom';
import type { Action, GameState } from '../src/engine/types';
import { turnLeft } from '../src/ui/TurnLeft';
import { setup } from './helpers/engine';

const game = (gold: number): GameState => {
  const s = createGame(setup({ mapSize: 'medium', seed: 3 }, { ruleset: 'digital', heroGrowth: true, kingdom: true }));
  s.kingdom!.gold[activeHero(s)!.faction] = gold;
  return s;
};
const works = (s: GameState, a: Action) => {
  try {
    applyAction(s, a);
    return true;
  } catch {
    return false;
  }
};

describe('what is left this turn', () => {
  it('names the hero while it can move', () => {
    const s = game(0);
    expect(turnLeft(s)!.heroes).toEqual([{ id: activeHero(s)!.id, moves: s.movePoints }]);
    s.movePoints = 0;
    expect(turnLeft(s)!.heroes).toEqual([]);
  });

  it('agrees with the rules about building and recruiting, poor or rich, with and without barracks', () => {
    for (const gold of [0, 2, 5, 60])
      for (const barracks of [0, 1, 2]) {
        const s = game(gold);
        const f = activeHero(s)!.faction;
        for (const t of settlementsOf(s, f)) t.buildings.barracks = barracks;
        const left = turnLeft(s)!;
        for (const t of settlementsOf(s, f)) {
          expect(left.build.includes(t.name)).toBe(buildingsFor(s, f).some((building) => works(s, { type: 'kingdomBuild', settlementId: t.id, building })));
          expect(left.recruit.includes(t.name)).toBe(recruitsOf(s, f).some((r) => works(s, { type: 'kingdomRecruit', settlementId: t.id, unitId: r.id })));
        }
      }
  });

  it('has nothing left with no moves and no gold, and says nothing outside the map', () => {
    const s = game(0);
    s.movePoints = 0;
    expect(turnLeft(s)).toEqual({ heroes: [], build: [], recruit: [] });
    expect(turnLeft({ ...s, phase: 'over' })).toBeNull();
  });
});
