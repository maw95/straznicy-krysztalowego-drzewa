// What a played game says about the balance and about the bot (scripts/gry.ts). The engine is deterministic, so a game is its set-up and its moves; replaying them
// gives every decision the person had. Three comparisons with the computer standing in the same place (it does not slip there: only bots of a level do):
//   decisions — at each move of the person, what the bot would have done;
//   battles   — each battle of the person played again by the bot from its first moment, several times (another random state: the enemy's slips change);
//   the game  — the whole game played by the bot in the person's seat: how often it wins, and how its side grows round by round.

import { chooseAction } from '../../src/engine/ai';
import { teamStrength } from '../../src/engine/ai/adventureAi';
import { copyState } from '../../src/engine/copy';
import type { TeamId } from '../../src/engine/data';
import { applyActionInPlace, createGame, currentActor } from '../../src/engine/game';
import { raceOf } from '../../src/engine/teams';
import type { Action, BattleReport, GameState, SetupOptions } from '../../src/engine/types';
import { UNIT_POTENTIAL } from '../../src/engine/unitPotential';

export interface PlayedGame {
  /** The file (local) or `serwer-<id>`. */
  name: string;
  source: 'local' | 'offline' | 'online' | 'anonymous';
  setup: SetupOptions;
  actions: Action[];
  result: { winner: string; reason: string; round: number } | null;
  /** The rules it was played by: a commit (local) or a version. */
  version?: string;
  dirty?: boolean;
  /** A game of the plan (src/ui/planGames.ts). */
  plan?: string;
  startedAt?: string;
  updatedAt?: string;
}

/** One side's state at the start of a round. */
export interface Growth {
  strength: number;
  supports: number;
  level: number;
  artifacts: number;
  gold: number;
  resources: number;
  settlements: number;
  buildings: number;
}

export interface Fight {
  round: number;
  kind: BattleReport['kind'];
  attacked: boolean;
  foe: string;
  won: boolean;
  /** Own worth left minus the enemy's worth left, each a share of what it brought (−1…1): the person's, and the mean of the bot's tries. */
  score: number;
  bot: number;
  botWins: number;
  tries: number;
  lost: string[];
  /** The number of the first move of the battle in the game (to look at it again). */
  at: number;
}

export interface Difference {
  at: number;
  round: number;
  phase: 'adventure' | 'battle';
  unit?: string;
  person: Action;
  bot: Action;
}

export interface Study {
  game: PlayedGame;
  side: TeamId;
  race: string;
  foes: string[];
  /** The game replays to the result it was stored with: without that the rules have changed since and the rest means little. */
  faithful: boolean;
  won: boolean | null;
  rounds: number;
  reason: string;
  decisions: number;
  same: number;
  byType: Record<string, { person: number; bot: number; same: number }>;
  differences: Difference[];
  fights: Fight[];
  growth: Array<{ round: number; me: Growth; foe: Growth }>;
  baseline?: Baseline;
}

export interface Baseline {
  games: number;
  wins: number;
  rounds: number;
  growth: Array<{ round: number; n: number; me: Growth }>;
  /** Moves per game of each kind. */
  moves: Record<string, number>;
}

const GUARD = 30_000;

/** The bot's move, or the end of the turn when it has none that works. */
function botMove(s: GameState): Action | null {
  const a = chooseAction(s);
  if (!a) return null;
  try {
    applyActionInPlace(s, a);
    return a;
  } catch {
    const pass: Action = s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' };
    applyActionInPlace(s, pass);
    return pass;
  }
}

function growthOf(s: GameState, side: TeamId): Growth {
  const heroes = Object.values(s.heroes).filter((h) => h.faction === side);
  const alive = heroes.filter((h) => h.alive);
  const own = Object.values(s.kingdom?.settlements ?? {}).filter((x) => x.owner === side);
  const res = s.kingdom?.res?.[side];
  return {
    strength: Math.max(0, ...alive.map((h) => teamStrength(s, side, h.id))),
    supports: s.factions[side].supportsAlive.length,
    level: Math.max(0, ...heroes.map((h) => h.level ?? 1)),
    artifacts: heroes.reduce((n, h) => n + Object.keys(h.gear ?? {}).length + (h.pack?.length ?? 0), 0),
    gold: s.kingdom?.gold[side] ?? 0,
    resources: res ? Object.values(res).reduce((a, b) => a + b, 0) : 0,
    settlements: own.length,
    buildings: own.reduce((n, x) => n + Object.values(x.buildings).reduce((a, b) => a + b, 0), 0),
  };
}

/** −1 (own team gone, the enemy untouched) … 1 (the other way round); the units weigh by their potential. */
function fightScore(r: BattleReport, side: TeamId): number {
  const left = (mine: boolean) => {
    const units = r.units.filter((u) => (u.side === side) === mine);
    const worth = (u: (typeof units)[number]) => UNIT_POTENTIAL[u.defId] ?? 3;
    const all = units.reduce((n, u) => n + worth(u), 0);
    return all ? units.reduce((n, u) => n + (u.alive ? worth(u) * Math.max(0, Math.min(1, u.hp / u.maxHp)) : 0), 0) / all : 0;
  };
  return left(true) - left(false);
}

/** The battle that has just begun, played to its end by the bot on both sides. */
function botFight(start: GameState, side: TeamId, tries: number): { score: number; wins: number } {
  let score = 0;
  let wins = 0;
  const last = start.lastBattle?.id ?? 0;
  for (let k = 0; k < tries; k++) {
    const s = copyState(start);
    s.rng = (start.rng + k * 7919) | 0;
    for (let i = 0; i < GUARD && s.phase === 'battle' && (s.lastBattle?.id ?? 0) === last; i++) if (!botMove(s)) break;
    const r = s.lastBattle;
    if (!r || r.id === last) continue;
    score += fightScore(r, side) / tries;
    if (r.winner === side) wins++;
  }
  return { score, wins };
}

const key = (a: Action) => JSON.stringify(Object.entries(a).filter(([, v]) => v !== undefined).sort(([x], [y]) => (x < y ? -1 : 1)));
/** Two moves that come to the same thing (the order of picked units does not matter; the exact places of a deployment are not compared). */
function sameMove(a: Action, b: Action): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'selectSupports' && b.type === 'selectSupports') return [...a.supportIds].sort().join() === [...b.supportIds].sort().join();
  if (a.type === 'deployUnits') return true;
  return key(a) === key(b);
}

/** The side the people of a game played, or null (nobody, or people against each other). */
export function personSide(g: PlayedGame): TeamId | null {
  const sides = new Set(g.setup.seats.filter((s) => s.controller === 'human').map((s) => s.faction));
  return sides.size === 1 ? [...sides][0] : null;
}

export function studyGame(game: PlayedGame, tries = 12): Study | null {
  const side = personSide(game);
  if (!side) return null;
  const s = createGame(game.setup);
  const race = raceOf(s, side);
  const out: Study = {
    game, side, race, foes: [...new Set(game.setup.seats.filter((x) => x.faction !== side).map((x) => raceOf(s, x.faction)))], faithful: true, won: null, rounds: 0, reason: '',
    decisions: 0, same: 0, byType: {}, differences: [], fights: [], growth: [],
  };
  const foeSide = game.setup.seats.find((x) => x.faction !== side)?.faction ?? (side === 'dawn' ? 'horde' : 'dawn');
  let round = 0;
  let open: { at: number; round: number; attacked: boolean; bot: { score: number; wins: number } } | null = null;
  const arena = game.setup.mode === 'arena';
  const count = (type: string, who: 'person' | 'bot' | 'same') => void (out.byType[type] ??= { person: 0, bot: 0, same: 0 })[who]++;
  for (let i = 0; i < game.actions.length; i++) {
    if (s.round !== round && s.phase === 'adventure') {
      round = s.round;
      out.growth.push({ round, me: growthOf(s, side), foe: growthOf(s, foeSide) });
    }
    const b = s.battle;
    if (s.phase === 'battle' && b && !open && (b.attacker === side || b.defender === side) && (!arena || b.stage === 'select' || b.stage === 'deploy' || b.stage === 'fight')) {
      open = { at: i, round: s.round, attacked: b.attacker === side, bot: botFight(s, side, tries) };
    }
    const action = game.actions[i];
    if (currentActor(s).kind === 'human') {
      let bot: Action | null = null;
      try {
        bot = chooseAction(s);
      } catch {
        // The bot has no answer to this place (it never comes here itself): nothing to compare.
      }
      if (bot) {
        out.decisions++;
        count(action.type, 'person');
        count(bot.type, 'bot');
        if (sameMove(action, bot)) {
          out.same++;
          count(action.type, 'same');
        } else {
          const active = s.phase === 'battle' ? s.battle?.activation?.unitId : undefined;
          out.differences.push({ at: i, round: s.round, phase: s.phase === 'battle' ? 'battle' : 'adventure', ...(active ? { unit: s.battle?.units[active]?.defId } : {}), person: action, bot });
        }
      }
    }
    const before = s.lastBattle?.id ?? 0;
    try {
      applyActionInPlace(s, action);
    } catch {
      out.faithful = false;
      break;
    }
    const r = s.lastBattle;
    if (r && r.id !== before) {
      if (open && (r.attacker === side || r.defender === side)) {
        out.fights.push({
          round: open.round, kind: r.kind, attacked: open.attacked, foe: r.units.filter((u) => u.side !== side).map((u) => u.defId).join(', '), won: r.winner === side,
          score: fightScore(r, side), bot: open.bot.score, botWins: open.bot.wins, tries, lost: r.units.filter((u) => u.side === side && !u.alive).map((u) => u.defId), at: open.at,
        });
      }
      open = null;
    }
  }
  if (game.result && (s.phase !== 'over' || s.winner !== game.result.winner || s.round !== game.result.round)) out.faithful = false;
  out.won = s.phase === 'over' ? s.winner === side : null;
  out.rounds = s.round;
  out.reason = s.endReason ?? '';
  return out;
}

/** The bot in the person's place, from the first round of the same game. */
export function botInstead(setup: SetupOptions, side: TeamId, games: number, first = 0): Baseline {
  const out: Baseline = { games, wins: 0, rounds: 0, growth: [], moves: {} };
  for (let k = first; k < first + games; k++) {
    const s = createGame(setup);
    s.rng = (s.rng + (k + 1) * 104_729) | 0;
    let round = 0;
    for (let i = 0; i < GUARD && s.phase !== 'over'; i++) {
      if (s.round !== round && s.phase === 'adventure') {
        round = s.round;
        const at = (out.growth[round] ??= { round, n: 0, me: { strength: 0, supports: 0, level: 0, artifacts: 0, gold: 0, resources: 0, settlements: 0, buildings: 0 } });
        const now = growthOf(s, side);
        at.n++;
        for (const f of Object.keys(now) as Array<keyof Growth>) at.me[f] += (now[f] - at.me[f]) / at.n;
      }
      const mine = currentActor(s).kind === 'human';
      const a = botMove(s);
      if (!a) break;
      if (mine) out.moves[a.type] = (out.moves[a.type] ?? 0) + 1 / games;
    }
    if (s.winner === side) out.wins++;
    out.rounds += s.round / games;
  }
  out.growth = out.growth.filter(Boolean);
  return out;
}
