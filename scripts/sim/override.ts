// Experiment without editing the game: SIM_OVERRIDE='{"units":{"ironFistOgre":{"hp":10}},"ability":{"hardHeadIgnore":3},"rules":{"ritualRounds":3},"maps":{"short":{"roundLimit":14}}}'
// "tuning":[{"objective":"control","level":"hard","players":1,"rules":{"extraEvilHero":false}}] adds digital tuning entries (src/engine/tuning.ts).
// "packDelta":{"herds":{"hp":1,"attack":0,"speed":0,"kind":"support"}} adds to every unit of a faction (kind optional; "herds#2" for a second patch of the same side); "mechanics":{"herdsRun":2} and "empire":{"sparkSpeed":2} patch FACTION_MECHANICS / EMPIRE (G2 balance of the new factions).
// "digitalBonus":{"horde":{"hero":{"hp":1,"attack":1},"support":{"hp":1,"attack":1}}} replaces the per-faction digital bonus (src/engine/factionBonus.ts; scripts/sim/tuneFactions.ts uses it).
// "digitalStats":{"unicornKing":{"hp":10}} changes the digital ruleset's own numbers (DIGITAL_STATS). Applied once when a simulation process starts (worker processes inherit the variable).

import { DIGITAL_TUNING } from '../../src/engine/tuning';
import { AUTO_TUNING } from '../../src/engine/tuningAuto';
import { FACTION_DIGITAL_BONUS, TIER_BONUS, TIER_BONUS_DUEL } from '../../src/engine/factionBonus';
import { ABILITY, ARENA_RULES, ARTIFACT, BOSS, CONTROL, DIGITAL_STATS, GUARDIAN_LAIRS, ITEM_EFFECT, MAP_VARIANTS, REALM_ROUNDS, UNITS } from '../../src/engine/data';
import { BOT_FIGHT } from '../../src/engine/ai/adventureAi';
import { BATTLE_TACTICS, HERO_GUARD } from '../../src/engine/ai/battleAi';
import { DEFAULT_RULES, LEVEL_RULES, type Level } from '../../src/engine/types';
import { EMPIRE, FACTION_MECHANICS } from '../../src/engine/empire';
import { GROWTH } from '../../src/engine/growth';
import { ELEM } from '../../src/engine/spellsElemental';
import { SPELLS, type SpellId } from '../../src/engine/magic';
import { ARTIFACT_BY_ID, EXPERIMENTAL_SETS, type SetId } from '../../src/engine/sites';

// TACTICS_PARTS='' plays every battle with the old tactics of the bot, TACTICS_PARTS=hit,first with some parts of the new one (backlog 113).
if (process.env.TACTICS_PARTS !== undefined) BATTLE_TACTICS.parts = new Set(process.env.TACTICS_PARTS.split(',').filter(Boolean));

const raw = process.env.SIM_OVERRIDE;
if (raw) {
  const o = JSON.parse(raw);
  for (const [id, patch] of Object.entries(o.units ?? {})) Object.assign(UNITS[id], patch);
  for (const [id, patch] of Object.entries(o.digitalStats ?? {})) DIGITAL_STATS[id] = { ...DIGITAL_STATS[id], ...(patch as object) };
  for (const [key, d] of Object.entries(o.packDelta ?? {}) as Array<[string, any]>) for (const u of Object.values(UNITS)) if (u.side === key.split("#")[0] && (!d.kind || u.kind === d.kind)) { u.hp += d.hp ?? 0; u.attack += d.attack ?? 0; u.speed += d.speed ?? 0; }
  for (const [race, b] of Object.entries(o.digitalBonus ?? {})) (FACTION_DIGITAL_BONUS as Record<string, unknown>)[race] = b;
  // "tierBonus":{"expedition":{"tides":{"hero":{"hp":1,"attack":0},"support":{"hp":0,"attack":2}}}} sets a faction's own bonus on a simpler level (factionBonus.ts TIER_BONUS).
  for (const [tier, t] of Object.entries(o.tierBonus ?? {})) Object.assign((TIER_BONUS[tier] ??= {}), t);
  // "tierBonusDuel":{"empire":{"horde":{…}}} the same for Boss and Artefakt (factionBonus.ts TIER_BONUS_DUEL).
  for (const [tier, t] of Object.entries(o.tierBonusDuel ?? {})) Object.assign((TIER_BONUS_DUEL[tier] ??= {}), t);
  Object.assign(FACTION_MECHANICS, o.mechanics ?? {});
  Object.assign(EMPIRE, o.empire ?? {});
  // "noAuto":true leaves out the generated tuning (scripts/sim/tuneLevels.ts measures against the hand-made entries only).
  if (o.noAuto) for (const e of AUTO_TUNING) DIGITAL_TUNING.splice(DIGITAL_TUNING.indexOf(e), 1);
  DIGITAL_TUNING.push(...(o.tuning ?? []));
  Object.assign(ABILITY, { ...o.ability });
  if (o.control) Object.assign(CONTROL, { ...o.control, roundsToWin: { ...CONTROL.roundsToWin, ...o.control.roundsToWin } });
  Object.assign(ITEM_EFFECT, o.items ?? {});
  for (const [g, side] of Object.entries(o.lairs ?? {})) GUARDIAN_LAIRS[g].side = side as 'dawn' | 'horde';
  // "growth":{"hordeRoundXp":0} patches the numbers of hero growth.
  Object.assign(GROWTH, o.growth ?? {});
  if (o.boss) Object.assign(BOSS.hp, o.boss.hp);
  // "bossNumbers":{"teamFactor":0.6,"tierHp":{"realm":1.5},"tierAttack":{"empire":2}} patches the Boss of a rivalry (backlog 106 D).
  if (o.bossNumbers) {
    if (o.bossNumbers.teamFactor !== undefined) BOSS.teamFactor = o.bossNumbers.teamFactor;
    Object.assign(BOSS.tierHp, o.bossNumbers.tierHp ?? {});
    Object.assign(BOSS.tierAttack, o.bossNumbers.tierAttack ?? {});
  }
  // "botFight":{"safeHeroKept":0.5} patches the bots' judgement of fights (ai/adventureAi.ts BOT_FIGHT).
  Object.assign(BOT_FIGHT, o.botFight ?? {});
  // "heroGuard":{"lethal":6} patches how a bot keeps its hero alive in battle (ai/battleAi.ts HERO_GUARD).
  Object.assign(HERO_GUARD, o.heroGuard ?? {});
  if (o.artifact) Object.assign(ARTIFACT, o.artifact);
  Object.assign(ARENA_RULES, o.arena ?? {});
  // Experimental magic (docs/zasady/MAGIA_ZYWIOLOW.md): "elem":{"beamDamage":1} patches ELEM, "spells":{"clearDew":{"mana":2}} a spell's mana or circle,
  // "elemArtifacts":{"rootStaff":{"attack":-1}} an experimental artifact, "elemSets":{"bloodOath":[{"count":2,"attack":2}]} the tiers of a set.
  Object.assign(ELEM, o.elem ?? {});
  for (const [id, patch] of Object.entries(o.spells ?? {})) Object.assign(SPELLS[id as SpellId], patch);
  for (const [id, patch] of Object.entries(o.elemArtifacts ?? {})) Object.assign(ARTIFACT_BY_ID[id], patch);
  for (const [id, tiers] of Object.entries(o.elemSets ?? {})) (tiers as object[]).forEach((t, i) => Object.assign(EXPERIMENTAL_SETS[id as SetId]!.tiers![i], t));
  // "realmRounds":{"relic":2.5} changes the longer round limit of the levels Królestwo and Imperium (by goal).
  Object.assign(REALM_ROUNDS.factor, o.realmRounds ?? {});
  Object.assign(DEFAULT_RULES, o.rules ?? {});
  for (const [level, patch] of Object.entries(o.levels ?? {})) Object.assign(LEVEL_RULES[level as Level].rules, patch);
  for (const [size, patch] of Object.entries(o.maps ?? {})) Object.assign(MAP_VARIANTS[size as keyof typeof MAP_VARIANTS], patch);
}
