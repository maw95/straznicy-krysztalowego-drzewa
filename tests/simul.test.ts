// Simultaneous turns (backlog 109, stages 1-2): the contact between sides, the groups of a round, and the branches that play a round at once and
// are merged back into the real game (src/engine/simul.ts, docs/technika/TURY_JEDNOCZESNE.md).
import { describe, expect, it } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { FACTION_HEROES } from '../src/engine/data';
import { FACTION_MECHANICS } from '../src/engine/empire';
import { applyActionInPlace, createGame, currentActor } from '../src/engine/game';
import { copyState } from '../src/engine/copy';
import { distance, parseKey } from '../src/engine/hex';
import { tileCost } from '../src/engine/map';
import { findContacts, heroBudget, mergedGroups, mergeRoundChecked, replayLog, roundReady, sideZone, simAtRoundStart, simEligible, splitRound, startSimRound, type LoggedAction } from '../src/engine/simul';
import { ALL_TEAM_IDS, sideName } from '../src/engine/teams';
import { DEFAULT_RULES, type Action, type GameState, type RulesConfig, type SetupOptions } from '../src/engine/types';
import type { FactionId } from '../src/engine/data';

type Level = 'plain' | 'mid' | 'full';
const RULES: Record<Level, Partial<RulesConfig>> = {
  plain: {},
  mid: { heroGrowth: true, kingdom: true },
  full: { heroGrowth: true, kingdom: true, economy: true, realm: true, empire: true },
};

/** A table of people on every side (so that the mode may run), one seat per race, on the map of the given size and shape. */
const table = (races: readonly FactionId[], level: Level, over: Partial<SetupOptions> = {}, rules: Partial<RulesConfig> = {}): SetupOptions => ({
  mode: 'pvp',
  mapSize: 'giant',
  mapShape: 'rectangle',
  battleMode: 'arena',
  seed: 3,
  seats: races.map((race, i) => ({ name: race, faction: ALL_TEAM_IDS[i], race, controller: 'human' as const, heroId: (FACTION_HEROES as Record<string, string[]>)[race][0] })),
  ...over,
  rules: { ...DEFAULT_RULES, ruleset: 'digital', objective: 'control', ...RULES[level], simTurns: true, ...rules },
});

const passable = (s: GameState) => Object.values(s.tiles).filter((t) => tileCost(t) !== null && !t.crystalId && !t.place);
const dist = (a: string, b: string) => distance(parseKey(a), parseKey(b));

describe('when the mode runs', () => {
  it('needs the rule, a digital skirmish and people on two sides', () => {
    const s = createGame(table(['dawn', 'horde'], 'plain'));
    expect(s.sim?.groups).toEqual([['dawn'], ['horde']]);
    expect(simEligible(s)).toBe(true);
    expect(createGame(table(['dawn', 'horde'], 'plain', {}, { simTurns: false })).sim).toBeUndefined();
    const oneHuman = table(['dawn', 'horde'], 'plain');
    oneHuman.seats[1].controller = 'bot';
    expect(createGame(oneHuman).sim).toBeUndefined();
    expect(createGame(table(['dawn', 'horde'], 'plain', {}, { ruleset: undefined })).sim).toBeUndefined();
  });

  it('two sides in contact from the start play one after another: no mode at all', () => {
    const s = createGame(table(['dawn', 'horde'], 'plain', { mapSize: 'short' }));
    expect(s.sim).toBeUndefined();
    expect(s.log.some((l) => l.text === 'Koniec tur jednoczesnych.')).toBe(true);
  });
});

describe('contact', () => {
  it('sides too far apart to meet in a round are not in contact; an enemy next to a hero is', () => {
    const s = createGame(table(['dawn', 'horde'], 'plain'));
    expect(findContacts(s)).toEqual([]);
    const [a, b] = [s.heroes[s.turnOrder[0]], s.heroes[s.turnOrder[1]]];
    const budget = heroBudget(s, b);
    // The farthest hex the far hero could stand on while out of any reach: both reaches are balls of `budget` hexes (plus the bases' own).
    const far = passable(s).find((t) => dist(t.key, a.pos) === 2 * budget + 2);
    expect(far).toBeDefined();
    b.pos = far!.key;
    expect(findContacts(s)).toEqual([]);
    b.pos = passable(s).find((t) => dist(t.key, a.pos) === 1)!.key;
    expect(findContacts(s)).toEqual([['dawn', 'horde']]);
  });

  it('a side with a settlement or a mine in the reach of the other is in contact, even with its heroes far away', () => {
    const s = createGame(table(['dawn', 'horde'], 'mid'));
    expect(findContacts(s)).toEqual([]);
    const k = s.kingdom!;
    const mine = Object.keys(k.mines)[0];
    k.mines[mine].owner = 'horde';
    const hero = s.heroes[s.turnOrder[0]];
    hero.pos = passable(s).find((t) => dist(t.key, mine) === 1)!.key;
    expect(findContacts(s)).toEqual([['dawn', 'horde']]);
  });

  it('the Brama Wydm stretches the reach by the gate (and by a tavern that could build one)', () => {
    const s = createGame(table(['dawn', 'sands'], 'full', { mapSize: 'giant' }, { realm: false }));
    expect(findContacts(s)).toEqual([]);
    const sandy = Object.values(s.kingdom!.settlements).find((x) => x.owner === 'horde')!;
    const witnesses = (withGate: boolean) => {
      const t = copyState(s);
      const own = t.kingdom!.settlements[sandy.id];
      own.buildings.sandGate = withGate ? 1 : 0;
      own.buildings.tavern = 0;
      const dawn = t.heroes[t.turnOrder.find((id) => t.heroes[id].faction === 'dawn')!];
      const out: string[] = [];
      for (const tile of passable(t)) {
        dawn.pos = tile.key;
        if (findContacts(t).length) out.push(tile.key);
      }
      return out;
    };
    const without = new Set(witnesses(false));
    const gate = witnesses(true);
    const farther = gate.filter((k) => !without.has(k));
    expect(farther.length).toBeGreaterThan(0);
    // A hex only the gate brings within reach lies farther from the settlement than the plain reach (the budget) allows.
    const most = Math.max(...Object.values(s.heroes).map((h) => heroBudget(s, h)));
    expect(Math.max(...farther.map((k) => dist(k, sandy.at)))).toBeGreaterThan(2 * most);
    expect(Math.max(...farther.map((k) => dist(k, sandy.at)))).toBeLessThanOrEqual(FACTION_MECHANICS.gateReach + 2 * most);
  });

  it('the blizzard of a frost settlement reaches farther than its side does when the side has no hero to move', () => {
    const s = createGame(table(['dawn', 'frost'], 'full', { mapSize: 'giant' }, { realm: false }));
    const frost = Object.values(s.kingdom!.settlements).find((x) => x.owner === 'horde')!;
    const radius = Math.max(...FACTION_MECHANICS.blizzardRadius);
    const zone = sideZone(s, 'horde');
    for (const t of Object.values(s.tiles)) if (dist(t.key, frost.at) <= radius) expect(zone.has(t.key), t.key).toBe(true);
    // Nobody of the Court moves this round: only the zone is left of it, and a hero within the blizzard's radius of the settlement still touches it.
    s.turnOrder = s.turnOrder.filter((id) => s.heroes[id].faction === 'dawn');
    s.turnIndex = 0;
    const dawn = s.heroes[s.turnOrder[0]];
    const budget = heroBudget(s, dawn);
    const ring = (d: number) => passable(s).filter((t) => dist(t.key, frost.at) === d);
    // A hex in the blizzard's radius beyond the hero's walk: in contact with the Court, and not with another race in its slot (which has no blizzard).
    const spots = ring(budget + radius).filter((t) => {
      dawn.pos = t.key;
      const withBlizzard = findContacts(s).length;
      s.setup.seats[1].race = 'herds';
      const without = findContacts(s).length;
      s.setup.seats[1].race = 'frost';
      return withBlizzard === 1 && without === 0;
    });
    expect(spots.length).toBeGreaterThan(0);
    // One hex farther the blizzard no longer reaches (some hex of the ring is out of every zone and reach of the Court).
    expect(ring(budget + radius + 1).some((t) => ((dawn.pos = t.key), findContacts(s).length === 0))).toBe(true);
  });

  it('a contact found ends the mode when it joins the last two groups, and the contact stays', () => {
    const s = createGame(table(['dawn', 'horde'], 'plain'));
    const [a, b] = [s.heroes[s.turnOrder[0]], s.heroes[s.turnOrder[1]]];
    b.pos = passable(s).find((t) => dist(t.key, a.pos) === 1)!.key;
    const order = [...s.turnOrder];
    startSimRound(s);
    expect(s.sim).toBeUndefined();
    expect(s.turnOrder).toEqual(order);
    const lines = s.log.filter((l) => l.text.startsWith('Koniec tur jednoczesnych'));
    expect(lines.map((l) => l.text)).toEqual([`Koniec tur jednoczesnych: ${sideName(s, 'dawn')} i ${sideName(s, 'horde')} mogą się spotkać.`, 'Koniec tur jednoczesnych.']);
    expect(lines.every((l) => !l.by && !l.privateTo)).toBe(true);
  });

  it('three sides: a pair in contact is one group, the third plays at once, and the groups list their heroes one after another', () => {
    const s = createGame(table(['dawn', 'horde', 'herds'], 'plain'));
    expect(s.sim!.groups.length).toBe(3);
    const heroes = s.turnOrder.map((id) => s.heroes[id]);
    const [a, b] = [heroes.find((h) => h.faction === 'dawn')!, heroes.find((h) => h.faction === 'horde')!];
    b.pos = passable(s).find((t) => dist(t.key, a.pos) === 1)!.key;
    startSimRound(s);
    expect(s.sim!.groups).toEqual([['dawn', 'horde'], ['third']]);
    expect(s.sim!.contacts).toEqual([['dawn', 'horde']]);
    expect(s.sim!.groupStart).toEqual([0, 2]);
    expect(s.turnOrder.map((id) => s.heroes[id].faction)).toEqual(['dawn', 'horde', 'third']);
  });
});

describe('branches', () => {
  it('a branch plays its own group and stops at its end; the others keep their places', () => {
    const base = createGame(table(['dawn', 'horde', 'herds'], 'plain'));
    expect(simAtRoundStart(base)).toBe(true);
    const branches = splitRound(base);
    expect(branches.map((b) => b.sim!.branch)).toEqual([0, 1, 2]);
    expect(base.sim!.branch).toBeUndefined();
    const b = branches[1];
    expect(currentActor(b)).toMatchObject({ kind: 'human', faction: 'horde' });
    applyActionInPlace(b, { type: 'endTurn' });
    expect(b.sim!.done).toBe(true);
    expect(currentActor(b).kind).toBe('none');
    expect(b.phase).toBe('adventure');
    expect(b.round).toBe(1);
    expect(roundReady(branches)).toBe(false);
  });

  it('the merge repeats the branches: the same state as the groups playing one after another', () => {
    const base = createGame(table(['dawn', 'horde', 'herds'], 'plain'));
    const branches = splitRound(base);
    const logs: Action[][] = branches.map(() => []);
    branches.forEach((b, g) => {
      for (let i = 0; i < 6 && !b.sim!.done; i++) {
        const a = chooseAction(b)!;
        applyActionInPlace(b, a);
        logs[g].push(a);
      }
      if (!b.sim!.done) (applyActionInPlace(b, { type: 'endTurn' }), logs[g].push({ type: 'endTurn' }));
    });
    expect(roundReady(branches)).toBe(true);
    const { state, mismatches } = mergeRoundChecked(base, logs, branches);
    expect(mismatches).toEqual([]);
    expect(state.round).toBe(2);
    // The one-after-another game: the same actions on the base itself.
    const seq = copyState(base);
    for (const log of logs) for (const a of log) applyActionInPlace(seq, a);
    expect(JSON.stringify(state)).toBe(JSON.stringify(seq));
  });

  it('a mismatch is reported when a branch saw a different world than the merge', () => {
    const base = createGame(table(['dawn', 'horde'], 'plain'));
    const branches = splitRound(base);
    const logs: Action[][] = branches.map(() => []);
    for (const [g, b] of branches.entries()) {
      applyActionInPlace(b, { type: 'endTurn' });
      logs[g].push({ type: 'endTurn' });
    }
    // The horde's branch got a hero of its own that the merge will not have.
    branches[1].heroes[Object.keys(branches[1].heroes).find((id) => branches[1].heroes[id].faction === 'horde')!].xp = 99;
    const { mismatches } = mergeRoundChecked(base, logs, branches);
    expect(mismatches.length).toBe(1);
    expect(mismatches[0]).toContain('heroes differ');
  });
});

// ------------------------------------------------------------------ the fuzzing

interface Played {
  state: GameState;
  entries: LoggedAction[];
  simRounds: number;
  mismatches: string[];
  actions: number;
  /** Where in `entries` each simultaneous round ended. */
  ends: number[];
}

/** Plays a game with bots (every seat a person, the bots drive them): each simultaneous round is split, played in turns taken at random between the branches, and merged. */
function playGame(setup: SetupOptions, noise: number): Played {
  let state = createGame(setup);
  const entries: LoggedAction[] = [];
  const mismatches: string[] = [];
  const ends: number[] = [];
  let simRounds = 0;
  let actions = 0;
  let seed = noise;
  const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) | 0) >>> 8) / 16777216;
  while (state.phase !== 'over') {
    if (++actions > 20000) throw new Error('the game does not end');
    if (!simAtRoundStart(state)) {
      const a = chooseAction(state);
      if (!a) throw new Error('nobody to act');
      applyActionInPlace(state, a);
      entries.push({ action: a });
      continue;
    }
    simRounds++;
    const branches = splitRound(state);
    const logs: Action[][] = branches.map(() => []);
    while (!roundReady(branches)) {
      const first = mergedGroups(branches);
      const open = branches.map((_, g) => g).filter((g) => g < first && !branches[g].sim!.done && branches[g].phase !== 'over');
      const g = open[Math.floor(rnd() * open.length)];
      const a = chooseAction(branches[g]);
      if (!a) throw new Error('nobody to act on a branch');
      applyActionInPlace(branches[g], a);
      logs[g].push(a);
      entries.push({ action: a, branch: g });
      if (++actions > 20000) throw new Error('the game does not end');
    }
    const merged = mergeRoundChecked(state, logs.slice(0, mergedGroups(branches)), branches);
    mismatches.push(...merged.mismatches);
    state = merged.state;
    ends.push(entries.length);
  }
  return { state, entries, simRounds, mismatches, actions, ends };
}

interface Case {
  races: FactionId[];
  size: 'long' | 'huge' | 'giant';
  shape: 'rectangle' | 'triangle';
  level: Level;
  objective: RulesConfig['objective'];
}

const CASES: Case[] = [
  { races: ['dawn', 'horde'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['dawn', 'horde'], size: 'giant', shape: 'triangle', level: 'plain', objective: 'crystals' },
  { races: ['dawn', 'horde'], size: 'huge', shape: 'rectangle', level: 'full', objective: 'conquest' },
  { races: ['dawn', 'horde'], size: 'long', shape: 'triangle', level: 'mid', objective: 'crystals' },
  { races: ['frost', 'sands'], size: 'giant', shape: 'rectangle', level: 'full', objective: 'control' },
  { races: ['sands', 'herds'], size: 'huge', shape: 'rectangle', level: 'full', objective: 'conquest' },
  { races: ['undead', 'tides'], size: 'giant', shape: 'triangle', level: 'full', objective: 'relic' },
  { races: ['clans', 'free'], size: 'giant', shape: 'rectangle', level: 'mid', objective: 'control' },
  { races: ['dawn', 'horde', 'frost'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['horde', 'sands', 'swarm'], size: 'giant', shape: 'rectangle', level: 'full', objective: 'conquest' },
  { races: ['frost', 'tides', 'free'], size: 'huge', shape: 'rectangle', level: 'full', objective: 'control' },
  { races: ['dawn', 'clans', 'sands'], size: 'giant', shape: 'rectangle', level: 'full', objective: 'relic' },
  { races: ['herds', 'undead', 'swarm'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['dawn', 'horde', 'herds', 'frost'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['sands', 'frost', 'free', 'clans'], size: 'giant', shape: 'rectangle', level: 'mid', objective: 'control' },
  { races: ['tides', 'undead', 'swarm', 'dawn'], size: 'giant', shape: 'rectangle', level: 'full', objective: 'conquest' },
  { races: ['horde', 'dawn', 'free', 'sands'], size: 'huge', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['dawn', 'swarm'], size: 'giant', shape: 'triangle', level: 'mid', objective: 'control' },
  { races: ['horde', 'clans'], size: 'huge', shape: 'triangle', level: 'full', objective: 'conquest' },
  { races: ['free', 'tides', 'dawn'], size: 'giant', shape: 'rectangle', level: 'full', objective: 'relic' },
  { races: ['dawn', 'horde', 'tides'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['swarm', 'undead', 'free', 'herds'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['clans', 'dawn', 'frost', 'tides'], size: 'giant', shape: 'rectangle', level: 'plain', objective: 'control' },
  { races: ['dawn', 'horde'], size: 'giant', shape: 'rectangle', level: 'mid', objective: 'control' },
];

describe('bots playing whole games in simultaneous rounds', () => {
  const results: Array<{ c: Case; played: Played }> = [];

  CASES.forEach((c, i) => {
    it(`${i + 1}. ${c.races.join('+')} ${c.size} ${c.shape} ${c.level} ${c.objective}: branches merge without a mismatch and the game ends`, () => {
      const setup = table(c.races, c.level, { mapSize: c.size, mapShape: c.shape, seed: 11 + i * 7 }, { objective: c.objective });
      const played = playGame(setup, 1000 + i);
      results.push({ c, played });
      expect(played.mismatches).toEqual([]);
      expect(played.state.phase).toBe('over');
      // The log of the game, played back with the actions of the branches interleaved as they came, gives the game that was played.
      if (i % 4 === 0) {
        const replay = replayLog(setup, played.entries);
        expect(replay.branches).toBeNull();
        expect(JSON.stringify(replay.state)).toBe(JSON.stringify(played.state));
      }
    });
  });

  it('the games did play in simultaneous rounds', () => {
    expect(results.length).toBe(CASES.length);
    // Where the sides stay apart the games play many rounds at once; on the richest rules the reach is long and the mode ends soon.
    expect(results.reduce((n, r) => n + r.played.simRounds, 0)).toBeGreaterThan(40);
    expect(results.filter((r) => r.played.simRounds >= 2).length).toBeGreaterThanOrEqual(8);
    console.log(`simultaneous rounds played: ${results.map((r) => r.played.simRounds).join(', ')} (total ${results.reduce((n, r) => n + r.played.simRounds, 0)})`);
  });
});

describe('replay', () => {
  it('a log with the branches\' actions in any order gives the state of the live game, in the middle of a round too', () => {
    const setup = table(['dawn', 'horde', 'herds'], 'mid', { seed: 5 });
    const live = playGame(setup, 77);
    expect(live.simRounds).toBeGreaterThan(0);
    // The same entries with every simultaneous round's branches reordered (each branch's own order kept): another interleaving, the same game.
    const reordered: LoggedAction[] = [];
    let run: LoggedAction[] = [];
    const flush = () => {
      const by = new Map<number, LoggedAction[]>();
      for (const e of run) (by.get(e.branch!) ?? by.set(e.branch!, []).get(e.branch!)!).push(e);
      reordered.push(...[...by.keys()].sort((x, y) => y - x).flatMap((g) => by.get(g)!));
      run = [];
    };
    live.entries.forEach((e, i) => {
      if (e.branch === undefined) (flush(), reordered.push(e));
      else run.push(e);
      if (live.ends.includes(i + 1)) flush();
    });
    flush();
    const replay = replayLog(setup, reordered);
    expect(replay.branches).toBeNull();
    expect(JSON.stringify(replay.state)).toBe(JSON.stringify(live.state));
    // Cut in the middle of a simultaneous round: the real state is the round's start, the branches hold what has been played.
    const cut = live.entries.findIndex((e) => e.branch === 1);
    const part = replayLog(setup, live.entries.slice(0, cut + 1));
    expect(part.branches).not.toBeNull();
    expect(part.logs[1].length).toBeGreaterThan(0);
    expect(part.state.sim?.branch).toBeUndefined();
  });
});
