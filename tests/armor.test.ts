// The number beside the shield (armorOf) against the blow itself (predictDamage): what a strong blow loses is what the screen shows.
import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/game';
import { armorOf, predictDamage } from '../src/engine/battle';
import { scaleText, UNITS } from '../src/engine/data';
import type { BattleUnit } from '../src/engine/types';
import { battleFixture, setup } from './helpers/engine';

/** The unit in a battle in the digital numbers, an ally and an enemy standing by; the blow is so strong that no rounding up to 1 matters. */
function lost(id: string, change: (u: BattleUnit) => void = () => {}) {
  const s = battleFixture(createGame(setup({}, { statScale: 3, hpScale: 5, ruleset: 'digital' })), [{ id: 'ironFistOgre', side: 'horde', col: 6, half: 6 }, { id, side: 'dawn', col: 2, half: 6 }]);
  const u = s.battle!.units[id];
  u.hp = u.maxHp = 999;
  change(u);
  const ogre = s.battle!.units.ironFistOgre;
  ogre.status.battleAttackBonus = 60;
  const p = predictDamage(s, ogre, u, { useAbility: false, movedDistance: 0 });
  return { shown: armorOf(s, u), real: p.base - p.damage, skip: p.shield || p.hardHead !== null || p.bearGuard !== null };
}

describe('armour shown on the screen', () => {
  it('is what a blow really loses, for every unit', () => {
    const armoured: string[] = [];
    for (const id of Object.keys(UNITS)) {
      if (id === 'ironFistOgre') continue;
      const r = lost(id);
      if (r.skip) continue;
      expect(r.real, id).toBe(r.shown);
      if (r.shown > 0) armoured.push(id);
    }
    expect(armoured.length).toBeGreaterThan(12);
  });

  it('counts the armour of a rune, a dug-in unit and an anchor', () => {
    for (const change of [(u: BattleUnit) => void (u.status.damageReduction = 3), (u: BattleUnit) => void (u.status.dugIn = 1), (u: BattleUnit) => void (u.status.anchored = true), (u: BattleUnit) => void (u.gear = { defense: 4 } as BattleUnit["gear"])]) {
      const r = lost('elfDruid', change);
      expect(r.shown).toBeGreaterThan(0);
      expect(r.real).toBe(r.shown);
    }
  });

  it('is multiplied in a rule text like the attack', () => {
    expect(scaleText(UNITS.runeMatron.abilityText, 3, 5)).toContain('pancerz 3');
    expect(scaleText('Pancerz 1.', 3, 5)).toBe('Pancerz 3.');
  });
});
