// The goal Boss between two Normal bots, Przymierze against Horde, seats swapped every other game (backlog 105 I, 106 D).
// Usage: npx tsx scripts/sim/boss-miejsce.ts [games per cell = 300] [tiers = expedition,kingdom,economy,realm,empire] [players a side = 1] [map = medium]
//   SIM_OVERRIDE works ("bossNumbers":{"teamFactor":0.6,"tierHp":{"realm":1.5},"tierAttack":{"empire":2}} patches BOSS in data.ts).
// Per level: how the games end (the Boss, the heroes' deaths, a draw), the first seat's wins, how many fights with the Boss it took and in which
// part of the round limit it fell, and how much the first fight with it took off. The goal of 106 D: a Boss that needs preparing (first fight late,
// usually 2-3 fights), the first seat near 50 percent and few draws.
import './override';
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES, type FactionId } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { levelSettings } from '../../src/engine/types';
import { assignSlots } from '../../src/engine/teams';
import { Rng } from '../../src/engine/rng';

const TIERS = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];
interface Game { first: number; byBoss: boolean; draw: boolean; fights: number; killRound: number; limit: number; firstCut: number; firstFightRound: number }

function play(tier: string, players: number, size: string, k: number): Game {
  const rng = new Rng(k * 7919 + 17);
  const races: FactionId[] = k % 2 ? ['horde', 'dawn'] : ['dawn', 'horde'];
  const slots = assignSlots(races);
  const used = new Set<string>();
  const hero = (r: FactionId) => { const h = rng.pick(FACTION_HEROES[r].filter((x) => !used.has(x))); used.add(h); return h; };
  const at = TIERS.indexOf(tier);
  const base = levelSettings('normal', 'pvp');
  const seats = Array.from({ length: players }, (_, p) => races.map((race, i) => ({ name: `${race}${i}${p}`, faction: slots[i], race, controller: 'bot' as const, heroId: hero(race), botLevel: 'normal' as const }))).flat();
  const s = createGame({ mode: 'pvp', mapSize: size, battleMode: base.battleMode, seed: k + 1, seatLevels: true, seats,
    rules: { ...base.rules, ruleset: 'digital', objective: 'boss', ...(at >= 1 ? { heroGrowth: true } : {}), ...(at >= 2 ? { kingdom: true } : {}), ...(at >= 3 ? { economy: true } : {}), ...(at >= 4 ? { realm: true, ...(process.env.EXPERIMENTAL !== '0' ? { experimental: true } : {}) } : {}), ...(at >= 5 ? { empire: true } : {}) } } as never);
  let fights = 0;
  let inBoss = false;
  let firstCut = 0;
  let firstFightRound = 0;
  let before = s.boss!.hp;
  for (let i = 0; i < 40000 && s.phase !== 'over'; i++) {
    const a = chooseAction(s);
    if (!a) break;
    try { applyActionInPlace(s, a); } catch { applyActionInPlace(s, s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' }); }
    const boss = Boolean(s.battle && s.boss && s.battle.mapHex === s.boss.at);
    if (boss && !inBoss) { fights++; before = s.boss!.hp; if (fights === 1) firstFightRound = s.round; }
    if (!boss && inBoss && fights === 1) firstCut = (before - s.boss!.hp) / s.boss!.maxHp;
    inBoss = boss;
  }
  const w = s.winner as string | null;
  const draw = !w || w === 'draw';
  return { first: draw ? 0.5 : w === slots[0] ? 1 : 0, byBoss: Boolean(s.boss!.slain), draw, fights, killRound: s.round, limit: s.roundLimit, firstCut, firstFightRound };
}

if (process.env.CELL) {
  const [t, p, size, from, to] = process.env.CELL.split(':');
  console.log(JSON.stringify(Array.from({ length: Number(to) - Number(from) }, (_, i) => play(t, Number(p), size, Number(from) + i))));
} else {
  const n = Number(process.argv[2] ?? 300);
  const tiers = (process.argv[3] ?? 'expedition,kingdom,economy,realm,empire').split(',');
  const players = Number(process.argv[4] ?? 1);
  const size = process.argv[5] ?? 'medium';
  const jobs = tiers.flatMap((t) => Array.from({ length: Math.ceil(n / 25) }, (_, i) => [t, players, size, i * 25, Math.min(n, (i + 1) * 25)].join(':')));
  const res = new Map<string, Game[]>();
  let next = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.round(cpus().length * 0.8) }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const out = await new Promise<string>((ok, bad) => execFile('node', ['--import', 'tsx', fileURLToPath(import.meta.url)], { env: { ...process.env, CELL: job }, maxBuffer: 1 << 26 }, (e, o) => (e ? bad(e) : ok(o))));
      const t = job.split(':')[0];
      res.set(t, [...(res.get(t) ?? []), ...JSON.parse(out.trim().split('\n').pop()!)]);
    }
  }));
  const pct = (x: number) => `${Math.round(100 * x)}%`;
  const median = (xs: number[]) => (xs.length ? xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);
  console.log(`Boss, ${players} na stronę, mapa ${size}, ${n} gier na poziom (±${Math.round(100 / Math.sqrt(n))}), ${Math.round((Date.now() - t0) / 1000)} s`);
  console.log('poziom       1. miejsce  Bossem  śmiercią  remis   walk do zabicia (1 / 2 / 3+)   zabity w części limitu  1. walka: runda / zabiera');
  for (const t of tiers) {
    const g = res.get(t)!;
    const killed = g.filter((x) => x.byBoss);
    const one = killed.filter((x) => x.fights <= 1).length, two = killed.filter((x) => x.fights === 2).length, more = killed.length - one - two;
    const fought = g.filter((x) => x.fights > 0);
    console.log(
      `${t.padEnd(12)} ${pct(g.reduce((a, x) => a + x.first, 0) / g.length).padStart(10)} ${pct(killed.length / g.length).padStart(7)} ${pct(g.filter((x) => !x.byBoss && !x.draw).length / g.length).padStart(9)} ${pct(g.filter((x) => x.draw).length / g.length).padStart(6)}   ` +
      `${(killed.reduce((a, x) => a + x.fights, 0) / Math.max(1, killed.length)).toFixed(1).padStart(4)} (${pct(one / Math.max(1, killed.length))} / ${pct(two / Math.max(1, killed.length))} / ${pct(more / Math.max(1, killed.length))})`.padEnd(30) +
      `${median(killed.map((x) => x.killRound / x.limit)).toFixed(2).padStart(12)}           ${median(fought.map((x) => x.firstFightRound)).toString().padStart(3)} / ${pct(fought.reduce((a, x) => a + x.firstCut, 0) / Math.max(1, fought.length))}`,
    );
  }
}
