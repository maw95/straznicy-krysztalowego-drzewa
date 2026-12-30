// Experimental magic (backlog 96, 97, docs/zasady/MAGIA_ZYWIOLOW.md): what the bots do with the new spells, skills and artifacts, and how the games change.
// Every game is played twice on the same seed: without the experimental content and with it. The report shows the faction win rates in both, the
// length of the games, how often each spell was cast, which artifacts and school skills the heroes ended with and how many towers reached level 4.
//   npx tsx scripts/sim/magia.ts [games = 240]      SIM_TIER=realm|empire (default empire), SIM_GOALS=control,conquest, SIM_WORKERS (default 12)
// `make sim-magia [GAMES=n]`. Writes .tmp/magia.json.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES, type FactionId } from '../../src/engine/data';
import { PLAYABLE_IDS } from '../../src/engine/factions';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { LORE_SKILLS } from '../../src/engine/growth';
import { SPELLS } from '../../src/engine/magic';
import { ARTIFACT_BY_ID, gearOf } from '../../src/engine/sites';
import { Rng } from '../../src/engine/rng';
import { assignSlots, raceOf } from '../../src/engine/teams';
import { DEFAULT_RULES, type GameState, type SetupOptions } from '../../src/engine/types';

const TIER = process.env.SIM_TIER ?? 'empire';
const TIER_RULES = { heroGrowth: true, kingdom: true, economy: true, realm: true, ...(TIER === 'empire' ? { empire: true } : {}) };
const GOALS = (process.env.SIM_GOALS?.split(',') ?? ['control', 'conquest']) as Array<'control' | 'conquest'>;
const SIZES = ['medium', 'long'] as const;

interface Game {
  exp: boolean;
  /** Race of each slot and the winner's race (null: a draw or no end). */
  races: FactionId[];
  winner: FactionId | null;
  rounds: number;
  casts: Record<string, number>;
  /** Artifacts worn at the end (ids), school skill ranks, spells known, towers of level 4. */
  worn: string[];
  lore: Record<string, number>;
  known: number;
  tower4: number;
}

function play(k: number, exp: boolean): Game {
  const rng = new Rng(k * 2654435761 + 7);
  const a = PLAYABLE_IDS[rng.int(PLAYABLE_IDS.length)];
  const rest = PLAYABLE_IDS.filter((x) => x !== a);
  const b = rest[rng.int(rest.length)];
  const races = [a, b] as FactionId[];
  const slots = assignSlots(races);
  const setup: SetupOptions = {
    mode: 'pvp', mapSize: SIZES[k % SIZES.length], battleMode: 'arena', seed: 1 + rng.int(1_000_000_000), seatLevels: true,
    seats: races.map((race, i) => ({ name: `${race}${i}`, faction: slots[i], race, controller: 'bot' as const, heroId: rng.pick(FACTION_HEROES[race]) })),
    rules: { ...DEFAULT_RULES, ruleset: 'digital', ...TIER_RULES, objective: GOALS[Math.floor(k / SIZES.length) % GOALS.length], ...(exp ? { experimental: true } : {}) },
  };
  const s: GameState = createGame(setup);
  for (let i = 0; i < 40000 && s.phase !== 'over'; i++) {
    const act = chooseAction(s);
    if (!act) break;
    applyActionInPlace(s, act);
  }
  const casts: Record<string, number> = {};
  for (const l of s.log) {
    const m = /rzuca czar:? ([^(.]+?)(?: \(|\.|$)/.exec(l.text);
    if (m) casts[m[1].trim()] = (casts[m[1].trim()] ?? 0) + 1;
  }
  const heroes = Object.values(s.heroes);
  const lore: Record<string, number> = {};
  for (const h of heroes) for (const x of h.skills ?? []) if ((LORE_SKILLS as string[]).includes(x)) lore[x] = (lore[x] ?? 0) + 1;
  return {
    exp, races, rounds: s.round, casts, lore,
    winner: s.phase === 'over' && s.winner && s.winner !== 'neutral' ? raceOf(s, s.winner as never) : null,
    worn: heroes.flatMap((h) => gearOf(h).map((x) => x.id)),
    known: heroes.reduce((n, h) => n + (h.spells?.length ?? 0), 0),
    tower4: Object.values(s.kingdom?.settlements ?? {}).filter((x) => (x.buildings.magic ?? 0) >= 4).length,
  };
}

if (process.argv[2] === '--job') {
  const [from, to] = [Number(process.argv[3]), Number(process.argv[4])];
  const out: Game[] = [];
  for (let k = from; k < to; k++) out.push(play(k, false), play(k, true));
  process.stdout.write(JSON.stringify(out));
} else {
  const games = Number(process.argv[2] ?? 240);
  const workers = Math.min(Number(process.env.SIM_WORKERS) || 12, Math.max(1, cpus().length - 4));
  const chunk = Math.ceil(games / workers);
  const self = fileURLToPath(import.meta.url);
  const started = Date.now();
  const parts = await Promise.all(
    Array.from({ length: workers }, (_, w) => new Promise<Game[]>((ok, bad) => {
      const from = w * chunk;
      const to = Math.min(games, from + chunk);
      if (from >= to) return ok([]);
      execFile('nice', ['node', '--import', 'tsx', self, '--job', String(from), String(to)], { maxBuffer: 1 << 28 }, (err, stdout) => (err ? bad(err) : ok(JSON.parse(stdout))));
    })),
  );
  const all = parts.flat();
  const report = (exp: boolean) => {
    const gs = all.filter((g) => g.exp === exp);
    const wins: Record<string, [number, number]> = {};
    for (const g of gs) for (const r of g.races) {
      const w = (wins[r] ??= [0, 0]);
      w[1]++;
      w[0] += g.winner === r ? 1 : g.winner === null ? 0.5 : 0;
    }
    const casts: Record<string, number> = {};
    for (const g of gs) for (const [n, c] of Object.entries(g.casts)) casts[n] = (casts[n] ?? 0) + c;
    const worn: Record<string, number> = {};
    for (const g of gs) for (const id of g.worn) worn[id] = (worn[id] ?? 0) + 1;
    const lore: Record<string, number> = {};
    for (const g of gs) for (const [n, c] of Object.entries(g.lore)) lore[n] = (lore[n] ?? 0) + c;
    const n = gs.length || 1;
    return {
      games: gs.length,
      rounds: gs.reduce((s, g) => s + g.rounds, 0) / n,
      draws: gs.filter((g) => g.winner === null).length / n,
      known: gs.reduce((s, g) => s + g.known, 0) / n,
      tower4: gs.reduce((s, g) => s + g.tower4, 0) / n,
      winRate: Object.fromEntries(Object.entries(wins).map(([r, [w, t]]) => [r, Math.round((w / t) * 1000) / 10])),
      casts, worn, lore,
    };
  };
  const off = report(false);
  const on = report(true);
  mkdirSync('.tmp', { recursive: true });
  writeFileSync('.tmp/magia.json', JSON.stringify({ tier: TIER, goals: GOALS, off, on }, null, 1));
  const pct = (x: number) => `${(x * 100).toFixed(0)}%`;
  console.log(`Magia eksperymentalna: ${games} partii × 2 (bez i z), poziom ${TIER}, cele ${GOALS.join(', ')}, ${((Date.now() - started) / 1000).toFixed(0)} s`);
  console.log(`\n                    bez      z`);
  console.log(`rundy           ${off.rounds.toFixed(1).padStart(6)} ${on.rounds.toFixed(1).padStart(6)}`);
  console.log(`remisy/bez końca ${pct(off.draws).padStart(5)} ${pct(on.draws).padStart(6)}`);
  console.log(`znane czary      ${off.known.toFixed(1).padStart(5)} ${on.known.toFixed(1).padStart(6)}   (wszyscy bohaterowie, na koniec)`);
  console.log(`wieże poz. 4     ${'—'.padStart(5)} ${on.tower4.toFixed(2).padStart(6)}`);
  console.log(`\n% wygranych frakcji (bez → z):`);
  for (const r of Object.keys(on.winRate).sort()) console.log(`  ${r.padEnd(8)} ${String(off.winRate[r] ?? '—').padStart(5)} → ${String(on.winRate[r]).padStart(5)}`);
  const top = (o: Record<string, number>, label: (k: string) => string) => Object.entries(o).sort((x, y) => y[1] - x[1]).map(([k, v]) => `  ${label(k).padEnd(26)} ${(v / on.games).toFixed(2)}`).join('\n');
  const spellName = (n: string) => `${n}${Object.values(SPELLS).find((d) => d.name === n)?.experimental ? ' *' : ''}`;
  console.log(`\nCzary na partię (z; * = nowy):\n${top(on.casts, spellName)}`);
  const exp = Object.fromEntries(Object.entries(on.worn).filter(([id]) => ARTIFACT_BY_ID[id]?.experimental));
  console.log(`\nNowe artefakty noszone na koniec (na partię):\n${top(exp, (id) => ARTIFACT_BY_ID[id].name)}`);
  console.log(`\nWtajemniczenia (stopnie na partię):\n${top(on.lore, (x) => x)}`);
}
