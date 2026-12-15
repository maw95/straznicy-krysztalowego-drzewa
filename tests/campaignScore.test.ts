// The score of a won campaign scenario and the check of a campaign set-up sent to the server (src/engine/campaignScore.ts, backlog 110).

import { describe, expect, it } from 'vitest';
import { CAMPAIGNS, scenarioSetup } from '../src/engine/campaign';
import { CAMPAIGN_POINTS, campaignSetupValid, scenarioScore } from '../src/engine/campaignScore';
import { createGame } from '../src/engine/game';
import type { GameState } from '../src/engine/types';

const campaign = CAMPAIGNS[0];
const first = campaign.scenarios[0];

/** A finished game of the first scenario with the given result and counts. */
function finished(over: { winner: 'dawn' | 'horde'; round: number; heroDeaths?: number; supportDeaths?: number; level?: 'kids' | 'normal' | 'hard' }): GameState {
  const s = createGame(scenarioSetup(campaign, first, 4, {}, over.level ?? 'normal', 'Ala'));
  s.phase = 'over';
  s.winner = over.winner;
  s.round = over.round;
  s.stats.heroDeaths.dawn = over.heroDeaths ?? 0;
  s.stats.supportDeaths.dawn = over.supportDeaths ?? 0;
  return s;
}

describe('the campaign score', () => {
  it('nothing for a loss or an ordinary game', () => {
    expect(scenarioScore(finished({ winner: 'horde', round: 3 }))).toBeNull();
    const plain = createGame({ ...scenarioSetup(campaign, first, 4), campaign: undefined });
    plain.phase = 'over';
    plain.winner = 'dawn';
    expect(scenarioScore(plain)).toBeNull();
  });

  it('a quick clean win scores the most; losses and time take from it', () => {
    const P = CAMPAIGN_POINTS;
    const best = scenarioScore(finished({ winner: 'dawn', round: 1 }))!;
    const holdsOut = first.objective === 'survival' && !first.second;
    expect(best.total).toBe(P.win + (holdsOut ? P.speed / 2 : P.speed) + P.hero + P.army);
    const late = finished({ winner: 'dawn', round: 1 });
    late.round = late.roundLimit;
    late.stats.heroDeaths.dawn = 1;
    late.stats.supportDeaths.dawn = 4;
    const worse = scenarioScore(late)!;
    expect(worse.hero).toBe(0);
    expect(worse.army).toBe(Math.round(P.army - 4 * P.armyPerLoss));
    if (!holdsOut) expect(worse.speed).toBe(0);
    expect(worse.total).toBeLessThan(best.total);
  });

  it('the difficulty multiplies the score', () => {
    const easy = scenarioScore(finished({ winner: 'dawn', round: 2, level: 'kids' }))!;
    const hard = scenarioScore(finished({ winner: 'dawn', round: 2, level: 'hard' }))!;
    expect(hard.total / easy.total).toBeCloseTo(2, 1);
  });
});

describe('the check of a campaign set-up', () => {
  it('the game\'s own set-ups pass, with any name and carried growth within the chapter', () => {
    for (const c of CAMPAIGNS)
      for (const s of c.scenarios) expect(campaignSetupValid(scenarioSetup(c, s, 11, { [s.hero]: { xp: 2, skills: ['might'] } }, 'hard', 'Żaneta'))).toBe(true);
  });

  it('changed rules, a foreign difficulty or growth over the chapter fail', () => {
    const setup = scenarioSetup(campaign, first, 11, {}, 'normal', 'Ala');
    expect(campaignSetupValid({ ...setup, rules: { ...setup.rules, roundLimitBonus: 5 } })).toBe(false);
    expect(campaignSetupValid({ ...setup, seats: setup.seats.map((s) => (s.controller === 'bot' ? { ...s, botLevel: 'veryHard' as const } : s)) })).toBe(false);
    expect(campaignSetupValid({ ...setup, heroStart: { ...setup.heroStart, [first.hero]: { xp: 999 } } })).toBe(false);
    expect(campaignSetupValid({ ...setup, campaign: undefined })).toBe(false);
  });

  it('a burden passes only as the price of the choice before the scenario', () => {
    const at = (i: number, burden: number) => campaignSetupValid(scenarioSetup(campaign, campaign.scenarios[i], 11, {}, 'normal', 'Ala', burden));
    expect(at(3, 1)).toBe(true);
    expect(at(3, 2)).toBe(false);
    expect(at(3, -1)).toBe(false);
    expect(at(1, 1)).toBe(false);
  });
});
