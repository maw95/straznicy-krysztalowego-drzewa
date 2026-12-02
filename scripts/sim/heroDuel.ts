// One battle of two heroes of the same level with their starting supports, in the digital Królestwo with experimental magic
// (scripts/sim/czary.ts, artefakty.ts). The heroes stand next to each other on the map and the Przymierze's one walks in: the fight starts at once.

import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { maxMana, type SpellId } from '../../src/engine/magic';
import { mapNeighbors, tileCost } from '../../src/engine/map';
import { Rng } from '../../src/engine/rng';
import { DEFAULT_RULES, type GameState, type HeroState } from '../../src/engine/types';

export type Kit = { spells?: SpellId[]; gear?: HeroState['gear'] };

/** Battle `k` (the same heroes and map for the same k): `mine` is the kit of the side `side`, `foe` the other one's. 1 = `side` won, 0.5 a draw. */
export function heroDuel(k: number, level: number, side: 'dawn' | 'horde', mine: Kit, foe: Kit): { win: number; casts: number } {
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
    const kit = (h === dawn) === (side === 'dawn') ? mine : foe;
    h.level = level;
    h.spells = [...(kit.spells ?? [])];
    h.gear = { ...(kit.gear ?? {}) };
    h.mana = maxMana(h);
  }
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
  return { win: w === side ? 1 : w === 'draw' || !w ? 0.5 : 0, casts };
}
