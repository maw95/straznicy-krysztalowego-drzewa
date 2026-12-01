// Level 5 "Królestwo": the second hero. A commander is hired in a tavern, moves and fights as a hero of its player, and can be bought back when it falls.

import { describe, expect, it } from 'vitest';
import { activeHero, applyAction, createGame, computeTurnOrder, switchTargets } from '../src/engine/game';
import { buildingsOf, settlementAt } from '../src/engine/kingdom';
import { COMMANDERS, commanderOf, freeCommanders, mayRansom, ransomPrice, REALM } from '../src/engine/realm';
import { ARTIFACTS } from '../src/engine/sites';
import { manaOf, maxMana, regenMana } from '../src/engine/magic';
import { tileCost } from '../src/engine/map';
import { chooseAction } from '../src/engine/ai';
import type { GameState } from '../src/engine/types';
import { playOut, pvpSeats, setup } from './helpers/engine';

const rules = { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true, realm: true } as const;
const game = (): GameState => {
  const s = createGame(setup({ mode: 'pvp', mapSize: 'medium', seed: 3, seats: pvpSeats('goldDragon', 'werewolfLord') }, rules));
  s.kingdom!.gold.dawn = 40;
  home(s).buildings.tavern = 1;
  return s;
};
const home = (s: GameState) => settlementAt(s, Object.values(s.tiles).find((t) => t.home === 'dawn')!.key)!;
/** Ends the active hero's turn; a skill or a treasure waiting for a choice is picked the way a bot would. */
const pass = (s: GameState): GameState => {
  const h = activeHero(s)!;
  return applyAction(s, h.offer || h.treasurePick || s.kingdom?.chest ? chooseAction(s)! : { type: 'endTurn' });
};
/** Plays on until `id` leads: its player switches to it when it shares the turn with the active hero (a main hero and its commander). */
const toHero = (s: GameState, id: string): GameState => {
  while (activeHero(s)!.id !== id) s = switchTargets(s).some((h) => h.id === id) ? applyAction(s, { type: 'switchHero', heroId: id }) : pass(s);
  return s;
};
const endRound = (s: GameState): GameState => {
  const round = s.round;
  while (s.phase !== 'over' && s.round === round) s = pass(s);
  return s;
};

describe('level 5: the tavern and the commander', () => {
  it('has a tavern only in level 5', () => {
    expect(buildingsOf(game())).toContain('tavern');
    const l4 = createGame(setup({ mapSize: 'medium', seed: 3 }, { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true }));
    expect(buildingsOf(l4)).not.toContain('tavern');
    expect(() => applyAction(l4, { type: 'kingdomHire', settlementId: home(l4).id, unitId: COMMANDERS.dawn.warrior })).toThrow(/Królestwo/);
  });

  it('hires one commander per player for gold: a second hero on the map, moving from the next round', () => {
    let s = game();
    expect(freeCommanders(s, 'dawn')).toHaveLength(3);
    s = applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: COMMANDERS.dawn.archer });
    const c = commanderOf(s, 'p1')!;
    expect(c.id).toBe('dawnHuntress');
    expect(c.secondary).toBe(true);
    expect(c.pos).toBe(home(s).at);
    expect(s.kingdom!.gold.dawn).toBe(40 - REALM.hireGold);
    expect(freeCommanders(s, 'dawn')).not.toContain('dawnHuntress');
    expect(() => applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: COMMANDERS.dawn.sage })).toThrow(/jednego/);
    expect(s.turnOrder).not.toContain(c.id);
    s = endRound(s);
    expect(s.turnOrder).toContain('dawnHuntress');
    expect(computeTurnOrder(s).filter((id) => s.heroes[id].playerId === 'p1')).toHaveLength(2);
    // It plays right after its main hero, and its player may switch to it.
    s = toHero(s, 'dawnHuntress');
    expect(activeHero(s)!.playerId).toBe('p1');
  });

  it('needs a tavern and the gold', () => {
    const s = game();
    home(s).buildings.tavern = 0;
    expect(() => applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: COMMANDERS.dawn.warrior })).toThrow(/karczmy/);
    home(s).buildings.tavern = 1;
    s.kingdom!.gold.dawn = 1;
    expect(() => applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: COMMANDERS.dawn.warrior })).toThrow(/Za mało złota/);
  });
});

describe('level 5: one turn for the main hero and the commander', () => {
  /** The round after hiring, with the main hero to move. */
  const ready = (): GameState => {
    let s = game();
    s = applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: COMMANDERS.dawn.warrior });
    return toHero(endRound(s), 'goldDragon');
  };

  it('puts the commander right after its main hero, before the enemy', () => {
    const s = ready();
    const order = s.turnOrder;
    expect(order.indexOf('dawnKnight')).toBe(order.indexOf('goldDragon') + 1);
    expect(switchTargets(s).map((h) => h.id)).toEqual(['dawnKnight']);
  });

  it('switches back and forth, each hero keeping its unspent move points', () => {
    let s = ready();
    s.movePoints = 2;
    s = applyAction(s, { type: 'switchHero', heroId: 'dawnKnight' });
    expect(activeHero(s)!.id).toBe('dawnKnight');
    const fresh = s.movePoints;
    expect(fresh).toBeGreaterThan(0);
    s.movePoints = fresh - 1;
    s = applyAction(s, { type: 'switchHero', heroId: 'goldDragon' });
    expect(activeHero(s)!.id).toBe('goldDragon');
    expect(s.movePoints).toBe(2);
    s = applyAction(s, { type: 'switchHero', heroId: 'dawnKnight' });
    expect(s.movePoints).toBe(fresh - 1);
  });

  it('ends the turn of both heroes at once', () => {
    let s = ready();
    s = applyAction(s, { type: 'endTurn' });
    expect(activeHero(s)!.faction).toBe('horde');
    expect(s.heroes.goldDragon.turnMoves).toBeUndefined();
  });

  it('switches only to a hero of the same player that shares the turn', () => {
    const s = ready();
    expect(() => applyAction(s, { type: 'switchHero', heroId: 'werewolfLord' })).toThrow(/nie można/);
  });
});

describe('level 5: a fallen commander', () => {
  /** A commander that has just fallen in a battle with the Horde's hero (the engine's own aftermath: the battle is set up and its units killed by hand). */
  const fallen = (): GameState => {
    let s = game();
    s = applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: COMMANDERS.dawn.warrior });
    s = endRound(s);
    s = toHero(s, 'dawnKnight');
    const c = s.heroes.dawnKnight;
    c.gear = { [ARTIFACTS[0].slot]: ARTIFACTS[0].id };
    const foe = s.heroes.werewolfLord;
    const spot = Object.keys(s.tiles).find((k) => !s.tiles[k].home && !s.tiles[k].crystalId && !s.tiles[k].place && tileCost(s.tiles[k]) !== null)!;
    foe.pos = spot;
    s.tiles[spot].revealed = true;
    const from = Object.keys(s.tiles).find((k) => {
      const [q1, r1] = k.split(',').map(Number);
      const [q2, r2] = spot.split(',').map(Number);
      return k !== spot && Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(q1 + r1 - q2 - r2)) === 1 && !s.tiles[k].crystalId && !s.tiles[k].home;
    })!;
    c.pos = from;
    s.tiles[from].revealed = true;
    s.movePoints = 9;
    s = applyAction(s, { type: 'moveHero', to: spot });
    expect(s.phase).toBe('battle');
    for (const u of Object.values(s.battle!.units)) if (u.side === 'dawn') u.hp = 1;
    for (let i = 0; i < 3000 && s.phase === 'battle'; i++) {
      const b = s.battle!;
      if (b.stage === 'fight') for (const u of Object.values(b.units)) if (u.side === 'dawn' && u.alive) u.hp = 1;
      s = applyAction(s, (awaitBot(s)));
    }
    return s;
  };

  it('keeps its level, loses its artifacts to the winner and can be bought back a round later', () => {
    let s = fallen();
    const c = s.heroes.dawnKnight;
    expect(c.alive).toBe(false);
    expect(c.fallen).toBeLessThanOrEqual(s.round);
    expect(c.gear).toEqual({});
    // The winner took the artifact.
    const foe = s.heroes.werewolfLord;
    expect([...Object.values(foe.gear ?? {}), ...(foe.pack ?? [])]).toContain(ARTIFACTS[0].id);
    expect(s.phase).not.toBe('over');
    s = endRound(s);
    expect(mayRansom(s, s.heroes.dawnKnight)).toBe(true);
    while (activeHero(s)!.faction !== 'dawn') s = pass(s);
    const gold = s.kingdom!.gold.dawn;
    s = applyAction(s, { type: 'kingdomRansom', settlementId: home(s).id, heroId: 'dawnKnight' });
    expect(s.heroes.dawnKnight.alive).toBe(true);
    expect(s.kingdom!.gold.dawn).toBe(gold - ransomPrice(c));
    expect(s.heroes.dawnKnight.pos).toBe(home(s).at);
  });

  it('a side whose heroes have all fallen stays in while it holds a settlement, and buys them back in the turn of its main hero', () => {
    let s = fallen();
    const main = s.heroes.goldDragon;
    main.alive = false;
    main.fallen = s.round;
    s = endRound(s);
    expect(s.phase).not.toBe('over');
    expect(s.turnOrder).toContain('goldDragon');
    while (activeHero(s)!.faction !== 'dawn') s = pass(s);
    expect(activeHero(s)!.id).toBe('goldDragon');
    // In that turn the player may only buy a hero back, hire or build.
    expect(() => applyAction(s, { type: 'moveHero', to: Object.keys(s.tiles)[0] })).toThrow(/poległ/);
    expect(mayRansom(s, s.heroes.goldDragon)).toBe(true);
    expect(ransomPrice(s.heroes.goldDragon)).toBeGreaterThan(ransomPrice(s.heroes.dawnKnight));
    s.kingdom!.gold.dawn = 60;
    s = applyAction(s, { type: 'kingdomRansom', settlementId: home(s).id, heroId: 'goldDragon' });
    expect(s.heroes.goldDragon.alive).toBe(true);
    expect(s.heroes.goldDragon.pos).toBe(home(s).at);
    expect(s.movePoints).toBe(0);
    expect(s.kingdom!.gold.dawn).toBe(60 - ransomPrice(s.heroes.goldDragon));
    s = applyAction(s, { type: 'kingdomRansom', settlementId: home(s).id, heroId: 'dawnKnight' });
    expect(s.heroes.dawnKnight.alive).toBe(true);
  });

  it('a side without living heroes and without a settlement loses', () => {
    let s = fallen();
    s.heroes.goldDragon.alive = false;
    for (const x of Object.values(s.kingdom!.settlements)) if (x.owner === 'dawn') x.owner = 'horde';
    s = pass(s);
    expect(s.phase).toBe('over');
    expect(s.winner).toBe('horde');
  });
});

describe('level 5: bots', () => {
  it('build a tavern, hire a commander and play whole games to the end', () => {
    let hired = 0;
    for (const seed of [2, 5, 8]) {
      const s = playOut(createGame(setup({ mode: 'pvp', mapSize: 'long', seed, seats: pvpSeats('goldDragon', 'werewolfLord') }, rules)));
      expect(s.phase).toBe('over');
      hired += Object.values(s.heroes).filter((h) => h.secondary).length;
    }
    expect(hired).toBeGreaterThan(0);
  });
});

function awaitBot(s: GameState) {
  return chooseAction(s)!;
}

describe('level 5: a night in a settlement', () => {
  it('a hero that ends the turn in an own settlement gets all its mana back, elsewhere it does not', () => {
    const s = game();
    const h = activeHero(s)!;
    h.pos = home(s).at;
    h.mana = 0;
    const rested = applyAction(s, { type: 'endTurn' });
    expect(manaOf(rested.heroes[h.id])).toBe(maxMana(rested.heroes[h.id]));
    const away = game();
    const g = activeHero(away)!;
    g.pos = Object.keys(away.tiles).find((k) => !away.tiles[k].home && tileCost(away.tiles[k]) !== null && !Object.values(away.kingdom!.settlements).some((x) => x.at === k))!;
    g.mana = 0;
    expect(applyAction(away, { type: 'endTurn' }).heroes[g.id].mana).toBe(0);
  });

  it('a Krąg Gaju (Imperium) fills the mana to twice the maximum, and the round does not take the overflow away', () => {
    const s = createGame(setup({ mode: 'pvp', mapSize: 'medium', seed: 3, seats: pvpSeats('goldDragon', 'werewolfLord') }, { ...rules, empire: true }));
    const h = activeHero(s)!;
    home(s).buildings.grove = 1;
    h.pos = home(s).at;
    h.mana = 1;
    const next = applyAction(s, { type: 'endTurn' });
    const full = 2 * maxMana(next.heroes[h.id]);
    expect(next.heroes[h.id].mana).toBe(full);
    regenMana(next);
    expect(next.heroes[h.id].mana).toBe(full);
  });
});
