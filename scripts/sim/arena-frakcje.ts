// How strong is each faction's army? (backlog 105, layer 3.) Every pair of different factions, bots on both sides, every hero against every hero,
// each faction half of the time in either slot. Digital rules. Three kinds of battle:
//   armie — whole armies with the numbers of the adventure game (factionBonus.ts), no buildings, treasures or hero growth, in three stages:
//           start (hero + 2 starting supports), middle (hero + 3 supports of tiers 1-3) and full (hero + 5 supports of tiers 2-6, the legend among
//           them). The tiers are the same on both sides, which of the two units of a tier is drawn.
//   3, 6  — the Arena of the menu (3 on 3, 6 on 6): its draft, treasures and its own balancing bonus (ARENA_RULES).
// Usage: npx tsx scripts/sim/arena-frakcje.ts [games per pair (armie: and stage) = 1800] [armie|3|6 = armie] [level = normal] [--all]
//   --all: every faction pack, else the playable ones. ARENA_EXTRA='{"offer":{"herds":1},"bonus":{"tides":{"hero":{"hp":2,"attack":1},
//   "support":{"hp":2,"attack":1}}}}' tries other ARENA_RULES.extraOffer / extraPicks / bonus (arena only); SIM_OVERRIDE works (override.ts).
// Prints each faction's win rate against each other one and its average, and the win rate of every hero.

import './override';
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { ARENA_RULES, FACTION_HEROES, UNITS, type FactionId } from '../../src/engine/data';
import { FACTION_PACKS, PACK_IDS, PLAYABLE_IDS } from '../../src/engine/factions';
import { chooseAction } from '../../src/engine/ai';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { Rng } from '../../src/engine/rng';
import { seatTable } from '../../src/engine/teams';
import { arenaSetup, type Level } from '../../src/engine/types';
import { fight, type Fighter } from './unitDuel';

const extra = process.env.ARENA_EXTRA ? JSON.parse(process.env.ARENA_EXTRA) : {};
Object.assign(ARENA_RULES.extraOffer, extra.offer ?? {});
Object.assign(ARENA_RULES.extraPicks, extra.picks ?? {});

const STAGES = ['start', 'middle', 'full'] as const;
type Stage = (typeof STAGES)[number] | '3' | '6';
const STAGE_NAMES: Record<Stage, string> = { start: 'armia początkowa (bohater + 2)', middle: 'armia środkowa (bohater + 3)', full: 'pełna armia (bohater + 5)', '3': 'Arena 3 na 3', '6': 'Arena 6 na 6' };

/** The units of a faction at a tier (1: the starting supports, 6: the legend). */
function tierPool(f: FactionId, tier: number): string[] {
  const p = FACTION_PACKS[f];
  return tier === 1 ? [...p.supports] : tier === 6 ? [p.legend] : [p.tierUnits[tier - 2], p.altUnits[tier - 2]];
}

/** The supports of both sides in an army battle: the same tiers, each side's unit of a tier drawn for itself, none twice on a side. */
function armies(a: FactionId, b: FactionId, stage: Stage, rng: Rng): [string[], string[]] {
  const tiers = stage === 'start' ? [1, 1] : stage === 'middle' ? [2, 3, 1 + rng.int(3)] : [2, 3, 4, 5, 6];
  return [a, b].map((f) => tiers.reduce<string[]>((team, tier) => {
    const free = tierPool(f, tier).filter((id) => !team.includes(id));
    // A third support of the middle army may repeat a tier whose two units are already there: then any unit of tiers 1-3 that is not.
    return [...team, rng.pick(free.length ? free : [1, 2, 3].flatMap((t) => tierPool(f, t)).filter((id) => !team.includes(id)))];
  }, [])) as [string[], string[]];
}

/** Wins (a draw counts half) of `a` over `games` battles against `b`, and the same per hero of either side. */
interface PairResult { a: FactionId; b: FactionId; stage: Stage; wins: number; games: number; stuck: number; heroes: Record<string, [wins: number, games: number]> }

function arenaGame(a: FactionId, b: FactionId, heroA: string, heroB: string, g: number, size: 3 | 6, level: Level): number | null {
  const races: [FactionId, FactionId] = g % 2 ? [b, a] : [a, b];
  const heroes = g % 2 ? [heroB, heroA] : [heroA, heroB];
  const seats = seatTable(races.map((race, i) => ({ name: `P${i}`, faction: race as never, race, controller: 'bot' as const, heroId: heroes[i] })));
  const setup = arenaSetup(seats, 1 + g * 7919, level, size);
  const s = createGame({ ...setup, rules: { ...setup.rules, ruleset: 'digital' } });
  for (let i = 0; i < 6000 && s.phase !== 'over'; i++) {
    const action = chooseAction(s);
    if (!action) break;
    applyActionInPlace(s, action);
  }
  if (s.phase !== 'over') return null;
  return s.winner === seats[g % 2].faction ? 1 : !s.winner ? 0.5 : 0;
}

function armyGame(a: FactionId, b: FactionId, heroA: string, heroB: string, g: number, stage: Stage): number | null {
  // The two games of a pair of numbers (either side attacking) are fought by the same armies.
  const [supportsA, supportsB] = armies(a, b, stage, new Rng((g >> 1) * 2654435761 + 17));
  const team = (hero: string, supports: string[]): Fighter[] => [hero, ...supports].map((id) => ({ id, digital: UNITS[id].kind !== 'neutral' }));
  const A = team(heroA, supportsA), B = team(heroB, supportsB);
  const r = g % 2 ? fight(1 + g, B, A) : fight(1 + g, A, B);
  if (r.stuck) return null;
  return g % 2 ? 1 - r.win : r.win;
}

function play(a: FactionId, b: FactionId, games: number, stage: Stage, level: Level): PairResult {
  if (stage === '3' || stage === '6') Object.assign(ARENA_RULES.bonus[Number(stage) as 3 | 6], extra.bonus ?? {});
  const out: PairResult = { a, b, stage, wins: 0, games: 0, stuck: 0, heroes: {} };
  const ha = FACTION_HEROES[a], hb = FACTION_HEROES[b];
  for (let g = 0; g < games; g++) {
    // Both sides of the arena for every pair of heroes, one pair after another.
    const half = Math.floor(g / 2);
    const heroA = ha[half % ha.length], heroB = hb[Math.floor(half / ha.length) % hb.length];
    const win = stage === '3' || stage === '6' ? arenaGame(a, b, heroA, heroB, g, Number(stage) as 3 | 6, level) : armyGame(a, b, heroA, heroB, g, stage);
    if (win === null) out.stuck++;
    const w = win ?? 0.5;
    out.wins += w;
    out.games++;
    for (const [id, won] of [[heroA, w], [heroB, 1 - w]] as const) {
      const h = (out.heroes[id] ??= [0, 0]);
      h[0] += won;
      h[1]++;
    }
  }
  return out;
}

const self = fileURLToPath(import.meta.url);

async function main() {
  const args = process.argv.slice(2).filter((x) => !x.startsWith('--'));
  const kind = args[1] ?? 'armie';
  if (!['armie', '3', '6'].includes(kind)) throw new Error('Rodzaj bitwy: armie, 3 albo 6.');
  const games = Number(args[0] ?? 1800);
  const level = args[2] ?? 'normal';
  const ids = [...(process.argv.includes('--all') ? PACK_IDS : PLAYABLE_IDS)] as FactionId[];
  const stages: Stage[] = kind === 'armie' ? [...STAGES] : [kind as Stage];
  const queue = stages.flatMap((stage) => ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ({ a, b, stage }))));
  const total = queue.length;
  const results: PairResult[] = [];
  const run = ({ a, b, stage }: (typeof queue)[number]) =>
    new Promise<void>((done, fail) =>
      execFile('node', ['--import', 'tsx', self, '--job', a, b, String(games), stage, level], (err, out) => {
        if (err) return fail(err);
        results.push(JSON.parse(out));
        process.stderr.write(`\r${results.length}/${total} par`);
        done();
      }),
    );
  const t0 = Date.now();
  const workers = Number(process.env.SIM_WORKERS) || Math.max(1, Math.round(cpus().length * 0.8));
  await Promise.all(Array.from({ length: workers }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await run(job);
  }));
  process.stderr.write('\n');
  const pct = (x: number) => `${(100 * x).toFixed(0)}%`;
  const ci = (n: number) => `±${(98 / Math.sqrt(n)).toFixed(1)}`;
  console.log(`${games} bitew na parę${kind === 'armie' ? ' i etap' : ` · poziom ${level} · dodatki ${JSON.stringify(extra)}`} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const name = (f: FactionId) => FACTION_PACKS[f].short.slice(0, 9);
  const averages = new Map<string, number>();
  for (const stage of stages) {
    const mine = results.filter((r) => r.stage === stage);
    const rate = (a: FactionId, b: FactionId) => {
      const r = mine.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))!;
      return r.a === a ? r.wins / r.games : 1 - r.wins / r.games;
    };
    console.log(`\n=== ${STAGE_NAMES[stage]} ===  wiersz przeciw kolumnie, średnio ${ci(games * (ids.length - 1))}`);
    console.log(['frakcja'.padEnd(10), ...ids.map((b) => name(b).padStart(9)), '  średnio'].join(' '));
    for (const a of ids) {
      const others = ids.filter((b) => b !== a);
      const average = others.reduce((m, b) => m + rate(a, b), 0) / others.length;
      averages.set(`${a}:${stage}`, average);
      console.log([name(a).padEnd(10), ...ids.map((b) => (a === b ? '—' : pct(rate(a, b))).padStart(9)), `  ${pct(average).padStart(7)}`].join(' '));
    }
    const stuck = mine.reduce((m, r) => m + r.stuck, 0);
    if (stuck) console.log(`Niedokończone bitwy: ${stuck}`);
  }
  const perHero = games * (ids.length - 1) / 3;
  console.log(`\n=== bohaterowie ===  % wygranych ze swoją armią (${ci(perHero)}); obok różnica od średniej frakcji`);
  console.log(['bohater'.padEnd(34), 'frakcja'.padEnd(10), ...stages.map((x) => (x === '3' || x === '6' ? `${x} na ${x}` : { start: 'początek', middle: 'środek', full: 'pełna' }[x]).padStart(14))].join(' '));
  for (const f of ids) for (const hero of FACTION_HEROES[f]) {
    const cells = stages.map((stage) => {
      const [w, n] = results.filter((r) => r.stage === stage).reduce<[number, number]>((sum, r) => [sum[0] + (r.heroes[hero]?.[0] ?? 0), sum[1] + (r.heroes[hero]?.[1] ?? 0)], [0, 0]);
      const diff = 100 * (w / n - averages.get(`${f}:${stage}`)!);
      return `${pct(w / n)} (${diff >= 0 ? '+' : ''}${diff.toFixed(0)})`.padStart(14);
    });
    console.log([UNITS[hero].name.slice(0, 34).padEnd(34), name(f).padEnd(10), ...cells].join(' '));
  }
}

if (process.argv[2] === '--job') {
  const [, , , a, b, games, stage, level] = process.argv;
  process.stdout.write(JSON.stringify(play(a as FactionId, b as FactionId, Number(games), stage as Stage, level as Level)));
} else {
  await main();
}
