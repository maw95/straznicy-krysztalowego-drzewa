// Balancer of one goal on one level for all ten factions (27.12.2026: Artefakt and Boss opened to every faction). Whole games of two Normal bots; every
// step plays a small table (every pair) on NEW games and all the steps together are fitted with one model: the chance of a pair = the strength of the two
// factions + what a point of Życie and of Atak of their supports is worth. So no game is wasted and a step may be small; then every faction moves at once.
//   npx tsx scripts/sim/stroj-cel.ts [steps = 4] [games per pair and step = 36, rounded up to 36]
//   SIM_TIER=expedition|kingdom|economy|realm|empire (default empire), SIM_GOAL=artifact|boss (default artifact), SIM_WORKERS (default 11)
//   FRESH=1 starts again; CHECK=1 plays the final bonus once more on games no step has seen and only reports; NO_HERO_MOVE=1 takes the heroes' +1 map move away (measured 27.12: hardly matters).
//   SIM_OVERRIDE as everywhere. The state (.tmp/sim/cel-<goal>-<tier>.json) lets a run go on; --apply writes TIER_BONUS_DUEL['<tier>:<goal>'].
import './override';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES, type FactionId } from '../../src/engine/data';
import { FACTION_DIGITAL_BONUS, TIER_BONUS, TIER_BONUS_DUEL, type FactionBonus } from '../../src/engine/factionBonus';
import { FACTION_PACKS, PLAYABLE_IDS } from '../../src/engine/factions';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { SPECIALTIES } from '../../src/engine/heroTypes';
import { artifactCarrier } from '../../src/engine/objectives';
import { Rng } from '../../src/engine/rng';
import { assignSlots, raceOf } from '../../src/engine/teams';
import { DEFAULT_RULES, type SetupOptions } from '../../src/engine/types';

const TIERS = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];
const TIER = process.env.SIM_TIER ?? 'empire';
const AT = TIERS.indexOf(TIER);
const GOAL = (process.env.SIM_GOAL ?? 'artifact') as 'artifact' | 'boss';
const KEY = `${TIER}:${GOAL}`;
const RULES = { heroGrowth: true, ...(AT >= 2 ? { kingdom: true } : {}), ...(AT >= 3 ? { economy: true } : {}), ...(AT >= 4 ? { realm: true, experimental: true } : {}), ...(AT >= 5 ? { empire: true } : {}) };
const IDS = [...PLAYABLE_IDS] as FactionId[];
type Bonus = Record<string, FactionBonus>;

/** What the race gets today (game.ts bonusTier): the goal's own entry, the level's duel entry, the level's, the Imperium's. */
const today = (race: FactionId): FactionBonus => structuredClone((TIER_BONUS_DUEL[KEY] ?? TIER_BONUS_DUEL[TIER])?.[race] ?? TIER_BONUS[TIER]?.[race] ?? FACTION_DIGITAL_BONUS[race]!);

interface Result { a: FactionId; b: FactionId; heroA: string; heroB: string; win: number; aFirst: boolean; lifted: number; rounds: number; }

/** Every 36 games of a pair: both seats, three sizes, two shapes, each hero of both sides twelve times; 108 games: every pair of heroes. */
function play(a: FactionId, b: FactionId, k: number): Result {
  const block = Math.floor(k / 12);
  const second = k % 2 === 1;
  const heroA = FACTION_HEROES[a][block % 3];
  const heroB = FACTION_HEROES[b][(block + Math.floor(block / 3)) % 3];
  const races = second ? [b, a] : [a, b];
  const slots = assignSlots(races);
  const setup: SetupOptions = {
    mode: 'pvp', mapSize: (['medium', 'long', 'veryLong'] as const)[Math.floor(k / 2) % 3], mapShape: (['rectangle', 'ring'] as const)[Math.floor(k / 6) % 2], battleMode: 'arena', seatLevels: true,
    seed: 1 + new Rng(k * 2654435761 + IDS.indexOf(a) * 131 + IDS.indexOf(b) * 97).int(1_000_000_000),
    seats: races.map((race, i) => ({ name: `${race}${i}`, faction: slots[i], race, controller: 'bot' as const, heroId: race === a ? heroA : heroB })),
    rules: { ...DEFAULT_RULES, ruleset: 'digital', ...RULES, objective: GOAL },
  };
  const s = createGame(setup);
  let lifted = 0.5;
  for (let i = 0; i < 20000 && s.phase !== 'over'; i++) {
    const action = chooseAction(s);
    if (!action) break;
    applyActionInPlace(s, action);
    if (lifted === 0.5 && GOAL === 'artifact') { const c = artifactCarrier(s); if (c) lifted = raceOf(s, c.faction) === a ? 1 : 0; }
  }
  const win = s.phase !== 'over' || !s.winner || s.winner === ('draw' as never) ? 0.5 : raceOf(s, s.winner as never) === a ? 1 : 0;
  return { a, b, heroA, heroB, win, aFirst: !second, lifted, rounds: s.round };
}

interface Job { pairs: Array<[FactionId, FactionId]>; from: number; to: number; bonus: Bonus }
async function table(bonus: Bonus, from: number, games: number): Promise<Result[]> {
  const pairs = IDS.flatMap((a, i) => IDS.slice(i + 1).map((b) => [a, b] as [FactionId, FactionId]));
  const jobs: Job[] = pairs.flatMap((p) => Array.from({ length: Math.ceil(games / 36) }, (_, i) => ({ pairs: [p], from: from + 36 * i, to: from + 36 * (i + 1), bonus })));
  const out: Result[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: Number(process.env.SIM_WORKERS) || 11 }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const text = await new Promise<string>((done, fail) => execFile('node', ['--import', 'tsx', fileURLToPath(import.meta.url), '--worker', JSON.stringify(job)], { maxBuffer: 1 << 26 }, (e, o) => (e ? fail(e) : done(o))));
      out.push(...(JSON.parse(text) as Result[]));
    }
  }));
  return out;
}

interface Step { bonus: Bonus; from: number; games: number; pairs: Array<[string, string, number, number]> }
const sig = (x: number) => 1 / (1 + Math.exp(-x));
/** The strengths of the factions and the worth of a point of the supports' Życie and Atak (logistic, Newton; the priors keep a small sample sane). */
function fit(steps: Step[]): { s: number[]; hp: number; atk: number } {
  const n = IDS.length + 2;
  const prior = [...IDS.map(() => 0), 0.06, 0.15];
  const weight = [...IDS.map(() => 1), 1 / 0.05 ** 2, 1 / 0.12 ** 2];
  let w = [...prior];
  for (let it = 0; it < 30; it++) {
    const g = w.map((x, i) => -weight[i] * (x - prior[i]));
    const h = w.map((_, i) => w.map((__, j) => (i === j ? weight[i] : 0)));
    for (const st of steps) for (const [a, b, wins, count] of st.pairs) {
      const x = new Array(n).fill(0);
      x[IDS.indexOf(a as FactionId)] = 1; x[IDS.indexOf(b as FactionId)] = -1;
      x[n - 2] = st.bonus[a].support.hp - st.bonus[b].support.hp;
      x[n - 1] = st.bonus[a].support.attack - st.bonus[b].support.attack;
      const p = sig(x.reduce((m, v, i) => m + v * w[i], 0));
      for (let i = 0; i < n; i++) if (x[i]) { g[i] += x[i] * (wins - count * p); for (let j = 0; j < n; j++) h[i][j] += x[i] * x[j] * count * p * (1 - p); }
    }
    // Gauss: h · d = g
    const m = h.map((row, i) => [...row, g[i]]);
    for (let i = 0; i < n; i++) { for (let r = i + 1; r < n; r++) { const q = m[r][i] / m[i][i]; for (let c = i; c <= n; c++) m[r][c] -= q * m[i][c]; } }
    const d = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) d[i] = (m[i][n] - m[i].reduce((z, v, c) => (c > i && c < n ? z + v * d[c] : z), 0)) / m[i][i];
    w = w.map((x, i) => x + d[i]);
    if (Math.max(...d.map(Math.abs)) < 1e-6) break;
  }
  return { s: w.slice(0, IDS.length), hp: w[n - 2], atk: w[n - 1] };
}
/** The mean win rate of every faction the model expects with a bonus. */
function expected(f: ReturnType<typeof fit>, bonus: Bonus): number[] {
  const v = IDS.map((id, i) => f.s[i] + f.hp * bonus[id].support.hp + f.atk * bonus[id].support.attack);
  return v.map((x, i) => (100 * v.reduce((z, y, j) => (i === j ? z : z + sig(x - y)), 0)) / (v.length - 1));
}
/** Points of the supports, one after another, until the model sees every faction within a point of the middle (Życie −6..+12, Atak −2..+4). */
function better(f: ReturnType<typeof fit>, from: Bonus): Bonus {
  const b = structuredClone(from);
  const cost = (x: Bonus) => expected(f, x).reduce((z, m) => z + (m - 50) ** 2, 0) + 0.15 * IDS.reduce((z, id) => z + Math.abs(x[id].support.hp - from[id].support.hp) + 2 * Math.abs(x[id].support.attack - from[id].support.attack), 0);
  for (let now = cost(b); ;) {
    let best: { c: number; id: FactionId; stat: 'hp' | 'attack'; d: number } | null = null;
    for (const id of IDS) for (const stat of ['hp', 'attack'] as const) for (const d of [-1, 1]) {
      const v = b[id].support[stat] + d;
      if (stat === 'hp' ? v < -6 || v > 12 : v < -2 || v > 4) continue;
      b[id].support[stat] = v; const c = cost(b); b[id].support[stat] = v - d;
      if (c < (best?.c ?? now) - 1e-9) best = { c, id, stat, d };
    }
    if (!best) return b;
    b[best.id].support[best.stat] += best.d; now = best.c;
  }
}

const short = (id: FactionId) => FACTION_PACKS[id].short.slice(0, 9);
const mean = (x: number[]) => (100 * x.reduce((a, b) => a + b, 0)) / Math.max(1, x.length);
const rate = (r: Result[], id: FactionId, f: (x: Result) => boolean = () => true, what: 'win' | 'lifted' = 'win') => mean(r.filter((x) => (x.a === id || x.b === id) && f(x)).map((x) => (x.a === id ? x[what] : 1 - x[what])));
function report(r: Result[]) {
  const ci = 98 / Math.sqrt((r.length * 2) / IDS.length);
  console.log(`${KEY}: ${r.length} gier, ±${ci.toFixed(1)}; pierwsza strona ${mean(r.map((x) => (x.aFirst ? x.win : 1 - x.win))).toFixed(1)}%, remisy ${mean(r.map((x) => (x.win === 0.5 ? 1 : 0))).toFixed(0)}%, kto podniósł pierwszy, wygrywa ${mean(r.filter((x) => x.lifted !== 0.5 && x.win !== 0.5).map((x) => (x.lifted === x.win ? 1 : 0))).toFixed(0)}%`);
  for (const id of IDS) console.log(`${short(id).padEnd(10)} ${rate(r, id).toFixed(1).padStart(5)}%  podnosi 1. ${rate(r, id, undefined, 'lifted').toFixed(0).padStart(3)}%  | ${FACTION_HEROES[id].map((h) => `${h}${SPECIALTIES[h]?.move ? '*' : ''} ${mean(r.flatMap((x) => (x.heroA === h ? [x.win] : x.heroB === h ? [1 - x.win] : []))).toFixed(0)}`).join(' · ')}`);
}

async function main() {
  const [steps = 4, per = 36] = process.argv.slice(2).filter((a) => !a.startsWith('--')).map(Number);
  const games = Math.ceil(per / 36) * 36;
  mkdirSync('.tmp/sim', { recursive: true });
  const path = `.tmp/sim/cel-${GOAL}-${TIER}${process.env.NO_HERO_MOVE ? '-bez-ruchu' : ''}.json`;
  const state: { steps: Step[]; bonus: Bonus } = existsSync(path) && !process.env.FRESH ? JSON.parse(readFileSync(path, 'utf8')) : { steps: [], bonus: Object.fromEntries(IDS.map((id) => [id, today(id)])) };
  if (process.env.CHECK) { report(await table(state.bonus, 100_008, games)); return; }
  for (let i = 0; i < steps; i++) {
    const t = Date.now();
    const from = state.steps.reduce((z, x) => Math.max(z, x.from + x.games), 0);
    const r = await table(state.bonus, from, games);
    console.log(`\nkrok ${state.steps.length + 1} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
    report(r);
    const pairs = new Map<string, [string, string, number, number]>();
    for (const x of r) { const p = pairs.get(`${x.a}:${x.b}`) ?? pairs.set(`${x.a}:${x.b}`, [x.a, x.b, 0, 0]).get(`${x.a}:${x.b}`)!; p[2] += x.win; p[3]++; }
    state.steps.push({ bonus: structuredClone(state.bonus), from, games, pairs: [...pairs.values()] });
    const f = fit(state.steps);
    const next = better(f, state.bonus);
    console.log(`model: punkt Życia ${(25 * f.hp).toFixed(2)} pkt %, Ataku ${(25 * f.atk).toFixed(2)}; ze wszystkich kroków dziś: ${expected(f, state.bonus).map((m, j) => `${short(IDS[j])} ${m.toFixed(0)}`).join(', ')}`);
    console.log(`dalej: ${IDS.map((id) => `${short(id)} ${next[id].support.hp}/${next[id].support.attack}`).join(', ')}`);
    state.bonus = next;
    writeFileSync(path, JSON.stringify(state));
  }
  if (process.argv.includes('--apply')) {
    const file = 'src/engine/factionBonus.ts';
    const src = readFileSync(file, 'utf8');
    const line = `  '${KEY}': { ${IDS.map((id) => { const b = state.bonus[id]; return `${id}: { hero: { hp: ${b.hero.hp}, attack: ${b.hero.attack} }, support: { hp: ${b.support.hp}, attack: ${b.support.attack} } }`; }).join(', ')} },`;
    const block = src.match(/export const TIER_BONUS_DUEL[^=]*= \{[\s\S]*?\n\};/)![0];
    const old = new RegExp(`^  '${KEY}': .*,$`, 'm');
    writeFileSync(file, src.replace(block, old.test(block) ? block.replace(old, line) : block.replace(/\n\};$/, `\n${line}\n};`)));
    console.log(`Zapisano ${KEY}.`);
  }
}

if (process.env.NO_HERO_MOVE) for (const x of Object.values(SPECIALTIES)) if (x.move) x.noMoveInRace = true;
if (process.argv[2] === '--worker') {
  const job = JSON.parse(process.argv[3]) as Job;
  TIER_BONUS_DUEL[KEY] = job.bonus as never;
  const out: Result[] = [];
  for (const [a, b] of job.pairs) for (let k = job.from; k < job.to; k++) out.push(play(a, b, k));
  process.stdout.write(JSON.stringify(out));
} else await main();
