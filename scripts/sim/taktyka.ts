// Backlog 113: does the new battle tactics of the bot (stance by the shooters, keeping out of the enemy's first strike, no lone charges,
// glass cannons first) beat the old one? The same armies of two different factions fight twice on the same seed: once the new tactics leads
// the dawn slot and the old one the horde slot, once the other way round. Armies as in arena-frakcje.ts (start, middle, full).
// Usage: npx tsx scripts/sim/taktyka.ts [battles per pair and stage = 200] [stages = start,middle,full]
//   SIM_WORKERS=n processes; SIM_OVERRIDE works (override.ts); TACTICS_OFF=1 puts the old tactics on both sides (the control: 50%);
//   TACTICS_TUNING='{"firstStrike":6}' changes the bot's numbers (AI_TUNING in battleAi.ts);
//   TACTICS_PARTS=hit,stance,first,trade turns on only some parts of the new tactics.
// Prints the share of battles the new tactics wins (a draw counts half) per stage and per faction, and the average battle length.

import './override';
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { FACTION_HEROES, UNITS, type FactionId } from '../../src/engine/data';
import { FACTION_PACKS, PLAYABLE_IDS } from '../../src/engine/factions';
import { AI_TUNING, BATTLE_TACTICS } from '../../src/engine/ai/battleAi';
import { Rng } from '../../src/engine/rng';
import { fight, type Fighter } from './unitDuel';

if (process.env.TACTICS_TUNING) Object.assign(AI_TUNING, JSON.parse(process.env.TACTICS_TUNING));

const STAGES = ['start', 'middle', 'full'] as const;
type Stage = (typeof STAGES)[number];

function tierPool(f: FactionId, tier: number): string[] {
  const p = FACTION_PACKS[f];
  return tier === 1 ? [...p.supports] : tier === 6 ? [p.legend] : [p.tierUnits[tier - 2], p.altUnits[tier - 2]];
}

function army(f: FactionId, stage: Stage, rng: Rng): string[] {
  const tiers = stage === 'start' ? [1, 1] : stage === 'middle' ? [2, 3, 1 + rng.int(3)] : [2, 3, 4, 5, 6];
  return tiers.reduce<string[]>((team, tier) => {
    const free = tierPool(f, tier).filter((id) => !team.includes(id));
    return [...team, rng.pick(free.length ? free : [1, 2, 3].flatMap((t) => tierPool(f, t)).filter((id) => !team.includes(id)))];
  }, []);
}

interface Result { a: FactionId; b: FactionId; stage: Stage; newWins: number; games: number; stuck: number; rounds: number; lone: [newSide: number, oldSide: number]; byFaction: Record<string, [number, number]> }

function play(a: FactionId, b: FactionId, games: number, stage: Stage): Result {
  const out: Result = { a, b, stage, newWins: 0, games: 0, stuck: 0, rounds: 0, lone: [0, 0], byFaction: {} };
  const off = process.env.TACTICS_OFF === '1';
  for (let g = 0; g < games; g++) {
    const rng = new Rng(g * 2654435761 + 17 + stage.length * 7);
    const heroA = rng.pick(FACTION_HEROES[a]), heroB = rng.pick(FACTION_HEROES[b]);
    const team = (hero: string, f: FactionId): Fighter[] => [hero, ...army(f, stage, rng)].map((id) => ({ id, digital: UNITS[id].kind !== 'neutral' }));
    const A = team(heroA, a), B = team(heroB, b);
    // Either faction on either slot, either tactics on either faction: the slot and the side's luck cancel out.
    const [dawn, horde, dawnF, hordeF] = g % 2 ? [B, A, b, a] : [A, B, a, b];
    for (const newSide of ['dawn', 'horde'] as const) {
      BATTLE_TACTICS.oldSides = new Set(off ? ['dawn', 'horde'] : [newSide === 'dawn' ? 'horde' : 'dawn']);
      const r = fight(1 + g, dawn, horde);
      const newWin = newSide === 'dawn' ? r.win : 1 - r.win;
      out.newWins += newWin;
      out.games++;
      out.rounds += r.rounds;
      // A lone charge: the side's fastest unit is the first of it to fall, in the first two rounds.
      for (const side of ['dawn', 'horde'] as const) {
        const fell = r.firstFallen[side];
        const team = side === 'dawn' ? dawn : horde;
        const fastest = Math.max(...team.map((f) => UNITS[f.id].speed));
        if (fell && fell.round <= 2 && UNITS[fell.id.replace(/_(dawn|horde)\+*$/, '')].speed === fastest) out.lone[side === newSide ? 0 : 1]++;
      }
      if (r.stuck) out.stuck++;
      const f = newSide === 'dawn' ? dawnF : hordeF;
      const cell = (out.byFaction[f] ??= [0, 0]);
      cell[0] += newWin;
      cell[1]++;
    }
  }
  return out;
}

const self = fileURLToPath(import.meta.url);

async function main() {
  const args = process.argv.slice(2);
  const games = Number(args[0] ?? 200);
  const stages = (args[1]?.split(',') ?? [...STAGES]) as Stage[];
  const ids = [...PLAYABLE_IDS] as FactionId[];
  const queue = stages.flatMap((stage) => ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ({ a, b, stage }))));
  const total = queue.length;
  const results: Result[] = [];
  const run = ({ a, b, stage }: (typeof queue)[number]) =>
    new Promise<void>((done, fail) =>
      execFile('nice', ['node', '--import', 'tsx', self, '--job', a, b, String(games), stage], { maxBuffer: 1 << 24 }, (err, out) => {
        if (err) return fail(err);
        results.push(JSON.parse(out));
        process.stderr.write(`\r${results.length}/${total}`);
        done();
      }),
    );
  const t0 = Date.now();
  const workers = Number(process.env.SIM_WORKERS) || Math.min(12, Math.max(1, Math.round(cpus().length * 0.75)));
  await Promise.all(Array.from({ length: workers }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await run(job);
  }));
  process.stderr.write('\n');
  const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  console.log(`${games} armii na parę i etap, każda dwa razy · ${((Date.now() - t0) / 1000).toFixed(0)} s${process.env.TACTICS_OFF === '1' ? ' · KONTROLA: stara taktyka po obu stronach' : ''}`);
  for (const stage of stages) {
    const mine = results.filter((r) => r.stage === stage);
    const n = mine.reduce((m, r) => m + r.games, 0);
    const w = mine.reduce((m, r) => m + r.newWins, 0);
    const rounds = mine.reduce((m, r) => m + r.rounds, 0) / n;
    const stuck = mine.reduce((m, r) => m + r.stuck, 0);
    const lone = mine.reduce((m, r) => [m[0] + r.lone[0], m[1] + r.lone[1]], [0, 0]);
    const per = ids.map((f) => {
      const [fw, fn] = mine.reduce<[number, number]>((x, r) => [x[0] + (r.byFaction[f]?.[0] ?? 0), x[1] + (r.byFaction[f]?.[1] ?? 0)], [0, 0]);
      return `${FACTION_PACKS[f].short.slice(0, 9)} ${pct(fw / fn)}`;
    });
    console.log(`${stage.padEnd(6)} nowa taktyka wygrywa ${pct(w / n)} (±${(98 / Math.sqrt(n)).toFixed(1)}) · ${rounds.toFixed(1)} rund · samotna szarża ${pct(lone[0] / n)} (stara ${pct(lone[1] / n)}) · niedokończone ${stuck} · ${per.join(' · ')}`);
  }
}

if (process.argv[2] === '--job') {
  const [, , , a, b, games, stage] = process.argv;
  process.stdout.write(JSON.stringify(play(a as FactionId, b as FactionId, Number(games), stage as Stage)));
} else {
  await main();
}
