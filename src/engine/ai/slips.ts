// The difficulty of a computer player in the digital game (backlog 94): a bot of a lower level now and then makes a worse choice than its best,
// in a few chosen places: a step off its way on the map (the one that counts most: measured 26.11, the battle choices alone move the results by a
// few points), the target of a blow, a blind move in battle, a fight with a stronger hero, a treasure on the way, a skill or a treasure card, a
// purchase, the supports for a battle, the walk back to the Tree. The draw is a hash of the game's state (its random state and the
// number of actions so far) and the place, so the same state always gives the same choice: a saved game, a replay and the server agree.

import { currentActor, ruleTier } from '../game';
import { objectiveOf } from '../objectives';
import type { BotLevel, GameState } from '../types';

/**
 * How often a bot of each level slips at one of those places (0-1). Hard and Very hard play their best; Very hard has the computer's advantages
 * on top (COMPUTER_HANDICAP in types.ts). The author's assumption (26.11): a person plays about as well as a Normal bot. Tuned with
 * `npx tsx scripts/sim/botLevels.ts` (goals control, boss, artifact, maps S/M/L, 150 games a cell): a Normal bot standing in for the person wins
 * 74 percent against Easy (band 65-85), 50 against Normal (45-65), 37 against Hard (30-45), 20 against Very hard (15-30).
 */
// Piekło never slips on any complexity level (no entry in BOT_SLIPS_BY_TIER): its band is 5-15.
export const BOT_SLIPS: Record<BotLevel, number> = { kids: 0.75, normal: 0.25, hard: 0, veryHard: 0, hell: 0 };

/**
 * The rates of a complexity level where they differ from BOT_SLIPS (author 1.12: tune Easy and Very hard by level). Measured with
 * `make sim-trudnosc`; BOT_TIER_RATES='{"realm":{"kids":0.5}}' (scripts/sim/botLevels.ts) tries others without editing the engine.
 * A key "<level>:<goal>" (e.g. "kingdom:control") holds the rates of one goal on that level and comes first (backlog 113 e).
 */
export const BOT_SLIPS_BY_TIER: Record<string, Partial<Record<BotLevel, number>>> = {
  // Measured 1.12 (200 games a cell, mean of the goals; bands 65-85 / 15-30). Without these: Easy 91-92 on Królestwo and Imperium, Very hard
  // 12-16 from Wyprawa up. With them: Easy 77-81, Very hard 17-24 on every level.
  // After the bots began to judge their fights (106 A, B; measured 1.12 evening, 200 games a cell): Hard without slips won 73-75 percent from Osada
  // up (stand-in 25-27, band 30-45); with 0.1 the stand-in wins 38-42 (0.2: 47-49). Very hard on Królestwo 0.12 → 0.17 (stand-in 15 → 20).
  expedition: { veryHard: 0.12 },
  kingdom: { hard: 0.1, veryHard: 0.12 },
  economy: { hard: 0.1, veryHard: 0.15 },
  realm: { kids: 0.55, hard: 0.1, veryHard: 0.17 },
  empire: { kids: 0.55, hard: 0.1, veryHard: 0.15 },
  // Kontrola on Easy (backlog 113 e, measured 3.12, 200 games a cell): with 0.75 the stand-in won 93-98 percent on the four lower levels (band
  // 65-85; the other goals were in it), with 0.5 it wins 70-81. Królestwo and Imperium (0.55) were in the band already.
  'adventure:control': { kids: 0.5 },
  'expedition:control': { kids: 0.5 },
  'kingdom:control': { kids: 0.5 },
  'economy:control': { kids: 0.5 },
};

/** The level of the computer player who must act now, or null (a person, the automaton, the neutrals, a bot without a level: the old games). */
export function actingBotLevel(state: GameState): BotLevel | null {
  const actor = currentActor(state);
  if (actor.kind !== 'bot') return null;
  return state.players.find((p) => p.id === actor.playerId)?.botLevel ?? null;
}

/** A number in [0, 1) from the game's state and the place of the choice. */
function roll(state: GameState, place: string): number {
  let h = (state.rng ^ Math.imul(state.actionCount + 1, 0x9e3779b1)) | 0;
  for (let i = 0; i < place.length; i++) h = Math.imul(h ^ place.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** One of `n` choices picked by the same draw (for a slip that takes some other option than the best one). */
export function slipPick(state: GameState, place: string, n: number): number {
  return Math.floor(roll(state, `${place}#`) * n);
}

/** Whether the bot acting now makes the worse choice at `place` this time. */
export function slips(state: GameState, place: string): boolean {
  const level = actingBotLevel(state);
  if (!level) return false;
  const tier = ruleTier(state.rules);
  const rate = BOT_SLIPS_BY_TIER[`${tier}:${objectiveOf(state)}`]?.[level] ?? BOT_SLIPS_BY_TIER[tier]?.[level] ?? BOT_SLIPS[level];
  return rate > 0 && roll(state, place) < rate;
}
