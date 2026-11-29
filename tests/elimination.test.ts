import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/game';
import { isOut } from '../src/ui/Elimination';
import { pvpSeats, setup } from './helpers/engine';

describe('a player out of the game for good', () => {
  const duo = () => createGame(setup({ mode: 'pvp', seats: pvpSeats('goldDragon', 'blackDragon') }));
  const team = () => createGame(setup({ mode: 'pvp', mapSize: 'medium', seats: pvpSeats('goldDragon', 'blackDragon', 'silverWolf', 'werewolfLord') }));

  it('is nobody while their hero lives', () => {
    const s = duo();
    expect(isOut(s, 'p1')).toBe(false);
    expect(isOut(s, 'p2')).toBe(false);
  });

  it('is the player whose faction has no living hero (nobody can drink the elixir)', () => {
    const s = duo();
    s.heroes.blackDragon.alive = false;
    expect(isOut(s, 'p2')).toBe(true);
    expect(isOut(s, 'p1')).toBe(false);
  });

  it('is not yet a player whose ally lives and may bring the hero back, until that return is used up', () => {
    const s = team();
    s.heroes.goldDragon.alive = false;
    expect(isOut(s, 'p1')).toBe(false);
    s.heroes.goldDragon.revived = true;
    expect(isOut(s, 'p1')).toBe(true);
  });

  it('is not a player who has been given a reserve hero', () => {
    const s = duo();
    s.heroes.silverWolf = { ...s.heroes.goldDragon, id: 'silverWolf' };
    s.heroes.goldDragon.alive = false;
    s.heroes.goldDragon.formerPlayerId = 'p1';
    s.heroes.goldDragon.playerId = null;
    expect(isOut(s, 'p1')).toBe(false);
    s.heroes.silverWolf.alive = false;
    expect(isOut(s, 'p1')).toBe(true);
  });
});
