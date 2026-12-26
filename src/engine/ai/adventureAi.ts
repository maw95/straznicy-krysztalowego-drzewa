// Adventure-map AI: the coop evil automaton (spec section 7) and simple bots
// for player seats. Both only use information visible on the map.

import { fogView } from '../hidden';
import { raceOf, ROLE_GOALS, teamsOf } from '../teams';
import { FACTION_SUPPORTS, ITEM_EFFECT, UNITS, type TeamId } from '../data';
import { botWantsHut, buildingLevel, garrisonAt, kingdomBotAction, supportSlots, type Settlement } from '../kingdom';
import { objectReady } from '../economy';
import { mayBuildSpark, shardCollector, shardsOf, shardTotal } from '../empire';
import { distance, parseKey, type Hex, type HexKey } from '../hex';
import { mapNeighbors, shortestPaths, tileCost, homeOf, treeOf, type PathResult } from '../map';
import { hasFinds, heroTileCost } from '../sites';
import { activeHero, currentActor, defenderAt, heroesAt, hordeMayFightGuardian, legalHeroMoves, livingEnemies, livingHeroes, reviveSpots, ritualFormed, ritualSpot, sneakMoves, gateMoves } from '../game';
import { BOT_SKILL_ORDER, type SkillId } from '../growth';
import { LORE_OF, schoolOf } from '../magic';
import { SCHOOLS } from '../spellsElemental';

/**
 * Experimental magic: the bot's skill order with the school skills in it. The schools the hero knows spells of come first for a sage, after Życie
 * for the others; a school it knows nothing of is never taken.
 */
function experimentalSkillOrder(hero: HeroState): SkillId[] {
  const known = (school: (typeof SCHOOLS)[number]) => (hero.spells ?? []).filter((id) => schoolOf(id) === school).length;
  const lore = SCHOOLS.filter((x) => known(x) > 0).sort((x, y) => known(y) - known(x) || (x < y ? -1 : 1)).map((x) => LORE_OF[x] as SkillId);
  if (hero.kind === 'sage') return [...lore, ...BOT_SKILL_ORDER];
  const at = BOT_SKILL_ORDER.indexOf('vigor') + 1;
  return [...BOT_SKILL_ORDER.slice(0, at), ...lore, ...BOT_SKILL_ORDER.slice(at)];
}
import { DRAFT_VALUE } from './battleAi';
import { artifactCarrier, controlRoundsToWin, objectiveOf } from '../objectives';
import type { Action, Crystal, GameState, HeroState } from '../types';
import { slipPick, slips } from './slips';
import { supportWorth } from '../supportWorth';
import { fightEdge, fightJudge } from './fightOutlook';

/** The adventure bots' judgement in numbers (tuned with simulations; changing one changes the games). */
const AI_TUNING = {
  /** Strength ratio needed to attack an enemy hero, in arena battles and in duels on the board (see huntRatio). */
  huntRatioArena: 1.1,
  huntRatioDuel: 1.6,
  /** An enemy this much stronger (ratio below it) is one to keep away from. */
  avoidRatio: 0.85,
  /** Extra path cost next to such an enemy, and two steps from it. */
  dangerNext: 4,
  dangerTwoSteps: 2,
  /** Shooters count this much more in a team's attack (they hit from afar). */
  rangedAttack: 1.3,
  /** Share of the round limit after which the Przymierze stops waiting (isDesperate). */
  desperateAfter: 0.75,
  /** Przymierze: treasures within this many hexes are worth a detour (1 when desperate), at this extra cost. */
  treasureDetour: 4,
  treasureDetourCost: 1.5,
  /** Exploring: weight of the hidden hexes where a lair may be, cost of a frontier hex an ally is nearer to, and a treasure's score. */
  lairWeight: 0.6,
  crowdCost: 3,
  treasureFrontier: 0.5,
  /** Horde bot: it races a carrier to the Tree when its way there is at most this many times the carrier's distance. */
  raceToTree: 1.5,
  /** Horde bot: the Tree counts this much further away than it is (it prefers hunting). */
  treeExtra: 2,
  /** Control points: the middle one (worth more) counts this much nearer than it is. */
  centreBonus: 3,
  /** Control points: a side that is behind (the enemy has the lead) attacks at this strength ratio instead of waiting for a clear edge. */
  behindRatio: 0.7,
  /** Conquest: a garrison (with its defences counted in) is stormed at this strength ratio. */
  stormRatio: 1.2,
};

function knownCost(state: GameState, k: HexKey, hero?: HeroState): number | null {
  const t = state.tiles[k];
  // Hidden hexes are assumed passable at cost 1 (spec 7: the AI knows only revealed tiles).
  return t.revealed ? heroTileCost(hero, t) : 1;
}

/**
 * What a bot works out again and again while it makes one decision. The state does not change
 * while it decides, so the answers are kept for that decision (and thrown away after it).
 */
class Memo {
  private strengths = new Map<string, number>();
  private held = new Map<string, Set<HexKey>>();
  private dangers = new Map<string, Hex[]>();
  private walks = new Map<string, Map<HexKey, PathResult>>();

  constructor(readonly state: GameState) {}

  private edges = new Map<HexKey, boolean>();

  /**
   * Whether a fight on `k` (a guardian, an encounter, a garrison, the Boss) is worth walking to: near ones (within two turns' walk) by the army edge
   * (fightOutlook.ts), farther ones are assumed fine until the hero comes closer. The step into it is checked again (worthFight).
   */
  fightOk(hero: HeroState, k: HexKey, edge: number = BOT_FIGHT.planEdge): boolean {
    if (this.state.setup.battleMode === 'board' || distance(parseKey(hero.pos), parseKey(k)) > 2 * this.state.rules.heroMovePoints) return true;
    const key = `${k}|${edge}` as HexKey;
    let ok = this.edges.get(key);
    if (ok === undefined) this.edges.set(key, (ok = (fightEdge(this.state, k) ?? Infinity) >= edge));
    return ok;
  }

  teamStrength(f: TeamId, heroId: string): number {
    const k = `${f}:${heroId}`;
    let v = this.strengths.get(k);
    if (v === undefined) this.strengths.set(k, (v = teamStrength(this.state, f, heroId)));
    return v;
  }

  /**
   * Strength ratio of `a` against `b` (above 1: a is stronger). When several heroes share b's
   * hex, the one the engine sends to fight (the one with the most Życie) is the one that counts.
   */
  ratio(a: HeroState, b: HeroState): number {
    const defender = defenderAt(this.state, b.pos, a.faction) ?? b;
    return this.teamStrength(a.faction, a.id) / Math.max(1, this.teamStrength(defender.faction, defender.id));
  }

  /** One hero per hex: a hex held by an ally is closed to walk on (except the faction's own base). */
  heldByAlly(hero: HeroState, k: HexKey): boolean {
    let held = this.held.get(hero.id);
    if (!held) {
      held = new Set();
      for (const h of Object.values(this.state.heroes)) {
        if (h.alive && !h.entering && h.faction === hero.faction && h.id !== hero.id && this.state.tiles[h.pos].home !== hero.faction) held.add(h.pos);
      }
      this.held.set(hero.id, held);
    }
    return held.has(k);
  }

  /**
   * Extra path cost near enemies the hero would rather not meet: a hex next to a clearly
   * stronger enemy, or two steps from it (it could walk up and attack next turn).
   */
  dangerCost(hero: HeroState, k: HexKey): number {
    let near = this.dangers.get(hero.id);
    if (!near) {
      near = Object.values(this.state.heroes)
        .filter((e) => e.alive && e.faction !== hero.faction && this.ratio(hero, e) < AI_TUNING.avoidRatio)
        .map((e) => parseKey(e.pos));
      this.dangers.set(hero.id, near);
    }
    let extra = 0;
    const at = parseKey(k);
    for (const e of near) {
      const d = distance(e, at);
      if (d <= 1) extra = Math.max(extra, AI_TUNING.dangerNext);
      else if (d === 2) extra = Math.max(extra, AI_TUNING.dangerTwoSteps);
    }
    return extra;
  }

  /**
   * Cheapest walks of `hero` from `from` (its own hex unless given) with walkCost(opts), worked out
   * once per decision for each start and kind of walk (`kind` names the options).
   */
  paths(hero: HeroState, kind: string, opts: WalkOptions, from: HexKey = hero.pos): Map<HexKey, PathResult> {
    const k = `${from}|${kind}|${opts.maxCost ?? ''}`;
    let p = this.walks.get(k);
    if (!p) this.walks.set(k, (p = shortestPaths(this.state.tiles, from, walkCost(this, hero, opts), opts.maxCost)));
    return p;
  }
}

interface WalkOptions {
  /** Hexes the hero means to reach: a guardian or an enemy standing there is the point, and they cost no danger. */
  goals?: Set<HexKey>;
  /** Crystal hexes still guarded are closed (unless they are goals). Off for a plain distance. */
  avoidGuardians?: boolean;
  /** Neutral encounters may be goals of this walk (encounterDetour only; every other walk keeps clear of them). */
  encounters?: boolean;
  /** Hexes of enemy heroes the hero would rather not fight are closed (unless they are goals). */
  avoid?: (k: HexKey) => boolean;
  /** Hexes near stronger enemies cost extra (Memo.dangerCost), goals excepted. */
  danger?: boolean;
  /** Only walks up to this cost are wanted (a short detour): the search stops there. */
  maxCost?: number;
}

/**
 * What a step onto each hex costs `hero` in a bot's path search: hexes held by allies are closed,
 * hidden ones count as passable (knownCost), the rest as `opts` says.
 */
function walkCost(memo: Memo, hero: HeroState, opts: WalkOptions): (k: HexKey) => number | null {
  const state = memo.state;
  return (k) => {
    if (memo.heldByAlly(hero, k)) return null;
    // A fight the bot has just turned down (adventureAction) closes its hex for this decision.
    if (refusedFights?.has(k)) return null;
    const goal = opts.goals?.has(k) ?? false;
    if (!goal && opts.avoid?.(k)) return null;
    const t = state.tiles[k];
    if (opts.avoidGuardians && !goal && t.crystalId && state.crystals[t.crystalId].guardian) return null;
    // A settlement with an enemy garrison is a fight: only a walk that means it goes there.
    if (!goal && garrisonAt(state, k, hero.faction)) return null;
    // Neutral encounters are fought only on purpose (encounterDetour): no other walk goes through them.
    if (t.crystalId && state.crystals[t.crystalId].encounter && !(goal && opts.encounters)) return null;
    const c = knownCost(state, k, hero);
    return c === null || goal || !opts.danger ? c : c + memo.dangerCost(hero, k);
  };
}

/** Horde: on the Tree, or next to it while another Horde hero holds the Tree. */
function inRitualPlace(state: GameState, hero: HeroState): boolean {
  return ritualSpot(state, hero) === hero.pos;
}

function stepToward(state: GameState, path: HexKey[]): Action {
  const next = path[1];
  const move = next ? legalHeroMoves(state).find((m) => m.to === next) : undefined;
  return move ? { type: 'moveHero', to: next } : { type: 'endTurn' };
}

/**
 * Rough battle strength of a hero with its two best supports (Lanchester's square law:
 * total Życie × total Atak; shooters count a little more, as they hit from afar).
 */
export function teamStrength(state: GameState, f: TeamId, heroId: string): number {
  // In a duel on the board the heroes fight alone.
  const supports = state.setup.battleMode === 'board' ? [] : state.factions[f].supportsAlive.slice().sort((a, b) => supportWorth(b, f) - supportWorth(a, f)).slice(0, supportSlots(state, f));
  const team = [heroId, ...supports];
  const hp = team.reduce((a, id) => a + UNITS[id].hp, 0);
  const atk = team.reduce((a, id) => a + UNITS[id].attack * (UNITS[id].attackType === 'ranged' ? AI_TUNING.rangedAttack : 1), 0);
  return hp * atk;
}

/**
 * Player bots go after an enemy hero only with a clear edge: the defender acts first on
 * Speed ties, and in a duel on the board that first blow often decides.
 */
/** A bot of a lower level now and then misjudges a fight: it takes on a hero this much stronger than it should (ai/slips.ts). */
const SLIP_HUNT = 0.65;
const huntRatio = (state: GameState) => (state.setup.battleMode === 'board' ? AI_TUNING.huntRatioDuel : AI_TUNING.huntRatioArena) * (slips(state, 'hunt') ? SLIP_HUNT : 1);

// ------------------------------------------------------------------ evil

/**
 * Bots play the Przymierze's way (collect, hold, hunt carefully) or the Horda's. In the goals with two roles the seat decides (the first side gathers
 * and holds out, whatever its faction); elsewhere, and with more sides, the faction does.
 */
const isGood = (state: GameState, hero: HeroState): boolean =>
  ROLE_GOALS.includes(objectiveOf(state)) && teamsOf(state).length === 2 ? hero.faction === 'dawn' : raceOf(state, hero.faction) === 'dawn';

function evilAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  // Treasures are shared by the faction, the automaton's included: it revives its fallen.
  const item = mapItemAction(state);
  if (item) return item;
  // Evil heroes standing on the Tree (or by it for the ritual) stay there instead of chasing.
  if (inRitualPlace(state, hero)) return { type: 'endTurn' };
  const goodHeroes = livingHeroes(state, 'dawn');
  // 1. Attack an adjacent good hero.
  const adjacent = goodHeroes.find((g) => distance(parseKey(g.pos), parseKey(hero.pos)) === 1);
  if (adjacent) {
    const move = legalHeroMoves(state).find((m) => m.to === adjacent.pos);
    if (move) return { type: 'moveHero', to: adjacent.pos };
  }
  // 2–4. Head for the closer of: nearest good hero, the Tree. Ties go to the hero.
  const goodSpots = new Set(goodHeroes.map((g) => g.pos));
  const paths = memo.paths(hero, 'evil', { avoidGuardians: true });
  let target: { cost: number; path: HexKey[] } | null = null;
  for (const spot of goodSpots) {
    const p = paths.get(spot);
    if (p && (!target || p.cost < target.cost)) target = p;
  }
  const spot = ritualSpot(state, hero);
  const toTree = spot ? paths.get(spot) : undefined;
  if (toTree && (!target || toTree.cost < target.cost)) target = toTree;
  if (!target) return { type: 'endTurn' };
  return stepToward(state, target.path);
}

// ------------------------------------------------------------------ items

/** Map treasures a player's bot uses at once: bring back the dead, then scout. */
function mapItemAction(state: GameState): Action | null {
  const hero = activeHero(state)!;
  const f = state.factions[hero.faction];
  for (const id of f.inventory) {
    const item = state.items[id];
    if (item.kind === 'resurrection') {
      const dead = Object.values(state.heroes).find((h) => h.faction === hero.faction && !h.alive && !h.revived);
      const spots = reviveSpots(state, hero);
      if (dead && spots.length) return { type: 'useMapItem', itemId: id, unitId: dead.id, targets: [spots[0]] };
      const deadSupport = FACTION_SUPPORTS[raceOf(state, hero.faction)].find((s) => f.supportsDead.includes(s));
      if (deadSupport && f.supportsAlive.length < supportSlots(state, hero.faction)) return { type: 'useMapItem', itemId: id, unitId: deadSupport };
    }
    if (item.kind === 'map') {
      const hidden = Object.values(state.tiles)
        .filter((t) => !t.revealed)
        .sort((a, b) => distance(parseKey(a.key), parseKey(hero.pos)) - distance(parseKey(b.key), parseKey(hero.pos)))
        .slice(0, ITEM_EFFECT.mapReveal)
        .map((t) => t.key);
      if (hidden.length) return { type: 'useMapItem', itemId: id, targets: hidden };
    }
  }
  return null;
}

/** Revealed treasures the hero could pick up, for bots that go out of their way for them. */
function treasureSpots(state: GameState): HexKey[] {
  return Object.values(state.tiles)
    .filter((t) => t.revealed && (t.treasureId || (t.site && !t.site.used && !t.crystalId)))
    .map((t) => t.key);
}

// ------------------------------------------------------------------ good

/** What the Przymierze bot knows while it decides one move: built once, read by every step below. */
class GoodContext {
  readonly treeK: HexKey;
  readonly allies: HeroState[];
  /** Enemy heroes on the board (a reserve still to come in is not). */
  readonly enemies: HeroState[];
  /** The last quarter of the rounds: fights are taken at any odds, detours are cut short. */
  readonly desperate: boolean;
  readonly mp: number;
  readonly roundsLeft: number;
  /** A Horde hero on the Tree; the ritual under way; a Horde hero camping on the Tree without one. */
  readonly ritualHolder: HeroState | undefined;
  readonly ritualOn: boolean;
  readonly camped: boolean;
  private known_?: Crystal[];
  private treasures_?: HexKey[];

  constructor(
    readonly state: GameState,
    readonly memo: Memo,
    readonly hero: HeroState,
  ) {
    this.treeK = treeOf(state);
    this.allies = livingHeroes(state, hero.faction).filter((h) => h.id !== hero.id);
    this.enemies = livingEnemies(state, hero.faction).filter((h) => !h.entering);
    this.desperate = isDesperate(state);
    this.mp = state.rules.heroMovePoints;
    this.roundsLeft = state.roundLimit - state.round + 1;
    this.ritualHolder = this.enemies.find((e) => e.pos === this.treeK);
    this.ritualOn = !!this.ritualHolder && (state.ritual > 0 || ritualFormed(state));
    // A Horde hero camping on the Tree (no ritual yet) wins most fights there: carriers wait
    // nearby and let it come out, unless time is running out. The coop automaton never comes out,
    // so there waiting only wastes rounds.
    this.camped = !!this.ritualHolder && !this.ritualOn && !this.desperate && state.setup.mode !== 'coop';
  }

  nearTree(k: HexKey): number {
    return distance(parseKey(k), parseKey(this.treeK));
  }

  dist(h: HeroState, k: HexKey): number {
    return distance(parseKey(h.pos), parseKey(k));
  }

  /** The defender strikes first, so walking into an enemy needs a real edge (or no time left). */
  strongEnough(e: HeroState): boolean {
    return this.desperate || this.memo.ratio(this.hero, e) >= huntRatio(this.state);
  }

  enemyAt(k: HexKey): HeroState | undefined {
    return this.enemies.find((e) => e.pos === k);
  }

  /** Paths: fights are avoided unless the hex is a goal; hexes next to stronger enemies cost extra. */
  pathsFor(goals: Set<HexKey>): Map<HexKey, PathResult> {
    const avoid = (k: HexKey) => {
      const foe = this.enemyAt(k);
      return !!foe && !this.strongEnough(foe);
    };
    return this.memo.paths(this.hero, `goals ${[...goals].sort().join(' ')}`, { goals, avoid, avoidGuardians: true, danger: !this.desperate });
  }

  /** A step towards the cheapest of `goals` (each costing `extra` more), or null when there is no good one. */
  go(goals: Set<HexKey>, extra: (k: HexKey) => number = () => 0): Action | null {
    const paths = this.pathsFor(goals);
    let best: { cost: number; path: HexKey[] } | null = null;
    for (const g of goals) {
      const p = paths.get(g);
      if (p && p.path.length > 1 && (!best || p.cost + extra(g) < best.cost)) best = { cost: p.cost + extra(g), path: p.path };
    }
    if (!best) return null;
    const next = best.path[1];
    const foe = this.enemyAt(next);
    if (foe && !this.strongEnough(foe) && !goals.has(next)) return null;
    const move = legalHeroMoves(this.state).find((m) => m.to === next);
    if (move) return { type: 'moveHero', to: next };
    // The next hex costs more than the points left this turn: wait and go on next turn, rather
    // than wander off and come back (which never gets anywhere).
    if ((knownCost(this.state, next) ?? 0) > this.state.movePoints) return { type: 'endTurn' };
    return null;
  }

  goToTree(): Action | null {
    return this.go(new Set([this.treeK]));
  }

  /** How far the Tree is from a hex, by the hero's knowledge of the map (anyone's distance, for comparing). */
  treeCostFrom(from: HexKey): number {
    return this.memo.paths(this.hero, 'plain', {}, from).get(this.treeK)?.cost ?? Infinity;
  }

  /** Turns a hero needs to reach the Tree. */
  treeEta(h: HeroState): number {
    return Math.ceil(this.treeCostFrom(h.pos) / this.mp);
  }

  /** Known crystals to collect: revealed, not carried nor delivered, guarded only when the guardian can be taken on. */
  get known(): Crystal[] {
    const canGuardian = canFightGuardian(this.state);
    return (this.known_ ??= Object.values(this.state.crystals).filter((c) => !c.encounter && !c.at.startsWith('hero:') && c.at !== 'tree' && this.state.tiles[c.at]?.revealed && (!c.guardian || (canGuardian && this.memo.fightOk(this.hero, c.at)))));
  }

  /** Treasures (they strengthen the team in battle) a short detour away. */
  get treasures(): HexKey[] {
    // A bot of a lower level now and then walks past a treasure (ai/slips.ts).
    return (this.treasures_ ??= slips(this.state, 'treasure') ? [] : treasureSpots(this.state).filter((k) => this.dist(this.hero, k) <= (this.desperate ? 1 : AI_TUNING.treasureDetour)));
  }
}

/** 0. One hero per hex: a hero without crystals clears the Tree and the hexes around it while an ally carries one, so the carrier can get in. */
function clearTreeForCarrier(c: GoodContext): Action | null {
  const { hero, treeK } = c;
  if (hero.crystals.length || !(hero.pos === treeK || (c.allies.some((h) => h.crystals.length) && c.nearTree(hero.pos) <= 1))) return null;
  const off = legalHeroMoves(c.state).filter((m) => m.kind === 'move').sort((x, y) => c.nearTree(y.to) - c.nearTree(x.to))[0];
  return off && c.nearTree(off.to) > c.nearTree(hero.pos) ? { type: 'moveHero', to: off.to } : null;
}

/**
 * 1. The Horde's ritual must be broken whatever the odds. A carrier leaves it to an ally without
 *    crystals when that one gets there in time (losing the fight drops the crystals).
 */
function breakRitual(c: GoodContext): Action | null {
  if (!c.ritualOn) return null;
  const ritualLeft = c.state.rules.ritualRounds - c.state.ritual;
  const breaker = c.allies.find((a) => !a.crystals.length && c.treeEta(a) < ritualLeft);
  return !c.hero.crystals.length || !breaker || c.desperate ? c.goToTree() : null;
}

/** 2. A beatable enemy right next to us that stands in the way (or would catch a carrier): strike first. */
function strikeAdjacent(c: GoodContext): Action | null {
  const { hero, state } = c;
  const foe = c.enemies.find((e) => c.dist(hero, e.pos) === 1 && c.memo.ratio(hero, e) >= huntRatio(state));
  return foe && legalHeroMoves(state).some((m) => m.to === foe.pos) ? { type: 'moveHero', to: foe.pos } : null;
}

/** 3. Deliver when the carried crystals finish the job, when time runs out, or when the Tree is within this turn's reach. */
function deliver(c: GoodContext): Action | null {
  const { hero, state } = c;
  if (!hero.crystals.length) return null;
  const inHand = hero.crystals.length + c.allies.reduce((a, h) => a + h.crystals.length, 0);
  const missing = state.crystalsNeeded - state.factions.dawn.delivered;
  const toTree = c.pathsFor(new Set([c.treeK])).get(c.treeK);
  const eta = toTree ? Math.ceil(toTree.cost / c.mp) : 99;
  // Bank what we carry when the Tree is within this turn's reach: a carrier is hunted, and
  // a crystal at the Tree can't be lost any more.
  const bank = toTree !== undefined && toTree.cost < state.movePoints;
  // A Horde hero on the Tree must be beaten first.
  return !c.camped && (inHand >= missing || c.roundsLeft <= eta + 1 || bank) ? c.goToTree() : null;
}

/** 4. Collect: known crystals not carried, each hero taking the ones it is closest to, and treasures on the way. */
function collect(c: GoodContext): Action | null {
  const { hero, known, treasures } = c;
  if (!known.length) return null;
  const mine = known.filter((k) => !c.allies.some((a) => c.dist(a, k.at) < c.dist(hero, k.at)));
  const targets = new Set((mine.length ? mine : known).map((k) => k.at));
  for (const k of treasures) targets.add(k);
  return c.go(targets, (k) => (treasures.includes(k) && !known.some((x) => x.at === k) ? AI_TUNING.treasureDetourCost : 0));
}

/**
 * 5. Explore while crystals are still missing: frontier hexes, the ally exploring elsewhere, and the
 *    half of the map where unfound lairs can be (the Griffin lives on the Przymierze side, the
 *    Cyclops and the Hydra on the Horde side).
 */
function explore(c: GoodContext): Action | null {
  const { hero, state } = c;
  const foundLairs = Object.values(state.crystals).filter((x) => !x.encounter && x.at === 'tree' || x.at.startsWith('hero:') || state.tiles[x.at]?.revealed).length;
  if (foundLairs >= state.crystalsNeeded && c.known.length) return null;
  const hiddenOn = (side: TeamId) => Object.values(state.tiles).filter((t) => !t.revealed && t.side === side).length;
  // The guardians' lairs lie on Przymierze and Horda land only.
  const sideWeight: Record<TeamId, number> = { dawn: hiddenOn('dawn') > 0 ? 1 : 0, horde: hiddenOn('horde') > 0 ? 2 : 0, third: 0, fourth: 0 };
  const frontier = new Set<HexKey>();
  const score = new Map<HexKey, number>();
  for (const t of Object.values(state.tiles)) {
    if (!t.revealed || tileCost(t) === null || t.key === hero.pos) continue;
    const hidden = mapNeighbors(state.tiles, t.key).filter((n) => !state.tiles[n].revealed);
    if (!hidden.length) continue;
    frontier.add(t.key);
    const lairChance = hidden.reduce((a, n) => a + sideWeight[state.tiles[n].side], 0);
    const crowd = c.allies.some((a) => c.dist(a, t.key) < c.dist(hero, t.key)) ? AI_TUNING.crowdCost : 0;
    score.set(t.key, -lairChance * AI_TUNING.lairWeight + crowd);
  }
  for (const k of c.treasures) if (!frontier.has(k)) (frontier.add(k), score.set(k, AI_TUNING.treasureFrontier));
  return c.go(frontier, (k) => score.get(k) ?? 0);
}

/** 6. Nothing to find: carry what we have to the Tree. */
function carryHome(c: GoodContext): Action | null {
  return c.hero.crystals.length && !c.camped ? c.goToTree() : null;
}

/** 7. Or wait near the Tree, two hexes short so a carrier can get in. */
function waitNearTree(c: GoodContext): Action | null {
  const near = Object.values(c.state.tiles).filter((t) => t.revealed && tileCost(t) !== null && c.nearTree(t.key) === 2).map((t) => t.key);
  return near.includes(c.hero.pos) ? null : c.go(new Set(near));
}

/** What the hero would do with no clock running: steps 2 to 7 in order, else end the turn. */
function decide(c: GoodContext): Action {
  return strikeAdjacent(c) ?? deliver(c) ?? collect(c) ?? explore(c) ?? carryHome(c) ?? waitNearTree(c) ?? { type: 'endTurn' };
}

/**
 * 1b. Watch the Tree, with the clock: count the move points left before the Horde could finish its
 *     ritual (walk to the Tree, then hold it for the ritual rounds). The Przymierze hero nearest the
 *     Tree may follow its `plan` (explore or collect on the way) only while it can still get back and
 *     strike in time; with no slack left it heads straight for the Tree.
 */
function guardTreeClock(c: GoodContext, plan: Action): Action {
  const { hero, state, mp } = c;
  const horde = c.enemies.filter((e) => e.alive);
  const guard = [hero, ...c.allies].sort((x, y) => c.treeCostFrom(x.pos) - c.treeCostFrom(y.pos))[0] === hero;
  // A bot of a lower level now and then forgets the clock for a step and comes back late (ai/slips.ts).
  if (!horde.length || !guard || state.rules.ritual === false || slips(state, 'clock')) return plan;
  const formed = ritualFormed(state);
  const hordeEta = formed ? 0 : Math.max(...horde.map((e) => Math.ceil(Math.max(0, c.treeCostFrom(e.pos) - 1) / mp)));
  // The ritual completes at the end of the round the last Horde hero arrives in, plus the
  // ritual rounds after it; that round counts too (the Horde may move after us).
  const turnsLeft = Math.min(c.roundsLeft, hordeEta + state.rules.ritualRounds - 1 - (formed ? state.ritual : 0));
  const budget = state.movePoints + Math.max(0, turnsLeft - 1) * mp;
  // Reaching the Tree hex needs the path cost plus a turn's worth of slack (unknown terrain,
  // allies or guardians in the way).
  const fits = (from: HexKey, spent: number) => spent + c.treeCostFrom(from) + mp <= budget;
  if (plan.type !== 'moveHero' && plan.type !== 'endTurn') return plan;
  if (plan.type === 'moveHero') {
    const step = legalHeroMoves(state).find((m) => m.to === plan.to);
    if (step && (step.kind !== 'move' || fits(plan.to, step.cost))) return plan;
  } else if (fits(hero.pos, state.movePoints)) return plan;
  return c.goToTree() ?? plan;
}

function goodAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const c = new GoodContext(state, memo, hero);
  return clearTreeForCarrier(c) ?? breakRitual(c) ?? guardTreeClock(c, decide(c));
}

/**
 * A Horde player's bot (PvP). Unlike the coop automaton it picks its fights: it attacks
 * heroes it can beat, hunts crystal carriers, and otherwise goes for the ritual at the Tree.
 */
function hordeBotAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const tree = treeOf(state);
  const foes = livingEnemies(state, hero.faction);
  const own = livingHeroes(state, hero.faction);
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  // Hold the Tree while the ritual is under way, unless a weak enemy is right there.
  const beatable = (e: HeroState) => memo.ratio(hero, e) >= huntRatio(state);
  const adjacent = foes.filter((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1);
  const prey = adjacent.find((e) => beatable(e) || e.crystals.length);
  if (prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  if (inRitualPlace(state, hero) && (state.ritual > 0 || own.every((h) => inRitualPlace(state, h)))) return { type: 'endTurn' };
  // Crystals on the move: hold the Tree (a Horde hero there blocks the delivery), get there
  // first if we can, otherwise cut the carrier off.
  const carriers = foes.filter((e) => e.crystals.length);
  if (carriers.length) {
    if (hero.pos === tree) return { type: 'endTurn' };
    const treeHeld = heroesAt(state, tree).some((h) => h.faction === hero.faction);
    const toTree = memo.paths(hero, 'plain', {}).get(tree);
    const carrierGap = Math.min(...carriers.map((c) => distance(parseKey(c.pos), parseKey(tree))));
    const goal = !treeHeld && toTree && toTree.cost <= carrierGap * AI_TUNING.raceToTree ? tree : carriers.sort((x, y) => distance(parseKey(x.pos), parseKey(hero.pos)) - distance(parseKey(y.pos), parseKey(hero.pos)))[0].pos;
    const p = memo.paths(hero, 'evil', { avoidGuardians: true }).get(goal);
    if (p && p.path.length > 1) return stepToward(state, p.path);
  }

  const goals = new Set<HexKey>();
  for (const e of foes) if (e.crystals.length || beatable(e)) goals.add(e.pos);
  for (const k of treasureSpots(state)) goals.add(k);
  const spot = ritualSpot(state, hero) ?? tree;
  goals.add(spot);
  // (No goal is a guarded hex: no hero stands there, and treasures and the Tree are never put on one.)
  const paths = memo.paths(hero, 'hunt', { goals, avoidGuardians: true, danger: true });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const g of goals) {
    const p = paths.get(g);
    // Prefer hunting: the Tree counts as a little further away than it is.
    const cost = p ? p.cost + (g === spot ? AI_TUNING.treeExtra : 0) : Infinity;
    if (p && (!best || cost < best.cost)) best = { cost, path: p.path };
  }
  if (!best || best.path.length < 2) return { type: 'endTurn' };
  const next = best.path[1];
  const foe = foes.find((e) => e.pos === next);
  if (foe && !beatable(foe) && !foe.crystals.length) return { type: 'endTurn' };
  return stepToward(state, best.path);
}

// ------------------------------------------------------------------ control points

/** The enemy leads and wins within a few rounds unless somebody drives it off a point: the game is lost without a fight, so a hero has nothing left to spare. */
function pointsNearlyLost(state: GameState, hero: HeroState): boolean {
  const c = state.control;
  return Boolean(c?.lead && c.lead !== hero.faction && c.streak >= controlRoundsToWin(state, c.lead) - BOT_FIGHT.controlLastRounds);
}

/**
 * Objective 'control' (both sides, and the coop automaton): strike a beatable enemy next to us, hold the point we stand on,
 * otherwise walk to the nearest point nobody of ours is nearer to (a point held by a beatable enemy is a goal too: the fight is the way in).
 */
function controlAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const automaton = currentActor(state).kind === 'automaton';
  const points = state.control!.points;
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  const allies = livingHeroes(state, hero.faction).filter((a) => a.id !== hero.id && !a.entering);
  // The automaton follows the rulebook and always attacks; a player's bot picks its fights.
  const behind = state.control!.lead !== null && state.control!.lead !== hero.faction;
  const needRatio = behind ? AI_TUNING.behindRatio : huntRatio(state);
  // The other side is about to win by holding the points: whoever stands on one has to be driven off, whatever the odds.
  const lost = pointsNearlyLost(state, hero);
  const beatable = (e: HeroState) => automaton || (lost && points.includes(e.pos)) || memo.ratio(hero, e) >= needRatio;
  const prey = foes.find((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1 && beatable(e));
  if (prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  const dist = (a: HexKey, b: HexKey) => distance(parseKey(a), parseKey(b));
  const centre = points[0];
  const centreFoe = foes.find((e) => e.pos === centre);
  const centreOpen = !allies.some((a) => a.pos === centre) && (!centreFoe || beatable(centreFoe));
  let goals: Set<HexKey>;
  if (points.includes(hero.pos)) {
    // Hold the point we stand on, unless it is a side one and the middle (worth more) is open and nobody of ours is nearer to it.
    if (hero.pos === centre || !centreOpen || allies.some((a) => dist(a.pos, centre) <= dist(hero.pos, centre))) return { type: 'endTurn' };
    goals = new Set([centre]);
  } else {
    const open = points.filter((k) => {
      const on = foes.find((e) => e.pos === k);
      return !allies.some((a) => a.pos === k) && (!on || beatable(on));
    });
    const mine = open.filter((k) => !allies.some((a) => dist(a.pos, k) < dist(hero.pos, k)));
    goals = new Set(mine.length ? mine : open);
  }
  if (!goals.size) return { type: 'endTurn' };
  const paths = memo.paths(hero, 'control', { goals, avoidGuardians: true, danger: true });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const g of goals) {
    const p = paths.get(g);
    const cost = p ? p.cost - (g === points[0] ? AI_TUNING.centreBonus : 0) : Infinity;
    if (p && (!best || cost < best.cost)) best = { cost, path: p.path };
  }
  if (!best || best.path.length < 2) return { type: 'endTurn' };
  const next = best.path[1];
  const foe = foes.find((e) => e.pos === next);
  if (foe && !beatable(foe)) return { type: 'endTurn' };
  return stepToward(state, best.path);
}

// ------------------------------------------------------------------ survival

/**
 * Objective 'survival': the Horde (automaton or bot) hunts the nearest Przymierze hero; the Przymierze strike a beatable enemy next to them,
 * otherwise gather at the Tree and wait for the Horde to come (the longer they live, the closer the win; they leave the Tree only to fight).
 */
function survivalAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const automaton = currentActor(state).kind === 'automaton';
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  const beatable = (e: HeroState) => !isGood(state, hero) || automaton || memo.ratio(hero, e) >= huntRatio(state);
  const prey = foes.find((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1 && beatable(e));
  if (prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  const goals = new Set<HexKey>();
  if (!isGood(state, hero)) {
    for (const e of foes) goals.add(e.pos);
    // The fog of war hides the Przymierze: it holds out in the middle of the map, so the Horde goes there to find it.
    if (!goals.size && hero.pos !== treeOf(state)) goals.add(treeOf(state));
  } else {
    const tree = treeOf(state);
    if (hero.pos === tree) return { type: 'endTurn' };
    goals.add(tree);
  }
  if (!goals.size) return { type: 'endTurn' };
  const paths = memo.paths(hero, 'survival', { goals, avoidGuardians: true, danger: isGood(state, hero) });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const g of goals) {
    const p = paths.get(g);
    if (p && (!best || p.cost < best.cost)) best = { cost: p.cost, path: p.path };
  }
  if (!best || best.path.length < 2) return { type: 'endTurn' };
  return stepToward(state, best.path);
}

// ------------------------------------------------------------------ artifact

/**
 * Objective 'artifact' (both sides): a carrier goes home with the artifact (around enemies it cannot beat); anyone else strikes a beatable enemy
 * next to it, then goes for the artifact where it lies, or hunts the enemy carrier.
 */
function artifactAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const automaton = currentActor(state).kind === 'automaton';
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  const carrier = artifactCarrier(state);
  const carrying = carrier?.id === hero.id;
  const beatable = (e: HeroState) => automaton || memo.ratio(hero, e) >= huntRatio(state);
  const prey = foes.find((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1 && (beatable(e) || e.id === carrier?.id));
  if (!carrying && prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  let goal: HexKey;
  if (carrying) goal = homeOf(state, hero.faction);
  else if (carrier) goal = carrier.pos;
  else goal = state.crystals.artifact.at;
  const paths = memo.paths(hero, 'artifact', { goals: new Set([goal]), avoidGuardians: true, danger: carrying || isGood(state, hero) });
  const p = paths.get(goal);
  if (!p || p.path.length < 2) return { type: 'endTurn' };
  const next = p.path[1];
  const foe = foes.find((e) => e.pos === next);
  if (foe && !beatable(foe) && !(carrier && foe.id === carrier.id)) return { type: 'endTurn' };
  return stepToward(state, p.path);
}

// ------------------------------------------------------------------ conquest

/** Rough strength of a settlement's garrison behind its defences, on the scale of teamStrength (Życie × Atak; a moat and walls count on top). */
function garrisonStrength(s: Settlement): number {
  const g = s.garrison ?? [];
  const hp = g.reduce((a, id) => a + UNITS[id].hp, 0);
  const atk = g.reduce((a, id) => a + UNITS[id].attack * (UNITS[id].attackType === 'ranged' ? AI_TUNING.rangedAttack : 1), 0);
  return hp * atk * [1, 1.4, 1.8][Math.min(2, buildingLevel(s, 'walls'))];
}

/**
 * Objective 'conquest' (both sides and the automaton): strike a beatable enemy next to the hero, then walk to the nearest settlement it does
 * not hold and can take: an empty one, one whose guards (neutral defenders, a garrison, an enemy hero) it can beat. With nothing to take
 * it plays its side's usual game, which makes it stronger (guardians, treasures).
 */
function conquestAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const usual = () => (currentActor(state).kind === 'automaton' ? evilAction(state, memo) : isGood(state, hero) ? goodAction(state, memo) : hordeBotAction(state, memo));
  if (!state.kingdom) return usual();
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const automaton = currentActor(state).kind === 'automaton';
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  const beatable = (e: HeroState) => automaton || memo.ratio(hero, e) >= huntRatio(state);
  const prey = foes.find((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1 && beatable(e));
  if (prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  const supports = state.factions[hero.faction].supportsAlive.length;
  const mine = memo.teamStrength(hero.faction, hero.id);
  const takeable = (s: Settlement): boolean => {
    const t = state.tiles[s.at];
    // Everybody knows where the enemy's capital lies (its base); the other settlements have to be found first.
    if (!t.revealed && !t.home) return false;
    const crystal = t.crystalId ? state.crystals[t.crystalId] : undefined;
    // Neutral defenders are an encounter of the middle tier: the hero has to be grown and in company.
    if (crystal?.guardian) return (isGood(state, hero) || hordeMayFightGuardian(state, crystal.id)) && supports >= 1 && memo.fightOk(hero, s.at);
    const on = foes.find((e) => e.pos === s.at);
    if (on) return beatable(on);
    if (s.garrison?.length) return automaton || (mine / Math.max(1, garrisonStrength(s)) >= AI_TUNING.stormRatio && memo.fightOk(hero, s.at));
    return true;
  };
  const allies = livingHeroes(state, hero.faction).filter((a) => a.id !== hero.id && !a.entering);
  // What counts: the enemy's land (the goal of the game) and whatever the enemy holds of ours.
  const goals = new Set(Object.values(state.kingdom.settlements).filter((s) => s.owner !== hero.faction && (s.land !== hero.faction || s.owner !== null) && !allies.some((a) => a.pos === s.at) && takeable(s)).map((s) => s.at));
  goals.delete(hero.pos);
  if (!goals.size) return usual();
  const paths = memo.paths(hero, 'conquest', { goals, avoidGuardians: true, danger: !automaton, encounters: true });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const g of goals) {
    const p = paths.get(g);
    if (p && p.path.length >= 2 && (!best || p.cost < best.cost)) best = { cost: p.cost, path: p.path };
  }
  if (!best) return usual();
  return stepToward(state, best.path);
}

// ------------------------------------------------------------------ relic

/**
 * Objective 'relic' (both sides and the automaton): strike a beatable enemy next to the hero (one that carries shards even at even odds), then
 * walk to the nearest shard no ally is nearer to, or hunt a beatable carrier; with every shard in the faction's hands go to the nearest own
 * settlement, where the Iskra is raised (kingdomBotAction builds it). With nothing to do it plays its side's usual game.
 */
function relicAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const automaton = currentActor(state).kind === 'automaton';
  const usual = () => (automaton ? evilAction(state, memo) : isGood(state, hero) ? goodAction(state, memo) : hordeBotAction(state, memo));
  const k = state.kingdom;
  if (!k) return usual();
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  const allies = livingHeroes(state, hero.faction).filter((a) => a.id !== hero.id && !a.entering);
  const beatable = (e: HeroState) => automaton || memo.ratio(hero, e) >= (e.shards ? 1 : huntRatio(state));
  const prey = foes.find((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1 && beatable(e));
  if (prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  const dist = (a: HexKey, b: HexKey) => distance(parseKey(a), parseKey(b));
  const goals = new Set<HexKey>();
  const total = shardTotal(state);
  const collector = shardCollector(state, hero.faction);
  if (mayBuildSpark(state, hero)) {
    // The automaton owns no settlements worth the walk: only players' sides build.
    for (const s of Object.values(k.settlements)) if (s.owner === hero.faction) goals.add(s.at);
    if (goals.has(hero.pos)) return { type: 'endTurn' };
  } else if (collector && shardsOf(state, hero.faction) === total && hero.id !== collector.id && (hero.shards ?? 0) > 0) {
    // All the shards are ours but split: bring them to the collector (the pass happens when we stand next to it).
    goals.add(collector.pos);
  } else {
    for (const hex of Object.keys(k.shards ?? {})) if (!allies.some((a) => dist(a.pos, hex) < dist(hero.pos, hex))) goals.add(hex);
    for (const e of foes) if (e.shards && beatable(e)) goals.add(e.pos);
  }
  goals.delete(hero.pos);
  if (!goals.size) return usual();
  const paths = memo.paths(hero, 'relic', { goals, avoidGuardians: true, danger: !automaton });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const g of goals) {
    const p = paths.get(g);
    if (p && p.path.length >= 2 && (!best || p.cost < best.cost)) best = { cost: p.cost, path: p.path };
  }
  if (!best) return usual();
  return stepToward(state, best.path);
}

// ------------------------------------------------------------------ boss

/**
 * Objective 'boss': the Horde (automaton or bot) goes straight for the lair (its heroes come back when they fall); the Przymierze strike an
 * enemy hero next to them, go for the Boss once they are ready (a support left, or the Boss is nearly dead, or half the rounds are gone), and
 * until then play the crystals game, whose guardians leave treasures.
 */
function bossAction(state: GameState, memo: Memo): Action {
  const hero = activeHero(state)!;
  const boss = state.boss!;
  const automaton = currentActor(state).kind === 'automaton';
  // Ready: the hero would beat the Boss, or (with an ally to finish it) wound it badly; the last quarter of the rounds takes any odds. Until then it
  // grows stronger (recruits, guardians and treasures: its side's usual game). The step into the lair is checked again (worthFight).
  const team = livingHeroes(state, hero.faction).some((a) => a.id !== hero.id);
  const ready = automaton || isDesperate(state) || memo.fightOk(hero, boss.at, team ? BOT_FIGHT.bossTeamEdge : BOT_FIGHT.planEdge);
  if (!ready) return isGood(state, hero) ? goodAction(state, memo) : hordeBotAction(state, memo);
  const item = mapItemAction(state);
  if (item) return item;
  if (state.movePoints <= 0) return { type: 'endTurn' };
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  const prey = foes.find((e) => distance(parseKey(e.pos), parseKey(hero.pos)) === 1 && (automaton || memo.ratio(hero, e) >= huntRatio(state)));
  if (prey && legalHeroMoves(state).some((m) => m.to === prey.pos)) return { type: 'moveHero', to: prey.pos };
  const paths = memo.paths(hero, 'boss', { goals: new Set([boss.at]), avoidGuardians: true, danger: isGood(state, hero), encounters: true });
  const p = paths.get(boss.at);
  if (!p || p.path.length < 2) return { type: 'endTurn' };
  return stepToward(state, p.path);
}

/** The last quarter of the rounds: the Horde wins at the limit, so the Dawn stops waiting. */

const isDesperate = (state: GameState) => state.round > state.roundLimit * AI_TUNING.desperateAfter;

/** Guardians are tough but beatable with company: go with at least one support (alone only when time runs out). */
function canFightGuardian(state: GameState): boolean {
  if (state.setup.battleMode === 'board' || isDesperate(state)) return true;
  return state.factions[activeHero(state)?.faction ?? 'dawn'].supportsAlive.length >= 1;
}

/**
 * Neutral encounters (encounters.ts): a bot goes for one when it is strong enough for its tier (level and supports alive), it is not far, and the
 * game is not near its end. The hero's level stands for the "developed hero" the stronger groups need.
 */
const ENCOUNTER_BOT = { maxCost: 4, lastRounds: 0.5 } as const;

/** Level 3: walk to a gold mine nobody holds or to an empty settlement when it is close (shopping needs no walk: kingdomBotAction buys from anywhere). */
function kingdomDetour(state: GameState, hero: HeroState, memo: Memo): Action | null {
  const k = state.kingdom;
  if (!k || isDesperate(state) || state.turnBattleDone) return null;
  // The goal of the game comes first: a detour is short.
  if (hero.crystals.length || state.round > state.roundLimit * 0.6) return null;
  const goals = new Map<HexKey, number>();
  for (const [hex, m] of Object.entries(k.mines)) if (m.owner !== hero.faction && state.tiles[hex].revealed) goals.set(hex, 1);
  for (const s of Object.values(k.settlements)) if (s.owner === null && !state.tiles[s.at].crystalId) goals.set(s.at, 1);
  for (const hex of Object.keys(k.huts ?? {})) if (state.tiles[hex].revealed && botWantsHut(state, hero, hex)) goals.set(hex, 2);
  // A parcel in the pack: its hut is worth a longer walk.
  for (const h of Object.values(k.huts ?? {})) if (!h.done && h.parcel?.heroId === hero.id && state.round <= h.parcel.until && state.tiles[h.target!].revealed) goals.set(h.target!, 4);
  // Level 4: a mill that has ground, a store still full, a well not drunk from in this round.
  for (const [hex, o] of Object.entries(k.objects ?? {})) if (state.tiles[hex].revealed && objectReady(o, state.round)) goals.set(hex, o.kind === 'store' ? 2 : 1);
  goals.delete(hero.pos);
  if (!goals.size) return null;
  const paths = memo.paths(hero, 'kingdom', { goals: new Set(goals.keys()), avoidGuardians: true, danger: true, encounters: true, maxCost: Math.max(...goals.values()) });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const [g, limit] of goals) {
    const p = paths.get(g);
    if (p && p.path.length >= 2 && p.cost <= limit && (!best || p.cost < best.cost)) best = { cost: p.cost, path: p.path };
  }
  if (!best) return null;
  const next = best.path[1];
  return legalHeroMoves(state).some((m) => m.to === next) ? { type: 'moveHero', to: next } : null;
}

/** Wyprawa: a campfire or a wagon right beside the way (sites.ts placeFinds). */
function findDetour(state: GameState, hero: HeroState, memo: Memo): Action | null {
  if (!hasFinds(state) || isDesperate(state) || state.turnBattleDone || hero.crystals.length) return null;
  if (state.control?.points.includes(hero.pos)) return null;
  const goals = new Set(Object.values(state.tiles).filter((t) => t.revealed && t.site && !t.site.used && !t.crystalId && distance(parseKey(t.key), parseKey(hero.pos)) <= BOT_FIGHT.findCost && !heroesAt(state, t.key).length).map((t) => t.key));
  if (!goals.size) return null;
  const paths = memo.paths(hero, 'finds', { goals, avoidGuardians: true, danger: true, maxCost: BOT_FIGHT.findCost });
  for (const g of goals) {
    const p = paths.get(g);
    if (p && p.path.length >= 2 && p.cost <= BOT_FIGHT.findCost && legalHeroMoves(state).some((m) => m.to === p.path[1])) return { type: 'moveHero', to: p.path[1] };
  }
  return null;
}

function encounterDetour(state: GameState, hero: HeroState, memo: Memo): Action | null {
  if (!Object.values(state.crystals).some((c) => c.encounter)) return null;
  if (objectiveOf(state) === 'control' && !controlLetsDetour(state, hero)) return null;
  if (isDesperate(state) || state.round > state.roundLimit * ENCOUNTER_BOT.lastRounds || state.turnBattleDone) return null;
  const supports = state.factions[hero.faction].supportsAlive.length;
  const goals = new Set(
    Object.values(state.crystals)
      .filter((c) => c.encounter && state.tiles[c.at]?.revealed && supports >= 1 && (isGood(state, hero) || hordeMayFightGuardian(state, c.id)) && memo.fightOk(hero, c.at))
      .map((c) => c.at),
  );
  if (!goals.size) return null;
  // Only a group it would really fight when it gets there (worthFight): a bot used to walk up to one, turn it down and walk back, round after round.
  if (BOT_FIGHT.sureDetour) for (const g of [...goals]) if (!worthFight(state, g)) goals.delete(g);
  if (!goals.size) return null;
  const paths = memo.paths(hero, 'encounter', { goals, avoidGuardians: true, danger: true, encounters: true, maxCost: ENCOUNTER_BOT.maxCost });
  let best: { cost: number; path: HexKey[] } | null = null;
  for (const g of goals) {
    const p = paths.get(g);
    if (p && p.path.length >= 2 && p.cost <= ENCOUNTER_BOT.maxCost && (!best || p.cost < best.cost)) best = { cost: p.cost, path: p.path };
  }
  if (!best) return null;
  const next = best.path[1];
  return legalHeroMoves(state).some((m) => m.to === next) ? { type: 'moveHero', to: next } : null;
}

/**
 * Kontrola: the race for the points comes before a group of neutrals (backlog 113, author 3.12). The detours cost the stronger factions the
 * race and sometimes the hero (below Królestwo a fallen hero does not come back): on Osada the Klan, which fought least, won 56 percent.
 * A hero goes for one only when its side is not behind, it does not stand on a point (it would give it up), and the middle is safe: an ally
 * holds it, or every enemy is at least `controlDetourMargin` hexes farther from it than this hero.
 */
function controlLetsDetour(state: GameState, hero: HeroState): boolean {
  const c = state.control!;
  if (c.lead !== null && c.lead !== hero.faction) return false;
  if (c.points.includes(hero.pos)) return false;
  const centre = parseKey(c.points[0]);
  if (livingHeroes(state, hero.faction).some((a) => a.pos === c.points[0])) return true;
  // No enemy on the map (fallen, waiting for the ransom): the points now, before it comes back.
  const foes = livingEnemies(state, hero.faction).filter((e) => !e.entering);
  if (!foes.length) return false;
  const mine = distance(parseKey(hero.pos), centre);
  return foes.every((e) => distance(parseKey(e.pos), centre) - mine >= BOT_FIGHT.controlDetourMargin);
}

/** Bots and fights (backlog 106). */
export const BOT_FIGHT = {
  /** Army edge (fightOutlook.ts fightEdge) a fight needs to be walked to (1: even armies, the careful try then wins about 37 percent). */
  planEdge: 1,
  /** The same for the Boss when an ally can finish it (a hero that wounds it badly is enough). */
  bossTeamEdge: 0.5,
  /** The share of the Boss's full Życie a lost fight has to take off for the step into the lair, when an ally can finish it. */
  bossChip: 0.25,
  /** An ally can finish the Boss when it stands at most this many turns of walking (hexes / hero move points) from the lair (106 C). */
  bossAllyTurns: 2,
  /**
   * Below Królestwo a fallen hero does not come back, so a fight is entered only when the hero keeps at least this share of its Życie in the
   * careful try: one try is one roll of luck, and a win with the hero on its last few points lost him in the real fight about half the time
   * (1.12: the stand-in of botLevels.ts lost its last hero this way in 24 of 80 games on Księstwo, whatever the Easy bot's handicap).
   */
  safeHeroKept: 0.4,
  /** Kontrola: how many hexes farther from the middle than the hero every enemy must be for a detour to neutrals (controlLetsDetour). */
  controlDetourMargin: 4,
  /** Kontrola: an enemy side this many rounds from winning is attacked on its points at any odds. */
  controlLastRounds: 2,
  /** A detour to neutral guards only when the fight would be taken on arrival. */
  sureDetour: true,
  /** Wyprawa: a campfire or a wagon at most this far (path cost) is worth stepping aside for. */
  findCost: 1,
};

/** A living ally of `hero` near enough to the Boss's lair to finish it after a fight that only wounds it (106 C). */
function allyCanFinish(state: GameState, hero: HeroState, lair: HexKey): boolean {
  const reach = BOT_FIGHT.bossAllyTurns * state.rules.heroMovePoints;
  return livingHeroes(state, hero.faction).some((a) => a.id !== hero.id && !a.entering && distance(parseKey(a.pos), parseKey(lair)) <= reach);
}

/**
 * Whether winning the fight on `to` wins the game at once (the Boss's lair, or the enemy's last hero in a two-sided game): then the Życie the hero
 * keeps does not matter, so the safe share (safeHeroKept) is not asked for (backlog 113 f: a careful bot waited for it and the games ran out in draws).
 */
function endsTheGame(state: GameState, hero: HeroState, to: HexKey): boolean {
  const boss = state.boss;
  if (boss && state.tiles[to]?.crystalId === 'boss') return true;
  const defender = defenderAt(state, to, hero.faction);
  if (!defender || teamsOf(state).length !== 2 || objectiveOf(state) !== 'boss') return false;
  return livingHeroes(state, defender.faction).filter((h) => !h.entering).length === 1;
}

/** Hexes the bot has just turned down a fight on (adventureAction): closed to its path search while it plans again. */
let refusedFights: Set<HexKey> | null = null;

/**
 * Whether the bot's active hero should step into the fight on `to` (no fight there: yes). Won in the careful try (fightOutlook.ts); the Boss also
 * when an ally of the hero stands near enough to finish it (allyCanFinish) and the fight takes off at least `bossChip` of its Życie. The last quarter of the rounds takes any odds,
 * and a bot of a lower level now and then misjudges (ai/slips.ts).
 */
function worthFight(state: GameState, to: HexKey): boolean {
  const hero = activeHero(state);
  const tile = state.tiles[to];
  if (!hero || !tile) return true;
  const crystal = tile.crystalId ? state.crystals[tile.crystalId] : undefined;
  if (!defenderAt(state, to, hero.faction) && !crystal?.guardian && !garrisonAt(state, to, hero.faction)) return true;
  if (state.setup.battleMode === 'board') return true;
  if (state.control?.points.includes(to) && pointsNearlyLost(state, hero)) return true;
  // A slip of judgement or the last rounds take a risk; before Królestwo (a fallen hero does not come back) never a fight the hero dies in
  // (author 1.12: a player keeps the hero alive first). In the goals with two roles the last rounds still take any odds: the limit loses there too.
  const permanent = !state.rules.realm;
  const desperate = isDesperate(state) && (!permanent || ROLE_GOALS.includes(objectiveOf(state)));
  const reckless = desperate || slips(state, 'hunt');
  if (reckless && !permanent) return true;
  const outcome = fightJudge(state, to);
  if (!outcome) return true;
  if (desperate || (reckless && outcome.heroKept > 0)) return true;
  // A fallen hero does not come back before Królestwo: the win has to leave the hero a safe share of Życie.
  if (outcome.won && (state.rules.realm || outcome.heroKept >= BOT_FIGHT.safeHeroKept || endsTheGame(state, hero, to))) return true;
  const boss = state.boss;
  if (boss && crystal?.id === 'boss' && allyCanFinish(state, hero, boss.at)) return boss.hp / boss.maxHp - outcome.theirs >= BOT_FIGHT.bossChip;
  return false;
}

/**
 * The map action of a bot. The Free Companies walk through a guardian's hex by the smugglers' trails (Szlaki Przemytnicze) instead of fighting it when they
 * would not fight it anyway (no support left to go with), which is where they mean to go round it.
 */
export function adventureAction(full: GameState): Action {
  // The fog of war: the bot plans on what its faction has uncovered (backlog 90), like a player at the screen.
  const actor = activeHero(full);
  const state = actor ? fogView(full, [actor.faction]) : full;
  let action = plainAdventureAction(state);
  // A bot of a lower level now and then strays from its way: a step to another hex it may walk to, without a fight (ai/slips.ts).
  if (action.type === 'moveHero' && slips(state, 'stray')) {
    const planned = action.to;
    const aside = legalHeroMoves(state).filter((m) => m.kind === 'move' && m.to !== planned);
    if (aside.length) action = { type: 'moveHero', to: aside[slipPick(state, 'stray', aside.length)].to };
  }
  // A bot does not walk into a fight it would lose (backlog 106): it plans again without that hex, and stays when nothing else is left.
  if (action.type === 'moveHero' && currentActor(state).kind === 'bot') {
    const turnedDown = new Set<HexKey>();
    while (action.type === 'moveHero' && !turnedDown.has(action.to) && !worthFight(state, action.to)) {
      turnedDown.add(action.to);
      refusedFights = turnedDown;
      try {
        action = plainAdventureAction(state);
      } finally {
        refusedFights = null;
      }
    }
    if (action.type === 'moveHero' && turnedDown.has(action.to)) action = { type: 'endTurn' };
  }
  if (action.type === 'moveHero' && !canFightGuardian(state) && sneakMoves(state).some((m) => m.to === action.to)) return { type: 'sneakHero', to: action.to };
  // Brama Wydm (the Desert Empire): a hero leaving its settlement goes through the gate to the farthest hex on the way it means to walk.
  if (action.type === 'moveHero') {
    const gate = gateMoves(state);
    const hero = activeHero(state);
    if (gate.length && hero?.pos) {
      const from = parseKey(hero.pos);
      const step = parseKey(action.to);
      const ahead = gate.filter((g) => distance(step, parseKey(g)) === distance(from, parseKey(g)) - 1 && distance(from, parseKey(g)) >= 3);
      const best = ahead.sort((x, y) => distance(from, parseKey(y)) - distance(from, parseKey(x)) || (x < y ? -1 : 1))[0];
      if (best) return { type: 'gateHero', to: best };
    }
  }
  return action;
}

/** The kingdom actions that spend gold or resources (a bot of a lower level may let one go). */
const PURCHASES: readonly string[] = ['kingdomBuild', 'kingdomDwelling', 'kingdomForgeRune', 'kingdomRecruit', 'kingdomLearn', 'kingdomHire'];

function plainAdventureAction(state: GameState): Action {
  const hero = activeHero(state)!;
  // Level 3: a chest waiting for its choice, shopping in the settlement the hero stands in (not the coop automaton: it gets reinforcements instead).
  if (state.kingdom && currentActor(state).kind !== 'automaton') {
    const shopping = kingdomBotAction(state, hero);
    // A bot of a lower level now and then lets a purchase go (ai/slips.ts); the chest and the rest are never skipped.
    if (shopping && !(PURCHASES.includes(shopping.type) && slips(state, 'shop'))) return shopping;
  } else if (state.kingdom?.chest) return { type: 'chestTake', what: 'artifact' };
  // A fallen hero awaiting its ransom has nothing more to do this turn.
  if (!hero.alive) return { type: 'endTurn' };
  // A level up first: the skill the bots like best of the three offered.
  if (hero.treasurePick) {
    const ranked = [...hero.treasurePick.kinds].sort((x, y) => (DRAFT_VALUE[y] ?? 0) - (DRAFT_VALUE[x] ?? 0) || (x < y ? -1 : 1));
    // A bot of a lower level now and then takes the second best (ai/slips.ts), here and for a skill.
    return { type: 'chooseTreasure', kind: ranked.length > 1 && slips(state, 'pick') ? ranked[1] : ranked[0] };
  }
  if (hero.offer?.length) {
    const ranked = (state.rules.experimental ? experimentalSkillOrder(hero) : BOT_SKILL_ORDER).filter((s) => hero.offer!.includes(s));
    return { type: 'chooseSkill', skill: (ranked.length > 1 && slips(state, 'pick') ? ranked[1] : ranked[0]) ?? hero.offer[0] };
  }
  // A reserve hero coming in picks the hex nearest to the Tree, where both sides are headed.
  if (hero.entering) {
    if (state.turnBattleDone) return { type: 'endTurn' };
    const tree = parseKey(state.control ? state.control.points[0] : treeOf(state));
    const to = [...hero.entering].sort((a, b) => distance(parseKey(a), tree) - distance(parseKey(b), tree))[0];
    return { type: 'moveHero', to };
  }
  const memo = new Memo(state);
  if (currentActor(state).kind !== 'automaton') {
    const detour = kingdomDetour(state, hero, memo) ?? findDetour(state, hero, memo) ?? encounterDetour(state, hero, memo);
    if (detour) return detour;
  }
  if (objectiveOf(state) === 'control') return controlAction(state, memo);
  if (objectiveOf(state) === 'survival') return survivalAction(state, memo);
  if (objectiveOf(state) === 'boss') return bossAction(state, memo);
  if (objectiveOf(state) === 'artifact') return artifactAction(state, memo);
  if (objectiveOf(state) === 'conquest') return conquestAction(state, memo);
  if (objectiveOf(state) === 'relic') return relicAction(state, memo);
  if (isGood(state, hero)) return goodAction(state, memo);
  // The coop automaton follows the rulebook; a Horde player's bot chooses its fights.
  return currentActor(state).kind === 'automaton' ? evilAction(state, memo) : hordeBotAction(state, memo);
}
