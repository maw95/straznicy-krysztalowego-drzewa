// The story campaigns (src/engine/campaign.ts, campaigns/*.ts): one per finished faction, complete data, valid maps and story notes, a game that can be
// created and played to its end for every scenario, and the heroes' growth carried from one scenario to the next within the chapter's bounds.

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CAMPAIGNS, CHAPTER_GROWTH, balanceOf, burdenOf, campaignById, campaignOpen, campaignWon, carryFrom, heroStartFor, FINALES, LAST_AID, aidFor, leadOf, nextScenario, playerSide, scenarioOf, scenarioSetup } from '../src/engine/campaign';
import { campaignSetupValid } from '../src/engine/campaignScore';
import { EPILOGUE } from '../src/engine/campaigns/epilogue';
import { epilogueSlides } from '../src/engine/epilogue';
import { CUSTOM_MAPS, readyMaps, validateCustomMap } from '../src/engine/customMaps';
import { createGame } from '../src/engine/game';
import { FACTION_HEROES, UNITS } from '../src/engine/data';
import { PACK_IDS, PLAYABLE_IDS } from '../src/engine/factions';
import { COMMANDERS } from '../src/engine/realm';
import { GROWTH } from '../src/engine/growth';
import { raceOf } from '../src/engine/teams';
import { playOut } from './helpers/engine';
import { describeSave } from '../src/ui/saves';
import { expeditionSetup, newRun } from '../src/engine/expedition';

describe('the campaigns', () => {
  it('one for each faction, with unique ids', () => {
    const factions = CAMPAIGNS.filter((c) => !c.finale).map((c) => c.faction);
    expect([...factions].sort()).toEqual([...PACK_IDS].sort());
    expect(new Set(CAMPAIGNS.map((c) => c.id)).size).toBe(CAMPAIGNS.length);
    const all = CAMPAIGNS.flatMap((c) => c.scenarios.map((s) => s.map.id));
    expect(new Set(all).size).toBe(all.length);
  });
});

describe.each(CAMPAIGNS)('campaign $id', (campaign) => {
  it('has a name, a description, eight or more scenarios with unique ids and an ending', () => {
    expect(campaign.name.length).toBeGreaterThan(3);
    expect(campaign.description.join(' ').length).toBeGreaterThan(200);
    expect(campaign.scenarios.length).toBeGreaterThanOrEqual(8);
    const ids = campaign.scenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(campaign.ending.length).toBeGreaterThan(0);
    // The slides of the opening and the ending, and one decision of the player that gives something up for a price (never after the last scenario).
    for (const slide of [campaign.opening, campaign.closing]) {
      expect(slide.title.length).toBeGreaterThan(3);
      expect(slide.text.join(' ').length).toBeGreaterThan(80);
    }
    const choices = campaign.scenarios.filter((s) => s.choice);
    expect(choices).toHaveLength(1);
    const [gives, keeps] = choices[0].choice!.options;
    // The very last decision of the story comes after its last battle: only the epilogue remembers it.
    if (campaign.finale === FINALES) expect(nextScenario(campaign, choices[0])).toBeNull();
    else {
      expect(nextScenario(campaign, choices[0])).not.toBeNull();
      expect(gives.cost).toBeGreaterThan(0);
    }
    expect(keeps.cost).toBeUndefined();
    // More than one hero of the faction leads the campaign, and every level from Wyprawa to Imperium is played.
    expect(new Set(campaign.scenarios.map((s) => s.hero)).size).toBeGreaterThanOrEqual(2);
    // The finale is for those who have played the ten campaigns: the two highest levels only, and a turning-point slide on the way.
    expect(new Set(campaign.scenarios.map((s) => s.tier))).toEqual(new Set(campaign.finale ? ['realm', 'empire'] : ['expedition', 'kingdom', 'economy', 'realm', 'empire']));
    expect(campaign.scenarios.filter((s) => s.slide)).toHaveLength(campaign.finale ? 1 : 0);
  });

  describe.each(campaign.scenarios)('scenario $id', (scenario) => {
    const lead = leadOf(campaign, scenario);
    it('is told: title, line, intro, a win and a loss; a hero of the faction against another faction', () => {
      expect(scenario.title.trim().length).toBeGreaterThan(3);
      for (const t of [scenario.tagline, ...scenario.intro, ...scenario.win, ...scenario.lose]) expect(t.trim().length, t).toBeGreaterThan(10);
      expect(UNITS[scenario.hero]?.kind).toBe('hero');
      // The Tides' story is led by the Siren Singer, who is a tavern commander now (Sefiran took her place among the three heroes).
      expect([...FACTION_HEROES[lead], ...Object.values(COMMANDERS[lead])]).toContain(scenario.hero);
      expect(PLAYABLE_IDS).toContain(scenario.enemy);
      expect(scenario.enemy).not.toBe(lead);
      if (scenario.foe) expect(UNITS[scenario.foe]?.side).toBe(UNITS[FACTION_HEROES[scenario.enemy][0]].side);
    });

    it('has a valid map of its own, registered for the engine and kept off the lists of the wizard', () => {
      expect(() => validateCustomMap(scenario.map)).not.toThrow();
      expect(CUSTOM_MAPS[scenario.map.id]).toBe(scenario.map);
      expect(scenario.map.campaign).toBe(true);
      expect(readyMaps().some((m) => m.id === scenario.map.id)).toBe(false);
      expect((scenario.map.story ?? []).length).toBeGreaterThanOrEqual(2);
    });

    it('makes the set-up of an ordinary digital game on its map: the player\'s faction and hero against a bot of the enemy, marked with the scenario', () => {
      const setup = scenarioSetup(campaign, scenario, 7, {}, 'hard');
      expect(setup.mode).toBe('pvp');
      expect(setup.mapShape).toBe('custom');
      expect(setup.customMapId).toBe(scenario.map.id);
      expect(setup.rules.ruleset).toBe('digital');
      expect(setup.rules.heroGrowth).toBe(true);
      expect(setup.seatLevels).toBe(true);
      expect(setup.seats).toHaveLength(2);
      const human = setup.seats.find((s) => s.controller === 'human')!;
      const bot = setup.seats.find((s) => s.controller === 'bot')!;
      expect(raceOf({ setup }, human.faction)).toBe(lead);
      if (scenario.foe) expect(bot.heroId).toBe(scenario.foe);
      expect(human.heroId).toBe(scenario.hero);
      expect(raceOf({ setup }, bot.faction)).toBe(scenario.enemy);
      expect(bot.botLevel).toBe('hard');
      expect(playerSide(setup)).toBe(scenario.second ? 'horde' : 'dawn');
      expect(setup.campaign).toEqual({ id: campaign.id, scenario: scenario.id });
      expect(scenarioOf(setup)).toEqual({ campaign, scenario });
      expect(setup.heroStart?.[scenario.hero]).toBeDefined();
      if (scenario.objective !== 'crystals') expect(setup.rules.objective).toBe(scenario.objective);
    });

    it('opens its story on the first round and plays to an end with bots on both sides', () => {
      const s = createGame(scenarioSetup(campaign, scenario, 1));
      expect(s.phase).toBe('adventure');
      const end = playOut(s, 8000);
      expect(end.phase).toBe('over');
      expect(end.storyFired?.some((id) => scenario.map.story!.some((n) => n.id === id))).toBe(true);
    }, 90000); // the longest (tron-z-lodu) needs over 30 s on a busy computer
  });
});

describe('the heroes\' growth between scenarios', () => {
  const campaign = CAMPAIGNS[0];
  const [first, second] = campaign.scenarios;
  const late = campaign.scenarios[6];

  it('is bounded by the chapter: a level cap and a floor; the first chapter starts fresh', () => {
    const big = { xp: 200, skills: ['might', 'vigor', 'swift', 'leader', 'might', 'vigor', 'swift', 'leader', 'might'] as never[], gear: { weapon: 'blade1' }, spells: ['bolt', 'mend'] as never[] };
    const atSecond = heroStartFor(campaign, second, big);
    expect(atSecond.skills).toHaveLength(CHAPTER_GROWTH[1].cap - 1);
    expect(atSecond.xp).toBe(GROWTH.thresholds[CHAPTER_GROWTH[1].cap - 2]);
    expect(atSecond.gear).toEqual({ weapon: 'blade1' });
    const fresh = heroStartFor(campaign, late, undefined);
    expect(fresh.xp).toBe(CHAPTER_GROWTH[6].floor);
    expect(fresh.skills).toBeUndefined();
    expect(heroStartFor(campaign, first, undefined).xp).toBe(0);
  });

  it('a hero starts with its carried skills and worn artifacts; experience past them offers the next skill at once', () => {
    const third = campaign.scenarios[2];
    const s = createGame(scenarioSetup(campaign, third, 3, { [third.hero]: { xp: 3, skills: ['might'], gear: { weapon: 'blade1' } } }));
    const h = s.heroes[third.hero];
    expect(h.skills).toEqual(['might']);
    expect(h.level).toBe(2);
    expect(h.gear?.weapon).toBe('blade1');
    // A fresh hero in a later chapter gets the floor's experience: skills are offered right away.
    const g = createGame(scenarioSetup(campaign, late, 3));
    expect(g.heroes[late.hero].xp).toBeGreaterThanOrEqual(CHAPTER_GROWTH[6].floor);
    expect(g.heroes[late.hero].offer?.length).toBeGreaterThan(0);
    // The enemy's hero has the chapter's experience too.
    const enemy = Object.values(g.heroes).find((x) => raceOf(g, x.faction) === late.enemy)!;
    expect(enemy.xp).toBeGreaterThanOrEqual(CHAPTER_GROWTH[6].enemy);
  });

  it('what the heroes of the faction take out of a game is their growth (not the enemy\'s)', () => {
    const end = playOut(createGame(scenarioSetup(campaign, first, 2)), 8000);
    const carry = carryFrom(end, campaign);
    expect(Object.keys(carry)).toEqual([first.hero]);
    expect(carry[first.hero].xp).toBe(end.heroes[first.hero].xp ?? 0);
    expect(campaignWon(end)).toBe(end.winner === playerSide(end.setup));
  });
});

describe('the player\'s choice', () => {
  const campaign = campaignById('korzenie-switu')!;
  const [before, after] = [campaign.scenarios[2], campaign.scenarios[3]];

  it('makes the next scenario harder when it gave something up, and only that one', () => {
    expect(burdenOf(campaign, after, {})).toBe(0);
    expect(burdenOf(campaign, after, { [before.id]: 1 })).toBe(0);
    expect(burdenOf(campaign, after, { [before.id]: 0 })).toBe(1);
    expect(burdenOf(campaign, campaign.scenarios[4], { [before.id]: 0 })).toBe(0);
    const enemyXp = (burden: number) => {
      const setup = scenarioSetup(campaign, after, 5, {}, 'normal', 'Ala', burden);
      return setup.heroStart![setup.seats.find((s) => s.controller === 'bot')!.heroId!].xp!;
    };
    expect(enemyXp(1)).toBeGreaterThan(enemyXp(0));
    expect(scenarioSetup(campaign, after, 5).campaign).toEqual({ id: campaign.id, scenario: after.id });
  });
});

describe('a finale campaign', () => {
  const story = { ...CAMPAIGNS[0], id: 'a' };
  const other = { ...CAMPAIGNS[1], id: 'b' };
  const first = { ...CAMPAIGNS[0], id: 'f1', finale: 1 };
  const second = { ...CAMPAIGNS[0], id: 'f2', finale: 2 };
  const all = [story, other, first, second];
  const open = (c: (typeof all)[number], ...done: string[]) => campaignOpen(c, (x) => done.includes(x.id), all);

  it('opens after the campaigns of all factions, the next one after the finale before it', () => {
    expect(open(story)).toBe(true);
    expect(open(first, 'a')).toBe(false);
    expect(open(first, 'a', 'b')).toBe(true);
    expect(open(second, 'a', 'b')).toBe(false);
    expect(open(second, 'a', 'b', 'f1')).toBe(true);
  });

  it('may give the player another faction in a scenario', () => {
    const scenario = { ...first.scenarios[0], faction: 'herds' as const, hero: 'greatAurochs' };
    const setup = scenarioSetup({ ...first, scenarios: [scenario] }, scenario, 5);
    expect(setup.seats.find((s) => s.controller === 'human')).toMatchObject({ race: 'herds', heroId: 'greatAurochs' });
  });
});

describe('scenes of the characters', () => {
  const scenes = CAMPAIGNS.flatMap((c) => c.scenarios.flatMap((s) => (s.map.story ?? []).filter((n) => n.lines).map((n) => ({ id: n.id, lines: n.lines! }))));

  it('every scenario of every campaign has two scenes', () => {
    for (const c of CAMPAIGNS) for (const s of c.scenarios) expect(s.map.story!.filter((n) => n.lines), s.id).toHaveLength(2);
  });

  it.each(scenes)('$id: short lines, everyone who speaks exists and has a portrait', ({ lines }) => {
    expect(lines.length).toBeGreaterThan(1);
    for (const l of lines) {
      expect(l.text.length).toBeLessThanOrEqual(200);
      if (!l.who || l.who === 'dawn' || l.who === 'horde') continue;
      expect(UNITS[l.who], l.who).toBeDefined();
      expect(existsSync(`public/assets/cards/portraits/${l.who}.jpg`), l.who).toBe(true);
    }
  });
});

describe('the end of the story', () => {
  const last = CAMPAIGNS.find((c) => c.finale === FINALES)!;
  const battle = last.scenarios[last.scenarios.length - 1];
  /** Every choice of every campaign answered with one option. */
  const all = (option: 0 | 1) => (id: string) => Object.fromEntries(campaignById(id)!.scenarios.filter((s) => s.choice).map((s) => [s.id, option]));

  it('has five finale campaigns, the last in the list, in order', () => {
    expect(CAMPAIGNS.slice(-FINALES).map((c) => c.finale)).toEqual([1, 2, 3, 4, 5]);
  });

  it('those the player helped come to the last battle, and only there', () => {
    expect(aidFor(last, battle, () => ({}))).toBe(0);
    expect(aidFor(last, battle, all(1))).toBe(0);
    expect(aidFor(last, battle, all(0))).toBe(LAST_AID.max);
    expect(aidFor(last, last.scenarios[6], all(0))).toBe(0);
    const setup = scenarioSetup(last, battle, 3, {}, 'normal', 'Ala', -LAST_AID.max);
    expect(campaignSetupValid(setup)).toBe(true);
    expect(campaignSetupValid(scenarioSetup(last, battle, 3, {}, 'normal', 'Ala', -LAST_AID.max - 1))).toBe(false);
    expect(campaignSetupValid(scenarioSetup(last, last.scenarios[6], 3, {}, 'normal', 'Ala', -1))).toBe(false);
    expect(setup.heroStart![battle.foe!]?.xp ?? 0).toBeLessThan(scenarioSetup(last, battle, 3).heroStart![battle.foe!].xp!);
  });

  it('the epilogue has ten slides: the first and the last fixed, the others by the choices of all fifteen campaigns', () => {
    const [good, other] = [epilogueSlides(all(0)), epilogueSlides(all(1))];
    expect(good).toHaveLength(10);
    good.forEach((s, i) => {
      const same = s.text.join() === other[i].text.join();
      expect(same, s.id).toBe(i === 0 || i === 9);
    });
    const asked = EPILOGUE.flatMap((s) => s.parts.flatMap((p) => ('campaign' in p ? [p.campaign] : [])));
    expect([...asked].sort()).toEqual(CAMPAIGNS.map((c) => c.id).sort());
    expect(epilogueSlides(() => ({}))).toEqual(good);
  });
});

describe('the campaign list', () => {
  it('finds a campaign and the next scenario, and ends after the last', () => {
    const c = campaignById('korzenie-switu')!;
    expect(c).toBeDefined();
    expect(nextScenario(c, c.scenarios[0])).toBe(c.scenarios[1]);
    expect(nextScenario(c, c.scenarios[c.scenarios.length - 1])).toBeNull();
    expect(campaignById('nie-ma')).toBeUndefined();
    expect(scenarioOf({})).toBeNull();
  });
});

describe('labels of saved games', () => {
  it('names the scenario of a campaign save and the stage of an Expedition save', () => {
    const campaign = CAMPAIGNS[0];
    const scenario = campaign.scenarios[0];
    expect(describeSave({ setup: scenarioSetup(campaign, scenario, 5), actions: [] })).toContain(`Kampania: ${scenario.title}`);
    expect(describeSave({ setup: expeditionSetup(newRun(7, 'goldDragon')), actions: [] })).toContain('Ekspedycja: etap 1');
  });
});

describe("a scenario's balance lever", () => {
  it('helps the player with a weaker enemy hero, then treasures on the player\'s side; helps the computer the other way', () => {
    expect(balanceOf(18, 0)).toEqual({ enemyXp: 18 });
    expect(balanceOf(18, 3)).toEqual({ enemyXp: 0 });
    expect(balanceOf(18, 5).rules).toEqual({ dawnStartTreasures: { resurrections: 0, others: 0, random: 2 } });
    // In the goal's second role the player sits on the second team.
    expect(balanceOf(18, 5, true).rules).toEqual({ hordeStartTreasures: { resurrections: 0, others: 0, random: 2 } });
    expect(balanceOf(18, -3).enemyXp).toBeGreaterThan(18);
    expect(balanceOf(18, -6).rules).toEqual({ hordeStartTreasures: { resurrections: 0, others: 0, random: 2 } });
  });

  it('a tuned scenario starts its enemy hero with the lever\'s experience', () => {
    const c = CAMPAIGNS.find((x) => x.scenarios.some((s) => s.balance))!;
    const sc = c.scenarios.find((s) => s.balance)!;
    const setup = scenarioSetup(c, sc, 5);
    const enemy = setup.seats.find((s) => s.controller === 'bot')!.heroId;
    expect(setup.heroStart?.[enemy]?.xp ?? 0).toBe(balanceOf(CHAPTER_GROWTH[c.scenarios.indexOf(sc)].enemy, sc.balance!, Boolean(sc.second)).enemyXp);
  });
});
