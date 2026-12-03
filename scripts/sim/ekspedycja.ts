// Expedition by faction: a bot plays the person's seat of an Expedition stage (no relics), and the win rate is shown per faction of the person and stage.
// It answers "is the run about as hard whichever faction the person leads?" (the stages were tuned for Przymierze against the Horde).
// Usage: npx tsx scripts/sim/ekspedycja.ts [runs per hero and stage = 6] [stages = 0,3,6,7]

import { chooseAction } from '../../src/engine/ai';
import { expeditionHeroes, expeditionSetup, factionOfHero, newRun, personTeam } from '../../src/engine/expedition';
import { PLAYABLE_IDS } from '../../src/engine/factions';
import { applyActionInPlace, createGame } from '../../src/engine/game';

const runs = Number(process.argv[2] ?? 6);
const stages = (process.argv[3] ?? '0,3,6,7').split(',').map(Number);
const heroes = expeditionHeroes().filter((h) => h !== 'braveDuck');

const rate: Record<string, Record<number, [number, number]>> = {};
const t0 = Date.now();
for (const hero of heroes) {
  const f = factionOfHero(hero);
  for (const stage of stages) {
    for (let r = 0; r < runs; r++) {
      const setup = expeditionSetup({ ...newRun(1000 + r * 7919 + stage, hero), cleared: stage });
      const me = personTeam(setup);
      const s = createGame({ ...setup, seats: setup.seats.map((x) => ({ ...x, controller: 'bot' as const })) });
      for (let i = 0; i < 6000 && s.phase !== 'over'; i++) {
        const a = chooseAction(s);
        if (!a) break;
        applyActionInPlace(s, a);
      }
      if (s.phase !== 'over') continue;
      const cell = ((rate[f] ??= {})[stage] ??= [0, 0]);
      cell[0] += s.winner === me ? 1 : s.winner ? 0 : 0.5;
      cell[1] += 1;
    }
  }
}
console.log(`Ekspedycja: wygrane bota na miejscu gracza (bez relikwii), ${runs} gier na bohatera i etap, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(['frakcja'.padEnd(10), ...stages.map((s) => `etap ${s + 1}`.padStart(9))].join(''));
for (const f of PLAYABLE_IDS) console.log([f.padEnd(10), ...stages.map((s) => { const [w, n] = rate[f]?.[s] ?? [0, 0]; return (n ? `${Math.round((100 * w) / n)}%` : '-').padStart(9); })].join(''));
