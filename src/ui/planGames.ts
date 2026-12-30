// The plan of games for the study of balance (docs/pomiary/PLAN_GIER.md): http://localhost:5173/?plan=<id> starts one (development build only), `make gry` compares
// it with the computer playing in the person's place. The order matters: the first five already touch five factions, four goals and all the layers of the rules.

import type { FactionId, MapSize } from '../engine/data';
import { resolveTier, withRuleset, type Tier } from '../engine/presets';
import { seatTable } from '../engine/teams';
import { arenaSetup, levelSettings, type BotLevel, type MapShape, type ObjectiveId, type SeatSetup, type SetupOptions } from '../engine/types';

export interface PlannedGame {
  id: string;
  tier: Tier | 'arena';
  goal: ObjectiveId;
  /** Race and hero of the person, then of the computer. */
  me: [FactionId, string];
  foe: [FactionId, string];
  level: BotLevel;
  size: MapSize;
  shape: MapShape;
}

const g = (id: string, tier: PlannedGame['tier'], goal: ObjectiveId, me: [FactionId, string], foe: [FactionId, string], level: BotLevel, size: MapSize = 'medium', shape: MapShape = 'rectangle'): PlannedGame => ({ id, tier, goal, me, foe, level, size, shape });

export const PLAN: PlannedGame[] = [
  g('1', 'kingdom', 'control', ['dawn', 'goldDragon'], ['horde', 'werewolfLord'], 'hard'),
  g('2', 'realm', 'conquest', ['clans', 'runeMatron'], ['sands', 'djinnVizier'], 'hard'),
  g('3', 'empire', 'relic', ['swarm', 'mantisQueen'], ['frost', 'marzanna'], 'hard'),
  g('4', 'expedition', 'artifact', ['herds', 'windAntelope'], ['undead', 'barrowKing'], 'normal'),
  g('5', 'economy', 'boss', ['free', 'badgerSapper'], ['tides', 'tritonKing'], 'veryHard'),
  g('6', 'realm', 'conquest', ['horde', 'blackDragon'], ['clans', 'ironThane'], 'normal', 'medium', 'ring'),
  g('7', 'empire', 'conquest', ['undead', 'lanternWraith'], ['dawn', 'unicornKing'], 'veryHard'),
  g('8', 'kingdom', 'control', ['tides', 'sefiran'], ['swarm', 'elderMycelium'], 'hard', 'long'),
  g('9', 'realm', 'artifact', ['frost', 'frostJarl'], ['free', 'ravenSeer'], 'hard'),
  g('10', 'economy', 'conquest', ['sands', 'scorpionQueen'], ['herds', 'greatAurochs'], 'hard', 'medium', 'islands'),
  g('11', 'empire', 'relic', ['clans', 'passWarden'], ['undead', 'headlessKnight'], 'normal', 'long'),
  g('12', 'expedition', 'control', ['swarm', 'goliathBeetle'], ['horde', 'ironFistOgre'], 'hard', 'medium', 'ring'),
  g('13', 'realm', 'boss', ['dawn', 'ancientBear'], ['frost', 'snowLynx'], 'veryHard'),
  g('14', 'empire', 'conquest', ['free', 'wildcatBajka'], ['sands', 'bastia'], 'hell'),
  g('15', 'economy', 'artifact', ['tides', 'seaSerpent'], ['clans', 'runeMatron'], 'normal'),
  g('16', 'kingdom', 'boss', ['horde', 'werewolfLord'], ['tides', 'sefiran'], 'hard', 'long', 'ring'),
  g('17', 'realm', 'control', ['undead', 'headlessKnight'], ['free', 'badgerSapper'], 'hard', 'medium', 'islands'),
  g('18', 'empire', 'control', ['herds', 'satyrHornlord'], ['swarm', 'mantisQueen'], 'veryHard', 'medium', 'ring'),
  g('19', 'expedition', 'boss', ['sands', 'djinnVizier'], ['dawn', 'goldDragon'], 'veryHard', 'long'),
  g('20', 'economy', 'conquest', ['frost', 'marzanna'], ['herds', 'windAntelope'], 'normal', 'long'),
  // Short ones, for when there is no time for a whole game: battles alone, six on six.
  g('A1', 'arena', 'crystals', ['clans', 'ironThane'], ['swarm', 'goliathBeetle'], 'hard'),
  g('A2', 'arena', 'crystals', ['sands', 'bastia'], ['dawn', 'unicornKing'], 'hard'),
  g('A3', 'arena', 'crystals', ['frost', 'snowLynx'], ['horde', 'blackDragon'], 'veryHard'),
  g('A4', 'arena', 'crystals', ['tides', 'tritonKing'], ['undead', 'lanternWraith'], 'veryHard'),
];

/** The set-up of a planned game, the same as the setup screen makes for these picks; null for an unknown id. */
export function plannedSetup(id: string, seed: number): SetupOptions | null {
  const p = PLAN.find((x) => x.id === id);
  if (!p) return null;
  const seats = seatTable<SeatSetup>([
    { name: 'Gracz 1', faction: 'dawn', race: p.me[0], controller: 'human', heroId: p.me[1] },
    { name: 'Komputer', faction: 'horde', race: p.foe[0], controller: 'bot', heroId: p.foe[1], ...(p.tier === 'arena' ? {} : { botLevel: p.level }) },
  ]);
  if (p.tier === 'arena') return withRuleset(arenaSetup(seats, seed, p.level, 6), true);
  const r = resolveTier(p.tier, { objective: p.goal, shape: p.shape, growth: true });
  const { battleMode, rules } = levelSettings('normal', 'pvp');
  const setup: SetupOptions = { mode: 'pvp', mapSize: p.size, battleMode, seed, seats, rules: { ...rules, extraEvilHero: false } };
  return { ...withRuleset(setup, true, r.objective, r.shape, r.customMapId, r.growth, r.kingdom, r.economy, r.realm, r.empire), seatLevels: true };
}
