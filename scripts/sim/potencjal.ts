// Combat potential of every unit, measured by simulation: a round robin of single units on the digital arena, bots on both sides,
// abilities on, no treasures. Every pair fights `per` battles in each of two formats (each unit half of the time on either side,
// arena drawn): "1v1" alone, "ally" with the same plain companion on both sides (ALLY), so abilities that help or need allies count too.
// A Bradley-Terry fit per format turns the results into one strength per unit; the potential is the mean of the two formats.
// Usage: npx tsx scripts/sim/potencjal.ts [battles per pair and format = 10] [unit ids comma separated = all] [--write]
//   --write: writes the table to src/engine/unitPotential.ts (rerun after changing a unit; tests/unitPotential.test.ts checks every unit has one).
//   SIM_WORKERS=n: the number of processes (default 80% of the cores).
// Prints: potential (the mean), each format's potential, groupPower (today's formula: √(Życie × Atak)), the share of battles won.

import './override';
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { UNITS } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { chooseAction } from '../../src/engine/ai';
import { deploy, makeBattleUnit, hpScaleOf, scaleOf } from '../../src/engine/battle';
import { groupPower } from '../../src/engine/encounters';
import { mapNeighbors } from '../../src/engine/map';
import { Rng } from '../../src/engine/rng';
import { DEFAULT_RULES, type BattleState, type GameState } from '../../src/engine/types';

const FORMATS = ['1v1', 'ally'] as const;
type Format = (typeof FORMATS)[number];
const ALLY = 'pincer';

/** One battle: `a` on the dawn slot against `b` on the horde slot. win: 1 = a won, 0 = b won, 0.5 = draw or stuck; score: see below. */
function battle(seed: number, a: string, b: string, format: Format): { win: number; score: number; stuck: boolean } {
  const rng = new Rng(seed * 104729 + 13);
  const s: GameState = createGame({
    mode: 'pvp', mapSize: 'medium', battleMode: 'arena', seed,
    seats: [{ name: 'A', faction: 'dawn', controller: 'bot', heroId: 'goldDragon' }, { name: 'B', faction: 'horde', controller: 'bot', heroId: 'blackDragon' }],
    rules: { ...DEFAULT_RULES, ruleset: 'digital', abilities: true },
  });
  for (const f of ['dawn', 'horde'] as const) {
    s.factions[f].supportsAlive = [];
    s.factions[f].supportsDead = [];
    s.factions[f].inventory = [];
  }
  s.rng = seed;
  const me = s.heroes.goldDragon;
  const spot = mapNeighbors(s.tiles, me.pos).find((k) => !s.tiles[k].home)!;
  s.tiles[spot].revealed = true;
  s.tiles[spot].side = rng.next() < 0.5 ? 'dawn' : 'horde';
  s.tiles[spot].terrain = 'meadow';
  for (const h of Object.values(s.heroes)) if (h.faction === 'horde' && h.id !== 'blackDragon') h.alive = false;
  s.heroes.blackDragon.pos = spot;
  s.turnIndex = s.turnOrder.indexOf('goldDragon');
  s.movePoints = 2;
  s.turnBattleDone = false;
  applyActionInPlace(s, { type: 'moveHero', to: spot });
  const bs = s.battle!;
  // The heroes leave; the measured units take their places (faction units with their digital numbers, neutrals with their own).
  bs.units = {};
  const add = (defId: string, side: 'dawn' | 'horde') => {
    const u = makeBattleUnit(defId, side, UNITS[defId].kind !== 'neutral', scaleOf(s), hpScaleOf(s));
    let id = `${defId}_${side}`;
    while (bs.units[id]) id += '+';
    u.id = id;
    bs.units[id] = u;
  };
  add(a, 'dawn');
  add(b, 'horde');
  if (format === 'ally') {
    add(ALLY, 'dawn');
    add(ALLY, 'horde');
  }
  deploy(s);
  let last: BattleState = bs;
  try {
    for (let i = 0; i < 4000 && s.phase === 'battle'; i++) {
      if (s.battle) last = s.battle;
      if (last.winner) break;
      const act = chooseAction(s);
      if (!act) break;
      applyActionInPlace(s, act);
    }
  } catch (e) {
    // Closing the battle looks for the heroes that left; the winner is known by then.
    if (!last.winner) throw e;
  }
  if (s.battle) last = s.battle;
  if (process.env.DEBUG_POT) console.error(a, b, format, 'round', last.round, 'winner', last.winner, Object.values(last.units).map((u) => `${u.id}:${u.hp}/${u.maxHp}`).join(' '));
  const left = (side: 'dawn' | 'horde') => {
    const mine = Object.values(last.units).filter((u) => u.side === side);
    return mine.reduce((n, u) => n + (u.alive ? Math.max(0, u.hp) : 0), 0) / Math.max(1, mine.reduce((n, u) => n + u.maxHp, 0));
  };
  const win = last.winner === 'dawn' ? 1 : last.winner === 'horde' ? 0 : 0.5;
  // The score: a win counts more the more Życie the winner kept (0.5-1), so a near thing is told from a rout.
  const score = win === 1 ? 0.5 + 0.5 * left('dawn') : win === 0 ? 0.5 - 0.5 * left('horde') : 0.5;
  return { win, score, stuck: !last.winner };
}

/** The battles of pairs [from, to) of the list: per pair and format the sum of `a`'s wins and scores. */
interface PairResult { a: string; b: string; format: Format; wins: number; score: number; games: number; stuck: number }

function pairsOf(ids: string[]): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push([ids[i], ids[j]]);
  return out;
}

function playPairs(pairs: Array<[string, string]>, per: number, firstSeed: number): PairResult[] {
  const out: PairResult[] = [];
  let seed = firstSeed;
  for (const [a, b] of pairs) for (const format of FORMATS) {
    const r: PairResult = { a, b, format, wins: 0, score: 0, games: 0, stuck: 0 };
    for (let k = 0; k < per; k++) {
      const flip = k % 2 === 1;
      const o = flip ? battle(seed++, b, a, format) : battle(seed++, a, b, format);
      r.wins += flip ? 1 - o.win : o.win;
      r.score += flip ? 1 - o.score : o.score;
      r.games++;
      if (o.stuck) r.stuck++;
    }
    out.push(r);
  }
  return out;
}

/** Bradley-Terry by the MM algorithm on the scores; a tiny prior (one draw against an average unit) keeps unbeaten units finite. */
function fit(ids: string[], results: PairResult[], format: Format): number[] {
  const n = ids.length;
  const at = new Map(ids.map((id, i) => [id, i]));
  const score = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const games = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (const r of results) if (r.format === format) {
    const i = at.get(r.a)!, j = at.get(r.b)!;
    score[i][j] += r.score;
    score[j][i] += r.games - r.score;
    games[i][j] += r.games;
    games[j][i] += r.games;
  }
  const p = new Array<number>(n).fill(1);
  for (let it = 0; it < 3000; it++) {
    for (let i = 0; i < n; i++) {
      let w = 0.5;
      let d = 1 / (p[i] + 1);
      for (let j = 0; j < n; j++) if (j !== i && games[i][j]) {
        w += score[i][j];
        d += games[i][j] / (p[i] + p[j]);
      }
      p[i] = w / d;
    }
    const g = Math.exp(p.reduce((a, x) => a + Math.log(x), 0) / n);
    for (let i = 0; i < n; i++) p[i] /= g;
  }
  // On the scale of today's strength: log(strength) is fitted as a line of log(groupPower) over all units and each unit's strength
  // is read back through that line. A unit that fights exactly as its Życie and Atak promise keeps its groupPower;
  // speed, flight, shooting and the ability move it up or down.
  const lx = ids.map((id) => Math.log(groupPower([id])));
  const ly = p.map((x) => Math.log(x));
  const mx = lx.reduce((a, x) => a + x, 0) / n;
  const my = ly.reduce((a, x) => a + x, 0) / n;
  const slope = lx.reduce((a, x, i) => a + (x - mx) * (ly[i] - my), 0) / lx.reduce((a, x) => a + (x - mx) ** 2, 0);
  return ly.map((y) => Math.exp(mx + (y - my) / slope));
}

async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const write = process.argv.includes('--write');
  const per = Number(args[0] ?? 10);
  const ids = args[1] ? args[1].split(',') : Object.keys(UNITS);
  for (const id of ids) if (!UNITS[id]) throw new Error(`Nie ma jednostki ${id}`);
  const pairs = pairsOf(ids);
  const t0 = Date.now();
  const workers = Number(process.env.SIM_WORKERS) || Math.max(1, Math.round(cpus().length * 0.8));
  const CHUNK = 150;
  const jobs: number[] = [];
  for (let s = 0; s < pairs.length; s += CHUNK) jobs.push(s);
  const results: PairResult[] = [];
  let next = 0;
  const self = fileURLToPath(import.meta.url);
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < jobs.length) {
      const from = jobs[next++];
      const chunk = pairs.slice(from, from + CHUNK);
      const out = await new Promise<string>((resolve, reject) =>
        execFile('node', ['--import', 'tsx', self, '--worker', JSON.stringify(chunk), String(per), String(1 + from * per * FORMATS.length)], { maxBuffer: 64 << 20 }, (err, o) => (err ? reject(err) : resolve(o))),
      );
      results.push(...JSON.parse(out));
      process.stderr.write(`\r${results.length / FORMATS.length}/${pairs.length} par`);
    }
  }));
  process.stderr.write('\n');
  const secs = (Date.now() - t0) / 1000;
  const byFormat = Object.fromEntries(FORMATS.map((f) => [f, fit(ids, results, f)])) as Record<Format, number[]>;
  const won = (id: string) => {
    let w = 0, g = 0;
    for (const r of results) if (r.a === id || r.b === id) {
      w += r.a === id ? r.wins : r.games - r.wins;
      g += r.games;
    }
    return w / g;
  };
  const stuck = results.reduce((a, r) => a + r.stuck, 0);
  const rows = ids.map((id, i) => ({ id, potential: (byFormat['1v1'][i] + byFormat.ally[i]) / 2, solo: byFormat['1v1'][i], ally: byFormat.ally[i], power: groupPower([id]), won: won(id) }));
  rows.sort((x, y) => y.potential - x.potential);
  console.log(`${ids.length} jednostek, ${pairs.length} par, ${per} bitew na parę w każdym formacie, ${secs.toFixed(0)} s, bez rozstrzygnięcia: ${stuck}`);
  console.log('jednostka                         rodzaj   strona   potencjał  1na1  z sojusz.  siła dziś  wygrane');
  for (const r of rows) {
    const u = UNITS[r.id];
    console.log(`${u.name.padEnd(33)} ${u.kind.padEnd(8)} ${u.side.padEnd(8)} ${r.potential.toFixed(1).padStart(9)} ${r.solo.toFixed(1).padStart(5)} ${r.ally.toFixed(1).padStart(10)} ${r.power.toFixed(1).padStart(10)} ${(r.won * 100).toFixed(0).padStart(7)}%`);
  }
  if (write) {
    const body = Object.keys(UNITS).filter((id) => rows.some((r) => r.id === id)).map((id) => `  ${id}: ${rows.find((r) => r.id === id)!.potential.toFixed(1)},`).join('\n');
    writeFileSync(
      'src/engine/unitPotential.ts',
      `// Generated by scripts/sim/potencjal.ts --write (${per} battles per pair and format, ${new Date().toISOString().slice(0, 10)}); do not edit by hand.\n` +
        `// The combat potential of every unit measured in simulated battles, on the scale of groupPower (encounters.ts):\n` +
        `// a unit that fights as its Życie and Atak promise has its groupPower; speed, flight, shooting and the ability move it up or down.\n\n` +
        `export const UNIT_POTENTIAL: Record<string, number> = {\n${body}\n};\n`,
    );
    console.log('Zapisano src/engine/unitPotential.ts');
  }
}

if (process.argv[2] === '--worker') {
  process.stdout.write(JSON.stringify(playPairs(JSON.parse(process.argv[3]), Number(process.argv[4]), Number(process.argv[5]))));
} else {
  await main();
}
