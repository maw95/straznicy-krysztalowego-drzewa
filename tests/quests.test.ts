import { describe, expect, it } from 'vitest';
import type { Hut } from '../src/engine/economy';
import { activeHero, applyAction, createGame, fightAt } from '../src/engine/game';
import { botWantsHut } from '../src/engine/kingdom';
import { courierDeadline, huntFell, QUESTS, questBlock, questKind, questPlaces } from '../src/engine/quests';
import type { GameState, SetupOptions } from '../src/engine/types';
import { setup } from './helpers/engine';

const rules = { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true } as const;
const economy = (over: Partial<SetupOptions> = {}): GameState => createGame(setup({ mapSize: 'long', seed: 3, ...over }, rules));
const huts = (s: GameState) => Object.keys(s.kingdom!.huts!);
/** Puts the quest into the first hut and the active hero in it. */
const at = (s: GameState, quest: Partial<Hut>) => {
  const hex = huts(s)[0];
  s.kingdom!.huts![hex] = { want: {}, reward: { gold: 3 }, done: false, ...quest };
  s.heroes[activeHero(s)!.id].pos = hex;
  s.movePoints = 3;
  return hex;
};
const hut = (s: GameState, hex: string) => s.kingdom!.huts![hex];

describe('level 4: the quests of the huts', () => {
  it('deals the kinds about equally', () => {
    const count: Record<string, number> = {};
    let all = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const s = economy({ seed });
      for (const h of Object.values(s.kingdom!.huts!)) {
        count[questKind(h)] = (count[questKind(h)] ?? 0) + 1;
        all++;
      }
    }
    for (const kind of QUESTS.kinds) expect(count[kind] / all, kind).toBeGreaterThan(0.12);
    for (const kind of QUESTS.kinds) expect(count[kind] / all, kind).toBeLessThan(0.28);
  });

  it('pays for a hunt only the side that beat its prey', () => {
    let s = economy();
    const hex = at(s, { kind: 'hunt', prey: 'enc1', target: '0,0' });
    expect(questBlock(s, activeHero(s)!, hex)).toBe('Strażnicy jeszcze stoją.');
    huntFell(s, 'enc1', 'horde');
    expect(() => applyAction(s, { type: 'hutDeliver' })).toThrow(/szybszy/);
    huntFell(s, 'enc1', 'dawn');
    const gold = s.kingdom!.gold.dawn;
    s = applyAction(s, { type: 'hutDeliver' });
    expect(s.kingdom!.gold.dawn).toBe(gold + 3);
    expect(hut(s, hex).done).toBe(true);
  });

  it('pays a courier who arrives in time', () => {
    const s0 = economy();
    const [from, to] = huts(s0);
    at(s0, { kind: 'courier', target: to });
    const s = applyAction(s0, { type: 'hutDeliver' });
    const hero = activeHero(s)!;
    expect(hut(s, from).parcel).toEqual({ heroId: hero.id, until: courierDeadline(s, from, to) });
    expect(questPlaces(s, hero)).toContain(to);
    expect(() => applyAction(s, { type: 'hutDeliver' })).toThrow(/w drodze/);
    // Too late: the parcel is worth nothing, and the hut hands out another one.
    s.round = hut(s, from).parcel!.until + 1;
    expect(questPlaces(s, hero)).not.toContain(to);
    expect(questBlock(s, hero, from)).toBeNull();
  });

  it('asks a trial for the hero level', () => {
    let s = economy();
    const hex = at(s, { kind: 'trial', level: 3 });
    expect(() => applyAction(s, { type: 'hutDeliver' })).toThrow(/poziomie 3/);
    s.heroes[activeHero(s)!.id].level = 3;
    s = applyAction(s, { type: 'hutDeliver' });
    expect(hut(s, hex).done).toBe(true);
  });

  it('takes a support of the team for a levy, and a bot gives only a spare one', () => {
    let s = economy();
    const hex = at(s, { kind: 'levy', reward: { artifact: true } });
    const hero = activeHero(s)!;
    const team = s.factions[hero.faction].supportsAlive;
    expect(botWantsHut(s, hero, hex)).toBe(team.length > 2);
    expect(() => applyAction(s, { type: 'hutDeliver' })).toThrow(/pomocnika/);
    const [first] = team;
    s = applyAction(s, { type: 'hutDeliver', unitId: first });
    expect(s.factions[hero.faction].supportsAlive).not.toContain(first);
    expect(s.factions[hero.faction].supportsDead).not.toContain(first);
    expect(hut(s, hex).done).toBe(true);
  });

  it('has a fight preview that leaves the hunts alone', () => {
    const s = economy();
    const before = JSON.stringify(s.kingdom!.huts);
    for (const c of Object.values(s.crystals)) fightAt(s, c.at);
    expect(JSON.stringify(s.kingdom!.huts)).toBe(before);
  });
});
