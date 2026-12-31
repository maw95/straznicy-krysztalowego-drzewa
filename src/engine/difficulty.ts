// How hard a fight on the map would be for the active hero. The fight is played out by the bots on copies of the game: once with the hero's side
// playing its best and several times with it making the odd mistake, as a person does (the Normal bot's slips, ai/slips.ts), each time with other
// luck. The hero's side uses no treasures (spending them is the player's choice; the enemy uses its own), and a fight that costs the hero's life is
// not won, though it is never called impossible when the side itself wins. The result is put into four words; the tries stop as soon as the ones left could not change it.

import { chooseAction } from './ai';
import { applyActionInPlace, fightAt } from './game';
import type { HexKey } from './hex';
import type { BattleState, GameState } from './types';
import { copyState } from './copy';

export type FightLevel = 'easy' | 'even' | 'dangerous' | 'impossible';

export const FIGHT_LEVEL_NAMES: Record<FightLevel, string> = { easy: 'łatwa', even: 'wyrównana', dangerous: 'groźna', impossible: 'niemożliwa' };

/** The longest a simulated fight may take (actions); a fight that does not end by then is not won. */
const MAX_ACTIONS = 600;

export const FIGHT_JUDGE = {
  /** Fights with mistakes played beside the careful one. */
  careless: 6,
  /** Easy: every try is won, and on average the side keeps this share of its Życie and the hero this share of theirs. */
  easyKept: 0.55,
  easyHeroKept: 0.4,
  /** Even: the careful try is won, and so is this share of the careless ones. */
  evenWins: 2 / 3,
  /** Dangerous although never won: the careful try leaves the enemy at most this share of its Życie. */
  closeLoss: 0.35,
};

/** How one try ended for the attacking side. */
export interface Outcome {
  /** Won with the hero alive. */
  won: boolean;
  /** Won by the side, whatever became of its hero. */
  sideWon: boolean;
  /** Share of the side's and of the hero's Życie left. */
  kept: number;
  heroKept: number;
  /** Share of the enemy's Życie left. */
  theirs: number;
}

/** Life left of a side at the end of a fight, as a share of its maximum. */
function share(b: BattleState, side: string): number {
  const units = Object.values(b.units).filter((u) => u.side === side);
  const max = units.reduce((a, u) => a + u.maxHp, 0);
  return max ? units.reduce((a, u) => a + (u.alive ? Math.max(0, u.hp) : 0), 0) / max : 0;
}

export function outcomeOf(b: BattleState): Outcome {
  const hero = Object.values(b.units).find((u) => u.side === b.attacker && u.defId === b.attackerHero);
  const heroKept = hero?.alive ? Math.max(0, hero.hp) / hero.maxHp : 0;
  const sideWon = b.winner === b.attacker;
  return { won: sideWon && heroKept > 0, sideWon, kept: share(b, b.attacker), heroKept, theirs: share(b, b.defender) };
}

/** Puts the careful try and the careless ones into a level. */
export function judgeFight(careful: Outcome, careless: Outcome[]): FightLevel {
  const all = [careful, ...careless];
  const mean = (pick: (o: Outcome) => number) => all.reduce((a, o) => a + pick(o), 0) / all.length;
  if (all.every((o) => o.won) && mean((o) => o.kept) >= FIGHT_JUDGE.easyKept && mean((o) => o.heroKept) >= FIGHT_JUDGE.easyHeroKept) return 'easy';
  if (careful.won && careless.filter((o) => o.won).length >= careless.length * FIGHT_JUDGE.evenWins) return 'even';
  // A victory that costs the hero is a risk to take, not a fight beyond the side's strength.
  if (all.some((o) => o.sideWon) || careful.theirs <= FIGHT_JUDGE.closeLoss) return 'dangerous';
  return 'impossible';
}

const PERFECT: Outcome = { won: true, sideWon: true, kept: 1, heroKept: 1, theirs: 0 };
const ROUT: Outcome = { won: false, sideWon: false, kept: 0, heroKept: 0, theirs: 1 };

/**
 * The level when it no longer depends on the `left` careless tries still to be played, else null. A better try never makes the level worse, so it
 * is enough to compare the level with all of them won without a scratch and with all of them lost.
 */
export function settledFight(careful: Outcome, careless: Outcome[], left: number): FightLevel | null {
  const best = judgeFight(careful, [...careless, ...Array<Outcome>(left).fill(PERFECT)]);
  return best === judgeFight(careful, [...careless, ...Array<Outcome>(left).fill(ROUT)]) ? best : null;
}

/**
 * One try, played on `s` (a game in which the fight has just started). `luck` (a careless try): another random state, and the attacker's player
 * plays as a Normal bot. Null when the fight could not be played.
 */
function play(s: GameState, luck?: number): Outcome | null {
  const b0 = s.battle!;
  const side = b0.attacker as keyof GameState['factions'];
  s.factions[side].inventory = [];
  if (luck !== undefined) {
    s.rng = (s.rng ^ Math.imul(luck, 0x9e3779b1)) | 0;
    const playerId = s.heroes[b0.attackerHero]?.playerId;
    s.players = s.players.map((p) => (p.id === playerId ? { ...p, controller: 'bot' as const, botLevel: 'normal' as const } : p));
  }
  let last: BattleState = b0;
  for (let i = 0; i < MAX_ACTIONS && s.phase === 'battle'; i++) {
    if (s.battle) last = s.battle;
    if (s.battle?.winner) break;
    const a = chooseAction(s);
    if (!a) break;
    try {
      applyActionInPlace(s, a);
    } catch {
      return null;
    }
  }
  return outcomeOf(s.battle ?? last);
}

/** The level of the fight the active hero would start by going to `to`, or null when there is no fight there (or it could not be played). */
export function fightDifficulty(state: GameState, to: HexKey): FightLevel | null {
  const start = fightAt(state, to);
  if (!start?.battle) return null;
  const careful = play(copyState(start));
  if (!careful) return null;
  // A rout even when played well: the tries with mistakes would not change the answer.
  if (!careful.won && careful.theirs >= 0.7) return 'impossible';
  const careless: Outcome[] = [];
  for (let i = 1; i <= FIGHT_JUDGE.careless; i++) {
    const known = settledFight(careful, careless, FIGHT_JUDGE.careless - i + 1);
    if (known) return known;
    const o = play(copyState(start), i);
    if (o) careless.push(o);
  }
  return judgeFight(careful, careless);
}
