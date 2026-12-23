// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { FACTION_BANTER, HERO_BANTER, banterOf } from '../src/content/banter';
import { PLACES } from '../src/content/chronicle';
import { ARTIFACT_QUOTES, UNIT_QUOTES } from '../src/content/quotes';
import { CAMPAIGNS } from '../src/engine/campaign';
import { UNITS } from '../src/engine/data';
import { ARTIFACT_BY_ID } from '../src/engine/sites';
import { ALL_ENTRIES, discover, entriesIn, markRead, openEntries, unreadCount } from '../src/ui/chronicle';
import { markDone } from '../src/ui/campaignProgress';
import '../src/i18n/en';
import { translate } from '../src/i18n/translate';
import { createGame } from '../src/engine/game';
import { pvpSeats, setup } from './helpers/engine';

const scenarios = CAMPAIGNS.flatMap((c) => c.scenarios.map((s) => s.id));

describe('the Chronicle', () => {
  beforeEach(() => localStorage.clear());

  it('every unit and every artifact has a saying, every hero a voice', () => {
    expect(Object.keys(UNITS).filter((id) => !UNIT_QUOTES[id])).toEqual([]);
    expect(Object.keys(ARTIFACT_BY_ID).filter((id) => !ARTIFACT_QUOTES[id])).toEqual([]);
    for (const lines of Object.values(FACTION_BANTER)) expect(Object.keys(lines)).toHaveLength(10);
    for (const pair of Object.keys(HERO_BANTER)) for (const id of pair.split('>')) expect(UNITS[id]?.kind).toBe('hero');
    expect(banterOf('goldDragon', 'dawn', 'blackDragon', 'horde')).toBe(HERO_BANTER['goldDragon>blackDragon']);
  });

  it('every place can be opened and lies on the map', () => {
    for (const p of PLACES) {
      expect(p.scenarios.length).toBeGreaterThan(0);
      for (const s of p.scenarios) expect(scenarios, `${p.id}: ${s}`).toContain(s);
      for (const x of p.at) expect(x > 3 && x < 97).toBe(true);
    }
    expect(existsSync('public/assets/ui/kronika/mapa.webp')).toBe(true);
  });

  it('every text has its English', () => {
    const texts = [...PLACES.flatMap((p) => [p.name, p.text]), ...Object.values(UNIT_QUOTES), ...Object.values(ARTIFACT_QUOTES), ...Object.values(HERO_BANTER), ...Object.values(FACTION_BANTER).flatMap((l) => Object.values(l))];
    expect(texts.filter((t) => translate(t) === null)).toEqual([]);
  });

  it('entries open once, count as new until read, and won scenarios open their places', () => {
    expect(openEntries().size).toBe(0);
    expect(discover(['people:dawn', 'people:dawn', 'unit:goldDragon', 'unit:nobody'])).toEqual(['people:dawn', 'unit:goldDragon']);
    expect(discover(['people:dawn'])).toEqual([]);
    expect(unreadCount()).toBe(2);
    markRead('people:dawn');
    expect(unreadCount()).toBe(1);
    const c = CAMPAIGNS.find((x) => x.scenarios.some((s) => PLACES[0].scenarios.includes(s.id)))!;
    markDone(c.id, c.scenarios.find((s) => PLACES[0].scenarios.includes(s.id))!.id);
    expect(openEntries().has(`place:${PLACES[0].id}`)).toBe(true);
    expect(openEntries().has('secrets')).toBe(false);
  });

  it('a game opens the player\'s own side, not the enemy\'s heroes standing somewhere on the map', () => {
    const state = createGame(setup({ mode: 'pvp', seats: pvpSeats('goldDragon', 'blackDragon') }));
    const got = entriesIn(state, ['dawn']);
    expect(got).toContain('people:dawn');
    expect(got).not.toContain('people:horde');
    for (const id of got) expect(ALL_ENTRIES).toContain(id);
  });
});
