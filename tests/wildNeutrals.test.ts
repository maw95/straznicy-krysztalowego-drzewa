// The wild neutrals (backlog 122): their abilities, one by one, and their motifs on the map.
import { describe, expect, it } from 'vitest';
import { arenaCell, attackDamage, battleAbility, cellsOf, battleAttack, battleMove, endActivation, inOneLine, makeBattleUnit, predictDamage, reachableCells, unitDistance } from '../src/engine/battle';
import { encounterUnits } from '../src/engine/encounters';
import { ABILITY, ENCOUNTER_MOTIFS, UNITS, type EncounterMotif, type Side } from '../src/engine/data';
import { createGame } from '../src/engine/game';
import { distance, neighborKeys, parseKey } from '../src/engine/hex';
import { Rng } from '../src/engine/rng';
import type { GameState } from '../src/engine/types';
import { activation, battleFixture, setup } from './helpers/engine';

interface Spec { id: string; defId: string; side: Side; cell: string; hp?: number }

function fight(units: Spec[]): GameState {
  const s = battleFixture(createGame(setup({}, { ruleset: 'digital' })), [{ id: 'goldDragon', side: 'dawn', col: 0, half: 0 }]);
  const b = s.battle!;
  b.units = {};
  b.obstacles = [];
  for (const { id, defId, side, cell, hp } of units) {
    const u = makeBattleUnit(defId, side);
    u.id = id;
    u.pos = cell;
    if (hp) u.hp = hp;
    b.units[id] = u;
  }
  b.order = units.map((x) => x.id);
  b.index = 0;
  b.activation = activation(units[0].id);
  b.attacker = 'dawn';
  b.defender = 'neutral';
  return s;
}
const here = arenaCell(6, 10);
const near = (cell: string, i = 0) => neighborKeys(cell)[i];
const at = (s: GameState, id: string) => s.battle!.units[id];
/** Ends activations until it is this unit's turn. */
const turnOf = (s: GameState, id: string) => {
  for (let i = 0; i < 12 && s.battle!.activation?.unitId !== id; i++) endActivation(s);
  expect(s.battle!.activation?.unitId).toBe(id);
};

describe('wild neutrals: abilities', () => {
  it('Kamienne Spojrzenie: a blow from the front holds the attacker in its next activation, one from behind does not', () => {
    for (const front of [true, false]) {
      const s = fight([{ id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }, { id: 'z', defId: 'basilisk', side: 'neutral', cell: here }]);
      const d = (k: string) => parseKey(k);
      const to = d(near(here, front ? 0 : 3));
      at(s, 'z').facing = { q: to.q - d(here).q, r: to.r - d(here).r };
      battleAttack(s, 'z', false);
      expect(Boolean(at(s, 'w').status.rootLater)).toBe(front);
      endActivation(s);
      turnOf(s, 'w');
      expect(reachableCells(s, at(s, 'w')).size > 1).toBe(!front);
    }
  });

  it('Topiel: the Utopiec steps back and drags the one he hit onto his cell', () => {
    const s = fight([{ id: 'u', defId: 'drowner', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }]);
    battleAttack(s, 'w', false);
    expect(at(s, 'w').pos).toBe(here);
    expect(at(s, 'u').pos).toBe(near(here, 3));
    // Without a free cell behind him nobody moves.
    const t = fight([{ id: 'u', defId: 'drowner', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }]);
    t.battle!.obstacles = [near(here, 3)];
    battleAttack(t, 'w', false);
    expect(at(t, 'w').pos).toBe(near(here, 0));
  });

  it('Zew Topieli: the nearest enemy comes one cell closer at the start of her activation', () => {
    const s = fight([{ id: 'w', defId: 'werewolfLord', side: 'dawn', cell: arenaCell(6, 4) }, { id: 'm', defId: 'drownedMaid', side: 'neutral', cell: here }]);
    const far = unitDistance(at(s, 'w'), at(s, 'm'));
    expect(far).toBeLessThanOrEqual(ABILITY.lureRange);
    turnOf(s, 'm');
    expect(unitDistance(at(s, 'w'), at(s, 'm'))).toBe(far - 1);
  });

  it('Rosnący Las: a tree grows in every second round, and the bark hardens beside an obstacle', () => {
    const s = fight([{ id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }, { id: 'l', defId: 'leshy', side: 'neutral', cell: here }]);
    const bare = predictDamage(s, at(s, 'w'), at(s, 'l'), { useAbility: false, movedDistance: 0 }).damage;
    s.battle!.obstacles = [near(here, 3)];
    expect(predictDamage(s, at(s, 'w'), at(s, 'l'), { useAbility: false, movedDistance: 0 }).damage).toBe(bare - ABILITY.forestArmor);
    turnOf(s, 'l');
    expect(s.battle!.obstacles).toHaveLength(2);
    expect(distance(parseKey(s.battle!.obstacles[1]), parseKey(at(s, 'w').pos!))).toBe(1);
    endActivation(s);
    turnOf(s, 'l'); // round 2: nothing grows
    expect(s.battle!.obstacles).toHaveLength(2);
  });

  it('Stratowanie: a straight run adds to the blow, up to its limit; a crooked one does not', () => {
    const s = fight([{ id: 'b', defId: 'bies', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(near(near(here, 0), 0), 0) }]);
    const hit = (moved: number) => attackDamage(s, at(s, 'b'), at(s, 'w'), false, moved);
    expect([0, 1, 2, 3, 4, 9].map((n) => hit(n) - hit(0))).toEqual([0, 0, 1, 2, 3, 3]);
    const line = [here, near(here, 0), near(near(here, 0), 0)];
    expect(inOneLine(line)).toBe(true);
    expect(inOneLine([here, near(here, 0), near(near(here, 0), 1)])).toBe(false);
    battleMove(s, line[2]);
    expect(s.battle!.activation!.straight).toBe(true);
    s.battle!.activation!.straight = false;
    expect(hit(4)).toBe(hit(0));
  });

  it('Podkradanie: the Atak taken from the enemy waits for her next attack', () => {
    const s = fight([{ id: 'k', defId: 'kikimora', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }]);
    at(s, 'w').status.nextAttackBonus = 2;
    battleAttack(s, 'w', false);
    expect(at(s, 'w').status).toMatchObject({ nextAttackBonus: 0, cursedNext: 0 });
    expect(at(s, 'k').status.nextAttackBonus).toBe(2);
    const t = fight([{ id: 'k', defId: 'kikimora', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }]);
    battleAttack(t, 'w', false);
    expect(at(t, 'w').status.cursedNext).toBe(1);
    expect(at(t, 'k').status.nextAttackBonus).toBe(1);
  });

  it('Pierwszy Płomień: only the first blow at each enemy is stronger', () => {
    const s = fight([{ id: 'r', defId: 'rarog', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 0) }, { id: 'n', defId: 'nymph', side: 'dawn', cell: near(here, 1) }]);
    const hit = (id: string) => predictDamage(s, at(s, 'r'), at(s, id), { useAbility: false, movedDistance: 0 }).damage;
    const first = hit('w');
    battleAttack(s, 'w', false);
    expect(hit('w')).toBe(first - ABILITY.firstFlameBonus);
    expect(hit('n')).toBe(first);
  });

  it('Lawowy Ślad: the cells left behind burn whoever steps on them, never the snail', () => {
    const s = fight([{ id: 'l', defId: 'lavaSnail', side: 'neutral', cell: here }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(here, 3) }]);
    battleMove(s, near(near(here, 0), 0));
    // Its own cells do not burn: the lava lies where nobody stands.
    expect(s.battle!.fields!.map((f) => f.cell)).toEqual([here, near(here, 0)].filter((c) => !cellsOf(at(s, 'l')).includes(c)));
    expect(at(s, 'l').hp).toBe(at(s, 'l').maxHp);
    turnOf(s, 'w');
    const hp = at(s, 'w').hp;
    battleMove(s, here);
    expect(at(s, 'w').hp).toBe(hp - ABILITY.lavaDamage);
  });

  it('Uczta Światła: it feeds on an ability used once a battle, three times at most', () => {
    const s = fight([{ id: 'n', defId: 'nymph', side: 'dawn', cell: near(here, 1) }, { id: 'e', defId: 'lightEater', side: 'neutral', cell: here, hp: 10 }, { id: 'w', defId: 'werewolfLord', side: 'dawn', cell: near(near(here, 1), 1), hp: 2 }]);
    battleAbility(s, 'w');
    expect(at(s, 'e').status.battleAttackBonus).toBe(ABILITY.feastAttack);
    expect(at(s, 'e').hp).toBe(10 + ABILITY.feastHeal);
    at(s, 'e').status.lightFed = ABILITY.feastMax;
    at(s, 'n').abilityUsed = false;
    battleAbility(s, 'w');
    expect(at(s, 'e').status.battleAttackBonus).toBe(ABILITY.feastAttack);
  });
});

describe('wild neutrals: motifs', () => {
  it('every motif has its weak units, guardians and a boss of its own, all neutral', () => {
    const bosses = new Set<string>();
    for (const [motif, m] of Object.entries(ENCOUNTER_MOTIFS)) {
      for (const id of [...m.weak, ...m.guardian, m.boss]) expect(UNITS[id]?.side, `${motif}: ${id}`).toBe('neutral');
      bosses.add(m.boss);
      expect(encounterUnits(2, motif as EncounterMotif, new Rng(3))[0]).toBe(m.boss);
      expect(m.guardian).toContain(encounterUnits(1, motif as EncounterMotif, new Rng(3))[0]);
    }
    expect(bosses.size).toBe(Object.keys(ENCOUNTER_MOTIFS).length);
  });
});
