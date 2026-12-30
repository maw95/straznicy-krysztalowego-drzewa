import { describe, expect, it } from 'vitest';
import { botInstead, studyGame } from '../scripts/gry/analiza';
import { chooseAction } from '../src/engine/ai';
import { applyAction, createGame, currentActor } from '../src/engine/game';
import type { Action } from '../src/engine/types';
import { PLAN, plannedSetup } from '../src/ui/planGames';

/** A game of the plan played to its end by the bot, `other` moves of the person's swapped for passing. */
function played(id: string, seed: number, other = 0) {
  const setup = plannedSetup(id, seed)!;
  let s = createGame(setup);
  const actions: Action[] = [];
  let left = other;
  while (s.phase !== 'over') {
    let a = chooseAction(s)!;
    if (left && currentActor(s).kind === 'human' && s.phase === 'adventure' && a.type === 'moveHero') {
      a = { type: 'endTurn' };
      left--;
    }
    s = applyAction(s, a);
    actions.push(a);
  }
  return { game: { name: id, source: 'local' as const, setup, actions, result: { winner: s.winner ?? 'none', reason: s.endReason ?? '', round: s.round } }, state: s };
}

describe('the study of played games (make gry)', () => {
  it('has a plan whose games all start with a person against the computer', () => {
    expect(new Set(PLAN.map((p) => p.id)).size).toBe(PLAN.length);
    for (const p of PLAN) {
      const s = createGame(plannedSetup(p.id, 7)!);
      expect(s.players.map((x) => x.controller).sort(), p.id).toEqual(['bot', 'human']);
      expect(chooseAction(s), p.id).not.toBeNull();
    }
    expect(plannedSetup('nie ma', 1)).toBeNull();
  });

  it('finds no difference between the bot and itself, and finds the moves a person made otherwise', () => {
    const { game, state } = played('2', 11);
    const same = studyGame(game, 2)!;
    expect(same).toMatchObject({ faithful: true, won: state.winner === same.side, rounds: state.round });
    expect(same.same).toBe(same.decisions);
    expect(same.fights.length).toBeGreaterThan(0);

    const other = studyGame(played('2', 11, 2).game, 2)!;
    expect(other.differences.slice(0, 2)).toMatchObject([{ person: { type: 'endTurn' }, bot: { type: 'moveHero' } }, { person: { type: 'endTurn' }, bot: { type: 'moveHero' } }]);
  });

  it('says so when a game was played by other rules', () => {
    const { game } = played('4', 5);
    expect(studyGame({ ...game, result: { ...game.result, round: game.result.round + 1 } }, 1)!.faithful).toBe(false);
  });

  it('lets the bot play the whole game in the place of the person', () => {
    const setup = plannedSetup('4', 5)!;
    const b = botInstead(setup, setup.seats.find((s) => s.controller === 'human')!.faction, 3);
    expect(b.games).toBe(3);
    expect(b.growth[0]).toMatchObject({ round: 1, n: 3 });
    expect(b.moves.moveHero).toBeGreaterThan(0);
  });
});
