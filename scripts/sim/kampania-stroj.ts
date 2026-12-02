// The balance lever of one campaign scenario (`Scenario.balance`, see balanceOf in src/engine/campaign.ts): tries steps towards 50 percent of
// wins for the player's stand-in (a Normal bot) against a Normal enemy, like the role tuner, and prints the step to write into the scenario.
// Usage: npx tsx scripts/sim/kampania-stroj.ts <scenario id> [games a step = 120] [start step = the scenario's own] (SIM_WORKERS=n)
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { CAMPAIGNS } from '../../src/engine/campaign';

const id = process.argv[2];
const games = Number(process.argv[3] ?? 120);
const ci = CAMPAIGNS.findIndex((c) => c.scenarios.some((s) => s.id === id));
if (ci < 0) throw new Error(`Nie ma scenariusza ${id}`);
const si = CAMPAIGNS[ci].scenarios.findIndex((s) => s.id === id);
const workers = Number(process.env.SIM_WORKERS) || Math.round(cpus().length * 0.8);

async function probe(k: number): Promise<number> {
  const jobs = Array.from({ length: Math.ceil(games / 5) }, (_, j) => [ci, si, j * 5, Math.min(games, (j + 1) * 5), 'normal'].join(':'));
  let next = 0;
  let sum = 0;
  let n = 0;
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const out = await new Promise<string>((ok, bad) => execFile('node', ['--import', 'tsx', 'scripts/sim/kampania.ts'], { env: { ...process.env, CELL: job, KAMP_BALANCE: String(k) }, maxBuffer: 1 << 26 }, (e, o) => (e ? bad(e) : ok(o))));
      for (const r of JSON.parse(out.trim().split('\n').pop()!) as Array<{ win: number }>) { sum += r.win; n++; }
    }
  }));
  return (100 * sum) / n;
}

const tried: Array<[number, number]> = [];
let k = Number(process.argv[4] ?? CAMPAIGNS[ci].scenarios[si].balance ?? 0);
for (let i = 0; i < 8; i++) {
  const p = await probe(k);
  tried.push([k, Math.round(p)]);
  console.log(`${id}  krok ${k}: ${p.toFixed(1)}%`);
  if (Math.abs(p - 50) <= 5) break;
  const other = tried.find(([, q]) => (q - 50) * (p - 50) < 0);
  if (other && Math.abs(other[0] - k) <= 1) break;
  const dir = p < 50 ? 1 : -1;
  const next = other ? Math.round((other[0] + k) / 2) : k + dir * (Math.abs(p - 50) > 20 ? 2 : 1);
  if (next < -9 || next > 8 || tried.some(([s]) => s === next)) break;
  k = next;
}
const best = tried.reduce((a, b) => (Math.abs(b[1] - 50) < Math.abs(a[1] - 50) ? b : a));
console.log(`=== ${id}: balance ${best[0]} (${best[1]}%)  próby: ${tried.map(([s, p]) => `${s}→${p}`).join(', ')}`);
