// Experimental artifacts (backlog 97, docs/zasady/MAGIA_ZYWIOLOW.md): what each artifact and set is worth in a fight, next to the old artifacts.
// Two heroes of level LEVEL with their starting supports, both knowing Magiczny Pocisk (SIM_SPELLS=a,b for others), fight in the digital Królestwo;
// one wears the artifact (or the set: its first two pieces, or all of them). Every item is played on the same battles from both seats.
//   npx tsx scripts/sim/artefakty.ts [battles per item and seat = 300] [level = 5]     SIM_ITEMS=a:rootStaff,set:bloodOath (only these), SIM_WORKERS
// `make sim-artefakty [GAMES=n] [LEVEL=n]`. Writes .tmp/artefakty.json.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import type { SpellId } from '../../src/engine/magic';
import { ALL_ARTIFACTS, ARTIFACT_BY_ID, EXPERIMENTAL_SETS, type SetDef } from '../../src/engine/sites';
import type { HeroState } from '../../src/engine/types';
import { heroDuel } from './heroDuel';

const LEVEL = Number(process.argv[3] ?? 5);
const SPELLS_KNOWN = (process.env.SIM_SPELLS ?? 'bolt').split(',').filter(Boolean) as SpellId[];

/** The gear of an item: `a:<artifact>`, `set2:<set>` (its first two pieces), `set:<set>` (all of them). */
function gearOf(item: string): HeroState['gear'] {
  if (item === 'none') return {};
  const [kind, id] = item.split(':');
  const ids = kind === 'a' ? [id] : (EXPERIMENTAL_SETS as Record<string, SetDef>)[id].pieces.slice(0, kind === 'set2' ? 2 : undefined);
  return Object.fromEntries(ids.map((x) => [ARTIFACT_BY_ID[x].slot, x]));
}

const nameOf = (item: string): string => {
  if (item === 'none') return 'bez artefaktu';
  const [kind, id] = item.split(':');
  if (kind === 'a') return `${ARTIFACT_BY_ID[id].name}${ARTIFACT_BY_ID[id].experimental ? ' *' : ''}`;
  return `${(EXPERIMENTAL_SETS as Record<string, SetDef>)[id].name} (${kind === 'set2' ? '2 cz.' : 'komplet'})`;
};
const groupOf = (item: string): string => {
  if (item === 'none') return '';
  const [kind, id] = item.split(':');
  if (kind !== 'a') return 'zestaw';
  const a = ARTIFACT_BY_ID[id];
  return `${a.slot} r${a.rarity}`;
};

/** Artifacts that do nothing in a battle (map, market, chest) are left out. */
const MAP_ONLY = new Set(['trapperBoots', 'merchantHat', 'merchantCoat', 'merchantBoots', 'pilgrimHat', 'pilgrimBoots']);
const allItems = (): string[] => process.env.SIM_ITEMS?.split(',') ?? [
  'none',
  ...ALL_ARTIFACTS.filter((a) => !MAP_ONLY.has(a.id) && (!a.set || a.experimental)).map((a) => `a:${a.id}`),
  ...Object.keys(EXPERIMENTAL_SETS).filter((id) => id !== 'pilgrim').flatMap((id) => [`set2:${id}`, `set:${id}`]),
];

if (process.argv[2] === '--job') {
  const item = process.argv[4];
  const games = Number(process.argv[5]);
  let win = 0;
  for (let k = 0; k < games; k++) for (const side of ['dawn', 'horde'] as const) win += heroDuel(k, LEVEL, side, { spells: SPELLS_KNOWN, gear: gearOf(item) }, { spells: SPELLS_KNOWN }).win;
  process.stdout.write(JSON.stringify({ item, win: win / (2 * games) }));
} else {
  const games = Number(process.argv[2] ?? 300);
  const items = allItems();
  const workers = Math.min(Number(process.env.SIM_WORKERS) || 12, Math.max(1, cpus().length - 4));
  const self = fileURLToPath(import.meta.url);
  const started = Date.now();
  const results: Array<{ item: string; win: number }> = [];
  const queue = [...items];
  await Promise.all(Array.from({ length: workers }, async () => {
    while (queue.length) {
      const item = queue.shift()!;
      const out = await new Promise<string>((ok, bad) => execFile('nice', ['node', '--import', 'tsx', self, '--job', String(LEVEL), item, String(games)], { maxBuffer: 1 << 26 }, (e, o) => (e ? bad(e) : ok(o))));
      results.push(JSON.parse(out));
    }
  }));
  const base = results.find((r) => r.item === 'none')?.win ?? 0.5;
  mkdirSync('.tmp', { recursive: true });
  writeFileSync(process.env.SIM_OUT ?? '.tmp/artefakty.json', JSON.stringify({ level: LEVEL, games, base, results }, null, 1));
  console.log(`Artefakty w bitwie: bohaterowie poz. ${LEVEL} (czary: ${SPELLS_KNOWN.join(', ')}); ${games} bitew × 2 strony na przedmiot, ${((Date.now() - started) / 1000).toFixed(0)} s`);
  console.log(`Bez artefaktu: ${(base * 100).toFixed(1)}% (* = nowy, eksperymentalny)\n`);
  console.log('przedmiot'.padEnd(34) + 'grupa'.padEnd(12) + 'wygrane'.padStart(8) + '   zysk');
  const order = (r: { item: string; win: number }) => groupOf(r.item);
  for (const r of results.filter((x) => x.item !== 'none').sort((x, y) => order(x).localeCompare(order(y)) || y.win - x.win)) {
    console.log(`${nameOf(r.item).padEnd(34)}${groupOf(r.item).padEnd(12)}${`${(r.win * 100).toFixed(1)}%`.padStart(8)}${`${(r.win - base) * 100 >= 0 ? '+' : ''}${((r.win - base) * 100).toFixed(1)}`.padStart(7)}`);
  }
}
