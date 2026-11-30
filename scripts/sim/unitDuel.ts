// One battle of chosen units on the digital arena, without heroes, treasures or a map: the measurements of single units
// (scripts/sim/potencjal.ts, scripts/sim/zdolnosci.ts). Bots on both sides, abilities on.

import { UNITS } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { chooseAction } from '../../src/engine/ai';
import { deploy, makeBattleUnit, hpScaleOf, scaleOf } from '../../src/engine/battle';
import { mapNeighbors } from '../../src/engine/map';
import { Rng } from '../../src/engine/rng';
import { DEFAULT_RULES, type BattleState, type GameState } from '../../src/engine/types';

/** The formats of the potential table: alone, and with the same plain companion (ALLY) on both sides. */
export const FORMATS = ['1v1', 'ally'] as const;
/** "team": the same two supports (TEAM, one melee, one shooter) on both sides, so abilities that need a fallen support,
 *  several enemies in reach or an ally beside the target have a chance to work. */
export type Format = (typeof FORMATS)[number] | 'team';
export const ALLY = 'pincer';
export const TEAM = ['youngAurochs', 'goblinSlinger'];

export interface DuelOptions {
  /** The unit on the dawn slot fights without its ability. */
  noAbilityA?: boolean;
}

export interface DuelResult {
  /** 1 = a won, 0 = b won, 0.5 = draw or stuck. */
  win: number;
  /** A win counts more the more Życie the winner kept (0.5-1), so a near thing is told from a rout. */
  score: number;
  stuck: boolean;
  /** Whether `a` used its ability on purpose: an ability action, an attack with the ability, or the ability marked used. */
  aUsed: boolean;
}

/** One battle: `a` on the dawn slot against `b` on the horde slot. */
export function duel(seed: number, a: string, b: string, format: Format, opts: DuelOptions = {}): DuelResult {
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
    return u;
  };
  const ua = add(a, 'dawn');
  if (opts.noAbilityA) ua.ability = 'none';
  add(b, 'horde');
  const allies = format === 'ally' ? [ALLY] : format === 'team' ? TEAM : [];
  for (const id of allies) {
    add(id, 'dawn');
    add(id, 'horde');
  }
  deploy(s);
  let last: BattleState = bs;
  let aUsed = false;
  try {
    for (let i = 0; i < 4000 && s.phase === 'battle'; i++) {
      if (s.battle) last = s.battle;
      if (last.winner) break;
      const act = chooseAction(s);
      if (!act) break;
      if (last.activation?.unitId === ua.id && (act.type === 'battleAbility' || act.type === 'battleTeleport' || (act.type === 'battleAttack' && act.useAbility))) aUsed = true;
      applyActionInPlace(s, act);
    }
  } catch (e) {
    // Closing the battle looks for the heroes that left; the winner is known by then.
    if (!last.winner) throw e;
  }
  if (s.battle) last = s.battle;
  if (last.units[ua.id]?.abilityUsed || last.units[ua.id]?.status.leapUsed) aUsed = true;
  if (process.env.DEBUG_POT) console.error(a, b, format, 'round', last.round, 'winner', last.winner, Object.values(last.units).map((u) => `${u.id}:${u.hp}/${u.maxHp}`).join(' '));
  const left = (side: 'dawn' | 'horde') => {
    const mine = Object.values(last.units).filter((u) => u.side === side);
    return mine.reduce((n, u) => n + (u.alive ? Math.max(0, u.hp) : 0), 0) / Math.max(1, mine.reduce((n, u) => n + u.maxHp, 0));
  };
  const win = last.winner === 'dawn' ? 1 : last.winner === 'horde' ? 0 : 0.5;
  const score = win === 1 ? 0.5 + 0.5 * left('dawn') : win === 0 ? 0.5 - 0.5 * left('horde') : 0.5;
  return { win, score, stuck: !last.winner, aUsed };
}
