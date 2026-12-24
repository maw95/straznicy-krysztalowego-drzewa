import { describe, expect, it } from 'vitest';
import { BOSS, CONTROL, SURVIVAL } from '../src/engine/data';
import { createGame } from '../src/engine/game';
import { distance, parseKey } from '../src/engine/hex';
import { tileCost, treeKey, treeOf } from '../src/engine/map';
import { artifactCarrier, controlCounts, controlRoundsToWin, objectiveOf, OBJECTIVES } from '../src/engine/objectives';
import { homeOf } from '../src/engine/map';
import { playOut, pvpSeats, setup } from './helpers/engine';

describe('objectives', () => {
  it('a game without an objective plays the crystals goal, as before', () => {
    const s = createGame(setup());
    expect(s.rules.objective).toBeUndefined();
    expect(objectiveOf(s)).toBe('crystals');
    expect(s.control).toBeUndefined();
  });

  it('the crystals objective reports the crystals at the Tree and the ritual while it runs', () => {
    const s = createGame(setup());
    expect(OBJECTIVES.crystals.progress(s)).toEqual([{ label: 'Kryształy przy Drzewie', value: `0 / ${s.crystalsNeeded}`, tone: 'dawn' }]);
    s.ritual = 2;
    expect(OBJECTIVES.crystals.progress(s).map((l) => l.label)).toContain('Rytuał przy Drzewie');
  });

  it('the crystals objective finishes the game when all crystals are delivered', () => {
    const s = createGame(setup());
    s.factions.dawn.delivered = s.crystalsNeeded;
    OBJECTIVES.crystals.checkVictory(s);
    expect(s.phase).toBe('over');
    expect(s.winner).toBe('dawn');
  });

  it('shows the Tree from the start; without the Tree the middle hex lies hidden like the rest', () => {
    const crystals = createGame(setup({}, { ruleset: 'digital' }));
    expect(crystals.tiles[treeOf(crystals)].revealed).toBe(true);
    for (const objective of ['conquest', 'relic', 'survival'] as const) {
      const s = createGame(setup({ mapSize: 'long' }, { ruleset: 'digital', objective, heroGrowth: true, kingdom: true, economy: true, realm: true, empire: true }));
      expect(s.tiles[treeOf(s)].tree).toBe(false);
      if (s.tiles[treeOf(s)].terrain !== 'water') expect(s.tiles[treeOf(s)].revealed).toBe(false);
    }
  });

  it('bots still play a crystals game to the end', () => {
    expect(playOut(createGame(setup({ seed: 3 }))).phase).toBe('over');
  });
});

describe('objective control (digital ruleset)', () => {
  const control = (over: Parameters<typeof setup>[0] = {}) => createGame(setup(over, { ruleset: 'digital', objective: 'control' }));

  it('is only played in the digital ruleset', () => {
    expect(objectiveOf(createGame(setup({}, { objective: 'control' })))).toBe('crystals');
    expect(createGame(setup({}, { objective: 'control' })).control).toBeUndefined();
    expect(objectiveOf(control())).toBe('control');
  });

  it('puts three passable, revealed points on the map: the middle one on the axis, two mirrored, none on the Tree or a base', () => {
    for (const mapSize of ['short', 'medium', 'long', 'veryLong'] as const) {
      for (let seed = 1; seed <= 6; seed++) {
        const s = control({ seed, mapSize });
        const pts = s.control!.points;
        expect(pts).toHaveLength(CONTROL.points);
        expect(new Set(pts).size).toBe(pts.length);
        for (const k of pts) {
          expect(tileCost(s.tiles[k])).not.toBeNull();
          expect(s.tiles[k].revealed).toBe(true);
          expect(k).not.toBe(treeKey());
          expect(s.tiles[k].home).toBeNull();
          expect(s.tiles[k].crystalId).toBeNull();
        }
        const [mid, a, b] = pts.map((k) => s.tiles[k]);
        if (mapSize !== 'short') expect(mid.col * 2, `${mapSize} ${seed}`).toBe(mid.row); // on the axis (a cramped short map may need the fallback)
        expect(a.row).toBe(b.row);
        expect(a.col + b.col).toBe(a.row); // mirrored
        expect(distance(parseKey(pts[0]), parseKey(pts[1]))).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('the same seed gives the same points, and the crystal map is the one the classic game has', () => {
    const a = control({ seed: 5 });
    const b = control({ seed: 5 });
    const c = createGame(setup({ seed: 5 }, { ruleset: 'digital' }));
    expect(a.control!.points).toEqual(b.control!.points);
    expect(Object.keys(a.crystals)).toEqual(Object.keys(c.crystals));
    // Only a point's own hex (a mountain or a lake there is cleared) and the Tree's hex (it is an ordinary one outside the crystals goal) may differ.
    const differs = Object.keys(a.tiles).filter((k) => a.tiles[k].terrain !== c.tiles[k].terrain);
    for (const k of differs) expect([...a.control!.points, treeKey()]).toContain(k);
  });

  it('the Tree stands only in the goal crystals; the other goals have no Tree hex and a passable middle', () => {
    const goals = ['crystals', 'control', 'survival', 'boss', 'artifact', 'conquest', 'relic'] as const;
    for (const objective of goals) {
      for (const mapShape of ['triangle', 'rectangle', 'ring'] as const) {
        const s = createGame(setup({ seed: 7, mapShape }, { ruleset: 'digital', objective, heroGrowth: true, kingdom: true, economy: true, empire: true }));
        const trees = Object.values(s.tiles).filter((t) => t.tree);
        expect(trees.length, `${objective} ${mapShape}`).toBe(objective === 'crystals' ? 1 : 0);
        expect(tileCost(s.tiles[treeOf(s)]), `${objective} ${mapShape}`).not.toBeNull();
      }
    }
  });

  it('a side holds a point by standing on it; the middle one is worth more; the leader of enough rounds in a row wins', () => {
    const s = control();
    const hero = Object.values(s.heroes).find((h) => h.faction === 'dawn')!;
    const [mid, side] = s.control!.points;
    hero.pos = side;
    expect(controlCounts(s)).toEqual({ dawn: 1, horde: 0 });
    hero.pos = mid;
    expect(controlCounts(s)).toEqual({ dawn: CONTROL.centreWeight, horde: 0 });
    const need = controlRoundsToWin(s, 'dawn');
    for (let i = 1; i < need; i++) {
      expect(OBJECTIVES.control.onRoundEnd(s)).toBe(false);
      expect(s.control!.streak).toBe(i);
    }
    expect(OBJECTIVES.control.onRoundEnd(s)).toBe(true);
    expect(s.phase).toBe('over');
    expect(s.winner).toBe('dawn');
    expect(OBJECTIVES.control.progress(s).map((l) => l.label)).toContain('Punkty kontrolne');
  });

  it('a level round breaks the streak; at the round limit the side that led longer wins, level is a draw', () => {
    const s = control();
    const hero = Object.values(s.heroes).find((h) => h.faction === 'dawn')!;
    hero.pos = s.control!.points[0];
    OBJECTIVES.control.onRoundEnd(s);
    expect(s.control!.streak).toBe(1);
    hero.pos = treeKey();
    OBJECTIVES.control.onRoundEnd(s);
    expect(s.control!.streak).toBe(0);
    expect(s.control!.lead).toBeNull();
    OBJECTIVES.control.onRoundLimit(s);
    expect(s.winner).toBe('dawn'); // led one round, the Horde none
    const t = control();
    OBJECTIVES.control.onRoundLimit(t);
    expect(t.winner).toBe(null);
  });

  it('bots play control games to the end in every mode, with a winner', () => {
    for (let seed = 1; seed <= 5; seed++) {
      for (const mapSize of ['short', 'medium', 'long'] as const) {
        const coop = playOut(control({ seed, mapSize }));
        expect(coop.phase, `coop ${seed} ${mapSize}`).toBe('over');
        expect(coop.winner).not.toBeNull();
        const pvp = playOut(createGame(setup({ seed, mapSize, mode: 'pvp', seats: pvpSeats('goldDragon', 'blackDragon') }, { ruleset: 'digital', objective: 'control' })));
        expect(pvp.phase, `pvp ${seed} ${mapSize}`).toBe('over');
      }
    }
  });
});

describe('objective survival (digital ruleset, coop)', () => {
  const survival = (over: Parameters<typeof setup>[0] = {}) => createGame(setup({ mode: 'coop', ...over }, { ruleset: 'digital', objective: 'survival' }));

  it('has no Tree tile and the guardians keep no crystals: a beaten guardian leaves nothing to carry', () => {
    const s = survival();
    const tree = s.tiles[treeKey()];
    expect(tree.terrain).not.toBe('tree');
    expect(tree.tree).toBe(false);
    expect(tileCost(tree)).not.toBeNull();
    const all = Object.values(s.crystals);
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((c) => c.decoy)).toBe(true);
    // Every goal but the crystals goal: the guardians keep nothing.
    for (const objective of ['control', 'boss', 'artifact'] as const) expect(Object.values(createGame(setup({ mode: 'coop' }, { ruleset: 'digital', objective })).crystals).filter((c) => c.id !== 'artifact' && c.id !== 'boss').every((c) => c.decoy)).toBe(true);
    expect(Object.values(createGame(setup()).crystals).some((c) => c.decoy)).toBe(false);
  });

  it('is only played in the digital ruleset, with the rounds to hold out set by the map', () => {
    expect(objectiveOf(createGame(setup({}, { objective: 'survival' })))).toBe('crystals');
    const s = survival({ mapSize: 'short' });
    expect(objectiveOf(s)).toBe('survival');
    expect(s.survival).toEqual({ rounds: SURVIVAL.rounds.short, waves: 0 });
  });

  it('the Przymierze win after the last round, while a hero lives', () => {
    const s = survival();
    s.round = s.survival!.rounds;
    expect(OBJECTIVES.survival.onRoundEnd(s)).toBe(true);
    expect(s.winner).toBe('dawn');
  });

  it('every second round brings a Horde hero while the automaton fields fewer than the Przymierze plus one', () => {
    const s = survival();
    const hordeAlive = () => Object.values(s.heroes).filter((h) => h.faction === 'horde' && h.alive).length;
    const before = hordeAlive();
    s.round = 1;
    OBJECTIVES.survival.onRoundEnd(s);
    expect(hordeAlive()).toBe(before);
    s.round = 2;
    for (const h of Object.values(s.heroes)) if (h.faction === 'horde' && h.alive && hordeAlive() > 1) h.alive = false;
    const low = hordeAlive();
    OBJECTIVES.survival.onRoundEnd(s);
    expect(hordeAlive()).toBeGreaterThan(low);
    expect(s.survival!.waves).toBe(1);
  });

  it('bots play it to the end, and the report shows the progress', () => {
    const s = playOut(survival({ seed: 4 }));
    expect(s.phase).toBe('over');
    expect(OBJECTIVES.survival.progress(createGame(setup({ mode: 'coop' }, { ruleset: 'digital', objective: 'survival' }))).map((l) => l.label)).toEqual(['Przetrwane rundy', 'Fale napastników']);
  });
});

describe('objective control: the middle point', () => {
  const control = (rules = {}, seed = 1) => createGame({ ...setup({ mode: 'pvp', mapSize: 'medium', seed }, { ruleset: 'digital', objective: 'control', heroGrowth: true, ...rules }), mapShape: 'rectangle' });

  it('teaches the hero who holds it and, with settlements, pays', () => {
    const s = control({ kingdom: true });
    const hero = Object.values(s.heroes).find((h) => h.faction === 'dawn')!;
    hero.pos = s.control!.points[0];
    const [xp, gold] = [hero.xp ?? 0, s.kingdom!.gold.dawn];
    OBJECTIVES.control.onRoundEnd(s);
    expect(hero.xp).toBe(xp + CONTROL.centreXp);
    expect(s.kingdom!.gold.dawn).toBe(gold + CONTROL.centreGold);
  });

  it('no guards stand on a point', () => {
    for (let seed = 1; seed <= 25; seed++) for (const rules of [{}, { kingdom: true }]) {
      const s = control(rules, seed);
      for (const c of Object.values(s.crystals)) expect(s.control!.points).not.toContain(c.at);
    }
  });
});

describe('objective boss (digital ruleset)', () => {
  const boss = (over: Parameters<typeof setup>[0] = {}, shape?: 'rectangle' | 'ring') => createGame({ ...setup(over, { ruleset: 'digital', objective: 'boss' }), ...(shape ? { mapShape: shape } : {}) });

  it('puts the Boss in a lair in the middle (a guardian both sides may challenge), with the Życie of the map', () => {
    for (const shape of [undefined, 'rectangle', 'ring'] as const) {
      const s = boss({ mapSize: 'medium' }, shape);
      expect(objectiveOf(s)).toBe('boss');
      const b = s.boss!;
      expect(b.hp).toBe(BOSS.hp.medium);
      expect(s.crystals.boss.guardian).toBe(b.guardian);
      expect(s.tiles[b.at].crystalId).toBe('boss');
      expect(s.tiles[b.at].revealed).toBe(true);
    }
    expect(objectiveOf(createGame(setup({}, { objective: 'boss' })))).toBe('crystals');
  });

  it('the side that strikes the last blow wins; at the round limit the Horde win', () => {
    const s = boss();
    s.boss!.slain = 'horde';
    OBJECTIVES.boss.checkVictory(s);
    expect(s.winner).toBe('horde');
    const t = boss();
    OBJECTIVES.boss.onRoundLimit(t);
    expect(t.winner).toBe('horde');
  });

  it('at the round limit nobody beating the Boss is a draw in PvP, a loss in coop', () => {
    const pvp = boss({ mode: 'pvp' });
    OBJECTIVES.boss.onRoundLimit(pvp);
    expect(pvp.phase).toBe('over');
    expect(pvp.winner).toBeNull();
    // The side that wounded the Boss more wins when nobody slew it.
    const hurt = boss({ mode: 'pvp' });
    hurt.boss!.hits.horde = 7;
    hurt.boss!.hits.dawn = 4;
    OBJECTIVES.boss.onRoundLimit(hurt);
    expect(hurt.winner).toBe('horde');
    expect(hurt.endReason).toContain('7 : 4');
    const coop = boss({ mode: 'coop' });
    OBJECTIVES.boss.onRoundLimit(coop);
    expect(coop.winner).toBe('horde');
    const art = (mode: 'pvp' | 'coop') => {
      const s = createGame(setup({ mode }, { ruleset: 'digital', objective: 'artifact' }));
      OBJECTIVES.artifact.onRoundLimit(s);
      return s.winner;
    };
    expect(art('pvp')).toBeNull();
    expect(art('coop')).toBe('horde');
  });

  it('bots play it to the end on every shape, and the Boss keeps its wounds', () => {
    for (const shape of [undefined, 'rectangle', 'ring'] as const) {
      const s = playOut(boss({ seed: 5 }, shape));
      expect(s.phase).toBe('over');
      expect(s.boss!.hp).toBeLessThanOrEqual(s.boss!.maxHp);
      expect(s.boss!.hits.dawn + s.boss!.hits.horde).toBe(s.boss!.maxHp - s.boss!.hp);
    }
  });
});

describe('objective artifact (digital ruleset)', () => {
  const art = (over: Parameters<typeof setup>[0] = {}, shape?: 'rectangle' | 'ring') => createGame({ ...setup(over, { ruleset: 'digital', objective: 'artifact' }), ...(shape ? { mapShape: shape } : {}) });

  it('lies free in the middle; a hero that picks it up carries it with fewer move points', () => {
    for (const shape of [undefined, 'rectangle', 'ring'] as const) {
      const s = art({}, shape);
      expect(objectiveOf(s)).toBe('artifact');
      expect(s.crystals.artifact.at).toBe(s.artifact!.start);
      expect(artifactCarrier(s)).toBeNull();
    }
    const s = art();
    const hero = Object.values(s.heroes).find((h) => h.faction === 'dawn')!;
    hero.crystals.push('artifact');
    s.crystals.artifact.at = `hero:${hero.id}`;
    expect(artifactCarrier(s)?.id).toBe(hero.id);
  });

  it('the carrier wins on its own base, not on the other one; the Tree does not take it', () => {
    const s = art();
    const hero = Object.values(s.heroes).find((h) => h.faction === 'dawn')!;
    hero.crystals.push('artifact');
    hero.pos = homeOf(s, 'horde');
    OBJECTIVES.artifact.checkVictory(s);
    expect(s.phase).not.toBe('over');
    hero.pos = homeOf(s, 'dawn');
    OBJECTIVES.artifact.checkVictory(s);
    expect(s.winner).toBe('dawn');
  });

  it('at the round limit a rivalry goes to the side that carried it for more rounds; level is a draw, in coop the players lose', () => {
    const carried = (mode: 'pvp' | 'coop', held?: Partial<Record<'dawn' | 'horde', number>>) => {
      const s = art({ mode, ...(mode === 'pvp' ? { seats: pvpSeats('goldDragon', 'werewolfLord') } : {}) });
      if (held) s.artifact!.held = held;
      OBJECTIVES.artifact.onRoundLimit(s);
      return s.winner;
    };
    expect(carried('pvp', { horde: 2 })).toBe('horde');
    expect(carried('pvp', { dawn: 5, horde: 2 })).toBe('dawn');
    expect(carried('pvp', { dawn: 2, horde: 2 })).toBe(null);
    expect(carried('pvp')).toBe(null);
    expect(carried('coop', { dawn: 5 })).toBe('horde');
    const s = art({ mode: 'pvp', seats: pvpSeats('goldDragon', 'werewolfLord') });
    Object.values(s.heroes).find((h) => h.faction === 'horde')!.crystals.push('artifact');
    OBJECTIVES.artifact.onRoundEnd(s);
    OBJECTIVES.artifact.onRoundEnd(s);
    expect(s.artifact!.held).toEqual({ horde: 2 });
  });

  it('bots play it to the end on every shape; the artifact is never lost', () => {
    for (const shape of [undefined, 'rectangle', 'ring'] as const) {
      const s = playOut(art({ seed: 6 }, shape));
      expect(s.phase).toBe('over');
      expect(s.crystals.artifact).toBeDefined();
    }
  });
});
