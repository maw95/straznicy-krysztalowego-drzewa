// Does the bot keep its hero alive in battle? (backlog 106 E, author 1.12: a player keeps the hero alive first, even at the cost of the supports.)
// Collects the starts of real battles from Normal bot games (levels Osada and Księstwo, goals Kontrola and Artefakt; a hero attacks guardians or
// another hero), then plays each one to the end with today's battle bot: how often the attacker wins, and how often its hero falls (in a won and in
// a lost battle). The same battles every run, so two settings compare without the noise of whole games.
// Usage: npx tsx scripts/sim/bohater-w-bitwie.ts [games to collect from = 120]   (SIM_OVERRIDE works, e.g. {"heroGuard":{"lethal":0}})
//   The battles are collected once (without SIM_OVERRIDE's effect on the map: run --collect first) into .tmp/sim/bitwy-bohatera.json and then reused.
import './override';
import { levelSetup } from './botLevels';
import { createGame, applyActionInPlace } from '../../src/engine/game';
import { chooseAction } from '../../src/engine/ai';
import { copyState } from '../../src/engine/copy';
import type { GameState } from '../../src/engine/types';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const FILE = '.tmp/sim/bitwy-bohatera.json';

const n = Number(process.argv.find((x) => /^\d+$/.test(x)) ?? 120);
const collect = process.argv.includes('--collect') || !existsSync(FILE);
const starts: GameState[] = collect ? [] : JSON.parse(readFileSync(FILE, 'utf8'));
if (collect) for (const tier of ['kingdom', 'economy']) for (let k = 1; k <= n / 2; k++) {
  const { setup } = levelSetup((k % 2 ? 'control' : 'artifact') as never, 'medium', 'normal', tier as never, k);
  const s = createGame(setup);
  for (let i = 0; i < 40000 && s.phase !== 'over'; i++) {
    const a = chooseAction(s);
    if (!a) break;
    const wasAdventure = s.phase === 'adventure';
    applyActionInPlace(s, a);
    if (wasAdventure && s.phase === 'battle' && s.battle && s.battle.attacker !== 'neutral') starts.push(copyState(s));
  }
}
if (collect) {
  mkdirSync('.tmp/sim', { recursive: true });
  writeFileSync(FILE, JSON.stringify(starts));
}
let won = 0, wonDead = 0, lostDead = 0, defenderHeroDead = 0, withHeroFoe = 0;
for (const start of starts) {
  const s = copyState(start);
  const side = s.battle!.attacker, hero = s.battle!.attackerHero, foe = s.battle!.defenderHero;
  for (let i = 0; i < 3000 && s.phase === 'battle'; i++) {
    const a = chooseAction(s);
    if (!a) break;
    applyActionInPlace(s, a);
  }
  const ok = s.lastBattle?.winner === side;
  const dead = !s.heroes[hero]?.alive;
  if (ok) { won++; if (dead) wonDead++; } else if (dead) lostDead++;
  if (foe) { withHeroFoe++; if (!s.heroes[foe]?.alive) defenderHeroDead++; }
}
const pct = (a: number, b: number) => `${((100 * a) / Math.max(1, b)).toFixed(1)}%`;
console.log(`bitew ${starts.length}: atakujący wygrywa ${pct(won, starts.length)}; jego bohater ginie: w wygranej ${pct(wonDead, won)}, w przegranej ${pct(lostDead, starts.length - won)}, razem ${pct(wonDead + lostDead, starts.length)}; bohater obrońcy ginie ${pct(defenderHeroDead, withHeroFoe)} (z ${withHeroFoe})`);
