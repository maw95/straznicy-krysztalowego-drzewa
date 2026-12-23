// The campaigns after a change of the bots or the numbers (backlog 106 E): every scenario of every campaign, the player's seat played by a Normal bot
// (the author's stand-in for a person) against the enemy at a campaign level. Shows the player's wins per scenario (draws a half) and how the games
// end, so a scenario that has become a sure loss or a walkover stands out.
// Usage: npx tsx scripts/sim/kampania.ts [games per scenario = 20] [enemy level = normal] [campaigns: all | finale | a campaign id] (SIM_WORKERS=n processes, default 80% of the cores)
import './override';
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chooseAction } from '../../src/engine/ai';
import { CAMPAIGNS, playerSide, scenarioSetup } from '../../src/engine/campaign';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import type { BotLevel } from '../../src/engine/types';

interface Result { win: number; over: boolean; round: number; limit: number }

function play(ci: number, si: number, seed: number, level: BotLevel): Result {
  const c = CAMPAIGNS[ci];
  // KAMP_BALANCE: the scenario's balance lever for this run (kampania-stroj.ts tries the steps).
  if (process.env.KAMP_BALANCE) c.scenarios[si].balance = Number(process.env.KAMP_BALANCE);
  const setup = scenarioSetup(c, c.scenarios[si], seed, {}, level);
  const side = playerSide(setup);
  // The person's seat: a Normal bot.
  setup.seats = setup.seats.map((s) => (s.controller === 'human' ? { ...s, controller: 'bot' as const, botLevel: 'normal' as const } : s));
  const s = createGame(setup);
  for (let i = 0; i < 40000 && s.phase !== 'over'; i++) {
    const a = chooseAction(s);
    if (!a) break;
    try { applyActionInPlace(s, a); } catch { applyActionInPlace(s, s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' }); }
  }
  const w = s.winner as string | null;
  return { win: !w || w === 'draw' ? 0.5 : w === side ? 1 : 0, over: s.phase === 'over', round: s.round, limit: s.roundLimit };
}

if (process.env.CELL) {
  const [ci, si, from, to, level] = process.env.CELL.split(':');
  console.log(JSON.stringify(Array.from({ length: Number(to) - Number(from) }, (_, i) => play(Number(ci), Number(si), Number(from) + i + 1, level as BotLevel))));
} else {
  const n = Number(process.argv[2] ?? 20);
  const level = (process.argv[3] ?? 'normal') as BotLevel;
  const only = process.argv[4] ?? 'all';
  const wanted = CAMPAIGNS.map((c) => only === 'all' || c.id === only || (only === 'finale' && Boolean(c.finale)));
  const jobs = CAMPAIGNS.flatMap((c, ci) => !wanted[ci] ? [] : c.scenarios.flatMap((_, si) => Array.from({ length: Math.ceil(n / 5) }, (_, k) => [ci, si, k * 5, Math.min(n, (k + 1) * 5), level].join(':'))));
  const res = new Map<string, Result[]>();
  let next = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Number(process.env.SIM_WORKERS) || Math.round(cpus().length * 0.8) }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const out = await new Promise<string>((ok, bad) => execFile('node', ['--import', 'tsx', fileURLToPath(import.meta.url)], { env: { ...process.env, CELL: job }, maxBuffer: 1 << 26 }, (e, o) => (e ? bad(e) : ok(o))));
      const key = job.split(':').slice(0, 2).join(':');
      res.set(key, [...(res.get(key) ?? []), ...JSON.parse(out.trim().split('\n').pop()!)]);
    }
  }));
  console.log(`Kampanie: zastępca gracza (bot Normalny) przeciw botowi ${level}, ${n} gier na scenariusz, ${Math.round((Date.now() - t0) / 1000)} s`);
  CAMPAIGNS.forEach((c, ci) => {
    if (!wanted[ci]) return;
    console.log(`\n${c.name}`);
    c.scenarios.forEach((sc, si) => {
      const g = res.get(`${ci}:${si}`) ?? [];
      const wins = g.reduce((a, x) => a + x.win, 0) / Math.max(1, g.length);
      const flag = wins < 0.25 ? '  ← trudny' : wins > 0.85 ? '  ← łatwy' : '';
      console.log(`  ${String(si + 1).padStart(2)}. ${sc.title.slice(0, 34).padEnd(34)} ${sc.tier.padEnd(11)} ${sc.objective.padEnd(10)} ${`${Math.round(100 * wins)}%`.padStart(5)}  nie skończone: ${g.filter((x) => !x.over).length}${flag}`);
    });
  });
}
