// @vitest-environment jsdom
// What a battle sounds like: a blow sounds like the unit that struck it, a spell and a treasure like what they do (never like the unit whose turn it is).
import { existsSync } from 'node:fs';
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ITEMS, type ItemKind } from '../src/engine/data';
import { giveTreasure } from '../src/engine/dev';
import { applyAction, createGame } from '../src/engine/game';
import { ALL_SPELL_IDS, SPELLS, spellTargets, type SpellId } from '../src/engine/magic';
import type { Action, GameState } from '../src/engine/types';
import { sfx, sfxFiles } from '../src/ui/sfx';
import { useBattleAnimations } from '../src/ui/useBattleAnimations';
import { battleFixture, pvpSeats, setup } from './helpers/engine';

const rules = { ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true, realm: true, experimental: true } as const;

/** The Bear (it acts) next to an enemy, with a support of its own by its side and a second enemy further off; everybody is wounded. */
function battle(): GameState {
  const s = createGame(setup({ mode: 'pvp', mapSize: 'medium', seed: 3, seats: pvpSeats('ancientBear', 'werewolfLord') }, rules));
  battleFixture(s, [
    { id: 'ancientBear', side: 'dawn', col: 1, half: 4 },
    { id: 'silverFox', side: 'dawn', col: 1, half: 6 },
    { id: 'werewolfLord', side: 'horde', col: 2, half: 5 },
    { id: 'goblinSlinger', side: 'horde', col: 4, half: 4 },
  ]);
  for (const u of Object.values(s.battle!.units)) (u.maxHp = 200), (u.hp = 100);
  return s;
}

let played: string[] = [];
let cries: string[] = [];

/** The state after `action`, shown on the arena; the sounds land in `played` and `cries`. */
function show(before: GameState, action: Action) {
  const after = applyAction(before, action);
  const { result, rerender } = renderHook(({ s }) => useBattleAnimations(s), { initialProps: { s: before } });
  expect([...played, ...cries], 'nothing is heard of what was there before').toEqual([]);
  rerender({ s: after });
  return result;
}

beforeEach(() => {
  played = [];
  cries = [];
  vi.spyOn(sfx, 'play').mockImplementation((n) => void played.push(n));
  vi.spyOn(sfx, 'unit').mockImplementation((id, kind) => void cries.push(`${id} ${kind}`));
});
afterEach(() => vi.restoreAllMocks());

describe('sounds of spells and treasures in battle', () => {
  it('a blow still sounds like the unit that struck it', () => {
    const r = show(battle(), { type: 'battleAttack', targetId: 'werewolfLord', useAbility: false });
    expect(cries).toEqual(['ancientBear atak']);
    expect(r.current.strikes).toHaveLength(1);
  });

  const items: Array<[ItemKind, string, Partial<Extract<Action, { type: 'battleItem' }>>]> = [
    ['damage_scroll', 'magic_attack', { targetId: 'werewolfLord' }],
    ['lightning', 'magic_thunder', { targetIds: ['werewolfLord', 'goblinSlinger'] }],
    ['heal', 'item_potion', { targetId: 'silverFox' }],
    ['vitality', 'item_potion', { targetId: 'silverFox' }],
    ['sword', 'item_potion', { targetId: 'silverFox' }],
    ['boots', 'item_potion', { targetId: 'silverFox' }],
    ['seed', 'magic_heal', {}],
    ['stone', 'magic_stone', { targetId: 'silverFox' }],
    ['shield', 'magic_cast', { targetId: 'silverFox' }],
    ['hourglass', 'magic_cast', { targetId: 'silverFox' }],
    ['courage_horn', 'item_horn', { targetIds: ['ancientBear'] }],
    ['horn', 'item_horn', { targetId: 'silverFox', hornMode: 'extra' }],
    ['frost_vial', 'magic_cast', { targetId: 'werewolfLord' }],
    ['fire_flask', 'magic_attack', { targetId: 'werewolfLord' }],
    ['weak_scroll', 'magic_cast', { targetId: 'werewolfLord' }],
    ['hunter_net', 'magic_cast', { targetId: 'werewolfLord' }],
    ['dew', 'magic_heal', { targetId: 'silverFox' }],
    ['fury', 'item_potion', { targetId: 'silverFox' }],
    ['unity_bell', 'item_horn', {}],
    ['thorn_rune', 'magic_stone', { targetId: 'silverFox' }],
    ['renewal_rune', 'magic_heal', { targetId: 'silverFox' }],
    ['phoenix_feather', 'magic_heal', { targetId: 'silverFox' }],
  ];
  it.each(items)('treasure %s: %s', (kind, sound, args) => {
    const s = battle();
    s.factions.dawn.inventory = [];
    giveTreasure(s, 'dawn', kind);
    const r = show(s, { type: 'battleItem', itemId: s.factions.dawn.inventory[0], ...args });
    expect(played).toEqual([sound]);
    expect(cries).toEqual([]);
    expect(r.current.strikes).toEqual([]);
  });

  it('every treasure of a battle is on the list above (the raising elixir and the teleport need a set-up of their own)', () => {
    const listed = new Set([...items.map(([k]) => k), 'resurrection', 'teleport']);
    expect((Object.keys(ITEMS) as ItemKind[]).filter((k) => ITEMS[k].usableIn.includes('battle') && !listed.has(k))).toEqual([]);
  });

  it.each(ALL_SPELL_IDS.filter((id) => SPELLS[id].where === 'battle'))('spell %s has one sound of its own and no blow', (spell: SpellId) => {
    const s = battle();
    s.heroes.ancientBear.spells = [spell];
    s.heroes.ancientBear.mana = 99;
    const target = spellTargets(s, spell).find((u) => u.id !== 'ancientBear') ?? spellTargets(s, spell)[0];
    if (!target) return expect(spell).toBe('soulTide'); // needs a fallen support
    const r = show(s, { type: 'battleSpell', spell, targetId: target.id });
    expect(played).toHaveLength(1);
    if (spell === 'thunder') expect(played).toEqual(['magic_thunder']);
    if (spell === 'fireball') expect(played).toEqual(['magic_fire']);
    expect(existsSync(`public/assets/dzwieki/${sfxFiles(played[0] as never)[0]}.mp3`)).toBe(true);
    expect(cries).toEqual([]);
    expect(r.current.strikes).toEqual([]);
  });

  it('the files of the magic and treasure sounds are there', () => {
    for (const n of ['magic_thunder', 'magic_fire', 'magic_ice', 'magic_wind', 'magic_stone', 'magic_heal', 'item_potion', 'item_horn']) expect(existsSync(`public/assets/dzwieki/${n}.mp3`), n).toBe(true);
  });
});
