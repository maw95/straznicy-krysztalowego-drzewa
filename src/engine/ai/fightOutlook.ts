// How a fight on the map would go for a bot's active hero (backlog 106): one careful try, played out by the bots on a copy of the game, the same
// way the fight badges of the map judge it (difficulty.ts), but only the try without mistakes. The try's luck is drawn from the fight itself (the
// armies, the battlefield, the heroes, their treasures and buildings), so the answer is a pure function of the fight: the same fight gives the same
// answer whenever and in whichever game it is asked, and the answers can be kept (a bot asks about the same guardian turn after turn).

import { activeHero, applyActionInPlace, defenderAt, fightAt } from '../game';
import { unitAttackBase } from '../battle';
import { garrisonAt } from '../kingdom';
import type { HexKey } from '../hex';
import type { BattleState, GameState, HeroState } from '../types';
import type { TeamId } from '../data';
import { outcomeOf, type Outcome } from '../difficulty';
import { chooseAction } from './index';

/** The longest a tried fight may take (actions); a fight that does not end by then is not won. */
const MAX_ACTIONS = 600;

export const OUTLOOK = {
  /** Answers kept at most (the oldest are dropped). */
  keep: 20000,
  /**
   * The army edge (fightEdge) at or above which the careful try is won without playing it, and at or below which it is lost, leaving the enemy
   * `lostTheirs` of its Życie. Measured 1.12 on 6573 tries (all levels and goals, five factions): an edge of 8 or more won 100%, 4 won 94%,
   * 2 won 76%, 1 won 37%, ½ won 15% (the enemy kept 41%), ¼ won 1% (69%), ⅛ or less never (80-89%).
   */
  sureWin: 6,
  sureLoss: 0.18,
  lostTheirs: 0.85,
};

/** Counters for the simulations (scripts/sim): tries played, answers taken from memory, answers given by the edge alone. */
export const OUTLOOK_STATS = { tries: 0, kept: 0, clear: 0 };

const memory = new Map<number, Outcome>();

/** A 53-bit hash of a string (two FNV-1a passes). */
function hash(text: string): number {
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
  }
  return (a >>> 0) * 0x200000 + ((b >>> 0) & 0x1fffff);
}

/** What of a hero a fight reads (not where it stands, nor its moves of the turn). */
function heroPart(h: HeroState) {
  return [h.id, h.faction, h.level, h.xp, h.skills, h.gear, h.pack, h.spells, h.mana, h.manaBonus, h.kind, h.shards, h.secondary];
}

/**
 * Everything of the game a fight on `to` reads, before it starts: both heroes (or the guardian, the Boss's wounds, the garrison), both sides' supports,
 * treasures and settlements, the ground of the two hexes and the rules (not the scale of Życie and Atak: the same fight at ×3 is the same fight).
 */
function fightKey(s: GameState, hero: HeroState, to: HexKey): number {
  const defender = defenderAt(s, to, hero.faction);
  const tile = s.tiles[to];
  const crystal = tile?.crystalId ? s.crystals[tile.crystalId] : undefined;
  const garrison = defender || crystal?.guardian ? undefined : garrisonAt(s, to, hero.faction);
  const sides = [hero.faction, defender?.faction ?? garrison?.owner].filter(Boolean) as TeamId[];
  const side = (f: TeamId) => [s.factions[f].supportsAlive, s.factions[f].inventory, s.kingdom ? Object.values(s.kingdom.settlements).filter((x) => x.owner === f).map((x) => [x.at, x.buildings]) : null];
  return hash(JSON.stringify([
    heroPart(hero), defender ? heroPart(defender) : null, crystal?.guardian ? [crystal.guardian, crystal.encounter, crystal.id === 'boss' && s.boss ? Math.round((100 * s.boss.hp) / s.boss.maxHp) : null] : null,
    garrison ? [garrison.at, garrison.garrison] : null, sides.map(side), tile?.terrain, s.tiles[hero.pos]?.terrain, { ...s.rules, statScale: undefined, hpScale: undefined }, s.setup.seats.map((x) => [x.faction, x.race]),
  ]));
}

/**
 * How the fight the active hero would start on `to` goes (a hero, a guardian, the Boss or a garrison there), when played well: won with the hero
 * alive or not, and the shares of Życie each side keeps. Null when there is nothing to fight on `to`.
 */
export function fightOutlook(state: GameState, to: HexKey): Outcome | null {
  const hero = activeHero(state);
  if (!hero || state.phase !== 'adventure') return null;
  const key = fightKey(state, hero, to);
  const known = memory.get(key);
  if (known) {
    OUTLOOK_STATS.kept++;
    return known;
  }
  // The luck of the whole try, the battlefield too, comes from the fight itself.
  const start = fightAt({ ...state, rng: key % 0x7fffffff | 0 }, to);
  if (!start?.battle) return null;
  const outcome = tryFight(start);
  if (memory.size >= OUTLOOK.keep) memory.delete(memory.keys().next().value!);
  memory.set(key, outcome);
  return outcome;
}

/** Życie × Atak of a side's living units in the battle (as fielded: bonuses, levels, gear, runes already in them). */
function power(b: BattleState, side: string): number {
  let hp = 0;
  let atk = 0;
  for (const u of Object.values(b.units)) if (u.side === side && u.alive) {
    hp += Math.max(0, u.hp);
    atk += unitAttackBase(u);
  }
  return hp * atk;
}

/** Plays a fight that has just started up to its first blow: the sides pick and set up their units (the bots' choice). */
function fieldArmies(s: GameState): void {
  for (let i = 0; i < 60 && s.battle && s.phase === 'battle' && s.battle.stage !== 'fight'; i++) {
    const a = chooseAction(s);
    if (!a) return;
    try {
      applyActionInPlace(s, a);
    } catch {
      return;
    }
  }
}

/**
 * The army edge of the fight the active hero would start on `to`: Życie × Atak of its side's units over the defenders', as the battle fields them
 * (the cheap guess, about 50 times cheaper than a try). Null when there is nothing to fight there.
 */
export function fightEdge(state: GameState, to: HexKey): number | null {
  const s = fightAt(state, to);
  if (!s?.battle) return null;
  fieldArmies(s);
  const b = s.battle;
  if (!b) return null;
  return power(b, b.attacker) / Math.max(1, power(b, b.defender));
}

/** fightOutlook, but a clear edge answers without a try (`OUTLOOK.sureWin`, `sureLoss`). */
export function fightJudge(state: GameState, to: HexKey): Outcome | null {
  const edge = fightEdge(state, to);
  if (edge === null) return null;
  if (edge >= OUTLOOK.sureWin || edge <= OUTLOOK.sureLoss) {
    OUTLOOK_STATS.clear++;
    const won = edge >= OUTLOOK.sureWin;
    return { won, sideWon: won, kept: won ? 1 : 0, heroKept: won ? 1 : 0, theirs: won ? 0 : OUTLOOK.lostTheirs };
  }
  return fightOutlook(state, to);
}

function tryFight(s: GameState): Outcome {
  OUTLOOK_STATS.tries++;
  let last: BattleState = s.battle!;
  for (let i = 0; i < MAX_ACTIONS && s.phase === 'battle'; i++) {
    if (s.battle) last = s.battle;
    if (s.battle?.winner) break;
    const a = chooseAction(s);
    if (!a) break;
    try {
      applyActionInPlace(s, a);
    } catch {
      break;
    }
  }
  return outcomeOf(s.battle ?? last);
}

