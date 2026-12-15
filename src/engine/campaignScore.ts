// The score of a won campaign scenario (backlog 110, author 2.12): the win, the speed, the hero kept alive and the army kept whole, times the
// difficulty of the computer. The game and the server count it with this one function from the final state of the game.

import { CAMPAIGN_LEVELS, choiceBefore, playerSide, scenarioOf, scenarioSetup } from './campaign';
import type { BotLevel, GameState, SetupOptions } from './types';

/** The difficulty of the computer multiplies the whole score of a scenario. */
export const CAMPAIGN_LEVEL_FACTOR: Record<BotLevel, number> = { kids: 0.75, normal: 1, hard: 1.5, veryHard: 2 };

export const CAMPAIGN_POINTS = {
  /** For the win itself. */
  win: 50,
  /** Speed: the full bonus when at least half of the round limit is left, less in proportion. */
  speed: 20,
  /** The scenario's hero never fell. */
  hero: 15,
  /** The army: the full bonus without a fallen support, minus `armyPerLoss` for each one. */
  army: 15,
  armyPerLoss: 1.5,
} as const;

export interface ScenarioScore {
  win: number;
  speed: number;
  hero: number;
  army: number;
  /** The difficulty factor of the computer. */
  factor: number;
  /** (win + speed + hero + army) × factor, rounded. */
  total: number;
}

/** The score of the player's game of a campaign scenario, or null when it is not a won campaign game. */
export function scenarioScore(state: GameState): ScenarioScore | null {
  const run = scenarioOf(state.setup);
  const side = playerSide(state.setup);
  if (!run || state.phase !== 'over' || state.winner !== side) return null;
  const bot = state.setup.seats.find((s) => s.controller === 'bot');
  const factor = CAMPAIGN_LEVEL_FACTOR[bot?.botLevel ?? 'normal'];
  const P = CAMPAIGN_POINTS;
  // Holding out until the last round is the goal itself in the first role of survival: no speed to measure, half of the bonus.
  const holdsOut = run.scenario.objective === 'survival' && !run.scenario.second;
  const left = Math.max(0, state.roundLimit - state.round);
  const speed = holdsOut ? P.speed / 2 : P.speed * Math.min(1, left / Math.max(1, state.roundLimit / 2));
  const hero = state.stats.heroDeaths[side] ? 0 : P.hero;
  const army = Math.max(0, P.army - P.armyPerLoss * state.stats.supportDeaths[side]);
  const win = P.win;
  return { win, speed: Math.round(speed), hero, army: Math.round(army), factor, total: Math.round((win + speed + hero + army) * factor) };
}

/**
 * Whether a set-up sent in as a campaign game is the one the game makes for that scenario: the same rules and map, a campaign difficulty, and the
 * hero's growth within the chapter's bounds (the server checks it before a score counts). Worn artifacts and spells cannot be checked without the
 * scenarios before it, so they are trusted.
 */
export function campaignSetupValid(setup: SetupOptions): boolean {
  const run = scenarioOf(setup);
  if (!run) return false;
  const player = setup.seats.find((s) => s.controller === 'human');
  const bot = setup.seats.find((s) => s.controller === 'bot');
  if (!player || !bot?.botLevel || !CAMPAIGN_LEVELS.some((l) => l.level === bot.botLevel)) return false;
  // A burden only makes the game harder, but it must be the price of the choice that stands before this scenario.
  const burden = setup.campaign?.burden ?? 0;
  if (burden && !choiceBefore(run.campaign, run.scenario)?.choice.options.some((o) => o.cost === burden)) return false;
  const carried = setup.heroStart?.[run.scenario.hero];
  const expected = scenarioSetup(run.campaign, run.scenario, setup.seed, carried ? { [run.scenario.hero]: carried } : {}, bot.botLevel, player.name, burden);
  return JSON.stringify(expected) === JSON.stringify(setup);
}
