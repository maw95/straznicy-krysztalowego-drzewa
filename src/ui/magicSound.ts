// The sound of a spell or a treasure used in battle: it goes by what the magic does (thunder cracks, fire bursts), never by the unit whose turn it is.

import { DIGITAL_ITEM_NAMES, ITEMS, type ItemKind } from '../engine/data';
import type { LogEntry, SpellFx } from '../engine/types';
import type { Sfx } from './sfx';

const SPELL_SOUNDS: Record<SpellFx, Sfx> = {
  czar_bolt: 'magic_attack', czar_curse: 'magic_attack',
  czar_thunder: 'magic_thunder',
  czar_fireball: 'magic_fire', czar_plomienie: 'magic_fire', czar_iskry: 'magic_fire', czar_okrzyk: 'magic_fire', czar_goraczka: 'magic_fire',
  czar_slow: 'magic_ice', czar_lod: 'magic_ice',
  czar_haste: 'magic_wind', czar_wicher: 'magic_wind',
  czar_stoneskin: 'magic_stone', czar_krysztal: 'magic_stone', czar_korzenie: 'magic_stone',
  czar_mend: 'magic_heal', czar_rosa: 'magic_heal',
  czar_shield: 'magic_cast', czar_inspire: 'magic_cast',
};

/** The sound of a light effect on the arena (BattleState.fx); null for the effects that are no spell (the siege, a rebirth). */
export const spellSound = (kind: string): Sfx | null => SPELL_SOUNDS[kind as SpellFx] ?? null;

/** Null: the Zwój Teleportacji is already heard with its burst of light (BattleState.teleports). */
const ITEM_SOUNDS: Record<ItemKind, Sfx | null> = {
  damage_scroll: 'magic_attack', lightning: 'magic_thunder',
  resurrection: 'item_potion', heal: 'item_potion', vitality: 'item_potion', sword: 'item_potion', boots: 'item_potion',
  seed: 'magic_heal', stone: 'magic_stone', shield: 'magic_cast', hourglass: 'magic_cast',
  horn: 'item_horn', courage_horn: 'item_horn',
  teleport: null, map: null,
};

const USED = ' używa skarbu: ';

/** The sound of a treasure used in battle, read from its log line (so bots and online players are heard too); null for any other line. */
export function itemSound(line: Pick<LogEntry, 'kind' | 'text'>): Sfx | null {
  if (line.kind !== 'item' || !line.text.includes(USED)) return null;
  const name = line.text.split(USED)[1].replace(/\.$/, '');
  const kind = (Object.keys(ITEMS) as ItemKind[]).find((k) => ITEMS[k].name === name || DIGITAL_ITEM_NAMES[k] === name);
  if (!kind) return null;
  // In the board edition these two are a sword and boots, not elixirs.
  if ((kind === 'sword' || kind === 'boots') && name === ITEMS[kind].name) return 'magic_cast';
  return ITEM_SOUNDS[kind];
}
