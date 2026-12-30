// Worth of the relics of the Turniej: a bot plays the person's seat of one stage with one relic held, against the same battles without any.
// Usage: npx tsx scripts/sim/relikwie.ts [battles per relic = 60] [stage = 4 (0-based)] [relic,relic (default: all; "brak" = none)]

import { chooseAction } from '../../src/engine/ai';
import { expeditionHeroes, expeditionSetup, newRun, personTeam, RELICS } from '../../src/engine/expedition';
import { applyActionInPlace, createGame } from '../../src/engine/game';

const games = Number(process.argv[2] ?? 60);
const stage = Number(process.argv[3] ?? 4);
const wanted = process.argv[4]?.split(',') ?? ['brak', ...RELICS.map((r) => r.id)];
const heroes = expeditionHeroes().filter((h) => h !== 'braveDuck');

for (const id of wanted) {
  const t0 = Date.now();
  let won = 0;
  let played = 0;
  for (let g = 0; g < games; g++) {
    const setup = expeditionSetup({ ...newRun(500 + g * 7919, heroes[(g * 7) % heroes.length]), cleared: stage, relics: id === 'brak' ? [] : [id] });
    const me = personTeam(setup);
    const state = createGame(setup);
    for (let i = 0; i < 6000 && state.phase !== 'over'; i++) {
      const a = chooseAction(state);
      if (!a) break;
      applyActionInPlace(state, a);
    }
    if (state.phase !== 'over') continue;
    played += 1;
    won += state.winner === me ? 1 : state.winner ? 0 : 0.5;
  }
  console.log(`${id.padEnd(14)} ${((100 * won) / Math.max(1, played)).toFixed(0).padStart(3)}%  (${played} bitew, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
