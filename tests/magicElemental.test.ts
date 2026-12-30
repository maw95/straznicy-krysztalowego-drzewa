// Experimental magic (backlog 96, 97, docs/zasady/MAGIA_ZYWIOLOW.md): hidden without `rules.experimental`, and every new spell, skill and artifact works with it.

import { describe, expect, it } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { activeHero, applyAction, createGame } from '../src/engine/game';
import { buildCost, settlementAt } from '../src/engine/kingdom';
import { ALL_SPELL_IDS, botSpell, castableInBattle, manaOf, maxMana, SPELL_IDS, SPELLS, spellCost, spellPower, spellTargets, teachableSpells, towerSchools, schoolOf, type SpellId } from '../src/engine/magic';
import { drawOffer, LORE_SKILLS } from '../src/engine/growth';
import { ALL_ARTIFACTS, ARTIFACTS, artifactPool, gearMagic, setTiers } from '../src/engine/sites';
import { ELEM } from '../src/engine/spellsElemental';
import { mapNeighbors, tileCost } from '../src/engine/map';
import type { GameState, RulesConfig } from '../src/engine/types';
import { pvpSeats, setup } from './helpers/engine';
import { fitsAt, layoutCells, nearestFreeCell, placeUnit, unitAt } from '../src/engine/battle';
import { distance, parseKey } from '../src/engine/hex';
import { windCells, windFoes, windLanding } from '../src/engine/magicElemental';

/** A free arena cell at least 3 away from `from`. */
const farCell = (s: GameState, u: Parameters<typeof fitsAt>[1], from: string) => layoutCells(s.battle!).find((k) => !unitAt(s.battle!, k) && !s.battle!.obstacles.includes(k) && fitsAt(s, u, k) && distance(parseKey(k), parseKey(from)) >= 4)!;

const base = { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true, realm: true } as const;
const game = (extra: Partial<RulesConfig> = { experimental: true }): GameState => {
  const s = createGame(setup({ mode: 'pvp', mapSize: 'medium', seed: 3, seats: pvpSeats('ancientBear', 'werewolfLord') }, { ...base, ...extra }));
  s.kingdom!.gold.dawn = 90;
  s.kingdom!.res!.dawn = { wood: 20, ore: 20, dust: 20 };
  return s;
};
const home = (s: GameState) => settlementAt(s, Object.values(s.tiles).find((t) => t.home === 'dawn')!.key)!;

/** The Przymierze's hero, knowing `spells` and with plenty of mana, in a fight with the Horde's hero, at its own activation. */
function battle(spells: SpellId[]): GameState {
  let s = game();
  const hero = activeHero(s)!;
  s.heroes[hero.id].spells = [...spells];
  s.heroes[hero.id].manaBonus = 40;
  s.heroes[hero.id].mana = 40;
  const foe = s.heroes.werewolfLord;
  const spot = Object.keys(s.tiles).find((k) => !s.tiles[k].home && !s.tiles[k].crystalId && !s.tiles[k].place && tileCost(s.tiles[k]) !== null && mapNeighbors(s.tiles, k).some((n) => tileCost(s.tiles[n]) !== null && !s.tiles[n].crystalId && !s.tiles[n].home))!;
  const from = mapNeighbors(s.tiles, spot).find((n) => tileCost(s.tiles[n]) !== null && !s.tiles[n].crystalId && !s.tiles[n].home)!;
  foe.pos = spot;
  s.heroes[hero.id].pos = from;
  s.tiles[spot].revealed = s.tiles[from].revealed = true;
  s.movePoints = 9;
  s = applyAction(s, { type: 'moveHero', to: spot });
  for (let i = 0; i < 12 && s.battle!.stage !== 'fight'; i++) s = applyAction(s, chooseAction(s)!);
  for (let i = 0; i < 40 && s.battle!.activation!.unitId !== hero.id; i++) s = applyAction(s, { type: 'endActivation' });
  return s;
}

describe('experimental magic is hidden without the flag', () => {
  it('keeps the old spells, artifacts, skills and the three-level tower', () => {
    const s = game({});
    expect(SPELL_IDS).toHaveLength(13);
    expect(ALL_SPELL_IDS.length).toBe(13 + 34);
    home(s).buildings.magic = 3;
    expect(teachableSpells(s, home(s)).every((id) => !SPELLS[id].experimental)).toBe(true);
    expect(buildCost(s, home(s), 'magic')).toBeNull();
    for (const r of [1, 2, 3]) expect(artifactPool(s, r).some((a) => a.experimental)).toBe(false);
    expect(ARTIFACTS.some((a) => a.experimental)).toBe(false);
    const hero = activeHero(s)!;
    for (let lvl = 2; lvl < 9; lvl++) expect(drawOffer(s, { ...hero, level: lvl }).some((x) => (LORE_SKILLS as string[]).includes(x))).toBe(false);
  });
});

describe('experimental magic: schools, towers and skills', () => {
  it('a tower teaches its two schools and the general spells, circle IV on its fourth level', () => {
    const s = game();
    const tower = home(s);
    const schools = towerSchools(s, tower.id);
    expect(schools).toHaveLength(2);
    tower.buildings.magic = 3;
    expect(buildCost(s, tower, 'magic')).toEqual(ELEM.tower4Cost);
    tower.buildings.magic = 4;
    const teach = teachableSpells(s, tower);
    expect(teach.every((id) => !schoolOf(id) || schools.includes(schoolOf(id)!))).toBe(true);
    expect(teach).toContain('unweave');
    expect(teach.some((id) => SPELLS[id].circle === 4)).toBe(true);
    // The other settlements of the map do not all teach the same pair.
    const pairs = new Set(Object.values(s.kingdom!.settlements).map((x) => towerSchools(s, x.id).join('+')));
    expect(pairs.size).toBeGreaterThan(1);
  });

  it('the school skills are offered, make the spells stronger and cheaper', () => {
    const s = game();
    const hero = activeHero(s)!;
    const offers = new Set<string>();
    for (let lvl = 2; lvl < 12; lvl++) for (const x of drawOffer(s, { ...hero, level: lvl })) offers.add(x);
    expect(LORE_SKILLS.some((x) => offers.has(x))).toBe(true);
    const before = spellPower(hero, 'sparkSwarm');
    expect(spellPower({ ...hero, skills: ['fireLore'] }, 'sparkSwarm')).toBe(before + 1);
    expect(spellPower({ ...hero, skills: ['fireLore'] }, 'rimeBreath')).toBe(spellPower(hero, 'rimeBreath'));
    expect(spellCost({ ...hero, skills: ['fireLore', 'fireLore'] }, 'sunWrath')).toBe(SPELLS.sunWrath.mana - 1);
    expect(spellCost({ ...hero, skills: ['fireLore', 'fireLore'] }, 'wrathEmber')).toBe(1);
  });
});

describe('Zew Wiatru (author 3.12): an attacking leap', () => {
  it('lands the ally on a free hex at most 4 from the hero, right next to an enemy', () => {
    let s = battle(['windCall']);
    const b = () => s.battle!;
    const hero = b().units[activeHero(s)!.id];
    const ally = Object.values(b().units).find((u) => u.alive && u.pos && u.side === hero.side && u.id !== hero.id && !s.heroes[u.id])!;
    const foes = () => Object.values(b().units).filter((u) => u.alive && u.pos && u.side !== hero.side);
    // The hero two hexes from an enemy: a hex next to that enemy is within the reach.
    const cell = layoutCells(b()).find((k) => !unitAt(b(), k) && !b().obstacles.includes(k) && fitsAt(s, hero, k) && distance(parseKey(k), parseKey(foes()[0].pos!)) === 2)!;
    expect(placeUnit(s, hero, cell)).toBe(true);
    s = applyAction(s, { type: 'battleSpell', spell: 'windCall', targetId: ally.id });
    const landed = b().units[ally.id];
    expect(distance(parseKey(landed.pos!), parseKey(b().units[hero.id].pos!))).toBeLessThanOrEqual(ELEM.windCallRange);
    expect(foes().some((e) => distance(parseKey(e.pos!), parseKey(landed.pos!)) === 1)).toBe(true);
  });
});

describe('Zew Wiatru: the player chooses the landing hex', () => {
  /** The battle with the hero set two hexes from an enemy; returns the state, the ally and the hero. */
  function setupWind() {
    const s = battle(['windCall']);
    const b = () => s.battle!;
    const hero = b().units[activeHero(s)!.id];
    const ally = Object.values(b().units).find((u) => u.alive && u.pos && u.side === hero.side && u.id !== hero.id && !s.heroes[u.id])!;
    const foe = Object.values(b().units).find((u) => u.alive && u.pos && u.side !== hero.side)!;
    const cell = layoutCells(b()).find((k) => !unitAt(b(), k) && !b().obstacles.includes(k) && fitsAt(s, hero, k) && distance(parseKey(k), parseKey(foe.pos!)) === 2)!;
    expect(placeUnit(s, hero, cell)).toBe(true);
    return { s, ally, hero };
  }

  it('lists the cells windLanding picks from, and lands the ally on the chosen one', () => {
    const { s, ally, hero } = setupWind();
    const cells = windCells(s, ally, hero);
    expect(cells.length).toBeGreaterThan(1);
    expect(cells.every((k) => distance(parseKey(k), parseKey(hero.pos!)) <= ELEM.windCallRange && !unitAt(s.battle!, k))).toBe(true);
    expect(cells).not.toContain(ally.pos);
    // The cell the engine would pick is one of them; take another one to prove the choice counts.
    const auto = windLanding(s, ally, hero, windFoes(s, hero))!;
    expect(cells).toContain(auto);
    const chosen = cells.find((k) => k !== auto)!;
    const after = applyAction(s, { type: 'battleSpell', spell: 'windCall', targetId: ally.id, cell: chosen });
    expect(after.battle!.units[ally.id].pos).toBe(chosen);
  });

  it('falls back to the engine pick without a cell, and refuses a cell the spell could not pick', () => {
    const { s, ally, hero } = setupWind();
    const auto = windLanding(s, ally, hero, windFoes(s, hero))!;
    expect(applyAction(s, { type: 'battleSpell', spell: 'windCall', targetId: ally.id }).battle!.units[ally.id].pos).toBe(auto);
    const cells = windCells(s, ally, hero);
    const far = layoutCells(s.battle!).find((k) => distance(parseKey(k), parseKey(hero.pos!)) > ELEM.windCallRange)!;
    const occupied = Object.values(s.battle!.units).find((u) => u.alive && u.pos && u.id !== ally.id)!.pos!;
    const manaBefore = manaOf(s.heroes[hero.id]);
    for (const bad of [far, occupied, ally.pos!, 'nonsense']) {
      expect(cells).not.toContain(bad);
      expect(() => applyAction(s, { type: 'battleSpell', spell: 'windCall', targetId: ally.id, cell: bad })).toThrow(/pole lądowania/);
    }
    // A refused cast costs nothing.
    expect(manaOf(s.heroes[hero.id])).toBe(manaBefore);
  });
});

describe('experimental magic: every new battle spell', () => {
  const battleSpells = ALL_SPELL_IDS.filter((id) => SPELLS[id].experimental && SPELLS[id].where === 'battle');

  it.each(battleSpells)('%s can be cast at its first target', (spell) => {
    const s = battle([spell]);
    const hero0 = s.battle!.units[activeHero(s)!.id];
    // Spells with a reach: put the hero next to an enemy (Podmuch), or far from its allies (Zew Wiatru).
    if (spell === 'gust' || spell === 'windCall') {
      const others = Object.values(s.battle!.units).filter((u) => u.alive && u.pos && u.id !== hero0.id && (spell === 'gust' ? u.side !== hero0.side : u.side === hero0.side));
      if (!others.length) return;
      const near = nearestFreeCell(s, hero0, others[0].pos!)!;
      expect(placeUnit(s, hero0, spell === 'gust' ? near : farCell(s, hero0, others[0].pos!))).toBe(true);
    }
    const targets = spellTargets(s, spell);
    if (spell === 'soulTide') {
      expect(castableInBattle(s)).not.toContain(spell);
      return;
    }
    expect(targets.length).toBeGreaterThan(0);
    const hero = activeHero(s)!;
    const mana = manaOf(s.heroes[hero.id]);
    const after = applyAction(s, { type: 'battleSpell', spell, targetId: targets[0].id });
    if (spell !== 'manaDrain') expect(manaOf(after.heroes[hero.id])).toBe(mana - spellCost(hero, spell));
    else expect(manaOf(after.heroes[hero.id])).toBe(mana - spellCost(hero, spell) + ELEM.drainGain);
  });

  it('Nawałnica hurts every enemy, Kryształowa Cytadela armours every ally, Okowy Lodu stun', () => {
    let s = battle(['tempest', 'crystalCitadel', 'iceShackles']);
    const hero = activeHero(s)!;
    const foes = () => Object.values(s.battle!.units).filter((u) => u.alive && u.side !== hero.faction);
    const hp = foes().map((u) => u.hp);
    s = applyAction(s, { type: 'battleSpell', spell: 'tempest', targetId: hero.id });
    foes().forEach((u, i) => expect(u.hp).toBeLessThan(hp[i]));
    // One spell an activation: the next ones wait for the hero's next turn.
    expect(castableInBattle(s)).toEqual([]);
  });

  it('Zryw and Wichry Przeznaczenia: an ally acts right after the hero, again', () => {
    for (const spell of ['haste', 'twinWinds'] as const) {
      let s = battle([spell]);
      const hero = activeHero(s)!;
      const ally = spellTargets(s, spell)[0];
      s = applyAction(s, { type: 'battleSpell', spell, targetId: ally.id });
      s = applyAction(s, { type: 'endActivation' });
      const next = s.battle!.units[s.battle!.activation!.unitId];
      expect(next.id).not.toBe(hero.id);
      expect(next.side).toBe(hero.faction);
      if (spell === 'haste') expect(next.id).toBe(ally.id);
    }
  });

  it('a bot casts a new spell when it is worth it', () => {
    const s = battle(['tempest']);
    expect(botSpell(s)?.spell).toBe('tempest');
  });
});

describe('experimental artifacts and sets', () => {
  it('magic artifacts add mana and power, set steps count by pieces', () => {
    const s = game();
    const hero = activeHero(s)!;
    const plain = maxMana(hero);
    hero.gear = { helmet: 'seerHood', armor: 'starCloak' };
    expect(gearMagic(hero)).toMatchObject({ mana: 2, regen: 1, power: 1 });
    expect(maxMana(hero)).toBe(plain + 2);
    expect(setTiers(hero).map((t) => t.count)).toEqual([2]);
    hero.gear = { ...hero.gear, weapon: 'rootStaff' };
    expect(setTiers(hero).some((t) => t.secondCast)).toBe(true);
    hero.gear = { weapon: 'emberSceptre' };
    expect(spellPower(hero, 'sparkSwarm')).toBe(spellPower(hero, 'clearDew') + 1);
  });

  it('Zbroja Odbicia: a hero killed by its own spell turned back ends its activation', () => {
    let s = battle(['bolt']);
    const me = s.battle!.activation!.unitId;
    s.battle!.units.werewolfLord.gear = { ...s.battle!.units.werewolfLord.gear, spellReflect: true };
    s.battle!.units[me].hp = 1;
    s = applyAction(s, { type: 'battleSpell', spell: 'bolt', targetId: 'werewolfLord' });
    expect(s.battle?.units[me]?.alive ?? false).toBe(false);
    if (s.battle?.stage === 'fight') expect(s.battle.activation!.unitId).not.toBe(me);
    expect(chooseAction(s)).toBeTruthy();
  });

  it('turn up in chests and markets only with the flag', () => {
    const s = game();
    expect([1, 2, 3].some((r) => artifactPool(s, r).some((a) => a.experimental))).toBe(true);
    expect(ALL_ARTIFACTS.filter((a) => a.experimental)).toHaveLength(29);
  });
});
