// The window of a map hex tells the guards' numbers as the battle will have them, and the Kraken's tentacles are not listed as creatures of their own.
import { describe, expect, it } from 'vitest';
import { makeBattleUnit } from '../src/engine/battle';
import { namedFoes } from '../src/engine/encounters';
import { createGame } from '../src/engine/game';
import { guardStats } from '../src/ui/mapTileInfo';
import { setup } from './helpers/engine';

describe('guards on the map', () => {
  it('shows the Życie and Atak of this game\'s scale, not of the small one', () => {
    const s = createGame(setup({}, { ruleset: 'digital', heroGrowth: true, statScale: 3, hpScale: 3 }));
    const guards = Object.values(s.crystals).filter((c) => c.guardian);
    expect(guards.length).toBeGreaterThan(0);
    for (const c of guards) expect(guardStats(s, c.at, c.guardian!).hp).toBe(makeBattleUnit(c.guardian!, 'neutral', false, 3, 3).maxHp);
    // Król Burzy: 30 Życia and 3 Atak on the card, one more as a shooter, times three.
    expect(guardStats(s, guards[0].at, 'stormKing')).toEqual({ hp: 90, attack: 12, speed: 4 });
  });
  it('names the Kraken without its tentacles', () => {
    expect(namedFoes(['kraken', 'tentacle', 'tentacle', 'pincer'])).toEqual(['kraken', 'pincer']);
  });
});
