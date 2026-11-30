// Does the bot use every unit's ability well? (backlog 105, layer 1.) Each unit fights the same panel of opponents twice on the same seeds:
// with its ability and without it (only its own ability is switched off). The gain is the mean score with it minus without it
// (score: unitDuel.ts, 0-1; a win counts more the more Życie was kept). Usage: the share of battles with the ability in which the bot
// used it on purpose (an ability action, an attack with the ability, or the ability marked used); passive abilities show 0 there.
// Formats: alone, with one plain ally, and in a team of three (unitDuel.ts).
// Usage: npx tsx scripts/sim/zdolnosci.ts [battles per opponent and format = 4] [unit ids comma separated = all]
//   SIM_WORKERS=n: the number of processes (default 80% of the cores). Writes .tmp/zdolnosci.json.
// Prints the units from the smallest gain: a gain at or below zero means the bot uses the ability badly, or the ability is weak.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { UNITS } from '../../src/engine/data';
import { UNIT_POTENTIAL } from '../../src/engine/unitPotential';
import { duel, type Format } from './unitDuel';

const FORMATS: Format[] = ['1v1', 'ally', 'team'];

/** Opponents: PANEL units spread evenly over the potential table, from the weakest to the strongest. */
const PANEL = 24;
function panel(): string[] {
  const ids = Object.keys(UNIT_POTENTIAL).filter((id) => id !== 'tentacle').sort((x, y) => UNIT_POTENTIAL[x] - UNIT_POTENTIAL[y]);
  return Array.from({ length: PANEL }, (_, i) => ids[Math.round((i * (ids.length - 1)) / (PANEL - 1))]);
}

interface UnitResult {
  id: string;
  /** Per format: the sums over the battles. */
  formats: Record<string, { on: number; off: number; winOn: number; winOff: number; used: number; n: number }>;
}

function measure(id: string, per: number): UnitResult {
  const r: UnitResult = { id, formats: {} };
  const foes = panel().filter((f) => f !== id);
  for (const format of FORMATS) {
    const c = (r.formats[format] = { on: 0, off: 0, winOn: 0, winOff: 0, used: 0, n: 0 });
    foes.forEach((foe, fi) => {
      for (let k = 0; k < per; k++) {
        const seed = 1 + fi * 1000 + k;
        const on = duel(seed, id, foe, format);
        const off = duel(seed, id, foe, format, { noAbilityA: true });
        c.on += on.score;
        c.off += off.score;
        c.winOn += on.win;
        c.winOff += off.win;
        c.used += on.aUsed ? 1 : 0;
        c.n++;
      }
    });
  }
  return r;
}

async function main() {
  const args = process.argv.slice(2);
  const per = Number(args[0] ?? 4);
  const ids = (args[1] ? args[1].split(',') : Object.keys(UNITS)).filter((id) => UNITS[id].ability !== 'none');
  for (const id of ids) if (!UNITS[id]) throw new Error(`Nie ma jednostki ${id}`);
  const t0 = Date.now();
  const workers = Number(process.env.SIM_WORKERS) || Math.max(1, Math.round(cpus().length * 0.8));
  const CHUNK = 3;
  const results: UnitResult[] = [];
  let next = 0;
  const self = fileURLToPath(import.meta.url);
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < ids.length) {
      const chunk = ids.slice(next, next + CHUNK);
      next += CHUNK;
      const out = await new Promise<string>((resolve, reject) =>
        execFile('node', ['--import', 'tsx', self, '--worker', chunk.join(','), String(per)], { maxBuffer: 64 << 20 }, (err, o) => (err ? reject(err) : resolve(o))),
      );
      results.push(...JSON.parse(out));
      process.stderr.write(`\r${results.length}/${ids.length} jednostek`);
    }
  }));
  process.stderr.write('\n');
  mkdirSync('.tmp', { recursive: true });
  writeFileSync('.tmp/zdolnosci.json', JSON.stringify(results));
  const rows = results.map((r) => {
    const f = Object.values(r.formats);
    const n = f.reduce((a, c) => a + c.n, 0);
    const gain = (fmt: string) => (r.formats[fmt].on - r.formats[fmt].off) / r.formats[fmt].n;
    return {
      r,
      gain: f.reduce((a, c) => a + c.on - c.off, 0) / n,
      solo: gain('1v1'),
      ally: gain('ally'),
      team: gain('team'),
      winOn: f.reduce((a, c) => a + c.winOn, 0) / n,
      winOff: f.reduce((a, c) => a + c.winOff, 0) / n,
      used: f.reduce((a, c) => a + c.used, 0) / n,
    };
  });
  rows.sort((x, y) => x.gain - y.gain);
  console.log(`${ids.length} jednostek, ${PANEL} przeciwników, ${per} bitwy na przeciwnika i format (ze zdolnością i bez), ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log('zysk = średni wynik ze zdolnością minus bez niej (wynik 0-1); użycie = w ilu bitwach bot jej użył (0% przy biernych)');
  console.log('jednostka                       zdolność                     zysk   1na1  z sojusz.  drużyna  wygr. z / bez   użycie');
  for (const x of rows) {
    const u = UNITS[x.r.id];
    const pct = (v: number) => `${(v * 100).toFixed(0)}%`;
    console.log(`${u.name.slice(0, 31).padEnd(31)} ${(u.abilityName ?? u.ability).slice(0, 26).padEnd(26)} ${x.gain >= 0 ? '+' : ''}${x.gain.toFixed(3)} ${x.solo.toFixed(3).padStart(6)} ${x.ally.toFixed(3).padStart(9)} ${x.team.toFixed(3).padStart(8)}  ${pct(x.winOn).padStart(5)} / ${pct(x.winOff).padEnd(5)} ${pct(x.used).padStart(6)}`);
  }
}

if (process.argv[2] === '--worker') {
  process.stdout.write(JSON.stringify(process.argv[3].split(',').map((id) => measure(id, Number(process.argv[4])))));
} else {
  await main();
}
