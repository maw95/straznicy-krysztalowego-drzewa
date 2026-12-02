// Experimental magic (backlog 96, docs/MAGIA_ZYWIOLOW.md): what each battle spell is worth in a fight. A hero of level LEVEL that knows one spell (and has
// its natural mana) fights an enemy hero of the same level that knows none, each with its starting supports, in the digital Królestwo. Every spell is played
// on the same games from both seats; the result is the win rate of the side with the spell, and the difference to the same games with no spell at all.
//   npx tsx scripts/sim/czary.ts [games per spell and seat = 60] [level = 5]     SIM_SPELLS=a,b (only these), SIM_WORKERS (default 12)
// `make sim-czary [GAMES=n] [LEVEL=n]`. Writes .tmp/czary.json.

import './override';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { ALL_SPELL_IDS, SPELLS, maxMana, type SpellId } from '../../src/engine/magic';
import { mapNeighbors, tileCost } from '../../src/engine/map';
import { Rng } from '../../src/engine/rng';
import { DEFAULT_RULES, type GameState } from '../../src/engine/types';

const LEVEL = Number(process.argv[3] ?? 5);

/** One battle: the hero of `caster` ('dawn' or 'horde') knows `spell` (none: nobody knows a spell). 1 = the caster's side won, 0.5 a draw. */
function battle(k: number, spell: SpellId | 'none', caster: 'dawn' | 'horde'): { win: number; casts: number } {
  const rng = new Rng(k * 7919 + 101);
  const dawnHero = rng.pick(FACTION_HEROES.dawn);
  const hordeHero = rng.pick(FACTION_HEROES.horde);
  const s: GameState = createGame({
    mode: 'pvp', mapSize: 'medium', battleMode: 'arena', seed: 1 + rng.int(1_000_000_000),
    seats: [{ name: 'D', faction: 'dawn', controller: 'bot', heroId: dawnHero }, { name: 'H', faction: 'horde', controller: 'bot', heroId: hordeHero }],
    rules: { ...DEFAULT_RULES, ruleset: 'digital', heroGrowth: true, kingdom: true, economy: true, realm: true, experimental: true },
  } as never);
  const dawn = s.heroes[dawnHero];
  const horde = s.heroes[hordeHero];
  for (const h of [dawn, horde]) {
    h.level = LEVEL;
    h.spells = [];
    h.mana = maxMana(h);
  }
  if (spell !== 'none') (caster === 'dawn' ? dawn : horde).spells = [spell];
  // The Przymierze's hero walks onto the Horde's hero next to it: the fight starts at once.
  const spot = Object.keys(s.tiles).find((x) => !s.tiles[x].home && !s.tiles[x].crystalId && !s.tiles[x].place && tileCost(s.tiles[x]) !== null && mapNeighbors(s.tiles, x).some((n) => tileCost(s.tiles[n]) !== null && !s.tiles[n].crystalId && !s.tiles[n].home))!;
  const from = mapNeighbors(s.tiles, spot).find((n) => tileCost(s.tiles[n]) !== null && !s.tiles[n].crystalId && !s.tiles[n].home)!;
  while (s.turnOrder[s.turnIndex] !== dawn.id) s.turnIndex = (s.turnIndex + 1) % s.turnOrder.length;
  horde.pos = spot;
  dawn.pos = from;
  s.tiles[spot].revealed = s.tiles[from].revealed = true;
  s.movePoints = 9;
  applyActionInPlace(s, { type: 'moveHero', to: spot });
  for (let i = 0; i < 4000 && s.battle; i++) {
    const a = chooseAction(s);
    if (!a) break;
    applyActionInPlace(s, a);
  }
  const w = s.lastBattle?.winner;
  const casts = s.log.filter((l) => l.text.includes('rzuca czar')).length;
  return { win: w === caster ? 1 : w === 'draw' || !w ? 0.5 : 0, casts };
}

const allSpells = (): Array<SpellId | 'none'> => ['none', ...(process.env.SIM_SPELLS?.split(',') as SpellId[] ?? ALL_SPELL_IDS.filter((id) => SPELLS[id].where === 'battle'))];

if (process.argv[2] === '--job') {
  const spell = process.argv[4] as SpellId | 'none';
  const games = Number(process.argv[5]);
  let win = 0, casts = 0;
  for (let k = 0; k < games; k++) for (const side of ['dawn', 'horde'] as const) {
    const r = battle(k, spell, side);
    win += r.win;
    casts += r.casts;
  }
  process.stdout.write(JSON.stringify({ spell, win: win / (2 * games), casts: casts / (2 * games) }));
} else {
  const games = Number(process.argv[2] ?? 60);
  const spells = allSpells();
  const workers = Math.min(Number(process.env.SIM_WORKERS) || 12, Math.max(1, cpus().length - 4));
  const self = fileURLToPath(import.meta.url);
  const started = Date.now();
  const results: Array<{ spell: string; win: number; casts: number }> = [];
  const queue = [...spells];
  await Promise.all(Array.from({ length: workers }, async () => {
    while (queue.length) {
      const spell = queue.shift()!;
      const out = await new Promise<string>((ok, bad) => execFile('nice', ['node', '--import', 'tsx', self, '--job', String(LEVEL), spell, String(games)], { maxBuffer: 1 << 26 }, (e, o) => (e ? bad(e) : ok(o))));
      results.push(JSON.parse(out));
    }
  }));
  const base = results.find((r) => r.spell === 'none')!.win;
  mkdirSync('.tmp', { recursive: true });
  writeFileSync('.tmp/czary.json', JSON.stringify({ level: LEVEL, games, base, results }, null, 1));
  console.log(`Czary w bitwie: bohater poz. ${LEVEL} zna jeden czar, wróg żadnego; ${games} bitew × 2 strony na czar, ${((Date.now() - started) / 1000).toFixed(0)} s`);
  console.log(`Bez czaru: strona „rzucająca” wygrywa ${(base * 100).toFixed(1)}% (to tylko strona i los)\n`);
  console.log('czar'.padEnd(24) + 'krąg'.padStart(5) + 'mana'.padStart(5) + '  wygrane'.padStart(9) + '   zysk'.padStart(8) + '  rzuty/bitwę');
  for (const r of results.filter((x) => x.spell !== 'none').sort((x, y) => y.win - x.win)) {
    const d = SPELLS[r.spell as SpellId];
    console.log(`${(d.name + (d.experimental ? ' *' : '')).padEnd(24)}${String(d.circle).padStart(5)}${String(d.mana).padStart(5)}${`${(r.win * 100).toFixed(1)}%`.padStart(9)}${`${((r.win - base) * 100 >= 0 ? '+' : '')}${((r.win - base) * 100).toFixed(1)}`.padStart(8)}${r.casts.toFixed(1).padStart(10)}`);
  }
}
