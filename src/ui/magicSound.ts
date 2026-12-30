// The sound of a spell or a treasure used in battle: it goes by what the magic does (thunder cracks, fire bursts), never by the unit whose turn it is.

import { DIGITAL_ITEM_NAMES, ITEMS, type ItemKind } from '../engine/data';
import type { LogEntry, SpellFx } from '../engine/types';
import type { Sfx } from './sfx';

const HEARD: Partial<Record<Sfx, SpellFx[]>> = {
  magic_attack: ['czar_bolt', 'czar_curse', 'czar_unweave', 'czar_manaDrain'],
  magic_thunder: ['czar_thunder', 'czar_sparkBeam', 'czar_tempest'],
  magic_fire: ['czar_fireball', 'czar_plomienie', 'czar_sparkSwarm', 'czar_wrathEmber', 'czar_flameCry', 'czar_ashBrand', 'czar_battleFever', 'czar_sunWrath', 'czar_emberRebirth'],
  magic_ice: ['czar_slow', 'czar_lod', 'czar_rimeBreath', 'czar_iceShackles', 'czar_deepFreeze'],
  magic_wind: ['czar_haste', 'czar_wicher', 'czar_lightStep', 'czar_windCall', 'czar_chargeWind', 'czar_twinWinds'],
  magic_stone: ['czar_stoneskin', 'czar_krysztal', 'czar_korzenie', 'czar_stoneFeet', 'czar_crystalDust', 'czar_groundTremor', 'czar_mountainHeart', 'czar_crystalCitadel', 'czar_rockVerdict'],
  magic_heal: ['czar_mend', 'czar_clearDew', 'czar_renewRain', 'czar_soulTide'],
  magic_cast: ['czar_shield', 'czar_inspire', 'czar_lakeMirror'],
};
const SPELL_SOUNDS = Object.fromEntries(Object.entries(HEARD).flatMap(([sound, kinds]) => kinds.map((k) => [k, sound as Sfx]))) as Partial<Record<string, Sfx>>;

/** The sound of a light effect on the arena (BattleState.fx); null for the effects that are no spell (the siege, a rebirth). */
export const spellSound = (kind: string): Sfx | null => SPELL_SOUNDS[kind] ?? null;

/** Null: the Zwój Teleportacji is already heard with its burst of light (BattleState.teleports). */
const ITEM_SOUNDS: Record<ItemKind, Sfx | null> = {
  damage_scroll: 'magic_attack', lightning: 'magic_thunder',
  resurrection: 'item_potion', heal: 'item_potion', vitality: 'item_potion', sword: 'item_potion', boots: 'item_potion',
  seed: 'magic_heal', stone: 'magic_stone', shield: 'magic_cast', hourglass: 'magic_cast',
  horn: 'item_horn', courage_horn: 'item_horn',
  frost_vial: 'magic_cast', fire_flask: 'magic_attack', weak_scroll: 'magic_cast', hunter_net: 'magic_cast',
  dew: 'magic_heal', fury: 'item_potion', unity_bell: 'item_horn', thorn_rune: 'magic_stone', renewal_rune: 'magic_heal', phoenix_feather: 'magic_heal',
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
