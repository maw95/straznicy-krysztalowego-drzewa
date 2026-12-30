// Experimental magic (backlog 96, docs/zasady/MAGIA_ZYWIOLOW.md): what each battle spell is worth in a fight. A hero of level LEVEL that knows one spell (and has
// its natural mana) fights an enemy hero of the same level that knows none, each with its starting supports, in the digital Królestwo. Every spell is played
// on the same games from both seats; the result is the win rate of the side with the spell, and the difference to the same games with no spell at all.
//   npx tsx scripts/sim/czary.ts [games per spell and seat = 60] [level = 5]     SIM_SPELLS=a,b (only these), SIM_WORKERS (default 12)
// `make sim-czary [GAMES=n] [LEVEL=n]`. Writes .tmp/czary.json.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { ALL_SPELL_IDS, SPELLS, type SpellId } from '../../src/engine/magic';
import { heroDuel } from './heroDuel';

const LEVEL = Number(process.argv[3] ?? 5);

/** SIM_FOE=bolt,mend: the spells the enemy hero knows (none by default); Wyssanie Many and Zgaszenie Uroku need one. */
const FOE = (process.env.SIM_FOE?.split(',').filter(Boolean) ?? []) as SpellId[];

function battle(k: number, spell: SpellId | 'none', caster: 'dawn' | 'horde'): { win: number; casts: number } {
  return heroDuel(k, LEVEL, caster, { spells: spell === 'none' ? [] : [spell] }, { spells: FOE });
}

const allSpells = (): Array<SpellId | 'none'> => ['none', ...(process.env.SIM_SPELLS?.split(',') as SpellId[] ?? ALL_SPELL_IDS.filter((id) => SPELLS[id].where === 'battle'))];

if (process.argv[2] === '--job') {
  const spell = process.argv[4] as SpellId | 'none';
  const games = Number(process.argv[5]);
  let win = 0, casts = 0;
  for (let k = 0; k < games; k++) for (const side of ['dawn', 'horde'] as const) {
    const r = battle(k, spell, side);
    win += r.win;
    casts += r.casts;
  }
  process.stdout.write(JSON.stringify({ spell, win: win / (2 * games), casts: casts / (2 * games) }));
} else {
  const games = Number(process.argv[2] ?? 60);
  const spells = allSpells();
  const workers = Math.min(Number(process.env.SIM_WORKERS) || 12, Math.max(1, cpus().length - 4));
  const self = fileURLToPath(import.meta.url);
  const started = Date.now();
  const results: Array<{ spell: string; win: number; casts: number }> = [];
  const queue = [...spells];
  await Promise.all(Array.from({ length: workers }, async () => {
    while (queue.length) {
      const spell = queue.shift()!;
      const out = await new Promise<string>((ok, bad) => execFile('nice', ['node', '--import', 'tsx', self, '--job', String(LEVEL), spell, String(games)], { maxBuffer: 1 << 26 }, (e, o) => (e ? bad(e) : ok(o))));
      results.push(JSON.parse(out));
    }
  }));
  const base = results.find((r) => r.spell === 'none')!.win;
  mkdirSync('.tmp', { recursive: true });
  writeFileSync(process.env.SIM_OUT ?? '.tmp/czary.json', JSON.stringify({ level: LEVEL, games, base, results }, null, 1));
  console.log(`Czary w bitwie: bohater poz. ${LEVEL} zna jeden czar, wróg ${FOE.length ? FOE.join(', ') : 'żadnego'}; ${games} bitew × 2 strony na czar, ${((Date.now() - started) / 1000).toFixed(0)} s`);
  console.log(`Bez czaru: strona „rzucająca” wygrywa ${(base * 100).toFixed(1)}% (to tylko strona i los)\n`);
  console.log('czar'.padEnd(24) + 'krąg'.padStart(5) + 'mana'.padStart(5) + '  wygrane'.padStart(9) + '   zysk'.padStart(8) + '  rzuty/bitwę');
  for (const r of results.filter((x) => x.spell !== 'none').sort((x, y) => y.win - x.win)) {
    const d = SPELLS[r.spell as SpellId];
    console.log(`${(d.name + (d.experimental ? ' *' : '')).padEnd(24)}${String(d.circle).padStart(5)}${String(d.mana).padStart(5)}${`${(r.win * 100).toFixed(1)}%`.padStart(9)}${`${((r.win - base) * 100 >= 0 ? '+' : '')}${((r.win - base) * 100).toFixed(1)}`.padStart(8)}${r.casts.toFixed(1).padStart(10)}`);
  }
}
