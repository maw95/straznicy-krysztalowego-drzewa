// The two "pills" shown where a fight is announced (hover note, right-click details, confirmation): who is there and how hard the fight is.

import { fightDifficulty, FIGHT_LEVEL_NAMES, type FightLevel } from '../engine/difficulty';
import { activeHero, fightAt } from '../engine/game';
import { victoryXp } from '../engine/encounters';
import type { HexKey } from '../engine/hex';
import type { GameState } from '../engine/types';

/** The judged difficulty of the fights already worked out (the bots play a fight through several times: once per game state and hex). */
const FIGHT_LEVELS = new WeakMap<GameState, Map<HexKey, FightLevel | null>>();
export function fightLevelAt(state: GameState, k: HexKey): FightLevel | null {
  if (!activeHero(state)) return null;
  const known = FIGHT_LEVELS.get(state) ?? new Map<HexKey, FightLevel | null>();
  FIGHT_LEVELS.set(state, known);
  if (!known.has(k)) known.set(k, fightDifficulty(state, k));
  return known.get(k) ?? null;
}

/** Experience the active hero would get for winning the fight on `k` (by the potential of the side it would beat); null without growth or a fight. */
export function fightXpAt(state: GameState, k: HexKey): number | null {
  const hero = activeHero(state);
  const b = state.rules.heroGrowth && hero ? fightAt(state, k)?.battle : null;
  return b ? victoryXp(Object.values(b.units).filter((u) => u.side !== hero!.faction)) : null;
}

const LEVEL_TEXT: Record<FightLevel, string> = { easy: 'Łatwa walka', even: 'Wyrównana walka', dangerous: 'Groźna walka', impossible: 'Niemożliwa walka' };

/** Who the hero would meet (wine red). The look of both: `.fight-pill` in kit.css, enamel in a thin gold frame. */
export function EnemyPill({ name, size = 13 }: { name: string; size?: number }) {
  return <span data-pill="enemy" className="fight-pill" style={{ fontSize: size + 1 }}>{name}</span>;
}

/** How the fight would go: green easy, amber even, red dangerous, near black impossible. */
export function FightPill({ level, size = 13 }: { level: FightLevel; size?: number }) {
  return <span data-pill="fight" data-level={level} className={`fight-pill ${level}`} title={`Trudność walki: ${FIGHT_LEVEL_NAMES[level]}. Ocena zakłada walkę bez skarbów; walka, w której ginie bohater, liczy się jak przegrana, dlatego silna drużyna ze słabym bohaterem też może dostać ocenę „groźna”.`} style={{ fontSize: size + 1 }}>{LEVEL_TEXT[level]}</span>;
}
