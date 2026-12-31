// What is a unit worth in a group of the game? (backlog 105, layer 2.) Three contexts, each with its own table:
//   druzyna   — a hero's team: the faction's hero and supports with their digital numbers, the faction bot, against another faction's team;
//   straznicy — map guards: three units with the card numbers, the neutral bot, against a hero's team;
//   garnizon  — a settlement's defenders: three supports with their digital numbers behind walls, against a hero's team.
// A unit's contribution = the mean score of its group with it minus the score of the same group with a reference unit in its place (the median
// unit of its kind by potential, ability off), on the same seeds: the same companions, enemies and arena. Score: unitDuel.ts, from the group's side.
// The report compares the contributions with groupPower (today's formula) and with the potential of single units (unitPotential.ts):
// each is fitted as a line over ln(power); R² says how much of the contributions it explains, the residual where it errs most.
// Usage: npx tsx scripts/sim/grupa.ts [battles per unit = 150] [contexts comma separated = all] [--all]
//   --all prints every unit; without it the ones each formula misses most. SIM_WORKERS=n: processes; ONLY=id,id: these units only. Writes .tmp/grupa.json.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { UNITS } from '../../src/engine/data';
import { groupPower } from '../../src/engine/encounters';
import { FACTION_PACKS, PACK_IDS, type PackId } from '../../src/engine/factions';
import { Rng } from '../../src/engine/rng';
import { UNIT_POTENTIAL } from '../../src/engine/unitPotential';
import { fight, type Fighter } from './unitDuel';

const CONTEXTS = ['druzyna', 'straznicy', 'garnizon'] as const;
type Context = (typeof CONTEXTS)[number];
type Kind = 'hero' | 'support' | 'neutral';

const heroesOf = (p: PackId): string[] => [...FACTION_PACKS[p].heroes];
const supportsOf = (p: PackId): string[] => { const f = FACTION_PACKS[p]; return [...f.supports, ...f.tierUnits, ...f.altUnits, f.legend].filter((id) => UNITS[id]); };
const packOf = (id: string): PackId | undefined => PACK_IDS.find((p) => heroesOf(p).includes(id) || supportsOf(p).includes(id));
const NEUTRALS = Object.keys(UNITS).filter((id) => UNITS[id].kind === 'neutral' && id !== 'tentacle');

/** The units a context measures. */
function unitsOf(context: Context): string[] {
  const supports = PACK_IDS.flatMap(supportsOf);
  if (context === 'druzyna') return [...PACK_IDS.flatMap(heroesOf), ...supports];
  return context === 'straznicy' ? [...supports, ...NEUTRALS] : supports;
}

/** The reference of a kind: the median unit by potential among those a context measures. */
function reference(context: Context, kind: Kind): string {
  const pool = unitsOf(context).filter((id) => UNITS[id].kind === kind).sort((x, y) => UNIT_POTENTIAL[x] - UNIT_POTENTIAL[y] || (x < y ? -1 : 1));
  return pool[Math.floor(pool.length / 2)];
}

/** One battle of the group round `unit` (or the reference in its place): the group's score. Everything but the unit is drawn from the seed alone. */
function play(context: Context, unit: string, asRef: boolean, seed: number, k: number): number {
  const rng = new Rng(seed * 7919 + 101);
  const digital = context !== 'straznicy';
  const own = packOf(unit);
  const placed: Fighter = { id: asRef ? reference(context, UNITS[unit].kind as Kind) : unit, digital, noAbility: asRef };
  const mate = (pool: string[]): Fighter => ({ id: rng.pick(pool), digital });
  const mates = !own ? [mate(NEUTRALS), mate(NEUTRALS)]
    : context !== 'druzyna' ? [mate(supportsOf(own)), mate(supportsOf(own))]
      : UNITS[unit].kind === 'hero' ? [mate(supportsOf(own)), mate(supportsOf(own))] : [mate(heroesOf(own)), mate(supportsOf(own))];
  const group = [placed, ...mates];
  const foe = rng.pick(PACK_IDS.filter((p) => p !== own));
  // A team meets a team of its size; guards and walls meet a hero with one to three supports, so strong and weak groups are both told apart.
  const count = context === 'druzyna' ? 2 : 1 + rng.int(3);
  const enemy: Fighter[] = [rng.pick(heroesOf(foe)), ...Array.from({ length: count }, () => rng.pick(supportsOf(foe)))].map((id) => ({ id, digital: true }));
  // A team attacks in half of the battles and defends in the other half; guards and garrisons always defend.
  if (context === 'druzyna' && k % 2 === 0) return fight(seed, group, enemy).score;
  const walls = context === 'garnizon' ? 1 + (k % 2) : undefined;
  return 1 - fight(seed, enemy, group, { guards: context === 'straznicy', walls }).score;
}

interface Result { context: Context; id: string; gain: number; se: number; score: number; n: number; errors: number }

function measure(context: Context, id: string, n: number): Result {
  let sum = 0, squares = 0, score = 0, done = 0, errors = 0;
  for (let k = 0; k < n; k++) {
    const seed = 1 + k;
    try {
      const on = play(context, id, false, seed, k);
      const d = on - play(context, id, true, seed, k);
      sum += d;
      squares += d * d;
      score += on;
      done++;
    } catch (e) {
      if (!errors++) process.stderr.write(`\n${context} ${id} seed ${seed}: ${(e as Error).message}\n`);
    }
  }
  const gain = sum / done;
  return { context, id, gain, se: Math.sqrt(Math.max(0, squares / done - gain * gain) / done), score: score / done, n: done, errors };
}

/** Least squares of y over x: the values it predicts and R². */
function line(x: number[], y: number[]): { fit: number[]; r2: number } {
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const mx = mean(x), my = mean(y);
  const slope = x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / x.reduce((a, v) => a + (v - mx) ** 2, 0);
  const fit = x.map((v) => my + slope * (v - mx));
  const total = y.reduce((a, v) => a + (v - my) ** 2, 0);
  return { fit, r2: 1 - y.reduce((a, v, i) => a + (v - fit[i]) ** 2, 0) / total };
}

function report(context: Context, results: Result[], all: boolean) {
  const signed = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(3)}`;
  console.log(`\n=== ${context} ===`);
  for (const kind of ['hero', 'support', 'neutral'] as Kind[]) {
    const rs = results.filter((r) => UNITS[r.id].kind === kind);
    if (rs.length < 5) continue;
    const gains = rs.map((r) => r.gain);
    const power = line(rs.map((r) => Math.log(groupPower([r.id]))), gains);
    const potential = line(rs.map((r) => Math.log(UNIT_POTENTIAL[r.id])), gains);
    const se = rs.reduce((a, r) => a + r.se, 0) / rs.length;
    console.log(`\n${kind}: ${rs.length} jednostek, odniesienie ${UNITS[reference(context, kind)].name}, średni błąd wkładu ±${(1.96 * se).toFixed(3)}`);
    console.log(`wkład tłumaczą: groupPower R² ${power.r2.toFixed(2)}, potencjał pojedynków R² ${potential.r2.toFixed(2)}`);
    const rows = rs.map((r, i) => ({ r, byPower: r.gain - power.fit[i], byPotential: r.gain - potential.fit[i] })).sort((x, y) => y.byPower - x.byPower);
    const shown = all || rows.length <= 24 ? rows : [...rows.slice(0, 12), ...rows.slice(-12)];
    console.log(`${all ? 'wszystkie' : 'największe pomyłki groupPower'} (błąd + = jednostka warta więcej, niż mówi wzór)`);
    console.log('jednostka                         strona   wkład   siła  potencjał  błąd siły  błąd potencjału');
    for (const x of shown) {
      const u = UNITS[x.r.id];
      console.log(`${u.name.slice(0, 33).padEnd(33)} ${u.side.padEnd(8)} ${signed(x.r.gain)} ${groupPower([x.r.id]).toFixed(1).padStart(6)} ${UNIT_POTENTIAL[x.r.id].toFixed(1).padStart(9)}    ${signed(x.byPower)}     ${signed(x.byPotential)}`);
    }
    if (kind === 'neutral') continue;
    console.log('frakcje: średni wkład / błąd wzoru siły');
    for (const p of PACK_IDS) {
      const mine = rows.filter((x) => packOf(x.r.id) === p);
      if (mine.length) console.log(`  ${p.padEnd(8)} ${signed(mine.reduce((a, x) => a + x.r.gain, 0) / mine.length)} / ${signed(mine.reduce((a, x) => a + x.byPower, 0) / mine.length)}  (${mine.length})`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const all = process.argv.includes('--all');
  const per = Number(args[0] ?? 150);
  const contexts = (args[1] ? args[1].split(',') : [...CONTEXTS]) as Context[];
  for (const c of contexts) if (!CONTEXTS.includes(c)) throw new Error(`Nie ma kontekstu ${c} (są: ${CONTEXTS.join(', ')})`);
  const jobs = contexts.flatMap((c) => unitsOf(c).filter((id) => !process.env.ONLY || process.env.ONLY.split(',').includes(id)).map((id) => `${c}:${id}`));
  const t0 = Date.now();
  const workers = Number(process.env.SIM_WORKERS) || Math.max(1, Math.round(cpus().length * 0.8));
  const CHUNK = 3;
  const results: Result[] = [];
  let next = 0;
  const self = fileURLToPath(import.meta.url);
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < jobs.length) {
      const chunk = jobs.slice(next, next + CHUNK);
      next += CHUNK;
      const out = await new Promise<string>((resolve, reject) =>
        execFile('node', ['--import', 'tsx', self, '--worker', chunk.join(','), String(per)], { maxBuffer: 64 << 20 }, (err, o, e) => {
          if (e) process.stderr.write(e);
          if (err) reject(err);
          else resolve(o);
        }),
      );
      results.push(...JSON.parse(out));
      process.stderr.write(`\r${results.length}/${jobs.length} pomiarów`);
    }
  }));
  process.stderr.write('\n');
  mkdirSync('.tmp', { recursive: true });
  writeFileSync('.tmp/grupa.json', JSON.stringify(results));
  console.log(`${per} bitew na jednostkę i kontekst (z nią i z odniesieniem), ${((Date.now() - t0) / 1000).toFixed(0)} s, błędne bitwy: ${results.reduce((a, r) => a + r.errors, 0)}`);
  for (const c of contexts) report(c, results.filter((r) => r.context === c).sort((a, b) => (a.id < b.id ? -1 : 1)), all);
}

if (process.argv[2] === '--worker') {
  process.stdout.write(JSON.stringify(process.argv[3].split(',').map((job) => {
    const [context, id] = job.split(':') as [Context, string];
    return measure(context, id, Number(process.argv[4]));
  })));
} else {
  await main();
}
