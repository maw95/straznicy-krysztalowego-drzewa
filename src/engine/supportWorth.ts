// How much a bot values one of its supports: which ones go into the battle team and how strong a team looks when the bot weighs a fight
// (backlog 105 C). Measured 30.11.2026 against the potential of single units and the contribution in a hero's team (scripts/sim/grupa.ts):
// neither picks better in whole games (raport-frakcji.ts ab), so the card formula stays. The garrison keeps its own (kingdom.ts).

import { UNITS, type TeamId } from './data';

/** The card formula: Życie + 1.5 × Atak, +2 for a shooter. */
export const cardWorth = (id: string): number => UNITS[id].hp + UNITS[id].attack * 1.5 + (UNITS[id].attackType === 'ranged' ? 2 : 0);

/**
 * The bot's value of a support. Simulations may swap `value` (scripts/sim) to compare formulas; the game never does.
 * `team` lets a simulation give one side another formula.
 */
export const SUPPORT_WORTH: { value: (id: string, team?: TeamId) => number } = { value: (id) => cardWorth(id) };

export const supportWorth = (id: string, team?: TeamId): number => SUPPORT_WORTH.value(id, team);
