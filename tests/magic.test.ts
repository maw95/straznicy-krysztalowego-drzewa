// Level 5 "Królestwo": magic. Mana, the mage tower, spells in a battle (the hero's unit, once per activation) and on the map.

import { describe, expect, it } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { activeHero, applyAction, createGame } from '../src/engine/game';
import { buildingsOf, settlementAt, spellPrice, shoppersOf } from '../src/engine/kingdom';
import { unitAttackBase, unitSpeed } from '../src/engine/battle';
import { botSpell, castableInBattle, circleSpells, MAGIC, manaOf, maxMana, SPELL_CIRCLES, SPELLS, spellPower, spellPreview, towerSpells } from '../src/engine/magic';
import { mapNeighbors, tileCost } from '../src/engine/map';
import type { GameState } from '../src/engine/types';
import { playOut, pvpSeats, setup } from './helpers/engine';

const rules = { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true, realm: true } as const;
const game = (): GameState => {
  const s = createGame(setup({ mode: 'pvp', mapSize: 'medium', seed: 3, seats: pvpSeats('ancientBear', 'werewolfLord') }, rules));
  s.kingdom!.gold.dawn = 60;
  s.kingdom!.res!.dawn = { wood: 9, ore: 9, dust: 9 };
  return s;
};
const home = (s: GameState) => settlementAt(s, Object.values(s.tiles).find((t) => t.home === 'dawn')!.key)!;

/** The Przymierza's hero, knowing `spells`, in a fight with the Horde's hero, at its own activation. */
function battle(spells: Array<keyof typeof SPELLS>): GameState {
  let s = game();
  const hero = activeHero(s)!;
  s.heroes[hero.id].spells = [...spells];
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

describe('level 5: mana and the mage tower', () => {
  it('teaches the spells of its circle for gold (and dust for circle II), to the hero whose turn it is', () => {
    let s = game();
    expect(buildingsOf(s)).toContain('magic');
    expect(() => applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'bolt' })).toThrow(/wieża maga/);
    home(s).buildings.magic = 1;
    expect(SPELL_CIRCLES).toBe(3);
    expect(towerSpells(1)).toEqual(['bolt', 'mend', 'slow', 'vision', 'quicken']);
    expect(towerSpells(2)).toHaveLength(9);
    expect(towerSpells(3)).toHaveLength(13);
    expect([1, 2, 3].map((c) => circleSpells(c).length)).toEqual([5, 4, 4]);
    expect(circleSpells(3)).toEqual(['thunder', 'curse', 'shield', 'inspire']);
    expect(activeHero(s)!.spells).toEqual(['bolt']);
    expect(() => applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'bolt' })).toThrow(/zna już/);
    s = applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'mend' });
    expect(activeHero(s)!.spells).toEqual(['bolt', 'mend']);
    expect(s.kingdom!.gold.dawn).toBe(60 - spellPrice('mend').gold);
    expect(() => applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'fireball' })).toThrow(/wieża maga/);
    home(s).buildings.magic = 2;
    s = applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'fireball' });
    expect(s.kingdom!.res!.dawn.dust).toBe(9 - 1);
  });

  it("teaches the player's other hero when the action names it, and nobody else's", () => {
    let s = game();
    home(s).buildings.magic = 1;
    home(s).buildings.tavern = 1;
    const main = activeHero(s)!;
    s = applyAction(s, { type: 'kingdomHire', settlementId: home(s).id, unitId: 'dawnKnight' });
    s = applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'mend', heroId: 'dawnKnight' });
    expect(s.heroes.dawnKnight.spells).toContain('mend');
    expect(s.heroes[main.id].spells).toEqual(['bolt']);
    expect(shoppersOf(s, activeHero(s)!).map((h) => h.id)).toEqual([main.id, 'dawnKnight']);
    expect(() => applyAction(s, { type: 'kingdomLearn', settlementId: home(s).id, spell: 'slow', heroId: 'werewolfLord' })).toThrow(/twój bohater/);
  });

  it('gives a hero mana by its level, more to a sage, and a sage casts stronger', () => {
    const s = game();
    const hero = activeHero(s)!;
    expect(maxMana(hero)).toBe(MAGIC.manaBase + MAGIC.manaPerLevel);
    expect(manaOf(hero)).toBe(maxMana(hero));
    const sage = { ...hero, id: 'dawnSage', kind: 'sage' as const };
    expect(maxMana(sage)).toBe(maxMana(hero) + MAGIC.sageMana);
    expect(spellPower(sage)).toBe(spellPower(hero) + 1);
  });

  it('is not there in level 4', () => {
    const l4 = createGame(setup({ mapSize: 'medium', seed: 3 }, { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true }));
    expect(buildingsOf(l4)).not.toContain('magic');
    activeHero(l4)!.spells = ['vision'];
    expect(() => applyAction(l4, { type: 'mapSpell', spell: 'vision' })).toThrow(/Królestwo/);
  });
});

describe('level 5: spells in a battle', () => {
  it('a bolt hurts an enemy anywhere, costs mana, and only one spell goes in an activation', () => {
    let s = battle(['bolt', 'slow']);
    const hero = s.heroes.ancientBear;
    expect(castableInBattle(s)).toEqual(['bolt', 'slow']);
    const foe = s.battle!.units.werewolfLord;
    const hp = foe.hp;
    const mana = manaOf(hero);
    s = applyAction(s, { type: 'battleSpell', spell: 'bolt', targetId: 'werewolfLord' });
    expect(s.battle!.units.werewolfLord.hp).toBe(hp - MAGIC.boltDamage * (s.rules.statScale ?? 1));
    expect(manaOf(s.heroes.ancientBear)).toBe(mana - SPELLS.bolt.mana);
    expect(castableInBattle(s)).toEqual([]);
    expect(() => applyAction(s, { type: 'battleSpell', spell: 'slow', targetId: 'werewolfLord' })).toThrow(/już czarował/);
    // The hero still moves and attacks after the spell.
    expect(s.battle!.activation!.unitId).toBe('ancientBear');
  });

  it('needs a proper target and enough mana', () => {
    const s = battle(['bolt', 'mend']);
    expect(() => applyAction(s, { type: 'battleSpell', spell: 'bolt', targetId: 'ancientBear' })).toThrow(/cel/);
    s.heroes.ancientBear.mana = 1;
    expect(() => applyAction(s, { type: 'battleSpell', spell: 'bolt', targetId: 'werewolfLord' })).toThrow(/many/);
  });

  it('healing, stone skin, slow and haste do what they say', () => {
    let s = battle(['mend', 'stoneskin', 'slow', 'haste']);
    s.heroes.ancientBear.mana = 20;
    const b = () => s.battle!;
    const ally = Object.values(b().units).find((u) => u.side === 'dawn' && u.id !== 'ancientBear')!;
    ally.hp -= 2;
    const scale = s.rules.statScale ?? 1;
    const before = ally.hp;
    s = applyAction(s, { type: 'battleSpell', spell: 'mend', targetId: ally.id });
    expect(b().units[ally.id].hp).toBe(Math.min(b().units[ally.id].maxHp, before + MAGIC.mendHeal * (s.rules.hpScale ?? scale)));
    // Each next spell in a fresh activation of the hero.
    const again = () => { b().activation!.spell = false; };
    again();
    s = applyAction(s, { type: 'battleSpell', spell: 'stoneskin', targetId: 'ancientBear' });
    expect(b().units.ancientBear.status.damageReduction).toBe(MAGIC.stoneskin * scale);
    again();
    const speedBefore = unitSpeed(b().units.werewolfLord);
    s = applyAction(s, { type: 'battleSpell', spell: 'slow', targetId: 'werewolfLord' });
    // Three rounds (this one and the next two), and it counts in the order of the round: unitSpeed itself is lower.
    expect(b().units.werewolfLord.status.spellSlow).toEqual({ by: MAGIC.slowSpeed, until: b().round + MAGIC.slowRounds - 1 });
    expect(unitSpeed(b().units.werewolfLord)).toBe(speedBefore - MAGIC.slowSpeed);
    again();
    s = applyAction(s, { type: 'battleSpell', spell: 'haste', targetId: ally.id });
    expect(b().extra[0]).toEqual({ unitId: ally.id, moveOnly: false });
    expect(() => { again(); applyAction(s, { type: 'battleSpell', spell: 'haste', targetId: 'ancientBear' }); }).toThrow(/cel/);
  });

  it('a fireball burns the target and everybody next to it', () => {
    let s = battle(['fireball']);
    const b = s.battle!;
    const foes = Object.values(b.units).filter((u) => u.side === 'horde');
    // Stand a second enemy next to the first.
    const [a, c] = foes;
    const free = mapNeighborsOfCell(a.pos!).find((k) => !Object.values(b.units).some((u) => u.pos === k || u.tail === k) && !b.obstacles.includes(k))!;
    c.pos = free;
    delete c.tail;
    const hp = [a.hp, c.hp];
    s = applyAction(s, { type: 'battleSpell', spell: 'fireball', targetId: a.id });
    const dmg = MAGIC.fireballDamage * (s.rules.statScale ?? 1);
    expect(s.battle!.units[a.id].hp).toBe(hp[0] - dmg);
    expect(s.battle!.units[c.id].hp).toBe(hp[1] - dmg);
  });

  it('circle III: thunder jumps, the curse weakens for good, the shield eats a blow, inspiration adds Atak', () => {
    let s = battle(['thunder', 'curse', 'shield', 'inspire']);
    s.heroes.ancientBear.mana = 30;
    const b = () => s.battle!;
    const scale = s.rules.statScale ?? 1;
    const again = () => { b().activation!.spell = false; };
    const foes = Object.values(b().units).filter((u) => u.side === 'horde');
    const [a, c] = foes;
    const hp = [a.hp, c.hp];
    s = applyAction(s, { type: 'battleSpell', spell: 'thunder', targetId: a.id });
    expect(b().units[a.id].hp).toBe(hp[0] - (MAGIC.thunderDamage + spellPower(s.heroes.ancientBear)) * scale);
    // The jump hits the nearest other enemy, not a friend.
    expect(b().units[c.id].hp).toBe(hp[1] - (MAGIC.thunderJump + spellPower(s.heroes.ancientBear)) * scale);
    again();
    const attack = unitAttackBase(b().units[c.id]);
    s = applyAction(s, { type: 'battleSpell', spell: 'curse', targetId: c.id });
    expect(unitAttackBase(b().units[c.id])).toBe(Math.max(scale, attack - MAGIC.curseAttack * scale));
    again();
    s = applyAction(s, { type: 'battleSpell', spell: 'shield', targetId: 'ancientBear' });
    expect(b().units.ancientBear.status.shieldArmed).toBe(true);
    expect(() => { again(); applyAction(s, { type: 'battleSpell', spell: 'shield', targetId: 'ancientBear' }); }).toThrow(/cel/);
    again();
    const ally = Object.values(b().units).find((u) => u.side === 'dawn' && u.id !== 'ancientBear')!;
    s = applyAction(s, { type: 'battleSpell', spell: 'inspire', targetId: ally.id });
    expect(b().units[ally.id].status.nextAttackBonus).toBe(MAGIC.inspireAttack * scale);
    expect(s.heroes.ancientBear.mana).toBe(30 - 4 - 3 - 3 - 3);
  });

  it('a bot casts a bolt that kills', () => {
    const s = battle(['bolt']);
    s.battle!.units.werewolfLord.hp = 1;
    expect(botSpell(s)).toEqual({ spell: 'bolt', targetId: 'werewolfLord' });
    expect(chooseAction(s)).toEqual({ type: 'battleSpell', spell: 'bolt', targetId: 'werewolfLord' });
  });
});

describe('level 5: the preview while aiming a spell', () => {
  it('shows the spell\'s own damage, which is what the cast then takes off', () => {
    let s = battle(['bolt', 'mend', 'fireball', 'thunder']);
    s.heroes.ancientBear.mana = 30;
    const foe = Object.values(s.battle!.units).find((u) => u.side === 'horde')!;
    const hp = foe.hp;
    const p = spellPreview(s, 'bolt', foe)!;
    const dmg = (MAGIC.boltDamage + spellPower(s.heroes.ancientBear)) * (s.rules.statScale ?? 1);
    expect(p.text).toBe(`−${dmg} → ${hp - dmg} Ż`);
    expect(p.lethal).toBe(false);
    // A weaker foe is shown as beaten.
    foe.hp = dmg;
    expect(spellPreview(s, 'bolt', foe)).toEqual({ text: `−${dmg} · pokona`, lethal: true });
    foe.hp = hp;
    s = applyAction(s, { type: 'battleSpell', spell: 'bolt', targetId: foe.id });
    expect(s.battle!.units[foe.id].hp).toBe(hp - dmg);
    // A spell without a number has no note; healing shows what is restored, capped by the missing Życie.
    expect(spellPreview(s, 'slow', foe)).toBeNull();
    const ally = Object.values(s.battle!.units).find((u) => u.side === 'dawn' && u.alive && u.id !== 'ancientBear')!;
    ally.hp = ally.maxHp - 1;
    expect(spellPreview(s, 'mend', ally)).toEqual({ text: `+1 → ${ally.maxHp} Ż`, lethal: false });
  });
});

describe('level 5: spells on the map and mana coming back', () => {
  it('Przyspieszenie adds movement points on the map', () => {
    let s = game();
    const hero = activeHero(s)!;
    s.heroes[hero.id].spells = ['quicken'];
    s.heroes[hero.id].mana = 5;
    const points = s.movePoints;
    s = applyAction(s, { type: 'mapSpell', spell: 'quicken' });
    expect(s.movePoints).toBe(points + MAGIC.quickenPoints);
    expect(s.heroes[hero.id].mana).toBe(5 - SPELLS.quicken.mana);
  });

  it('Wizja uncovers the land around, Wrota takes the hero home and ends its move', () => {
    let s = game();
    const hero = activeHero(s)!;
    s.heroes[hero.id].spells = ['vision', 'portal'];
    s.heroes[hero.id].mana = 10;
    const hidden = Object.values(s.tiles).filter((t) => !t.revealed).length;
    s = applyAction(s, { type: 'mapSpell', spell: 'vision' });
    expect(Object.values(s.tiles).filter((t) => !t.revealed).length).toBeLessThan(hidden);
    // At home there is nowhere to go; from the field the portal leads home.
    expect(() => applyAction(s, { type: 'mapSpell', spell: 'portal' })).toThrow(/osady/);
    const away = mapNeighbors(s.tiles, home(s).at).find((k) => tileCost(s.tiles[k]) !== null && !s.tiles[k].crystalId)!;
    s.heroes[hero.id].pos = away;
    s = applyAction(s, { type: 'mapSpell', spell: 'portal' });
    expect(s.heroes[hero.id].pos).toBe(home(s).at);
    expect(s.movePoints).toBe(0);
    expect(manaOf(s.heroes[hero.id])).toBe(10 - SPELLS.vision.mana - SPELLS.portal.mana);
  });

  it('mana comes back at the end of a round, up to the hero\'s limit', () => {
    let s = game();
    const hero = activeHero(s)!;
    s.heroes[hero.id].mana = 0;
    // away from the settlements (a night in one would fill the mana)
    s.heroes[hero.id].pos = Object.keys(s.tiles).find((k) => !s.tiles[k].home && tileCost(s.tiles[k]) !== null && !Object.values(s.kingdom!.settlements).some((x) => x.at === k))!;
    const round = s.round;
    while (s.round === round) s = applyAction(s, { type: 'endTurn' });
    expect(manaOf(s.heroes[hero.id])).toBe(MAGIC.regen);
  });

  it('bots build the tower, learn spells and play whole games to the end', () => {
    let learnt = 0;
    for (const seed of [2, 5, 8]) {
      const s = playOut(createGame(setup({ mode: 'pvp', mapSize: 'long', seed, seats: pvpSeats('ancientBear', 'werewolfLord') }, rules)));
      expect(s.phase).toBe('over');
      learnt += Object.values(s.heroes).reduce((n, h) => n + (h.spells?.length ?? 0), 0);
    }
    expect(learnt).toBeGreaterThan(0);
  });
});

import { neighborKeys } from '../src/engine/hex';
function mapNeighborsOfCell(k: string): string[] {
  return [...neighborKeys(k)];
}
