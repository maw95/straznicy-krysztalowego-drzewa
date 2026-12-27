// Difficulty of the bots (backlog 94): a Normal bot stands in for the person (the author's assumption of 26.11: a person plays about as well as a Normal bot) and plays one bot of each level, half of the games on each side so the
// sides' differences cancel out. Prints the stand-in's wins (draws count a half) against the bands: Easy 65-85, Normal 45-65, Hard 30-45, Very hard 15-30, Hell 5-15.
// Usage: npx tsx scripts/sim/botLevels.ts [games per cell = 60] [goals = control,boss,artifact] [maps = short,medium] [tiers = expedition]
//   tiers (comma separated, the complexity levels): adventure (no growth), expedition (growth), kingdom, economy, realm, empire. A goal a tier does
//   not have is left out (conquest from economy, relic only at empire). Example: npx tsx scripts/sim/botLevels.ts 60 control,conquest,relic medium realm,empire
// Each cell (tier × goal × map × level) runs in its own process (SIM_WORKERS caps how many at once). A cell alone: BOT_CELL=goal:map:level:tier:games.
// BOT_PROXY=hard: another stand-in. BOT_RATES=kids,normal,hard,veryHard: try other slip rates (BOT_SLIPS) without editing the engine;
// BOT_TIER_RATES='{"realm":{"kids":0.5}}' the rates of one complexity level (BOT_SLIPS_BY_TIER).

import './override';
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { chooseAction } from '../../src/engine/ai';
import { createGame, applyActionInPlace } from '../../src/engine/game';
import { FACTION_HEROES, type MapSize } from '../../src/engine/data';
import { Rng } from '../../src/engine/rng';
import { BOT_SLIPS, BOT_SLIPS_BY_TIER } from '../../src/engine/ai/slips';
import { BOT_LEVEL_NAMES, BOT_LEVELS, COMPUTER_HANDICAP, levelSettings, type BotLevel, type ObjectiveId, type SetupOptions } from '../../src/engine/types';

// BOT_LEVELS=hard,veryHard measures only those levels (quicker tuning of one band).
const LEVELS: BotLevel[] = BOT_LEVELS.filter((l) => !process.env.BOT_LEVELS || process.env.BOT_LEVELS.split(',').includes(l));
const PROXY = (process.env.BOT_PROXY ?? 'normal') as BotLevel;
if (process.env.BOT_RATES) process.env.BOT_RATES.split(',').forEach((r, i) => (BOT_SLIPS[BOT_LEVELS[i]] = Number(r)));
// BOT_TIER_RATES='{"realm":{"kids":0.5}}': other rates of one complexity level (BOT_SLIPS_BY_TIER).
if (process.env.BOT_TIER_RATES) for (const [t, r] of Object.entries(JSON.parse(process.env.BOT_TIER_RATES))) BOT_SLIPS_BY_TIER[t] = r as Partial<Record<BotLevel, number>>;
// BOT_HANDICAP='{"gold":2,"treasures":3}': other advantages of Piekło without editing the engine.
if (process.env.BOT_HANDICAP) Object.assign(COMPUTER_HANDICAP.hell, JSON.parse(process.env.BOT_HANDICAP));
const BANDS: Record<BotLevel, [number, number]> = { kids: [65, 85], normal: [45, 65], hard: [30, 45], veryHard: [15, 30], hell: [5, 15] };
const NAMES = BOT_LEVEL_NAMES;

/** The complexity levels of the digital game, from the simplest; each adds its rules to the ones before it. */
export const TIERS = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'] as const;
export type Tier = (typeof TIERS)[number];
const TIER_NAMES: Record<Tier, string> = { adventure: 'Przygoda', expedition: 'Wyprawa', kingdom: 'Osada', economy: 'Księstwo', realm: 'Królestwo', empire: 'Imperium' };
/** Whether a tier has a goal: conquest needs the economy, the relic the empire. */
export const tierHas = (tier: Tier, goal: ObjectiveId): boolean => (goal === 'relic' ? tier === 'empire' : goal === 'conquest' ? TIERS.indexOf(tier) >= TIERS.indexOf('economy') : true);

export function levelSetup(objective: ObjectiveId, mapSize: MapSize, level: BotLevel, tier: Tier | boolean, seed: number): { setup: SetupOptions; proxy: 'dawn' | 'horde' } {
  const t: Tier = tier === true ? 'expedition' : tier === false ? 'adventure' : tier;
  const at = TIERS.indexOf(t);
  const rng = new Rng(seed * 7919 + 17);
  const proxy = seed % 2 ? 'dawn' : 'horde';
  const base = levelSettings('normal', 'pvp');
  const seat = (f: 'dawn' | 'horde') => ({ name: f, faction: f, controller: 'bot' as const, heroId: rng.pick(FACTION_HEROES[f]), botLevel: f === proxy ? PROXY : level });
  const rules = {
    ...base.rules,
    ruleset: 'digital' as const,
    ...(objective !== 'crystals' ? { objective } : {}),
    ...(at >= 1 ? { heroGrowth: true } : {}),
    ...(at >= 2 ? { kingdom: true } : {}),
    ...(at >= 3 ? { economy: true } : {}),
    ...(at >= 4 ? { realm: true, ...(process.env.EXPERIMENTAL !== '0' ? { experimental: true } : {}) } : {}),
    ...(at >= 5 ? { empire: true } : {}),
    ...(process.env.EXPERIMENTAL ? { experimental: true } : {}),
  };
  return { setup: { mode: 'pvp', mapSize, battleMode: base.battleMode, seed, seats: [seat('dawn'), seat('horde')], rules, seatLevels: true }, proxy };
}

function playCell(objective: ObjectiveId, mapSize: MapSize, level: BotLevel, tier: Tier, games: number): { wins: number; draws: number; games: number; dawn: number } {
  let wins = 0;
  let draws = 0;
  let dawn = 0;
  for (let g = 1; g <= games; g++) {
    const { setup, proxy } = levelSetup(objective, mapSize, level, tier, g);
    const s = createGame(setup);
    for (let i = 0; i < 30000 && s.phase !== 'over'; i++) {
      const a = chooseAction(s);
      if (!a) break;
      try {
        applyActionInPlace(s, a);
      } catch {
        applyActionInPlace(s, s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' });
      }
    }
    if (s.winner === 'dawn') dawn++;
    if (s.winner === proxy) wins++;
    else if (!s.winner) draws++;
  }
  return { wins, draws, games, dawn };
}

if (process.env.BOT_CELL) {
  const [objective, map, level, tier, games] = process.env.BOT_CELL.split(':');
  console.log(JSON.stringify(playCell(objective as ObjectiveId, map as MapSize, level as BotLevel, tier as Tier, Number(games))));
} else if (import.meta.url === `file://${process.argv[1]}`) {
  const games = Number(process.argv[2] ?? 60);
  const goals = (process.argv[3] ?? 'control,boss,artifact').split(',') as ObjectiveId[];
  const maps = (process.argv[4] ?? 'short,medium').split(',') as MapSize[];
  // The old fifth argument (growth 1/0) still works.
  const arg = process.argv[5] ?? 'expedition';
  const tiers = (arg === '1' ? ['expedition'] : arg === '0' ? ['adventure'] : arg.split(',')) as Tier[];
  const cells = tiers.flatMap((t) => goals.filter((o) => tierHas(t, o)).flatMap((o) => maps.flatMap((m) => LEVELS.map((l) => ({ t, o, m, l })))));
  const key = (t: Tier, o: string, m: string, l: string) => `${t}:${o}:${m}:${l}`;
  const results = new Map<string, { wins: number; draws: number; games: number; dawn: number }>();
  let next = 0;
  const run = (c: (typeof cells)[number]) =>
    new Promise<void>((done, fail) =>
      execFile('node', ['--import', 'tsx', 'scripts/sim/botLevels.ts'], { env: { ...process.env, BOT_CELL: `${c.o}:${c.m}:${c.l}:${c.t}:${games}` }, maxBuffer: 1 << 20 }, (err, out) => {
        if (err) return fail(err);
        results.set(key(c.t, c.o, c.m, c.l), JSON.parse(out.trim().split('\n').pop()!));
        done();
      }),
    );
  const workers = Number(process.env.SIM_WORKERS) || Math.max(1, Math.round(cpus().length * 0.8));
  await Promise.all(Array.from({ length: workers }, async () => { while (next < cells.length) await run(cells[next++]); }));
  console.log(`Wygrane bota ${PROXY} (zastępca gracza) z botem poziomu X, stawki błędów ${LEVELS.map((l) => BOT_SLIPS[l]).join('/')}, ${games} gier na komórkę (remis = pół):`);
  let outside = 0;
  let all = 0;
  for (const t of tiers) {
    console.log(`\n${TIER_NAMES[t] ?? t}`);
    console.log(['cel', 'mapa', ...LEVELS.map((l) => `${NAMES[l]} ${BANDS[l][0]}-${BANDS[l][1]}`), 'role: Przymierze (lustro)'].map((x, i) => x.padEnd(i < 2 ? 10 : 18)).join(''));
    const total = new Map<BotLevel, { w: number; g: number }>();
    for (const o of goals.filter((g) => tierHas(t, g)))
      for (const m of maps) {
        const row = LEVELS.map((l) => {
          const r = results.get(key(t, o, m, l))!;
          const sum = total.get(l) ?? { w: 0, g: 0 };
          total.set(l, { w: sum.w + r.wins + r.draws / 2, g: sum.g + r.games });
          const pct = Math.round((100 * (r.wins + r.draws / 2)) / r.games);
          const ok = pct >= BANDS[l][0] && pct <= BANDS[l][1];
          all++;
          if (!ok) outside++;
          return `${pct}%${ok ? ' ' : '!'}`.padEnd(18);
        });
        const mirror = results.get(key(t, o, m, PROXY));
        console.log([o.padEnd(10), m.padEnd(10), ...row, mirror ? `${Math.round((100 * mirror.dawn) / mirror.games)}%` : ''].join(''));
      }
    console.log(['razem'.padEnd(20), ...LEVELS.map((l) => `${Math.round((100 * total.get(l)!.w) / total.get(l)!.g)}%`.padEnd(18))].join(''));
  }
  console.log(`\nPoza pasmem: ${outside} z ${all} komórek (błąd pomiaru ok. ±${Math.round(100 / Math.sqrt(games))} pkt).`);
}
