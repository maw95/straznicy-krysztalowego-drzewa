// How strong is each faction in whole games, and what is every part of it worth? (backlog 105, layer 4.) Full bot games of the digital edition at the
// level Imperium: goals Kontrola and Podbój, three map sizes, two shapes, both seats, every hero in turn; the same game numbers in every run.
//   npx tsx scripts/sim/raport-frakcji.ts [games per pair = 2000] [--all]      the table of faction against faction (--all: every pack, else the playable ones)
//   npx tsx scripts/sim/raport-frakcji.ts <faction> [games per variant = 1150] one faction against the playable ones: its results broken down, and what its
//       mechanic building, its other buildings, the building of the Iskra and every unit are worth: the win rate with it minus without it, on the same
//       games (the faction then cannot build or recruit it: rules.unavailable; a starting support is also taken from the first team). Each of its three
//       buildings is also played "as a gift" (its first level stands in the base from the start, free): what the effect is worth without the price.
//   npx tsx scripts/sim/raport-frakcji.ts ab [games per faction = 1000]       every playable faction with today's choice of supports and with SIM_PICK's
//       (potential | team | a JSON table; lateMechanic: the mechanic building as late as before 105 D) for that faction only, on the same games (backlog 105 C).
// SIM_TIER=expedition|kingdom|economy|realm|empire (default empire): the complexity level the games are played on; the goals a level lacks are left out
//   (Kontrola from Wyprawa, Podbój from Księstwo, Relikt on Imperium), and below Imperium the factions have no mechanic, Iskra or legend.
// SIM_WORKERS=n: the number of processes (default 80% of the cores). SIM_OVERRIDE works (override.ts). Writes .tmp/raport-<faction|frakcje>.json.
// `make raport-frakcji F=<faction> [GAMES=n]`, without F the table.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES, UNITS, type FactionId } from '../../src/engine/data';
import { FACTION_PACKS, PACK_IDS, PLAYABLE_IDS } from '../../src/engine/factions';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { BOT_EARLY_MECHANIC, BUILDING_NAMES, type BuildingId } from '../../src/engine/kingdom';
import { hasSpark } from '../../src/engine/empire';
import { Rng } from '../../src/engine/rng';
import { assignSlots, raceOf } from '../../src/engine/teams';
import { DEFAULT_RULES, type GameState, type SetupOptions } from '../../src/engine/types';
import { cardWorth, SUPPORT_WORTH } from '../../src/engine/supportWorth';
import { UNIT_POTENTIAL } from '../../src/engine/unitPotential';
import { readFileSync } from 'node:fs';

/**
 * `ab` mode: the bot's value of a support for faction `a` only (backlog 105 C). SIM_PICK: potential (unitPotential.ts), team (the measured
 * contribution in a hero's team, .tmp/grupa.json from grupa.ts), or a JSON {"id": value} table.
 */
function altWorth(): (id: string) => number {
  const pick = process.env.SIM_PICK ?? 'team';
  if (pick === 'potential') return (id) => UNIT_POTENTIAL[id] ?? cardWorth(id) / 4;
  if (pick === 'team') {
    const gain: Record<string, number> = {};
    for (const r of JSON.parse(readFileSync('.tmp/grupa.json', 'utf8')) as Array<{ context: string; id: string; gain: number }>) if (r.context === 'druzyna') gain[r.id] = r.gain;
    return (id) => gain[id] ?? -1;
  }
  const table = JSON.parse(pick) as Record<string, number>;
  return (id) => table[id] ?? cardWorth(id);
}

type Goal = 'control' | 'conquest' | 'relic' | 'boss' | 'artifact';
const TIER_ORDER = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'] as const;
const TIER = (process.env.SIM_TIER ?? 'empire') as (typeof TIER_ORDER)[number];
const AT = TIER_ORDER.indexOf(TIER);
if (AT < 1) throw new Error(`SIM_TIER: ${TIER}? (są: ${TIER_ORDER.slice(1).join(', ')})`);
const TIER_NAME: Record<string, string> = { expedition: 'Wyprawa', kingdom: 'Osada', economy: 'Księstwo', realm: 'Królestwo', empire: 'Imperium' };
/** The rule switches of the level (presets.ts resolveTier and withRuleset: magic brings the magic of the elements, as in the game; EXPERIMENTAL=0 leaves it out). */
const TIER_RULES = { heroGrowth: true, ...(AT >= 2 ? { kingdom: true } : {}), ...(AT >= 3 ? { economy: true } : {}), ...(AT >= 4 ? { realm: true } : {}), ...(AT >= 5 ? { empire: true } : {}), ...(AT >= 4 && process.env.EXPERIMENTAL !== '0' ? { experimental: true } : {}) };
const goalOnTier = (g: Goal) => (g === 'relic' ? AT >= 5 : g === 'conquest' ? AT >= 3 : true);
/** SIM_GOALS and SIM_FACTIONS (comma separated) change the goals of the games and the factions of the table. Boss and Artifact: SIM_FACTIONS=dawn,horde. */
const GOALS = ((process.env.SIM_GOALS?.split(',') ?? ['control', 'conquest']) as Goal[]).filter(goalOnTier);
if (!GOALS.length) throw new Error(`Żaden z celów nie występuje na poziomie ${TIER}.`);
const SIZES = ['medium', 'long', 'veryLong'] as const;
const SHAPES = ['rectangle', 'ring'] as const;
const GOAL_NAMES: Record<Goal, string> = { control: 'Kontrola', conquest: 'Podbój', relic: 'Relikt', boss: 'Boss', artifact: 'Artefakt' };
const SIZE_NAMES = { medium: 'Średnia', long: 'Długa', veryLong: 'Bardzo długa' };
const SHAPE_NAMES = { rectangle: 'prostokąt', ring: 'pierścień' };

/**
 * What the game number `k` of a pairing is like. Mixed radix, the seat first (it weighs most): every `BLOCK` games the seats, goals, sizes and shapes are
 * even; after nine blocks every combination with the heroes has been played once. Games of a pairing are rounded up to whole blocks.
 */
function config(k: number) {
  const digit = (below: number, base: number) => Math.floor(k / below) % base;
  const g = GOALS.length;
  return { second: digit(1, 2) === 1, goal: GOALS[digit(2, g)], size: SIZES[digit(2 * g, 3)], shape: SHAPES[digit(6 * g, 2)], heroA: digit(BLOCK, 3), heroB: digit(3 * BLOCK, 3) };
}
const BLOCK = 12 * GOALS.length;
const wholeBlocks = (n: number) => Math.ceil(n / BLOCK) * BLOCK;

interface Outcome {
  /** 1 = `a` won, 0 = `b` won, 0.5 = a draw or a game that did not end. */
  win: number;
  /** The parts of `a` it built or recruited in the game (ids). */
  used: string[];
}

/** One game of faction `a` against faction `b`; `without` is taken from `a`; with `gift` that building's first level stands in its base from the start. */
function play(a: FactionId, b: FactionId, k: number, without: string | null, gift: string | null, variant = false): Outcome {
  const c = config(k);
  const races = c.second ? [b, a] : [a, b];
  const slots = assignSlots(races);
  const heroOf = (race: FactionId) => FACTION_HEROES[race][(race === a ? c.heroA : c.heroB) % FACTION_HEROES[race].length];
  // The seed also picks the bots' unit lines (kingdom.ts), so it is drawn: its parity must not follow the configuration.
  const seed = 1 + new Rng(k * 2654435761 + PACK_IDS.indexOf(b) * 97).int(1_000_000_000);
  const setup: SetupOptions = {
    // A level at each bot, as the game sets up a digital rivalry: these goals then take no tuning levers.
    mode: 'pvp', mapSize: c.size, battleMode: 'arena', seed, mapShape: c.shape, seatLevels: true,
    seats: races.map((race, i) => ({ name: `${race}${i}`, faction: slots[i], race, controller: 'bot' as const, heroId: heroOf(race) })),
    rules: { ...DEFAULT_RULES, ruleset: 'digital', ...TIER_RULES, objective: c.goal, ...(without ? { unavailable: { [a]: [without] } } : {}) },
  };
  const s: GameState = createGame(setup);
  const team = slots[races.indexOf(a)];
  BOT_EARLY_MECHANIC.off = undefined;
  if (variant && process.env.SIM_PICK === 'lateMechanic') { BOT_EARLY_MECHANIC.off = team; SUPPORT_WORTH.value = cardWorth; } else if (variant) { const alt = altWorth(); SUPPORT_WORTH.value = (id, t) => (t === team ? alt(id) : cardWorth(id)); } else SUPPORT_WORTH.value = cardWorth;
  if (without) s.factions[team].supportsAlive = s.factions[team].supportsAlive.filter((id) => id !== without);
  if (gift) for (const x of Object.values(s.kingdom!.settlements)) if (x.owner === team) x.buildings[gift as BuildingId] = 1;
  for (let i = 0; i < 20000 && s.phase !== 'over'; i++) {
    const action = chooseAction(s);
    if (!action) break;
    applyActionInPlace(s, action);
  }
  const built = Object.values(s.kingdom?.settlements ?? {}).flatMap((x) => Object.entries(x.buildings).filter(([, level]) => level > 0).map(([id]) => id));
  const used = new Set([...FACTION_PACKS[a].buildings.filter((id) => built.includes(id)), ...(hasSpark(s, team) ? ['spark'] : []), ...s.factions[team].supportsAlive, ...s.factions[team].supportsDead]);
  const win = s.phase !== 'over' || !s.winner || s.winner === ('draw' as never) ? 0.5 : raceOf(s, s.winner as never) === a ? 1 : 0;
  return { win, used: [...used] };
}

/** A block of games: the pairing, what is taken away and the game numbers [from, to). */
interface Job { a: FactionId; b: FactionId; without: string | null; gift: string | null; from: number; to: number; variant?: boolean }
interface Done extends Job { games: Array<Outcome | null>; error?: string }

function work(job: Job): Done {
  const out: Done = { ...job, games: [] };
  for (let k = job.from; k < job.to; k++) {
    try {
      out.games.push(play(job.a, job.b, k, job.without, job.gift, job.variant));
    } catch (e) {
      out.error ??= `${job.a} vs ${job.b}, gra ${k}${job.without ? `, bez ${job.without}` : ''}${job.gift ? `, z ${job.gift} w prezencie` : ''}: ${(e as Error).message}`;
      out.games.push(null);
    }
  }
  return out;
}

async function run(jobs: Job[]): Promise<Done[]> {
  const workers = Number(process.env.SIM_WORKERS) || Math.max(1, Math.round(cpus().length * 0.8));
  const self = fileURLToPath(import.meta.url);
  const done: Done[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const out = await new Promise<string>((resolve, reject) =>
        execFile('node', ['--import', 'tsx', self, '--worker', JSON.stringify(job)], { maxBuffer: 64 << 20 }, (err, o) => (err ? reject(err) : resolve(o))),
      );
      done.push(JSON.parse(out));
      process.stderr.write(`\r${done.length}/${jobs.length} porcji`);
    }
  }));
  process.stderr.write('\n');
  return done;
}

const blocks = (a: FactionId, b: FactionId, games: number, without: string | null = null, gift: string | null = null): Job[] =>
  Array.from({ length: Math.ceil(games / 100) }, (_, i) => ({ a, b, without, gift, from: i * 100, to: Math.min(games, (i + 1) * 100) }));

/** The mean of the values and the half-width of its 95% interval, as percentages. */
function mean(values: number[]): { m: number; ci: number } {
  const n = values.length;
  const m = values.reduce((x, y) => x + y, 0) / n;
  const v = values.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, n - 1);
  return { m: 100 * m, ci: 100 * 1.96 * Math.sqrt(v / n) };
}
const pct = (values: number[]) => {
  const { m, ci } = mean(values);
  return `${m.toFixed(1).padStart(5)}% ±${ci.toFixed(1)}`;
};
const name = (f: FactionId) => FACTION_PACKS[f].short;

async function table(games: number, ids: FactionId[]) {
  const t0 = Date.now();
  const done = await run(ids.flatMap((a, i) => ids.slice(i + 1).flatMap((b) => blocks(a, b, games))));
  const results = new Map<string, number[]>();
  for (const d of done) for (const [i, g] of d.games.entries()) if (g) ((results.get(`${d.a}:${d.b}`) ?? results.set(`${d.a}:${d.b}`, []).get(`${d.a}:${d.b}`)!)[d.from + i] = g.win);
  const of = (a: FactionId, b: FactionId, filter: (k: number) => boolean = () => true): number[] => {
    const direct = results.get(`${a}:${b}`);
    const list = direct ?? results.get(`${b}:${a}`)!;
    return list.flatMap((w, k) => (w === undefined || !filter(k) ? [] : [direct ? w : 1 - w]));
  };
  const all = (a: FactionId, filter?: (k: number) => boolean) => ids.filter((b) => b !== a).flatMap((b) => of(a, b, filter));
  console.log(`Pełne gry botów (${TIER_NAME[TIER]}), ${games} gier na parę, ${((Date.now() - t0) / 1000).toFixed(0)} s. Wiersz przeciw kolumnie: % wygranych (remis = pół).`);
  console.log(['frakcja'.padEnd(10), ...ids.map((b) => name(b).slice(0, 9).padStart(9)), '  średnio'].join(' '));
  for (const a of ids) console.log([name(a).slice(0, 10).padEnd(10), ...ids.map((b) => (a === b ? '—' : `${mean(of(a, b)).m.toFixed(0)}%`).padStart(9)), `  ${pct(all(a))}`].join(' '));
  const split = (title: string, groups: Array<[string, (k: number) => boolean]>) => {
    console.log(`\n${title}`);
    console.log(['frakcja'.padEnd(10), ...groups.map(([g]) => g.padStart(14))].join(' '));
    for (const a of ids) console.log([name(a).slice(0, 10).padEnd(10), ...groups.map(([, f]) => `${mean(all(a, f)).m.toFixed(1)}%`.padStart(14))].join(' '));
  };
  split('Cel gry', GOALS.map((g) => [GOAL_NAMES[g], (k) => config(k).goal === g]));
  split('Wielkość mapy', SIZES.map((x) => [SIZE_NAMES[x], (k) => config(k).size === x]));
  split('Kształt mapy', SHAPES.map((x) => [SHAPE_NAMES[x], (k) => config(k).shape === x]));
  // `second` is about the first faction of the pair; for the other one the seats are the other way round.
  const pairs = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => results.get(`${a}:${b}`)!));
  const firstSeat = (test: (k: number) => boolean) => pct(pairs.flatMap((list) => list.flatMap((w, k) => (w === undefined || !test(k) ? [] : [config(k).second ? 1 - w : w]))));
  console.log('\nPierwsze miejsce (% wygranych pierwszej strony, wszystkie pary)');
  console.log(`razem ${firstSeat(() => true)}`);
  for (const g of GOALS) console.log(`${GOAL_NAMES[g].padEnd(10)} ${firstSeat((k) => config(k).goal === g)}  |  ${SIZES.map((x) => `${SIZE_NAMES[x]} ${firstSeat((k) => config(k).goal === g && config(k).size === x)}`).join('  |  ')}`);
  console.log('\nMiejsce przy stole (% wygranych, gdy frakcja rusza pierwsza / druga)');
  for (const a of ids) {
    const seat = (first: boolean) => ids.filter((b) => b !== a).flatMap((b) => of(a, b, (k) => (config(k).second !== results.has(`${a}:${b}`)) === first));
    console.log(`${name(a).slice(0, 10).padEnd(10)} ${`${mean(seat(true)).m.toFixed(1)}%`.padStart(9)} ${`${mean(seat(false)).m.toFixed(1)}%`.padStart(9)}`);
  }
  return done;
}

async function faction(f: FactionId, games: number) {
  const pack = FACTION_PACKS[f];
  const foes = (PLAYABLE_IDS as readonly FactionId[]).filter((x) => x !== f);
  const units = [...pack.supports, ...pack.tierUnits, ...pack.altUnits, pack.legend];
  const parts: Array<{ id: string; kind: string; name: string }> = [
    { id: pack.mechanic.building, kind: 'mechanika', name: `${pack.mechanic.name} (${BUILDING_NAMES[pack.mechanic.building as BuildingId][0]})` },
    ...pack.buildings.filter((b) => b !== pack.mechanic.building).map((b) => ({ id: b, kind: 'budynek', name: BUILDING_NAMES[b as BuildingId][0] })),
    { id: 'spark', kind: 'Iskra', name: pack.sparkName },
    ...units.map((id) => ({ id, kind: pack.supports.includes(id) ? 'startowa' : id === pack.legend ? 'legenda' : `poziom ${(pack.tierUnits.includes(id) ? pack.tierUnits : pack.altUnits).indexOf(id) + 2}`, name: UNITS[id].name })),
  ];
  // SIM_PARTS=id,id plays only these parts (and their gifts): a quick look at one building.
  const only = process.env.SIM_PARTS?.split(',');
  if (only) parts.splice(0, parts.length, ...parts.filter((p) => only.includes(p.id)));
  const gifts = pack.buildings.filter((id) => !only || only.includes(id));
  const perFoe = wholeBlocks(games / foes.length);
  const t0 = Date.now();
  const done = await run(foes.flatMap((b) => [
    ...blocks(f, b, perFoe),
    ...parts.flatMap((p) => blocks(f, b, perFoe, p.id)),
    ...gifts.flatMap((id) => blocks(f, b, perFoe, null, id)),
  ]));
  /** A variant: what is taken away, or `+id` for the gift of a building, or null for the game as it is. */
  const key = (variant: string | null, b: FactionId, k: number) => `${variant}|${b}|${k}`;
  const wins = new Map<string, Outcome>();
  for (const d of done) for (const [i, g] of d.games.entries()) if (g) wins.set(key(d.gift ? `+${d.gift}` : d.without, d.b, d.from + i), g);
  const numbers = foes.flatMap((b) => Array.from({ length: perFoe }, (_, k) => ({ b, k })));
  const base = numbers.flatMap(({ b, k }) => { const g = wins.get(key(null, b, k)); return g ? [{ b, k, ...g }] : []; });
  console.log(`${pack.name}: pełne gry botów (${TIER_NAME[TIER]}) przeciw ${foes.map(name).join(', ')}; ${base.length} gier na wariant, ${parts.length + 1 + gifts.length} wariantów, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log(`\nWygrane (remis = pół): ${pct(base.map((g) => g.win))}`);
  const line = (title: string, groups: Array<[string, (g: (typeof base)[number]) => boolean]>) =>
    console.log(`${title.padEnd(14)} ${groups.map(([label, test]) => `${label} ${pct(base.filter(test).map((g) => g.win))}`).join('  |  ')}`);
  line('przeciwnik', foes.map((b) => [name(b), (g) => g.b === b]));
  line('cel', GOALS.map((x) => [GOAL_NAMES[x], (g) => config(g.k).goal === x]));
  line('mapa', SIZES.map((x) => [SIZE_NAMES[x], (g) => config(g.k).size === x]));
  line('kształt', SHAPES.map((x) => [SHAPE_NAMES[x], (g) => config(g.k).shape === x]));
  line('rusza', [['pierwsza', (g) => !config(g.k).second], ['druga', (g) => config(g.k).second]]);
  line('bohater', FACTION_HEROES[f].map((h, i) => [UNITS[h].name, (g) => config(g.k).heroA % FACTION_HEROES[f].length === i]));
  /** The win rate of variant `x` minus the one of variant `y`, over the games both have. */
  const compare = (x: string | null, y: string) => mean(numbers.flatMap(({ b, k }) => { const on = wins.get(key(x, b, k)), off = wins.get(key(y, b, k)); return on && off ? [on.win - off.win] : []; }));
  const rows = parts.map((p) => ({
    ...p,
    ...compare(null, p.id),
    used: (100 * base.filter((g) => g.used.includes(p.id)).length) / base.length,
    gift: gifts.includes(p.id) ? compare(`+${p.id}`, p.id) : null,
  }));
  console.log('\nWkład: o ile punktów procentowych częściej frakcja wygrywa z tą częścią niż bez niej (te same gry). „W grach”: w ilu grach ją zbudowała albo miała.');
  console.log('Wartość poniżej zera: bot radzi sobie lepiej bez tego (albo to, co kupuje zamiast, jest lepsze). Jednostka poziomu 2–5 znika na rzecz drugiej z tego poziomu.');
  console.log('„W grach” liczy stan z końca gry: budynek stoi; jednostka jest w drużynie (żywa lub poległa), a nie w garnizonie.');
  console.log('„Za darmo”: o ile częściej wygrywa, gdy budynek stoi od początku i nic nie kosztował, niż bez niego (sam efekt, bez ceny). * = ponad błąd pomiaru.');
  console.log('część                                          rodzaj              wkład   w grach        za darmo');
  const shown = (v: { m: number; ci: number }) => `${v.m >= 0 ? '+' : ''}${v.m.toFixed(1)} ±${v.ci.toFixed(1)}${Math.abs(v.m) > v.ci ? '*' : ' '}`;
  for (const r of rows.sort((x, y) => y.m - x.m)) console.log(`${r.name.slice(0, 46).padEnd(46)} ${r.kind.padEnd(10)} ${shown(r).padStart(14)} ${`${r.used.toFixed(0)}%`.padStart(9)} ${r.gift ? shown(r.gift).padStart(15) : ''}`);
  return done;
}

/** Every playable faction against the others, with today's choice of supports and with SIM_PICK's for that faction only; the same games. */
async function ab(games: number, ids: FactionId[]) {
  const t0 = Date.now();
  const per = wholeBlocks(games / (ids.length - 1));
  const jobs = ids.flatMap((a) => ids.filter((b) => b !== a).flatMap((b) => [...blocks(a, b, per), ...blocks(a, b, per).map((j) => ({ ...j, variant: true }))]));
  const done = await run(jobs);
  const wins = new Map<string, number>();
  for (const d of done) for (const [i, g] of d.games.entries()) if (g) wins.set(`${d.variant ? 1 : 0}|${d.a}|${d.b}|${d.from + i}`, g.win);
  console.log(`Wybór pomocników ${process.env.SIM_PICK ?? 'team'} dla jednej frakcji, ${per} gier na parę, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  for (const a of ids) {
    const base: number[] = [], alt: number[] = [], diff: number[] = [];
    for (const b of ids) for (let k = 0; k < per; k++) {
      const x = wins.get(`0|${a}|${b}|${k}`), y = wins.get(`1|${a}|${b}|${k}`);
      if (x === undefined || y === undefined) continue;
      base.push(x); alt.push(y); diff.push(y - x);
    }
    const d = mean(diff);
    console.log(`${name(a).slice(0, 10).padEnd(10)} dziś ${pct(base)}  nowy ${pct(alt)}  różnica ${d.m >= 0 ? '+' : ''}${d.m.toFixed(1)} ±${d.ci.toFixed(1)}`);
  }
  return done;
}

async function main() {
  if (process.argv[2] === 'ab') {
    const chosen = process.env.SIM_FACTIONS?.split(',') as FactionId[] | undefined;
    const done = await ab(Number(process.argv[3] ?? 1000), [...(chosen ?? PLAYABLE_IDS)]);
    const failed = done.reduce((n, d) => n + d.games.filter((g) => !g).length, 0);
    if (failed) console.log(`Gry przerwane błędem: ${failed}: ${done.find((d) => d.error)?.error}`);
    return;
  }
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const f = PACK_IDS.find((id) => id === args[0]);
  if (args[0] && !f && Number.isNaN(Number(args[0]))) throw new Error(`Nie ma frakcji ${args[0]} (są: ${PACK_IDS.join(', ')}).`);
  const games = Number(args[f ? 1 : 0] ?? (f ? 1150 : 2000));
  const chosen = process.env.SIM_FACTIONS?.split(',') as FactionId[] | undefined;
  const done = f ? await faction(f, games) : await table(wholeBlocks(games), [...(chosen ?? (process.argv.includes('--all') ? PACK_IDS : PLAYABLE_IDS))]);
  const errors = done.flatMap((d) => (d.error ? [d.error] : []));
  const failed = done.reduce((n, d) => n + d.games.filter((g) => !g).length, 0);
  if (failed) console.log(`\nGry przerwane błędem: ${failed}. Przykłady:\n  ${errors.slice(0, 8).join('\n  ')}`);
  mkdirSync('.tmp', { recursive: true });
  writeFileSync(`.tmp/raport-${f ?? 'frakcje'}.json`, JSON.stringify(done));
}

if (process.argv[2] === '--worker') {
  process.stdout.write(JSON.stringify(work(JSON.parse(process.argv[3]))));
} else {
  await main();
}
