// Worth of the treasures in battle: the same 6 on 6 arena battles between bots with and without one treasure in the hands of one side.
// Usage: npx tsx scripts/sim/skarby.ts [battles per treasure = 60] [kind,kind (default: all; "brak" = none)]

import { chooseAction } from '../../src/engine/ai';
import { DIGITAL_TREASURES, FACTION_HEROES, ITEMS, type ItemKind } from '../../src/engine/data';
import { giveTreasure } from '../../src/engine/dev';
import { PLAYABLE_IDS } from '../../src/engine/factions';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { seatTable } from '../../src/engine/teams';
import { arenaSetup } from '../../src/engine/types';

const games = Number(process.argv[2] ?? 60);
const kinds = process.argv[3]?.split(',') ?? ['brak', 'resurrection', ...DIGITAL_TREASURES.filter((k) => ITEMS[k].usableIn.includes('battle'))];
for (const kind of kinds) {
  let won = 0;
  let used = 0;
  for (let g = 0; g < games; g++) {
    // Every pair of battles swaps the sides, so the factions weigh the same.
    const pair = g >> 1;
    const a = PLAYABLE_IDS[pair % PLAYABLE_IDS.length];
    const b = PLAYABLE_IDS[(pair * 3 + 1 + pair) % PLAYABLE_IDS.length === pair % PLAYABLE_IDS.length ? (pair + 1) % PLAYABLE_IDS.length : (pair * 3 + 1 + pair) % PLAYABLE_IDS.length];
    const seat = (race: typeof a, faction: 'dawn' | 'horde') => ({ name: race, faction, race, controller: 'bot' as const, heroId: FACTION_HEROES[race][pair % 3] });
    const made = arenaSetup(seatTable([seat(a, 'dawn'), seat(b, 'horde')]), 900 + pair * 7919, 'normal', 6);
    const state = createGame({ ...made, rules: { ...made.rules, ruleset: 'digital' } });
    const me = g % 2 ? 'horde' : 'dawn';
    let mine = '';
    for (let i = 0; i < 6000 && state.phase !== 'over'; i++) {
      if (!mine && state.battle?.stage === 'fight') {
        // Nobody holds what it drafted: only the treasure measured.
        for (const f of ['dawn', 'horde'] as const) state.factions[f].inventory = [];
        if (kind !== 'brak') giveTreasure(state, me, kind as ItemKind);
        mine = state.factions[me].inventory[0] ?? '-';
      }
      const act = chooseAction(state);
      if (!act) break;
      if (act.type === 'battleItem' && act.itemId === mine) used += 1;
      applyActionInPlace(state, act);
    }
    won += state.winner === me ? 1 : state.winner ? 0 : 0.5;
  }
  console.log(`${kind.padEnd(16)} wygrane ${((100 * won) / games).toFixed(0).padStart(3)}%  użyty ${((100 * used) / games).toFixed(0).padStart(3)}%`);
}
