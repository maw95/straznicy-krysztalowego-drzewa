import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/game';
import { bossOf, boostOf, dailySeed, expeditionHeroes, expeditionSetup, factionOfHero, newRun, opponentOf, personTeam, relicOffer, runOf, runScore, stageOf, STAGES } from '../src/engine/expedition';
import { PLAYABLE_IDS } from '../src/engine/factions';
import { raceOf } from '../src/engine/teams';

describe('expedition', () => {
  it('grows the computer stage by stage and ends with a boss', () => {
    const stages = Array.from({ length: STAGES }, (_, i) => stageOf(i));
    for (let i = 1; i < STAGES; i++) {
      expect(stages[i].handicap.mana).toBeGreaterThanOrEqual(stages[i - 1].handicap.mana);
      expect(stages[i].handicap.gear).toBeGreaterThanOrEqual(stages[i - 1].handicap.gear);
    }
    expect(stages[STAGES - 1].boss).toBe(true);
    const boss = opponentOf(newRun(5, 'goldDragon'), STAGES - 1);
    expect(boss.hero).toBe(bossOf(boss.faction));
    expect(opponentOf(newRun(5, 'goldDragon'), 0).hero).not.toBe(bossOf(opponentOf(newRun(5, 'goldDragon'), 0).faction));
  });

  it('draws an other faction at every stage, never the same twice in a row', () => {
    for (const hero of ['goldDragon', 'blackDragon', 'ironThane', 'tritonKing', 'windAntelope']) {
      for (let seed = 1; seed < 30; seed++) {
        const foes = Array.from({ length: STAGES }, (_, i) => opponentOf(newRun(seed, hero), i));
        for (let i = 0; i < STAGES; i++) {
          expect(foes[i].faction).not.toBe(factionOfHero(hero));
          expect(factionOfHero(foes[i].hero)).toBe(foes[i].faction);
          if (i > 0) expect(foes[i].faction).not.toBe(foes[i - 1].faction);
        }
      }
    }
  });

  it('plays any hero of any playable faction against the drawn one', () => {
    for (const hero of expeditionHeroes()) {
      const run = { ...newRun(17, hero), cleared: STAGES - 1 };
      const setup = expeditionSetup(run);
      const state = createGame(setup);
      const me = personTeam(setup);
      expect(raceOf(state, me)).toBe(factionOfHero(hero));
      expect(raceOf(state, me === 'dawn' ? 'horde' : 'dawn')).toBe(opponentOf(run, STAGES - 1).faction);
      expect(runOf(setup)).toEqual(run);
    }
  });

  it('keeps the faction of a saved run whose hero has since moved to the tavern', () => {
    const setup = expeditionSetup(newRun(17, 'sirenSinger'));
    expect(factionOfHero('sirenSinger')).toBe('tides');
    expect(raceOf(createGame(setup), personTeam(setup))).toBe('tides');
  });

  it('is deterministic: the same seed gives the same opponents, offers and daily seed', () => {
    const a = newRun(42, 'goldDragon');
    const b = newRun(42, 'goldDragon');
    expect(relicOffer(a, 1).map((r) => r.id)).toEqual(relicOffer(b, 1).map((r) => r.id));
    expect(relicOffer(a, 1)).toHaveLength(3);
    expect(dailySeed('2026-11-18')).toBe(dailySeed('2026-11-18'));
    expect(dailySeed('2026-11-18')).not.toBe(dailySeed('2026-11-19'));
  });

  it('builds a 6 on 6 arena game that carries the run, and reads the run back', () => {
    const run = { ...newRun(9, 'unicornKing', '2026-11-18'), cleared: 3, relics: ['manaCrystal', 'masterChest'] };
    const setup = expeditionSetup(run);
    expect(setup.mode).toBe('arena');
    expect(setup.rules.arenaSize).toBe(6);
    expect(setup.rules.ruleset).toBe('digital');
    expect(createGame(setup).battle?.layout).toBe('wide');
    expect(setup.rules.arenaBoost).toEqual({ mana: 1, spells: 0, gear: 2, heroHp: 2 });
    expect(runOf(setup)).toEqual(run);
    expect(boostOf(run.relics)).toEqual({ mana: 1, spells: 0, gear: 2, heroHp: 2 });
  });

  it('gives the relics to the hero of the person only', () => {
    const run = { ...newRun(3, 'goldDragon'), relics: ['manaSpring'] };
    const state = createGame(expeditionSetup(run));
    const me = personTeam(state.setup);
    const mine = Object.values(state.heroes).find((h) => h.faction === me);
    const theirs = Object.values(state.heroes).find((h) => h.faction !== me);
    expect(mine?.manaBonus ?? 0).toBeGreaterThanOrEqual(2);
    expect(theirs?.manaBonus ?? 0).toBe(stageOf(0).handicap.mana);
  });

  it('scores the run and offers every hero from the start', () => {
    expect(runScore(3)).toBe(300);
    expect(runScore(STAGES)).toBe(STAGES * 100 + 200);
    expect(expeditionHeroes()).toContain('braveDuck');
    for (const f of PLAYABLE_IDS) expect(expeditionHeroes().filter((h) => factionOfHero(h) === f).length).toBeGreaterThanOrEqual(3);
  });
});
