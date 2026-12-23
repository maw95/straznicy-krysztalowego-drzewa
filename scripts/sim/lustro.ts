// The Przymierze against the Horde between two Normal bots (a Potyczka of the even goals), on every complexity level (backlog 105, 1.12).
// Usage: npx tsx scripts/sim/lustro.ts [games per cell = 300] [tiers = adventure,expedition,kingdom] [goals = control,boss,artifact] [variants = usual,swap]
//   usual: the Przymierze sits first; swap: the Horde sits first. Prints the first seat's wins and the Przymierza's wins (draws a half), and the
//   Przymierza's mean per level. SIM_OVERRIDE works ("tierBonus" tunes TIER_BONUS in factionBonus.ts).
import './override';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES, type FactionId, type TeamId } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { levelSettings } from '../../src/engine/types';
import { assignSlots, raceOf } from '../../src/engine/teams';
import { Rng } from '../../src/engine/rng';
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const TIERS = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];
function play(tier: string, goal: string, variant: string, k: number) {
  const rng = new Rng(k * 7919 + 17);
  const races: FactionId[] = variant === 'swap' ? ['horde', 'dawn'] : ['dawn', 'horde'];
  const slots = assignSlots(races);
  const used = new Set<string>();
  const hero = (r: FactionId): string => { const pool = FACTION_HEROES[r].filter((h) => !used.has(h)); const h = rng.pick(pool); used.add(h); return h; };
  const at = TIERS.indexOf(tier);
  const base = levelSettings('normal', 'pvp');
  const s = createGame({ mode: 'pvp', mapSize: 'medium', battleMode: base.battleMode, seed: k + 1, seatLevels: true,
    seats: races.map((race, i) => ({ name: race + i, faction: slots[i], race, controller: 'bot', heroId: hero(race), botLevel: 'normal' })),
    rules: { ...base.rules, ruleset: 'digital', objective: goal, ...(at >= 1 ? { heroGrowth: true } : {}), ...(at >= 2 ? { kingdom: true } : {}), ...(at >= 3 ? { economy: true } : {}), ...(at >= 4 ? { realm: true, ...(process.env.EXPERIMENTAL !== '0' ? { experimental: true } : {}) } : {}), ...(at >= 5 ? { empire: true } : {}) } } as any);
  for (let i = 0; i < 30000 && s.phase !== 'over'; i++) { const a = chooseAction(s); if (!a) break; try { applyActionInPlace(s, a); } catch { applyActionInPlace(s, s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' }); } }
  const first = !s.winner ? 0.5 : s.winner === slots[0] ? 1 : 0;
  const dawnRace = !s.winner ? 0.5 : raceOf(s, s.winner as TeamId) === 'dawn' ? 1 : 0;
  return { first, dawnRace };
}
if (process.env.CELL) { const [t, g, v, n] = process.env.CELL.split(':'); console.log(JSON.stringify(Array.from({ length: Number(n) }, (_, k) => play(t, g, v, k)))); }
else {
  const n = Number(process.argv[2] ?? 300);
  const tiers = (process.argv[3] ?? 'adventure,expedition,kingdom').split(','); const goals = (process.argv[4] ?? 'control,boss,artifact').split(',');
  const has = (t: string, g: string) => (g === 'relic' ? t === 'empire' : g === 'conquest' ? TIERS.indexOf(t) >= 3 : true); const variants = (process.argv[5] ?? 'usual,swap').split(',');
  const cells = tiers.flatMap((t) => goals.filter((g) => has(t, g)).flatMap((g) => variants.map((v) => [t, g, v])));
  const res = new Map<string, any[]>(); let next = 0;
  await Promise.all(Array.from({ length: Math.round(cpus().length * 0.8) }, async () => { while (next < cells.length) { const c = cells[next++]; await new Promise<void>((ok, bad) => execFile('node', ['--import', 'tsx', fileURLToPath(import.meta.url)], { env: { ...process.env, CELL: c.join(':') + ':' + n }, maxBuffer: 1 << 26 }, (e, out) => { if (e) return bad(e); res.set(c.join(':'), JSON.parse(out.trim().split('\n').pop()!)); ok(); })); } }));
  console.log(`${n} gier na komórkę (±${Math.round(100 / Math.sqrt(n))}); pierwsza strona / rasa Przymierza`);
  console.log('poziom      cel        ' + variants.map((v) => ({ usual: 'Przym. 1., Horda 2.', swap: 'Horda 1., Przym. 2.' } as any)[v].padEnd(22)).join(''));
  for (const t of tiers) for (const g of goals.filter((x) => has(t, x))) {
    const row = variants.map((v) => { const r = res.get([t, g, v].join(':'))!; const p = (f: (x: any) => number) => Math.round(100 * r.reduce((a, x) => a + f(x), 0) / r.length); return (v === 'usual' || v === 'swap' ? `${p((x) => x.first)}% / ${p((x) => x.dawnRace)}%` : `${p((x) => x.first)}%`).padEnd(22); });
    console.log(t.padEnd(12) + g.padEnd(11) + row.join(''));
  }
  const mean = (t: string) => { const all = cells.filter((c) => c[0] === t).flatMap((c) => res.get(c.join(':'))!); return (100 * all.reduce((a, x) => a + x.dawnRace, 0)) / all.length; };
  console.log('Przymierze średnio: ' + tiers.map((t) => `${t} ${mean(t).toFixed(1)}%`).join(' · '));
}
