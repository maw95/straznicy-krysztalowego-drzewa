// The difficulty of a fight on the map, in four words (backlog 15.15).
import { describe, expect, it } from 'vitest';
import { fightDifficulty, FIGHT_JUDGE, judgeFight, outcomeOf, settledFight, type Outcome } from '../src/engine/difficulty';
import { legalHeroMoves } from '../src/engine/game';
import { createGame } from '../src/engine/game';
import { makeBattleUnit } from '../src/engine/battle';
import { withRuleset } from '../src/engine/presets';
import type { BattleState } from '../src/engine/types';
import { playUntil, setup } from './helpers/engine';

/** A finished fight: the Przymierze attacked with its hero and a support; the Życie left as a share of the maximum. */
function finished(winner: BattleState['winner'], hero: number, support: number, theirs: number): BattleState {
  const a = makeBattleUnit('goldDragon', 'dawn');
  const s = makeBattleUnit('pegasus', 'dawn');
  const d = makeBattleUnit('werewolfLord', 'horde');
  for (const [u, left] of [[a, hero], [s, support], [d, theirs]] as const) {
    u.hp = Math.round(u.maxHp * left);
    u.alive = u.hp > 0;
  }
  return { attacker: 'dawn', attackerHero: 'goldDragon', defender: 'horde', winner, units: { a, s, d } } as unknown as BattleState;
}

describe('judgeFight', () => {
  const clean = outcomeOf(finished('dawn', 0.9, 0.8, 0));
  const costly = outcomeOf(finished('dawn', 0.2, 0, 0));
  const lost = outcomeOf(finished('horde', 0, 0, 0.8));
  const six = (o: ReturnType<typeof outcomeOf>) => Array<ReturnType<typeof outcomeOf>>(6).fill(o);

  it('easy: every try is won with most of the life left', () => {
    expect(judgeFight(clean, six(clean))).toBe('easy');
  });

  it('even: won, but dearly, or lost now and then to a mistake', () => {
    expect(judgeFight(costly, six(costly))).toBe('even');
    expect(judgeFight(clean, [...six(clean).slice(1), lost])).toBe('even');
  });

  it('a fight that costs the hero is not won, even when the side wins it', () => {
    const pyrrhic = outcomeOf(finished('dawn', 0, 0.9, 0));
    expect(pyrrhic.won).toBe(false);
    expect(judgeFight(pyrrhic, six(pyrrhic))).toBe('dangerous');
  });

  it('dangerous, not impossible: the side wins some of the tries, but its hero falls in each', () => {
    const pyrrhic = outcomeOf(finished('dawn', 0, 0.9, 0));
    expect(judgeFight(outcomeOf(finished('horde', 0, 0, 0.6)), [...six(lost).slice(1), pyrrhic])).toBe('dangerous');
  });

  it('dangerous: mostly lost, or lost narrowly; impossible: never won and far from it', () => {
    expect(judgeFight(clean, [...six(lost).slice(3), ...six(clean).slice(3)])).toBe('dangerous');
    expect(judgeFight(outcomeOf(finished('horde', 0, 0, 0.2)), six(lost))).toBe('dangerous');
    expect(judgeFight(lost, six(lost))).toBe('impossible');
  });
});

describe('settledFight', () => {
  const tries: Outcome[] = [
    { won: true, sideWon: true, kept: 0.9, heroKept: 0.9, theirs: 0 },
    { won: true, sideWon: true, kept: 0.1, heroKept: 0.1, theirs: 0 },
    { won: false, sideWon: false, kept: 0, heroKept: 0, theirs: 0.2 },
    { won: false, sideWon: false, kept: 0, heroKept: 0, theirs: 0.5 },
    { won: false, sideWon: true, kept: 0.5, heroKept: 0, theirs: 0 },
  ];
  const n = FIGHT_JUDGE.careless;

  it('stopping early gives the level that playing every try would give', () => {
    for (const careful of tries) {
      for (let code = 0; code < tries.length ** n; code++) {
        const all = Array.from({ length: n }, (_, i) => tries[Math.floor(code / tries.length ** i) % tries.length]);
        let level: string | null = null;
        for (let played = 0; played < n && !level; played++) level = settledFight(careful, all.slice(0, played), n - played);
        expect(level ?? judgeFight(careful, all)).toBe(judgeFight(careful, all));
      }
    }
  });

  it('knows a narrow defeat at once and a lost cause for a won fight after three failures', () => {
    expect(settledFight(tries[2], [], n)).toBe('dangerous');
    expect(settledFight(tries[0], [tries[3], tries[3], tries[3]], n - 3)).toBe('dangerous');
    expect(settledFight(tries[0], [tries[0], tries[0], tries[0], tries[0], tries[0]], 1)).toBeNull();
  });
});

describe('fightDifficulty', () => {
  it('judges a fight on a copy and leaves the game as it was', () => {
    const start = createGame(withRuleset(setup({ mapSize: 'long', seed: 2 }), true, 'crystals', 'triangle', undefined, true));
    const s = playUntil(start, (x) => x.phase === 'adventure' && legalHeroMoves(x).some((m) => m.kind === 'attackGuardian' || m.kind === 'attackHero'), 4000);
    const move = legalHeroMoves(s).find((m) => m.kind === 'attackGuardian' || m.kind === 'attackHero')!;
    const before = JSON.stringify(s);
    expect(['easy', 'even', 'dangerous', 'impossible']).toContain(fightDifficulty(s, move.to));
    expect(JSON.stringify(s)).toBe(before);
  });

  it('is null where there is nothing to fight', () => {
    const s = createGame(setup());
    expect(fightDifficulty(s, Object.keys(s.tiles)[0])).toBeNull();
  });
});

describe('fightDifficulty without helpers', () => {
  it('a hero with no helpers left is judged no easier than with them', () => {
    const order = ['easy', 'even', 'dangerous', 'impossible'];
    const start = createGame(withRuleset(setup({ mapSize: 'long', seed: 2 }), true, 'crystals', 'triangle', undefined, true));
    const s = playUntil(start, (x) => x.phase === 'adventure' && legalHeroMoves(x).some((m) => m.kind === 'attackGuardian'), 4000);
    const move = legalHeroMoves(s).find((m) => m.kind === 'attackGuardian')!;
    const full = fightDifficulty(s, move.to)!;
    const alone = structuredClone(s);
    for (const f of Object.values(alone.factions)) f.supportsAlive = [];
    const lone = fightDifficulty(alone, move.to);
    expect(lone).not.toBeNull();
    expect(order.indexOf(lone!)).toBeGreaterThanOrEqual(order.indexOf(full));
  });
});
