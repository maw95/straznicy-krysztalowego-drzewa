// The ten treasures of the digital ruleset (backlog 130f) and the relics of the Turniej (130e): each does what its text says.

import { describe, expect, it } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { makeBattleUnit } from '../src/engine/battle';
import { BOARD_TREASURES, DIGITAL_TREASURES, ITEMS, UNITS, type ItemKind } from '../src/engine/data';
import { giveTreasure } from '../src/engine/dev';
import { boostOf, expeditionSetup, newRun, personTeam, relicOffer, RELICS } from '../src/engine/expedition';
import { applyAction, applyActionInPlace, createGame } from '../src/engine/game';
import type { Action, GameState } from '../src/engine/types';
import { battleFixture, setup } from './helpers/engine';

function battle(kind: ItemKind): GameState {
  const s = battleFixture(createGame(setup({}, { ruleset: 'digital' })), [
    { id: 'ancientBear', side: 'dawn', col: 1, half: 4 },
    { id: 'silverFox', side: 'dawn', col: 1, half: 6 },
    { id: 'werewolfLord', side: 'horde', col: 2, half: 5 },
    { id: 'goblinSlinger', side: 'horde', col: 2, half: 7 },
  ]);
  for (const u of Object.values(s.battle!.units)) (u.maxHp = 40), (u.hp = 20);
  s.factions.dawn.inventory = [];
  giveTreasure(s, 'dawn', kind);
  return s;
}
const use = (s: GameState, args: Partial<Extract<Action, { type: 'battleItem' }>> = {}) => applyAction(s, { type: 'battleItem', itemId: s.factions.dawn.inventory[0], ...args }).battle!.units;

describe('treasures of the digital ruleset', () => {
  it('stay out of the box of the board edition', () => {
    expect(BOARD_TREASURES).toHaveLength(14);
    expect(DIGITAL_TREASURES).toHaveLength(24);
    expect(BOARD_TREASURES.some((k) => ITEMS[k].digital)).toBe(false);
    for (let seed = 1; seed <= 12; seed++) {
      const board = createGame(setup({ seed }, { ruleset: 'classic' }));
      expect(Object.values(board.items).some((i) => ITEMS[i.kind].digital)).toBe(false);
    }
  });

  it('Fiolka Mrozu slows and Sieć Łowcy holds an enemy, never an own unit', () => {
    expect(use(battle('frost_vial'), { targetId: 'werewolfLord' }).werewolfLord.status.slowNext).toBe(3);
    expect(use(battle('hunter_net'), { targetId: 'werewolfLord' }).werewolfLord.status.rootedNext).toBe(true);
    expect(() => use(battle('hunter_net'), { targetId: 'silverFox' })).toThrow();
  });

  it('both refuse a unit they would not work on, and are not used up', () => {
    for (const kind of ['frost_vial', 'hunter_net'] as const) {
      const s = battle(kind);
      s.battle!.units.werewolfLord.status.immune = true;
      expect(() => use(s, { targetId: 'werewolfLord' })).toThrow();
      expect(s.factions.dawn.inventory).toHaveLength(1);
    }
  });

  it('Ognista Fiolka burns the target and the enemies next to it, not the own side', () => {
    const u = use(battle('fire_flask'), { targetId: 'werewolfLord' });
    expect([u.werewolfLord.hp, u.goblinSlinger.hp, u.ancientBear.hp, u.silverFox.hp]).toEqual([18, 19, 20, 20]);
  });

  it('Zwój Słabości, Eliksir Szału and Dzwon Jedności change the Atak', () => {
    expect(use(battle('weak_scroll'), { targetId: 'werewolfLord' }).werewolfLord.status.battleAttackBonus).toBe(-1);
    expect(use(battle('fury'), { targetId: 'ancientBear' }).ancientBear.status).toMatchObject({ battleAttackBonus: 3, damageReduction: -1 });
    const u = use(battle('unity_bell'));
    expect([u.ancientBear, u.silverFox, u.werewolfLord].map((x) => x.status.nextAttackBonus)).toEqual([1, 1, 0]);
  });

  it('Krople Rosy take the bad states off and leave the good ones', () => {
    const s = battle('dew');
    Object.assign(s.battle!.units.silverFox.status, { poisoned: 2, stunned: true, frost: 1, cursedNext: 2, rootedNext: true, slowNext: 2, battleAttackBonus: 2 });
    const fox = use(s, { targetId: 'silverFox' }).silverFox;
    expect(fox.status).toMatchObject({ cursedNext: 0, rootedNext: false, slowNext: 0, battleAttackBonus: 2 });
    expect([fox.status.poisoned, fox.status.stunned, fox.status.frost]).toEqual([undefined, undefined, undefined]);
    expect(fox.hp).toBe(23);
  });

  it('Runa Cierni hurts who strikes in melee', () => {
    const s = battle('thorn_rune');
    const after = applyAction(s, { type: 'battleItem', itemId: s.factions.dawn.inventory[0], targetId: 'ancientBear' });
    const b = after.battle!;
    b.index = b.order.indexOf('werewolfLord');
    b.activation = { unitId: 'werewolfLord', moved: false, movedDistance: 0, attacked: false, acted: false, moveOnly: false, hop: 0 };
    const hit = applyAction(after, { type: 'battleAttack', targetId: 'ancientBear', useAbility: false }).battle!.units;
    expect(hit.ancientBear.hp).toBeLessThan(20);
    expect(hit.werewolfLord.hp).toBe(18);
  });

  it('Runa Odnowy heals at the start of a round, Pióro Feniksa keeps the unit standing once', () => {
    expect(use(battle('renewal_rune'), { targetId: 'silverFox' }).silverFox.gear?.regen).toBe(1);
    const s = battle('phoenix_feather');
    const after = applyAction(s, { type: 'battleItem', itemId: s.factions.dawn.inventory[0], targetId: 'ancientBear' });
    const b = after.battle!;
    b.units.ancientBear.hp = 1;
    b.index = b.order.indexOf('werewolfLord');
    b.activation = { unitId: 'werewolfLord', moved: false, movedDistance: 0, attacked: false, acted: false, moveOnly: false, hop: 0 };
    const bear = applyAction(after, { type: 'battleAttack', targetId: 'ancientBear', useAbility: false }).battle!.units.ancientBear;
    expect([bear.alive, bear.hp, bear.gear?.lastStand]).toEqual([true, 1, undefined]);
  });
});

/** A battle of the run with these relics, played by bots up to the first activation. */
function fight(relics: string[]): { s: GameState; me: string } {
  const made = expeditionSetup({ ...newRun(11, 'goldDragon'), relics });
  const me = personTeam(made)!;
  const s = createGame({ ...made, seats: made.seats.map((x) => ({ ...x, controller: x.controller })) });
  for (let i = 0; i < 400 && s.battle?.stage !== 'fight'; i++) applyActionInPlace(s, chooseAction(s)!);
  return { s, me };
}

describe('relics of the Turniej', () => {
  it('are about twenty, each with its own name, text and effect', () => {
    expect(RELICS).toHaveLength(20);
    for (const key of ['id', 'name', 'text'] as const) expect(new Set(RELICS.map((r) => r[key])).size).toBe(20);
    // None is a weaker copy of another: no relic gives at most what a different one gives.
    for (const a of RELICS) {
      for (const b of RELICS) {
        if (a === b) continue;
        const keys = Object.keys(a.boost) as Array<keyof typeof a.boost>;
        const covered = keys.every((k) => (k === 'items' ? a.boost.items!.every((x) => b.boost.items?.includes(x)) : ((b.boost[k] as number) ?? 0) >= (a.boost[k] as number)));
        expect(covered, `${a.name} is a weaker ${b.name}`).toBe(false);
      }
    }
  });

  it('add up, and one that would add nothing is not offered twice', () => {
    expect(boostOf(['oakHeart', 'oakHeart', 'phoenixAsh', 'stormFlask'])).toEqual({ mana: 0, spells: 0, gear: 0, heroHp: 8, items: ['phoenix_feather', 'lightning'] });
    const run = { ...newRun(5, 'goldDragon'), relics: ['silverMirror', 'wardStone'] };
    for (let stage = 0; stage < 8; stage++) expect(relicOffer(run, stage).some((r) => r.once && run.relics.includes(r.id))).toBe(false);
  });

  it('strengthen the units of the person and leave the numbers of the enemy alone', () => {
    const plain = fight([]);
    const strong = fight(['oakHeart', 'lionFang', 'roadBread', 'oathBanner', 'windFeather', 'thornCrown', 'livingSpring']);
    const all = (x: typeof plain, mine: boolean) => Object.values(x.s.battle!.units).filter((u) => (u.side === x.me) === mine);
    const k = strong.s.rules.statScale ?? 1;
    const hk = strong.s.rules.hpScale ?? k;
    // The texts name the numbers of the cards: the arena must play with them.
    expect([k, hk]).toEqual([1, 1]);
    for (const u of all(strong, true)) {
      const base = makeBattleUnit(u.defId, u.side, true, u.scale, u.hpScale, Boolean(u.arena), u.bonusShare, u.bonusTier);
      const hero = UNITS[u.defId].kind === 'hero';
      if (!hero) expect(u.maxHp - base.maxHp).toBeGreaterThanOrEqual(hk);
      expect(u.status.battleSpeedBonus).toBeGreaterThanOrEqual(1);
      expect(u.status.battleAttackBonus).toBeGreaterThanOrEqual(k);
      if (hero) expect([u.gear?.thorns ?? 0, u.gear?.regen ?? 0].every((n) => n >= hk)).toBe(true);
    }
    expect(all(strong, false).map((u) => u.maxHp).sort()).toEqual(all(plain, false).map((u) => u.maxHp).sort());
  });

  it('weaken the enemy and bring treasures', () => {
    const { s, me } = fight(['winterBell', 'shadowSeal', 'stormFlask']);
    const foes = Object.values(s.battle!.units).filter((u) => u.side !== me);
    const hero = foes.find((u) => UNITS[u.defId].kind === 'hero')!;
    expect(hero.maxHp - hero.hp).toBe(3 * (s.rules.hpScale ?? 1));
    expect(foes.some((u) => u.status.slowNext >= 2)).toBe(true);
    const kinds = s.factions[me as 'dawn'].inventory.map((id) => s.items[id].kind);
    expect(kinds).toEqual(expect.arrayContaining(['lightning']));
  });
});
