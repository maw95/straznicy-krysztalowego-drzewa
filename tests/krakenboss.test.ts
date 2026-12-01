import { describe, expect, it } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { applyActionInPlace, createGame } from '../src/engine/game';
import { setupWith } from '../scripts/sim/core';

// The Kraken's lair is a neutral encounter; the bots' walk to the Boss once refused to enter it, so the game idled to the round limit.
describe('Kraken as the Boss', () => {
  it('is fought: the bots walk into its lair and wound it when ready', () => {
    Object.assign(process.env, { SIM_DIGITAL: '1', SIM_OBJECTIVE: 'boss', SIM_GROWTH: '1' });
    let fought = 0;
    let seen = 0;
    for (let seed = 1; seed < 120 && seen < 4; seed++) {
      const s = createGame(setupWith('short', 'coop1', ['full'], seed));
      if (s.boss!.guardian !== 'kraken') continue;
      for (let i = 0; i < 30000 && s.phase !== 'over'; i++) {
        const a = chooseAction(s);
        if (!a) break;
        applyActionInPlace(s, a);
      }
      // A game decided in the first rounds (the other side wins at once) never gets to the lair: it says nothing about the walk.
      if (s.round <= 2 && !s.boss!.slain && s.boss!.hits.dawn + s.boss!.hits.horde === 0) continue;
      seen++;
      if (s.boss!.hits.dawn + s.boss!.hits.horde > 0 || s.boss!.slain) fought++;
    }
    expect(seen).toBeGreaterThan(0);
    // A lone hero goes in only once it would win (backlog 106), so not every game gets there.
    expect(fought).toBeGreaterThan(0);
  });
});
