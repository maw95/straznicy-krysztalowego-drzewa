// Heuristic battle AI. It is greedy and deterministic: equal scores are broken
// by stable ordering, so simulations replay exactly from a seed.

import { ABILITY, ITEM_EFFECT, supportTier, UNITS, type TeamId } from '../data';
import { supportSlots } from '../kingdom';
import { supportWorth } from '../supportWorth';
import { ARTIFACT_BY_ID, type ArtifactDef } from '../sites';
import {
  pushValue,
  isBreath,
  resistsStatus,
  resistsPoison,
  abilityActive,
  abilityOf,
  attackDamage,
  attackTargets,
  ATTACK_ABILITIES,
  ramCharged,
  breathSecondTarget,
  canAttackAfterMove,
  strikesFromBurrow,
  targetsFrom,
  canHitTwo,
  canUseBattleItem,
  catapultTargets,
  layoutCells,
  cellsOf,
  deployCells,
  deployHeads,
  enemiesOf,
  fortifyCells,
  battleAbility,
  autoTrapCells,
  bestBlastTrap,
  blastValue,
  damCell,
  leapOnlyCells,
  walkSearch,
  iceWallCells,
  frostLevel,
  frostThreshold,
  footprintAt,
  isLarge,
  tailOptions,
  teleportCells,
  scrollCells,
  hopCells,
  livingUnits,
  middleDistance,
  nearestFreeCell,
  reachableCells,
  hpScaleOf,
  scaleOf,
  unitAttackBase,
  unitDistance,
  unitSpeed,
  ambushCells,
  buriesAtDeploy,
  deployCellOf,
  isMirage,
  miragesOf,
  mirageSwapReady,
  portalCells,
  sandsAllyTargets,
  teleportCells as wyrmCells,
  throwTargets,
  bestSporeCell,
  myceliumAt,
  myceliumLevel,
  sporeArea,
  ebbTargets,
  tideSwapReady,
  tideTargets,
} from '../battle';
import { copyState } from '../copy';
import { redactHidden } from '../hidden';
import { FACTION_MECHANICS } from '../empire';
import { distance, neighborKeys, parseKey, type HexKey } from '../hex';
import { wideCellOf } from '../arenaLayout';
import { ARENA_SPELL_POOL, botSpell, SPELL_VALUE, type SpellId } from '../magic';
import { canBeMoved, fallenSupports } from '../primitives';
import { SIEGE } from '../economy';
import type { Action, BattleUnit, GameState } from '../types';
import { slipPick, slips } from './slips';
import type { ItemKind } from '../data';

const dist = (a: HexKey, b: HexKey) => distance(parseKey(a), parseKey(b));
/** Iskra of the Desert Empire: how many units the bot moves after both sides deployed. */
const FACTION_MECHANICS_REARRANGE = FACTION_MECHANICS.sparkRearrange;
/** Shortest distance between two sets of cells: a large unit lies on two, so it is as near as its nearer cell. */
function dist2(a: readonly HexKey[], b: readonly HexKey[]): number {
  let best = Infinity;
  for (const x of a) for (const y of b) best = Math.min(best, dist(x, y));
  return best;
}

/**
 * Siege: how many steps a walker needs from each cell to the nearest enemy, around the walls still standing (units are ignored, a moat cell
 * costs three steps more: it stops the unit and hurts it). Null outside a siege and for flyers: the straight distance is right there.
 */
function siegeField(state: GameState, u: BattleUnit): Map<HexKey, number> | null {
  const b = state.battle!;
  if (!b.siege || UNITS[u.defId].movement === 'fly') return null;
  const blocked = new Set(b.obstacles);
  const moat = new Set(b.siege.moat);
  const cells = new Set(layoutCells(b));
  const field = new Map<HexKey, number>();
  let frontier: HexKey[] = enemiesOf(b, u).flatMap(cellsOf);
  for (const k of frontier) field.set(k, 0);
  // Dijkstra with small whole costs: a plain loop over growing distances is enough on 117 cells.
  for (let guard = 0; frontier.length && guard < 400; guard++) {
    const next: HexKey[] = [];
    for (const cur of frontier) {
      const d = field.get(cur)!;
      for (const n of neighborKeys(cur)) {
        if (!cells.has(n) || blocked.has(n)) continue;
        const cost = d + 1 + (moat.has(n) ? 3 : 0);
        if (cost < (field.get(n) ?? Infinity)) {
          field.set(n, cost);
          next.push(n);
        }
      }
    }
    frontier = next;
  }
  return field;
}

/** How near the enemy the cells `mine` are: steps around the walls in a siege, the straight distance otherwise. */
function nearness(field: Map<HexKey, number> | null, enemies: BattleUnit[], mine: readonly HexKey[]): number {
  if (!field) return Math.min(...enemies.map((e) => dist2(cellsOf(e), mine)));
  return Math.min(...mine.map((k) => field.get(k) ?? 99));
}

/** The battle bot's judgement in numbers (tuned with simulations; changing one changes the games). */
export const AI_TUNING = {
  /** Ognisty Oddech: how much a blow on an ally standing behind the target weighs against the breath (1 = as much as the same blow on an enemy is worth). */
  friendlyFire: 1.2,
  /** A shooter's reach when weighing danger: anywhere on the arena. */
  rangedReach: 99,
  /** Caution fades over this many battle rounds, so nobody kites forever. */
  cautionRounds: 6,
  /** Bonus for using Splątane Korzenie or Złowroga Klątwa with an attack. */
  debuffBonus: 1.5,
  /** How much a shooter and a melee unit mind the danger of the cell they attack from. */
  attackRiskRanged: 3,
  attackRiskMelee: 1.5,
  /** A shooter attacking with an enemy next to it. */
  rangedCrowded: 2,
  /** Where a unit that does not attack stands: shooters this far from the nearest enemy, melee as close as it gets. */
  rangedDistance: 4,
  rangedDistanceWeight: 0.4,
  meleeClosing: 0.6,
  /** How much a shooter and a melee unit mind danger when only moving. */
  moveRiskRanged: 2.5,
  moveRiskMelee: 1,
  /** A blow that kills: its base score, more for a leader. */
  killScore: 12,
  killLeader: 8,
  /** A blow that does not kill: damage counts this much more on a leader, plus the target's wounds. */
  leaderDamage: 1.3,
  woundWeight: 0.15,
  /** Wielki Eliksir Uzdrowienia: drunk by a unit missing at least this much Życie and down to half. */
  healMissing: 4,
  /** Tarcza Strażnika: raised by a hero down to this much Życie. */
  shieldHp: 5,
  /** Pyłek: standing next to an own Purchawka that may fall this round (its pollen poisons the allies too), per such neighbour. */
  pollenAlly: 0.8,
  // Tactics of a thinking player (backlog 113, author 3.12). Tuned 3.12 with scripts/sim/taktyka.ts (the same armies with the new and the old
  // tactics, 200 per faction pair and stage): the new one wins 54% (hero + 2), 57% (hero + 3), 54% (hero + 5), and the fastest unit is the
  // first to fall in the first two rounds in 33/26/33% of the battles instead of 42/40/48%.
  /** A side whose shooters hit this many times harder than the enemy's waits for the enemy (defence); the weaker one goes for them (offence). */
  stanceMargin: 1.25,
  /** Defence lasts this many rounds at most: then the side goes forward even when the enemy did not come. */
  defenceRounds: 6,
  /** Offence: how hard a melee unit heads for the enemy's shooters, and how much less it minds the danger on the way. */
  offenceClosing: 0.8,
  offenceRisk: 0.5,
  /** Defence: a melee unit stays this close to its own shooters (cells) and gains for standing between them and the enemy. */
  guardWeight: 0.6,
  guardFront: 0.5,
  /** A cell where an enemy that acts before the unit's next activation can strike it first (share of its Życie). */
  firstStrike: 4,
  /** A cell (to strike from or to wait on) where the unit may fall before its allies come: its own worth times the chance it falls. */
  tradeWeight: 1,
  /** The caution of the tactics fades over this many rounds, so two waiting sides meet after all. */
  tacticRounds: 5,
  /** A blow that does not kill: the target's Atak (+1) times the share of its Życie the blow takes, times this ("glass cannons" first). */
  threatShare: 2.5,
};

/** Backlog 113: the sides listed here fight the old way (the simulations compare the two on the same armies); empty in the game. */
export const BATTLE_TACTICS = { oldSides: new Set<string>(), parts: new Set(['hit', 'stance', 'first', 'trade']) };
const part = (x: string) => BATTLE_TACTICS.parts.has(x);

type Stance = 'offence' | 'defence' | 'even';

/** How hard a side's shooters hit together (in the board game's numbers). */
function shooterPower(units: BattleUnit[]): number {
  return units.filter((x) => x.pos && UNITS[x.defId].attackType === 'ranged').reduce((n, x) => n + unitAttackBase(x) / (x.scale ?? 1), 0);
}

/**
 * The side's plan for the battle, as a person reads the start of it: stronger enemy shooters, so the melee units go for them at once; stronger own
 * shooters, so the sturdy ones guard them on their half and wait for the enemy to come (for `defenceRounds` at most).
 */
function stanceOf(state: GameState, u: BattleUnit): Stance {
  const b = state.battle!;
  const mine = shooterPower(livingUnits(b, u.side));
  const theirs = shooterPower(enemiesOf(b, u));
  if (theirs > 0 && theirs > mine * AI_TUNING.stanceMargin) return 'offence';
  if (mine > 0 && mine > theirs * AI_TUNING.stanceMargin && b.round <= AI_TUNING.defenceRounds) return 'defence';
  return 'even';
}

/** A blow at `t` as a person weighs it: a kill as before; otherwise its Atak times the share of its Życie taken (a glass cannon before a tank). */
function tacticalHit(t: BattleUnit, dmg: number): number {
  if (dmg >= t.hp) return scoreHit(t, dmg);
  const threat = unitAttackBase(t) / (t.scale ?? 1) + 1;
  return threat * (dmg / Math.max(1, t.hp)) * AI_TUNING.threatShare * (UNITS[t.defId].kind !== 'support' ? AI_TUNING.leaderDamage : 1);
}

/** The enemies that act before the unit's next activation: the rest of this round, and in the next one the faster ones (a tie counts too). */
function actsFirst(state: GameState, u: BattleUnit, e: BattleUnit): boolean {
  const b = state.battle!;
  const at = b.order.indexOf(e.id);
  return at > b.index || unitSpeed(e) >= unitSpeed(u);
}

/**
 * A side's own hero comes first (author 1.12): a person keeps the hero alive even at the cost of the supports, and so does the bot.
 * - `lethal`: what a cell is worth less to the hero when the enemies that can really get to it next round (around the obstacles and the units in
 *   their way, shooters from anywhere) could fell it there; not when its blow ends the battle, and a blow that kills a threat takes that threat off.
 * - `block`: what a support gains for standing on a cell next to its hero through which an enemy would get to the hero, once the hero needs it
 *   (down to `hurt` of its Życie, or in reach of a felling blow); `cover`: what it gains for striking an enemy that can get to the hero then.
 * - `healShare`: the healing elixir goes to the hero down to this share of its Życie, before anybody else.
 * - `margin`: the danger is counted times this (the enemies' bonuses to Atak are not in it).
 * Tuned 1.12 with scripts/sim/bohater-w-bitwie.ts (506 battles of Normal bots on Osada and Księstwo, the same every run): without the guard the
 * attacker won 93.1% and its hero fell in 15.2% of the battles (8.9% of the won ones); with it 92.3% and 12.8% (5.6%). A margin on the danger
 * (×1.3, ×1.6) and a weaker cover (2, from 60%) did worse.
 */
export const HERO_GUARD = { lethal: 40, block: 4, cover: 4, hurt: 0.8, healShare: 0.8, margin: 1 };

/** The hero a side fights for in this battle (its main hero or commander on the arena), or undefined (the neutrals, a garrison without one). */
function sideLeader(b: NonNullable<GameState['battle']>, side: string): BattleUnit | undefined {
  if (side === 'neutral') return undefined;
  const id = side === b.attacker ? b.attackerHero : side === b.defender ? b.defenderHero : null;
  return id ? livingUnits(b, side as TeamId).find((x) => x.defId === id) : undefined;
}

/** An enemy of a unit, how hard it hits and the cells it can strike from next round (null: a shooter, from anywhere). */
interface Reach {
  unit: BattleUnit;
  attack: number;
  from: Set<HexKey> | null;
}

function enemyReach(state: GameState, u: BattleUnit): Reach[] {
  return enemiesOf(state.battle!, u).map((e) => ({
    unit: e,
    attack: unitAttackBase(e),
    from: UNITS[e.defId].attackType === 'ranged' ? null : new Set([...cellsOf(e), ...reachableCells(state, e).keys()]),
  }));
}

/** Whether the enemy can strike a unit lying on `mine` next round. */
const reaches = (r: Reach, mine: readonly HexKey[]) => !r.from || mine.some((k) => r.from!.has(k) || neighborKeys(k).some((n) => r.from!.has(n)));

/** How much damage the enemies that can really get to `mine` could deal there next round (`spared`: an enemy the blow kills first). */
function reachDanger(reach: Reach[], mine: readonly HexKey[], spared?: string): number {
  let total = 0;
  for (const r of reach) if (r.unit.id !== spared && reaches(r, mine)) total += r.attack;
  return total;
}

export function chooseSupports(state: GameState, faction: TeamId): Action {
  const pool = [...state.factions[faction].supportsAlive];
  const automaton = state.setup.mode === 'coop' && faction === 'horde';
  // The easy arena bot picks its supports at random, as the automaton does.
  const careless = state.setup.mode === 'arena' && state.setup.botLevel === 'kids';
  let picked: string[];
  if (automaton || careless) {
    // Spec: coop evil supports are chosen at random among the living.
    picked = pool.slice().sort((a, b) => hashPick(state, a) - hashPick(state, b)).slice(0, supportSlots(state, faction));
  } else {
    const ranked = pool.slice().sort((a, b) => supportWorth(b, faction) - supportWorth(a, faction));
    picked = ranked.slice(0, supportSlots(state, faction));
    // A bot of a lower level now and then leaves its best support at home and takes the next one (ai/slips.ts).
    if (ranked.length > picked.length && picked.length && slips(state, 'supports')) picked = [...picked.slice(1), ranked[picked.length]];
  }
  return { type: 'selectSupports', faction, supportIds: picked };
}

/**
 * How much a treasure is worth to the bot in an arena draft. Kinds it cannot use (see itemToUse)
 * are worth nothing, so it never drafts them unless nothing else is offered.
 */
export const DRAFT_VALUE: Partial<Record<ItemKind, number>> = { resurrection: 9, stone: 8, sword: 7, seed: 7, lightning: 7, heal: 6, damage_scroll: 6, shield: 6, vitality: 6, boots: 4, teleport: 3, fire_flask: 7, phoenix_feather: 6, renewal_rune: 6, weak_scroll: 5, thorn_rune: 5, fury: 6, unity_bell: 6, hunter_net: 5, frost_vial: 4, dew: 4 };

/**
 * Arena draft: the hard bot takes the most valuable card, the normal one usually does (now and then
 * the second best), the easy one picks at random.
 */
/** How much an artifact helps a hero in an arena battle (the 6 on 6 choice of one of three). */
const gearValue = (a: ArtifactDef): number =>
  (a.attack ?? 0) * 3 + (a.hp ?? 0) + (a.speed ?? 0) * 2 + (a.supportHp ?? 0) * 2 + (a.thorns ?? 0) * 2 + (a.vsWounded ?? 0) + (a.defense ?? 0) * 3 + a.rarity;

/** 6 on 6 arena: the easy bot picks at random, the normal one usually the best artifact, the hard one always. */
export function chooseGearPick(state: GameState, faction: TeamId): Action {
  const offer = state.draft!.gear!.offer;
  const level = state.setup.botLevel ?? 'normal';
  const ranked = [...offer].sort((x, y) => gearValue(ARTIFACT_BY_ID[y]) - gearValue(ARTIFACT_BY_ID[x]) || (x < y ? -1 : 1));
  const artifactId = level === 'kids' ? offer[hashPick(state, faction) % offer.length] : level === 'normal' && ranked.length > 1 && hashPick(state, faction) % 3 === 0 ? ranked[1] : ranked[0];
  return { type: 'pickGear', faction, artifactId };
}

/** 6 on 6 arena: the easy bot picks two spells at random, the others the two most valuable (the normal one now and then swaps the second). */
export function chooseSpellPick(state: GameState, faction: TeamId): Action {
  const level = state.setup.botLevel ?? 'normal';
  const pool = [...ARENA_SPELL_POOL];
  const ranked = pool.sort((x, y) => SPELL_VALUE[y] - SPELL_VALUE[x] || (x < y ? -1 : 1));
  const h = hashPick(state, faction);
  let spells: SpellId[];
  if (level === 'kids') spells = [ranked[h % 3], ranked[3 + (h % 3)]];
  else if (level === 'normal' && h % 3 === 0) spells = [ranked[0], ranked[2]];
  else spells = [ranked[0], ranked[1]];
  return { type: 'pickSpells', faction, spells };
}

export function chooseDraftPick(state: GameState, faction: TeamId): Action {
  const offer = state.draft!.offer;
  const level = state.setup.botLevel ?? 'normal';
  let kind: ItemKind;
  if (level === 'kids') kind = offer[hashPick(state, faction) % offer.length];
  else {
    const ranked = [...offer].sort((a, b) => (DRAFT_VALUE[b] ?? 0) - (DRAFT_VALUE[a] ?? 0) || (a < b ? -1 : 1));
    const second = level === 'normal' && ranked.length > 1 && (DRAFT_VALUE[ranked[1]] ?? 0) > 0 && hashPick(state, faction) % 3 === 0;
    kind = second ? ranked[1] : ranked[0];
  }
  return { type: 'draftPick', faction, kind };
}

function hashPick(state: GameState, id: string): number {
  let h = state.rng ^ state.actionCount;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Where `u`'s enemies stand, how far they reach next round and how hard they hit. */
interface Threat {
  /** The cells the enemy lies on. */
  cells: HexKey[];
  reach: number;
  attack: number;
}

function threatsTo(state: GameState, u: BattleUnit): Threat[] {
  return enemiesOf(state.battle!, u).map((e) => ({ cells: cellsOf(e), reach: unitSpeed(e) + (UNITS[e.defId].attackType === 'ranged' ? AI_TUNING.rangedReach : 1), attack: unitAttackBase(e) }));
}

/** Danger of standing on `cell`: how much damage enemies could deal there next round. */
function danger(threats: Threat[], mine: readonly HexKey[]): number {
  let total = 0;
  for (const t of threats) if (dist2(t.cells, mine) <= t.reach) total += t.attack;
  return total;
}

/**
 * Where a large unit puts its tail when its head goes to `head`: on the side away from the enemies (the head faces them), so
 * the tail is the cell they reach last. Ties keep the engine's own order (the side it lies on already, or the turn).
 */
function tailFor(state: GameState, u: BattleUnit, head: HexKey): HexKey | undefined {
  const b = state.battle!;
  const options = tailOptions(b, u, head);
  if (options.length < 2) return options[0];
  const enemies = enemiesOf(b, u);
  if (!enemies.length) return options[0];
  const gap = (k: HexKey) => Math.min(...enemies.map((e) => dist2(cellsOf(e), [k])));
  return options.reduce((best, k) => (gap(k) > gap(best) ? k : best));
}

/** The cells the unit would cover with its head on `cell`: head plus the tail it would choose. */
function plannedFootprint(state: GameState, u: BattleUnit, cell: HexKey): HexKey[] {
  if (cell === u.pos || !isLarge(state, u)) return footprintAt(state, u, cell);
  const t = tailFor(state, u, cell);
  return t ? [cell, t] : [cell];
}

/** A move to `to`, with the tail of a large unit on its tactical side. */
function moveTo(state: GameState, u: BattleUnit, to: HexKey): Action {
  const tail = to === u.pos || !isLarge(state, u) ? undefined : tailFor(state, u, to);
  return tail ? { type: 'battleMove', to, tail } : { type: 'battleMove', to };
}

interface Plan {
  moveTo: HexKey | null;
  target: BattleUnit | null;
  second: BattleUnit | null;
  useAbility: boolean;
  score: number;
}

function planActivation(state: GameState, u: BattleUnit): Plan {
  const b = state.battle!;
  const act = b.activation!;
  const options: Array<[HexKey, number]> = [[u.pos!, 0]];
  if (!act.moved && (!act.attacked || act.thrown)) for (const [k, d] of reachableCells(state, u)) options.push([k, d]);
  const enemies = enemiesOf(b, u);
  const ranged = UNITS[u.defId].attackType === 'ranged';
  const threats = threatsTo(state, u);
  const field = siegeField(state, u);
  // Caution fades as the battle drags on, so nobody kites forever.
  // A bot of a lower level now and then does not look where the enemy can hit it (ai/slips.ts).
  const reckless = slips(state, `reckless:${u.id}`);
  const caution = reckless ? 0 : Math.max(0, 1 - (b.round - 1) / AI_TUNING.cautionRounds);
  // The side's hero (HERO_GUARD): it keeps out of the cells where it could fall next round; while it needs it, its supports stand in the way of
  // the enemies that would get to it and strike those first. The automaton of the coop keeps to the rulebook and the neutrals have no hero.
  const leader = followsRulebook(state, u) ? undefined : sideLeader(b, u.side);
  const isLeader = leader?.id === u.id;
  const leaderReach = leader ? enemyReach(state, leader) : null;
  const needsCover = Boolean(leader && !isLeader && (leader.hp <= leader.maxHp * HERO_GUARD.hurt || reachDanger(leaderReach!, cellsOf(leader)) >= leader.hp));
  const leaderCells = leader ? cellsOf(leader) : [];
  const blockCells = needsCover ? new Set(leaderCells.flatMap((k) => neighborKeys(k)).filter((k) => leaderReach!.some((r) => r.from?.has(k)))) : null;
  const heroThreats = needsCover ? new Set(leaderReach!.filter((r) => reaches(r, leaderCells)).map((r) => r.unit.id)) : null;
  const lastEnemy = enemies.length === 1;
  const lethal = (mine: readonly HexKey[], spared?: string) => (isLeader && reachDanger(leaderReach!, mine, spared) * HERO_GUARD.margin >= u.hp ? HERO_GUARD.lethal : 0);
  const blocking = (mine: readonly HexKey[]) => (blockCells && mine.some((k) => blockCells.has(k)) ? HERO_GUARD.block : 0);
  let best: Plan = { moveTo: null, target: null, second: null, useAbility: false, score: -Infinity };
  // The best blow at each target: a bot of a lower level now and then goes for the second best target (ai/slips.ts).
  const byTarget = new Map<string, Plan>();
  const offer = (p: Plan) => {
    if (p.target && p.score > (byTarget.get(p.target.id)?.score ?? -Infinity)) byTarget.set(p.target.id, p);
  };
  const leapOnly = leapOnlyCells(state, u);
  // Skok po Turniach: the cells only the leap opens are for a blow too (alone it carried the Kulan ahead of its herd).
  if (abilityOf(u) === 'mountainLeap') {
    const walk = walkSearch(state, u, false).dist;
    for (const [k] of options) if (k !== u.pos && !walk.has(k)) leapOnly.add(k);
  }
  // The state does not change while the bot plans: the allies, and per cell the counts below, are worked out once.
  const allies = livingUnits(b, u.side).filter((x) => x.id !== u.id);
  const matesNear = (mine: readonly HexKey[]) => allies.filter((x) => dist2(cellsOf(x), mine) === 1).length;
  // Backlog 113, the tactics of a thinking player (the sides in BATTLE_TACTICS.oldSides play the old way):
  // - a blow is weighed by the threat it takes off (`tacticalHit`), and a melee unit plays the side's stance (`stanceOf`);
  // - nobody stops where an enemy acting before its next activation strikes it first (`firstStrike`): a fast unit waits just out of reach;
  // - a blow that leaves the unit where it may fall before its allies come costs its own worth times that chance (`tradeLoss`).
  const tac = !BATTLE_TACTICS.oldSides.has(u.side);
  const hit = tac && part('hit') ? tacticalHit : scoreHit;
  const stance: Stance = tac && part('stance') && !ranged ? stanceOf(state, u) : 'even';
  // A bot of a lower level that does not look where the enemy can hit it this time forgets the tactics' caution too.
  const tCaution = tac && !reckless ? Math.max(0, 1 - (b.round - 1) / AI_TUNING.tacticRounds) : 0;
  const early = tac ? (leaderReach ?? enemyReach(state, u)).filter((r) => actsFirst(state, u, r.unit)) : [];
  const earlyMelee = early.filter((r) => r.from);
  const firstStrike = (mine: readonly HexKey[]) => (!part('first') ? 0 : tCaution * AI_TUNING.firstStrike * reachDanger(earlyMelee, mine)) / Math.max(1, u.hp);
  const walkers = allies.filter((x) => x.pos && UNITS[x.defId].attackType !== 'ranged');
  const tradeLoss = (mine: readonly HexKey[], spared?: string): number => {
    if (!tac || !part('trade') || isLeader || !tCaution) return 0;
    const d = reachDanger(early, mine, spared);
    if (!d) return 0;
    // The allies that can stand by it before its next activation share the enemies' blows.
    const helpers = walkers.filter((x) => dist2(cellsOf(x), mine) <= unitSpeed(x) + 1).length;
    const falls = Math.min(1, d / ((1 + helpers) * Math.max(1, u.hp)));
    return falls * scoreHit(u, u.hp) * AI_TUNING.tradeWeight * tCaution;
  };
  const foeShooters = stance === 'offence' ? enemies.filter((x) => x.pos && UNITS[x.defId].attackType === 'ranged') : [];
  const ownShooters = stance === 'defence' ? allies.filter((x) => x.pos && UNITS[x.defId].attackType === 'ranged') : [];
  // Defence: next to the nearest own shooter, better between it and the enemy.
  const guard = (mine: readonly HexKey[], nearest: number): number => {
    const s = ownShooters.reduce((best, x) => (dist2(cellsOf(x), mine) < dist2(cellsOf(best), mine) ? x : best));
    const front = nearest < nearness(field, enemies, cellsOf(s)) ? AI_TUNING.guardFront : 0;
    return -Math.max(0, dist2(cellsOf(s), mine) - 1) * AI_TUNING.guardWeight + front;
  };
  // Rój Puszczy: its own mycelium is worth standing on (it hits harder and heals there); the mycelium of an enemy Swarm that poisons is avoided by everyone.
  const swarm = UNITS[u.defId].side === 'swarm';
  // Bractwo Przypływu keeps its line round the turtles, and the Syrena stays out of the front.
  const tides = UNITS[u.defId].side === 'tides';
  const enemySpores = b.ground?.some((g) => g.kind === 'claimed' && g.owner !== u.side) ? [b.attacker, b.defender].filter((x) => x !== u.side && myceliumLevel(state, x) >= FACTION_MECHANICS.myceliumPoisonLevel) : [];
  // Pyłek poisons the allies next to a fallen Purchawka too: the side keeps off its own Purchawka that may fall this round,
  // and a Purchawka in danger keeps off its allies (the poison-immune do not mind).
  const pollen = abilityActive(state) && !b.duel;
  const doomedPuffs = pollen && !resistsPoison(state, u) ? livingUnits(b, u.side).filter((x) => x.id !== u.id && abilityOf(x) === 'puffball' && danger(threatsTo(state, x), cellsOf(x)) >= x.hp) : [];
  const exposedMates = (mine: readonly HexKey[]) => allies.filter((x) => !resistsPoison(state, x) && dist2(cellsOf(x), mine) === 1).length;
  const pollenCost = (mine: readonly HexKey[]): number =>
    (doomedPuffs.filter((p) => dist2(cellsOf(p), mine) === 1).length +
      (pollen && abilityOf(u) === 'puffball' && danger(threats, mine) >= u.hp ? exposedMates(mine) : 0)) * AI_TUNING.pollenAlly;
  const groundValue = (mine: readonly HexKey[]): number =>
    (swarm && mine.some((k) => myceliumAt(b, u.side, k)) ? 0.8 : 0) - (enemySpores.some((x) => mine.some((k) => myceliumAt(b, x, k))) ? 0.7 : 0);
  // A shooter walks up to strike only when it has nobody to shoot at: a shot from the stand is as strong and keeps it out of the melee.
  let shotHere: boolean | undefined;
  const shotNow = () => (shotHere ??= attackTargets(state, u, u.pos).length > 0);
  for (const [cell, steps] of options) {
    const moved = act.movedDistance + steps;
    // A large unit standing on `cell` also lies on the cell of its tail.
    const mine = plannedFootprint(state, u, cell);
    let matesHere: number | undefined;
    const mates = () => (matesHere ??= matesNear(mine));
    let pollenHere: number | undefined;
    const pollenAt = () => (pollenHere ??= pollenCost(mine));
    // The side's hero weighs the danger of the enemies that can really get to it, and its caution does not fade while it is hurt (HERO_GUARD).
    const risk = isLeader ? (reachDanger(leaderReach!, mine) / Math.max(1, u.hp)) * (u.hp <= u.maxHp * HERO_GUARD.hurt ? 1 : caution) : (danger(threats, mine) / Math.max(1, u.hp)) * caution;
    // A shooter does not shoot after moving: from another cell it only strikes a neighbour (attackTargets), or takes a position (the board edition).
    const targets = act.attacked || act.moveOnly || (cell !== u.pos && !canAttackAfterMove(state, u)) ? [] : ranged && cell !== u.pos && shotNow() ? [] : attackTargets(state, u, cell);
    // Rzut Sztyletem: the Beduin throws from where it stands (before its move), at a target it cannot reach with a blow.
    if (cell === u.pos && !act.attacked && !act.moveOnly) {
      for (const t of throwTargets(state, u, cell)) {
        const score = hit(t, attackDamage(state, u, t, true, moved)) - risk * AI_TUNING.attackRiskMelee + (UNITS[t.defId].attackType === 'ranged' ? 1 : 0);
        offer({ moveTo: null, target: t, second: null, useAbility: true, score });
        if (score > best.score) best = { moveTo: null, target: t, second: null, useAbility: true, score };
      }
    }
    for (const t of targets) {
      for (const useAbility of abilityChoices(state, u)) {
        const dmg = attackDamage(state, u, t, useAbility, moved);
        let score = hit(t, dmg);
        let second: BattleUnit | null = null;
        if (useAbility && isBreath(abilityOf(u))) {
          second = breathSecondTarget(state, u, t, cell);
          if (!second) continue;
          // An ally behind the target burns too: that counts against the breath, and a kill of an ally counts most.
          score += second.side === u.side ? -AI_TUNING.friendlyFire * hit(second, dmg) : hit(second, dmg);
        }
        if (canHitTwo(state, u)) {
          second = targets.filter((x) => x.id !== t.id && dist2(cellsOf(x), mine) === 1).sort((x, y) => hit(y, dmg) - hit(x, dmg))[0] ?? null;
          if (second) score += hit(second, dmg);
        }
        // Przebicie, Bełt Przeszywający: a blow that also reaches the enemy behind the target is worth both.
        if (abilityOf(u) === 'pierce') {
          const behind = breathSecondTarget(state, u, t, cell);
          if (behind && behind.side !== u.side) score += hit(behind, dmg);
        }
        if (useAbility && ['entanglingRoots', 'curse', 'dimLight', 'graveBreath', 'frostSlow', 'frostGrip', 'stinkBomb', 'sleepSpores'].includes(abilityOf(u))) score += AI_TUNING.debuffBonus;
        // The Free Companies pile their blows on the marked enemy (the Kruk marks it), and a stink bomb is worth more when it reaches several enemies.
        if (t.status.marked && t.status.marked.by === u.side && t.status.marked.round === b.round) score += 1;
        if (useAbility && abilityOf(u) === 'sleepSpores') score += targets.filter((x) => x.id !== t.id && dist2(cellsOf(x), cellsOf(t)) === 1).length * 1.2;
        // The Swarm fights on its mycelium and together (the Mrowisko and the Goliat count their neighbours already in the damage).
        if (swarm) score += groundValue(mine) + Math.min(2, mates()) * 0.3;
        score -= pollenAt();
        // Bractwo Przypływu: the harpoon and the whirl are kept for the enemy's shooters (pulled in, or reached in their back line); the ink is worth more on a crowd.
        if (useAbility && (abilityOf(u) === 'harpoon' || abilityOf(u) === 'whirl')) score += UNITS[t.defId].attackType === 'ranged' ? 1 : -0.5;
        if (useAbility && abilityOf(u) === 'inkCloud') score += AI_TUNING.debuffBonus + targets.filter((x) => x.id !== t.id && dist2(cellsOf(x), cellsOf(t)) === 1).length * 0.8;
        if (tides) score += Math.min(2, mates()) * 0.3;
        if (useAbility && abilityOf(u) === 'stinkBomb') score += targets.filter((x) => x.id !== t.id && dist2(cellsOf(x), cellsOf(t)) === 1).length * 1.2;
        if (useAbility && abilityOf(u) === 'iceBlow') score += AI_TUNING.debuffBonus * 2;
        // The Court of Everfrost puts all its blows on one target to freeze it (it does not spread the frost); the weak melee ones do not rush in.
        if (UNITS[u.defId].side === 'frost') {
          const frost = t.status.frost ?? 0;
          score += frost * 0.8 + (frostLevel(state, u.side) >= 1 && t.hp > dmg && frost + 1 >= frostThreshold(state, u.side) ? 2 : 0);
          if (!ranged && UNITS[u.defId].kind === 'support' && supportTier(u.defId) <= 2) score -= risk * 0.5;
        }
        // The Herds: a push that ends in a boulder, the edge or another unit hurts (and the others hurt more when they run, and reach the shooters).
        const collision = pushValue(state, u, t, useAbility, moved);
        if (collision > 0) score += hit(t, collision) * 0.6;
        else if (collision < 0) score -= hit(t, -collision) * 0.6;
        if (UNITS[u.defId].side === 'herds' && UNITS[t.defId].attackType === 'ranged' && UNITS[u.defId].attackType === 'melee') score += 1;
        if (UNITS[u.defId].side === 'herds' && moved >= 3) score += 0.5;
        // The Kingdom of the Dead plays for time: it does not throw its heroes forward (they do not rise), its shooters go for the enemy leaders with mana.
        if (UNITS[u.defId].side === 'undead' && UNITS[u.defId].kind === 'hero') score -= risk * 0.5;
        if (UNITS[u.defId].side === 'undead' && ['manaReap', 'dimLight'].includes(abilityOf(u)) && UNITS[t.defId].kind === 'hero') score += 0.5;
        // The Iron Clans fight in formation: a cell next to allies is worth more (the Mur Tarcz), and a cannonade hits the neighbours of the target as well.
        if (UNITS[u.defId].side === 'clans') score += Math.min(2, mates()) * 0.4;
        if (abilityOf(u) === 'cannonFire' || abilityOf(u) === 'hailStones') score += targets.filter((x) => x.id !== t.id && dist2(cellsOf(x), cellsOf(t)) === 1).reduce((n, x) => n + hit(x, dmg), 0);
        score -= risk * (ranged ? AI_TUNING.attackRiskRanged : AI_TUNING.attackRiskMelee);
        const kills = dmg >= t.hp;
        if (!(lastEnemy && kills)) score -= lethal(mine, kills ? t.id : undefined) + tradeLoss(mine, kills ? t.id : undefined);
        if (stance === 'offence' && UNITS[t.defId].attackType === 'ranged') score += 1;
        if (heroThreats?.has(t.id)) score += HERO_GUARD.cover;
        score += blocking(mine);
        if (ranged && targets.some((x) => dist2(cellsOf(x), mine) === 1)) score -= AI_TUNING.rangedCrowded;
        offer({ moveTo: cell === u.pos ? null : cell, target: t, second, useAbility, score });
        if (score > best.score) best = { moveTo: cell === u.pos ? null : cell, target: t, second, useAbility, score };
      }
    }
    // Szalony Skok and Skok po Turniach are kept for a blow: a cell only the leap reaches counts when something can be hit from it, never as a mere position.
    if (leapOnly.has(cell)) continue;
    // Positional value when not attacking from this cell.
    const nearest = nearness(field, enemies, mine);
    let pos = ranged ? -Math.abs(nearest - AI_TUNING.rangedDistance) * AI_TUNING.rangedDistanceWeight
      : foeShooters.length ? -nearness(field, foeShooters, mine) * AI_TUNING.offenceClosing
        : ownShooters.length ? guard(mine, nearest)
          : -nearest * AI_TUNING.meleeClosing;
    const bold = stance === 'offence' ? AI_TUNING.offenceRisk : 1;
    pos -= risk * (ranged ? AI_TUNING.moveRiskRanged : AI_TUNING.moveRiskMelee) * bold;
    if (tac) pos -= firstStrike(mine) * bold + tradeLoss(mine);
    pos += blocking(mine) - lethal(mine);
    // The Swarm keeps together and on its mycelium; nobody stops on the mycelium of an enemy Swarm that poisons.
    pos += groundValue(mine);
    if (swarm) pos += Math.min(2, mates()) * 0.4;
    pos -= pollenAt();
    if (tides) pos += Math.min(2, mates()) * 0.4;
    if (u.defId === 'sirenSinger' && nearest <= 2) pos -= 1.5;
    // The Iron Clans wait in formation: they step to a cell next to their allies, and not far from where they stand.
    if (UNITS[u.defId].side === 'clans') pos += Math.min(2, mates()) * 0.5 - steps * 0.2;
    // The Court of Everfrost keeps its distance: a shooter or a witch stays out of reach.
    if (UNITS[u.defId].side === 'frost' && ranged) pos -= risk * 0.5;
    // Siege: the moat hurts and ends the turn, so a unit stops there only when it is the way in.
    if (b.siege && cell !== u.pos && mine.some((k) => b.siege!.moat.includes(k))) pos -= 2;
    // Siege: the defenders hold the wall line while it stands (they go out only to strike), so the towers and the gate work for them.
    if (b.siege?.walls.length && u.side === b.defender && mine.some((k) => wideCellOf(k).col <= SIEGE.wallColumn)) pos -= 4;
    if (pos > best.score) best = { moveTo: cell === u.pos ? null : cell, target: null, second: null, useAbility: false, score: pos };
  }
  if (best.target && byTarget.size > 1 && slips(state, `target:${u.id}`)) {
    const others = [...byTarget.values()].filter((p) => p.target!.id !== best.target!.id).sort((x, y) => y.score - x.score || (x.target!.id < y.target!.id ? -1 : 1));
    const worse = others[slipPick(state, `target:${u.id}`, others.length)];
    if (worse) return worse;
  }
  return best;
}

function abilityChoices(state: GameState, u: BattleUnit): boolean[] {
  const ab = abilityOf(u);
  if (u.abilityUsed || !abilityActive(state) || !ATTACK_ABILITIES.includes(ab) || ab === 'daggerThrow') return [false];
  return [true, false];
}

function scoreHit(t: BattleUnit, dmg: number): number {
  const isLeader = UNITS[t.defId].kind !== 'support';
  if (dmg >= t.hp) return AI_TUNING.killScore + (isLeader ? AI_TUNING.killLeader : 0) + UNITS[t.defId].attack;
  // The weights were tuned on the board game's numbers: with larger numbers the damage and the wounds are counted back in those.
  const k = t.scale ?? 1;
  const hk = t.hpScale ?? k;
  return (dmg / k) * (isLeader ? AI_TUNING.leaderDamage : 1) + ((t.maxHp - t.hp) / hk) * AI_TUNING.woundWeight;
}

/** Whether `extra` Szybkość lets a melee unit reach an enemy it cannot reach as it is. */
function hasteOpensBlow(state: GameState, u: BattleUnit, extra: number): boolean {
  if (!u.pos || UNITS[u.defId].attackType !== 'melee') return false;
  const reaches = () => [u.pos!, ...reachableCells(state, u).keys()].some((k) => attackTargets(state, u, k).length > 0);
  if (reaches()) return false;
  const slow = u.status.slowNext;
  u.status.slowNext = slow - extra;
  const after = reaches();
  u.status.slowNext = slow;
  return after;
}

/** Whether a unit can deal a blow in an activation of its own from where it stands now. */
function canStrike(state: GameState, u: BattleUnit): boolean {
  if (!u.pos) return false;
  const cells = UNITS[u.defId].attackType === 'ranged' ? [u.pos] : [u.pos, ...reachableCells(state, u).keys()];
  return cells.some((k) => attackTargets(state, u, k).length > 0);
}

/** The Attack of the own units that can strike less that of the enemies that can. */
function strikeBalance(state: GameState, side: BattleUnit['side']): number {
  return livingUnits(state.battle!).reduce((n, x) => n + (canStrike(state, x) ? (x.side === side ? 1 : -1) * unitAttackBase(x) : 0), 0);
}

/** An obstacle ability tried on a copy: how it shifts the balance of blows to the own side, and whether every own unit that could strike still can. */
function obstacleTrial(state: GameState, u: BattleUnit, cell?: HexKey): { shift: number; keeps: boolean } {
  const trial = copyState(state);
  battleAbility(trial, undefined, cell);
  return {
    shift: strikeBalance(trial, u.side) - strikeBalance(state, u.side),
    keeps: livingUnits(state.battle!, u.side).every((x) => !canStrike(state, x) || canStrike(trial, trial.battle!.units[x.id])),
  };
}

function freeAbility(state: GameState, u: BattleUnit): Action | null {
  if (u.abilityUsed || !abilityActive(state)) return null;
  const b = state.battle!;
  const ab = abilityOf(u);
  // In a duel the dragon is alone, and its own +3 is worth it all the same.
  if (ab === 'sunburst' && (livingUnits(b, u.side).length >= 2 || b.duel)) return { type: 'battleAbility' };
  if (ab === 'giftOfLife') {
    const hurt = livingUnits(b, u.side)
      .filter((x) => x.maxHp - x.hp >= 3 * hpScaleOf(state))
      .sort((x, y) => (UNITS[y.defId].kind === 'support' ? 0 : 1) - (UNITS[x.defId].kind === 'support' ? 0 : 1))[0];
    if (hurt) return { type: 'battleAbility', targetId: hurt.id };
  }
  // Dzikie Stado: the horn and the drum when the herd is together, the roar at the strongest shooter, the tremor when it shakes something loose.
  // A haste is kept until it opens a blow: without one it only carries a fighter into the enemy's reach first.
  if (ab === 'wanderHorn' && livingUnits(b, u.side).some((x) => x.id !== u.id && hasteOpensBlow(state, x, ABILITY.hornHaste))) return { type: 'battleAbility' };
  if (ab === 'rhythm') {
    const ally = livingUnits(b, u.side)
      .filter((x) => x.id !== u.id && hasteOpensBlow(state, x, ABILITY.rhythmHaste))
      .sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (ally) return { type: 'battleAbility', targetId: ally.id };
  }
  if (ab === 'roar') {
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.roarRange)
      .sort((x, y) => Number(UNITS[y.defId].attackType === 'ranged') - Number(UNITS[x.defId].attackType === 'ranged') || unitAttackBase(y) - unitAttackBase(x))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'tremor' && enemiesOf(b, u).some((e) => canBeMoved(state, e) && unitDistance(e, u) <= ABILITY.tremorRadius)) return { type: 'battleAbility' };
  // Królestwo Umarłych: raise whoever has fallen at once, wail and toll when an enemy is in reach, the Wij stares at the strongest enemy that can be held.
  if (ab === 'barrowCall' || ab === 'breathAgain') {
    const rising = fallenSupports(state, u.side, ab === 'breathAgain' ? ABILITY.breathAgainTier : 6)[0];
    if (rising && u.pos && nearestFreeCell(state, rising, u.pos)) return { type: 'battleAbility' };
  }
  if (ab === 'wail' && enemiesOf(b, u).some((e) => unitDistance(e, u) <= ABILITY.wailRadius && !resistsStatus(state, e, false))) return { type: 'battleAbility' };
  if (ab === 'toll' && enemiesOf(b, u).filter((e) => unitDistance(e, u) === 1 && !resistsStatus(state, e, true)).length >= 1) return { type: 'battleAbility' };
  if (ab === 'viyGaze') {
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.gazeRange && !resistsStatus(state, e, true))
      .sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  // Żelazny Klan: the oath and the hardening when the line is in contact, the stone rune on the sturdiest ally at the front, the Skarbnik's light on a shooter, the wall in front of the Colossus.
  const foesNear = (r: number) => enemiesOf(b, u).some((e) => unitDistance(e, u) <= r);
  // The armour lasts to the end of the round: it is sworn when an enemy still to act may strike one of the allies beside the Tan.
  if (ab === 'shieldOath') {
    const guarded = livingUnits(b, u.side).filter((x) => x.id !== u.id && unitDistance(x, u) === 1);
    const mayBeHit = (e: BattleUnit, x: BattleUnit) => UNITS[e.defId].attackType === 'ranged' || unitDistance(e, x) <= unitSpeed(e) + 1;
    if (enemiesOf(b, u).some((e) => b.order.indexOf(e.id) > b.index && guarded.some((x) => mayBeHit(e, x)))) return { type: 'battleAbility' };
  }
  if (ab === 'stoneRune' && foesNear(5)) {
    const ally = livingUnits(b, u.side).filter((x) => x.id !== u.id && !x.status.unmovable).sort((x, y) => y.maxHp - x.maxHp || (x.id < y.id ? -1 : 1))[0];
    if (ally) return { type: 'battleAbility', targetId: ally.id };
  }
  if (ab === 'temper' && foesNear(4)) {
    const ally = livingUnits(b, u.side).filter((x) => x.id !== u.id && unitDistance(x, u) === 1).sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (ally) return { type: 'battleAbility', targetId: ally.id };
  }
  if (ab === 'misleadLight') {
    const t = enemiesOf(b, u)
      // Only to free a shooter of its own side: pushing anybody else off mostly gives them a run-up.
      .filter((e) => unitDistance(e, u) <= ABILITY.misleadRange && canBeMoved(state, e) && livingUnits(b, u.side).some((x) => UNITS[x.defId].attackType === 'ranged' && unitDistance(x, e) === 1))
      .sort((x, y) => Number(UNITS[y.defId].attackType === 'ranged') - Number(UNITS[x.defId].attackType === 'ranged') || unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'fortify' && foesNear(4) && fortifyCells(state, u)) return { type: 'battleAbility' };
  // Dwór Wiecznego Szronu: the wall goes up when it takes blows away from the enemy and none from its own side, the bell freezes the one that has the most frost, the Strzyga carries off a shooter, the long night when two enemies are near.
  if (ab === 'iceWall' && foesNear(5) && iceWallCells(state, u)) {
    const trial = obstacleTrial(state, u);
    if (trial.shift > 0 && trial.keeps) return { type: 'battleAbility' };
  }
  if (ab === 'bellOfGlass') {
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.bellRange && (e.status.frost ?? 0) >= 1 && !e.status.stunned)
      .sort((x, y) => (y.status.frost ?? 0) - (x.status.frost ?? 0) || unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'beardChill') {
    // The enemy closest to freezing first, then the one that hits hardest.
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.beardRange)
      .sort((x, y) => (y.status.frost ?? 0) - (x.status.frost ?? 0) || unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'longNight' && enemiesOf(b, u).filter((e) => unitDistance(e, u) <= 5).length >= 2) return { type: 'battleAbility' };
  // Wolna Kompania: one more trap while the enemy is still coming, the dugin when the line is in contact, the Kruk marks the enemy that is easiest to finish (so the others focus it),
  // the dam where it keeps enemy blows off its shooters, the charge when a trap of its own would hurt more of them than of us.
  if (ab === 'ploy' && foesNear(8) && autoTrapCells(state, u.side, 1).length) return { type: 'battleAbility' };
  if (ab === 'dugIn' && foesNear(3)) return { type: 'battleAbility' };
  if (ab === 'ravenEye' && livingUnits(b, u.side).length >= 2) {
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.ravenRange)
      .sort((x, y) => x.hp - y.hp || unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'dam' && foesNear(6) && damCell(state, u) && livingUnits(b, u.side).some((x) => x.id !== u.id && UNITS[x.defId].attackType === 'ranged')) {
    const taken = new Set([...b.obstacles, ...livingUnits(b).flatMap(cellsOf)]);
    const arena = new Set(layoutCells(b));
    const best = neighborKeys(u.pos!)
      .filter((k) => arena.has(k) && !taken.has(k))
      .map((cell) => ({ cell, shift: obstacleTrial(state, u, cell).shift }))
      .sort((x, y) => y.shift - x.shift || (x.cell < y.cell ? -1 : 1))[0];
    if (best && best.shift > 0) return { type: 'battleAbility', cell: best.cell };
  }
  if (ab === 'blast') {
    const at = bestBlastTrap(state, u);
    if (at && blastValue(state, u, at) >= 4 * scaleOf(state)) return { type: 'battleAbility', cell: at };
  }
  // Pustynne Cesarstwo: the Wezyr takes a wounded ally out of the fight or puts a fighter next to an enemy shooter, the Sfinks puzzles the enemy that hits hardest,
  // Bastia lies down when the enemy comes, the Dancer copies the most valuable unit, the Rok carries a fighter that has a long way to go.
  if (ab === 'sandPortal') {
    const enemies = enemiesOf(b, u);
    const shooters = enemies.filter((e) => UNITS[e.defId].attackType === 'ranged');
    // Only a fighter that cannot strike by itself and still has its activation ahead, and never into more than one enemy.
    const allies = sandsAllyTargets(state, u)
      .filter((a) => UNITS[a.defId].attackType === 'melee' && b.order.indexOf(a.id) > b.index && !canStrike(state, a))
      .sort((p, q) => unitAttackBase(q) - unitAttackBase(p) || (p.id < q.id ? -1 : 1));
    for (const x of allies) {
      const cell = portalCells(state, u, x)
        .filter((k) => enemies.filter((e) => cellsOf(e).some((c) => dist(c, k) === 1)).length === 1 && shooters.some((e) => cellsOf(e).some((c) => dist(c, k) === 1)))
        .sort()[0];
      if (cell) return { type: 'battleAbility', targetId: x.id, cell };
    }
  }
  if (ab === 'riddle') {
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.riddleRange && !e.status.riddled)
      .sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t && foesNear(4)) return { type: 'battleAbility', targetId: t.id };
  }
  // Bastia lies down only when she has nobody to strike and a fighter may come up to her.
  if (ab === 'napWatch' && !b.activation!.moved && foesNear(6) && !canStrike(state, u) && enemiesOf(b, u).some((e) => UNITS[e.defId].attackType === 'melee' && unitDistance(e, u) <= unitSpeed(e) + 1)) return { type: 'battleAbility' };
  if (ab === 'mirageMake' && foesNear(9)) {
    const t = sandsAllyTargets(state, u).sort((x, y) => y.maxHp + unitAttackBase(y) * 2 - (x.maxHp + unitAttackBase(x) * 2) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'rocLift' && !b.activation!.moved && !enemiesOf(b, u).some((e) => unitDistance(e, u) <= 1)) {
    const t = sandsAllyTargets(state, u).filter((x) => UNITS[x.defId].attackType === 'melee' && !enemiesOf(b, x).some((e) => unitDistance(e, x) <= 2)).sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  // Rój Puszczy: the Matka spreads the mycelium under her own units while the enemy comes, the Cykada sings when two enemies (or a leader) are within its radius.
  if (ab === 'spreadSpores' && foesNear(9)) {
    const cell = bestSporeCell(state, u);
    const own = livingUnits(b, u.side).flatMap(cellsOf);
    if (cell && sporeArea(state, u, cell).some((c) => own.includes(c) && !myceliumAt(b, u.side, c))) return { type: 'battleAbility', cell };
  }
  if (ab === 'greatChorus') {
    const deaf = enemiesOf(b, u).filter((e) => e.pos && unitDistance(e, u) <= ABILITY.chorusRadius && !e.status.stunned);
    if (deaf.length >= 2 || deaf.some((e) => UNITS[e.defId].kind !== 'support')) return { type: 'battleAbility' };
  }
  // Bractwo Przypływu: the wall and the wings when the enemy presses in, the song and the coil pull in the enemy's shooters (the strongest one otherwise), the Sefiran sheds
  // its skin when it carries a bad state or is badly hurt, the turtle hides when it would fall, the pearl goes to the ally at the front, the Wiedźma throws an enemy
  // shooter into the line and a fighter of her own behind theirs, the Lewiatan pulls when two enemies would come.
  const movable = (e: BattleUnit) => canBeMoved(state, e) && !e.status.veiled;
  const adjacentFoes = enemiesOf(b, u).filter((e) => e.pos && unitDistance(e, u) === 1);
  // A push without a collision helps when it frees a shooter of its own side; the Król also shields two or more allies beside him from fighters.
  if (ab === 'waterWall' || ab === 'wingBeat') {
    const frees = adjacentFoes.some((e) => movable(e) && livingUnits(b, u.side).some((x) => UNITS[x.defId].attackType === 'ranged' && unitDistance(x, e) === 1));
    const shields = ab === 'waterWall' && adjacentFoes.length > 0 && adjacentFoes.every((e) => UNITS[e.defId].attackType === 'melee') && livingUnits(b, u.side).filter((x) => x.id !== u.id && unitDistance(x, u) === 1).length >= 2;
    if (frees || shields) return { type: 'battleAbility' };
  }
  if (ab === 'sirenSong' || ab === 'deepCoil') {
    const range = ab === 'sirenSong' ? ABILITY.songRange : ABILITY.deepCoilRange;
    const t = enemiesOf(b, u)
      .filter((e) => e.pos && movable(e) && unitDistance(e, u) <= range && unitDistance(e, u) >= 2)
      .sort((x, y) => Number(UNITS[y.defId].attackType === 'ranged') - Number(UNITS[x.defId].attackType === 'ranged') || unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (t && (ab === 'deepCoil' || UNITS[t.defId].attackType === 'ranged' || foesNear(3))) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'molt' && (u.status.poisoned || u.status.rootedNext || u.status.stunned || (u.status.frost ?? 0) >= 1 || u.status.slowNext > 0 || u.hp * 2 <= u.maxHp)) return { type: 'battleAbility' };
  if (ab === 'shellUp' && adjacentFoes.length && (u.hp * 2 <= u.maxHp || adjacentFoes.length >= 2)) return { type: 'battleAbility' };
  if (ab === 'pearlShield' && foesNear(6)) {
    const t = livingUnits(b, u.side)
      .filter((x) => x.pos && !x.status.pearl && enemiesOf(b, x).some((e) => unitDistance(e, x) <= 2))
      .sort((x, y) => Number(UNITS[y.defId].kind !== 'support') - Number(UNITS[x.defId].kind !== 'support') || y.maxHp - x.maxHp || (x.id < y.id ? -1 : 1))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  if (ab === 'ebbTide') {
    const pool = ebbTargets(state, u);
    const shooter = pool.filter((x) => x.side !== u.side && UNITS[x.defId].attackType === 'ranged').sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    const fighter = pool.filter((x) => x.side === u.side && x.id !== u.id && UNITS[x.defId].attackType === 'melee').sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
    if (shooter && fighter && unitDistance(shooter, fighter) >= 3) return { type: 'battleAbility', targetId: fighter.id, cell: shooter.pos! };
  }
  if (ab === 'deepWhirl' && enemiesOf(b, u).filter((e) => e.pos && movable(e) && unitDistance(e, u) <= ABILITY.deepWhirlRadius && unitDistance(e, u) >= 2).length >= 2) return { type: 'battleAbility' };
  if (ab === 'web') {
    const t = enemiesOf(b, u)
      .filter((e) => unitDistance(e, u) <= ABILITY.webRange)
      .sort((x, y) => unitAttackBase(y) - unitAttackBase(x))[0];
    if (t) return { type: 'battleAbility', targetId: t.id };
  }
  return null;
}

function itemToUse(state: GameState, u: BattleUnit): Action | null {
  const faction = u.side as TeamId;
  if (!canUseBattleItem(state, faction)) return null;
  const b = state.battle!;
  const inv = state.factions[faction].inventory.map((id) => state.items[id]);
  const own = livingUnits(b, faction);
  const enemies = enemiesOf(b, u);
  for (const item of inv) {
    switch (item.kind) {
      case 'resurrection': {
        const deadLeader = Object.values(b.units).find((x) => x.side === faction && !x.alive && !x.swappedOut && !x.status.risen && UNITS[x.defId].kind === 'hero' && !state.heroes[x.defId]?.revived);
        if (deadLeader) return { type: 'battleItem', itemId: item.id, targetId: deadLeader.id };
        // In the arena the elixir is worth nothing after the battle: a fallen support comes back too.
        const deadSupport = state.setup.mode === 'arena' && Object.values(b.units).find((x) => x.side === faction && !x.alive && !x.swappedOut && !x.status.risen && !state.heroes[x.defId]?.revived);
        if (deadSupport) return { type: 'battleItem', itemId: item.id, targetId: deadSupport.id };
        break;
      }
      case 'heal': {
        // The side's hero first, and sooner (HERO_GUARD.healShare); then any unit down to half.
        const hero = followsRulebook(state, u) ? undefined : sideLeader(b, faction);
        const t = (hero && hero.maxHp - hero.hp >= AI_TUNING.healMissing * hpScaleOf(state) && hero.hp <= hero.maxHp * HERO_GUARD.healShare ? hero : undefined)
          ?? own.find((x) => x.maxHp - x.hp >= AI_TUNING.healMissing * hpScaleOf(state) && x.hp <= x.maxHp / 2);
        if (t) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'seed':
        // Worth it when at least two units can take the whole gift.
        if (own.filter((x) => x.maxHp - x.hp >= ITEM_EFFECT.seedHeal * hpScaleOf(state)).length >= 2) return { type: 'battleItem', itemId: item.id };
        break;
      case 'damage_scroll': {
        const t = enemies.find((e) => e.hp <= ITEM_EFFECT.scrollDamage * scaleOf(state));
        if (t) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'lightning': {
        const ts = enemies.filter((e) => e.hp <= ITEM_EFFECT.lightningDamage * scaleOf(state));
        if (ts.length || enemies.length >= 2) return { type: 'battleItem', itemId: item.id, targetIds: (ts.length ? ts : enemies).slice(0, ITEM_EFFECT.lightningTargets).map((e) => e.id) };
        break;
      }
      case 'sword':
      case 'vitality':
      case 'stone':
        if (UNITS[u.defId].kind === 'hero' && b.round === 1) return { type: 'battleItem', itemId: item.id, targetId: u.id };
        break;
      case 'shield':
        if (UNITS[u.defId].kind === 'hero' && u.hp <= AI_TUNING.shieldHp * hpScaleOf(state)) return { type: 'battleItem', itemId: item.id, targetId: u.id };
        break;
      case 'boots':
        // Not the coop automaton: it keeps to the rulebook's list of treasures it uses.
        if (!followsRulebook(state, u) && UNITS[u.defId].kind === 'hero' && b.round === 1) return { type: 'battleItem', itemId: item.id, targetId: u.id };
        break;
      case 'phoenix_feather': {
        // For the leader, once the enemy could soon bring it down.
        const t = sideLeader(b, faction) ?? u;
        if (t.alive && !t.gear?.lastStand && t.hp * 2 <= t.maxHp) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'renewal_rune':
      case 'thorn_rune': {
        // The sooner the better, for the unit that lives the longest in the thick of it.
        const t = sideLeader(b, faction) ?? u;
        if (t.alive && b.round <= 2) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'fury':
        // A leader about to strike, with Życie to spare for the harder blows.
        if (UNITS[u.defId].kind === 'hero' && u.hp * 2 > u.maxHp && planActivation(state, u).target) return { type: 'battleItem', itemId: item.id, targetId: u.id };
        break;
      case 'weak_scroll': {
        const t = [...enemies].sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
        if (t && b.round <= 2 && unitAttackBase(t) > ITEM_EFFECT.weakness * scaleOf(state)) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'fire_flask': {
        const dmg = ITEM_EFFECT.fireDamage * scaleOf(state);
        const beside = (e: BattleUnit) => enemies.filter((x) => x.id !== e.id && unitDistance(x, e) === 1).length;
        const t = enemies.find((e) => e.hp <= dmg) ?? [...enemies].sort((x, y) => beside(y) - beside(x) || (x.id < y.id ? -1 : 1))[0];
        if (t && (t.hp <= dmg || beside(t) >= 1)) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'hunter_net':
      case 'frost_vial': {
        // A fighter on its way that nobody stops yet: it loses its next approach.
        const t = enemies
          .filter((e) => UNITS[e.defId].attackType === 'melee' && !resistsStatus(state, e, true) && !e.status.rootedNext && own.every((x) => unitDistance(x, e) > 1) && own.some((x) => unitDistance(x, e) <= unitSpeed(e) + 1))
          .sort((x, y) => unitAttackBase(y) - unitAttackBase(x) || (x.id < y.id ? -1 : 1))[0];
        if (t) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'dew': {
        const ill = (x: BattleUnit) => Number(Boolean(x.status.stunned)) * 3 + Number(Boolean(x.status.poisoned)) * 2 + Number(Boolean(x.status.burning)) * 2 + Number(x.status.rootedNext) + Number(x.status.cursedNext > 0);
        const t = own.find((x) => ill(x) >= 2 || (x.hp * 2 <= x.maxHp && x.maxHp - x.hp >= ITEM_EFFECT.dewHeal * hpScaleOf(state)));
        if (t) return { type: 'battleItem', itemId: item.id, targetId: t.id };
        break;
      }
      case 'unity_bell':
        // When at least three of the side can strike soon.
        if (own.filter((x) => enemies.some((e) => unitDistance(x, e) <= unitSpeed(x) + 1)).length >= Math.min(3, own.length)) return { type: 'battleItem', itemId: item.id };
        break;
      case 'courage_horn': {
        // The next attack of the hero hits harder: blow it when the hero is about to strike this activation.
        if (followsRulebook(state, u) || UNITS[u.defId].kind !== 'hero' || !planActivation(state, u).target) break;
        const next = own.find((x) => x.id !== u.id && unitDistance(u, x) === 1);
        return { type: 'battleItem', itemId: item.id, targetIds: next ? [u.id, next.id] : [u.id] };
      }
      case 'hourglass': {
        // A hero that cannot strike this activation gets a second move to close in.
        if (followsRulebook(state, u) || UNITS[u.defId].kind !== 'hero' || b.activation!.moved || b.round > 2) break;
        const plan = planActivation(state, u);
        if (!plan.target && plan.moveTo) return { type: 'battleItem', itemId: item.id, targetId: u.id };
        break;
      }
      case 'horn': {
        // A living supporter that can strike now acts once more.
        if (followsRulebook(state, u)) break;
        const striker = own
          .filter((x) => UNITS[x.defId].kind === 'support' && attackTargets(state, x).length > 0)
          .sort((x, y) => unitAttackBase(y) - unitAttackBase(x))[0];
        if (striker) return { type: 'battleItem', itemId: item.id, targetId: striker.id, hornMode: 'extra' };
        break;
      }
      case 'teleport': {
        // Not the coop automaton, which keeps to the rulebook's list of treasures.
        if (followsRulebook(state, u)) break;
        const cell = scrollJump(state, u, own, enemies);
        if (cell) return { type: 'battleItem', itemId: item.id, targetId: u.id, to: cell };
        break;
      }
      default:
        break;
    }
  }
  return null;
}

/**
 * Zwój Teleportacji for the acting unit: jump next to an ally that a stronger enemy (or two enemies) is pressing, or, with nobody
 * to strike this turn, next to the ally nearest the enemy so the unit closes in at once. Null when the jump is not worth the scroll.
 */
function scrollJump(state: GameState, u: BattleUnit, own: BattleUnit[], enemies: BattleUnit[]): HexKey | null {
  if (!enemies.length || u.status.battleSpeedBonus < 0) return null;
  const cells = scrollCells(state, u);
  if (!cells.length) return null;
  const here = Math.min(...enemies.map((e) => unitDistance(e, u)));
  // The unit already fights (or will after its own move): the scroll stays in the bag.
  if (here <= unitSpeed(u) + 1) return null;
  const at = (k: HexKey) => footprintAt(state, u, k);
  const toEnemy = (k: HexKey, e: BattleUnit) => dist2(at(k), cellsOf(e));
  // Rescue: an ally pressed by enemies that together hit harder than it can bear, or by one that outguns it.
  const pressed = own
    .filter((a) => a.id !== u.id)
    .map((a) => {
      const near = enemies.filter((e) => unitDistance(e, a) <= 1);
      const blow = near.reduce((sum, e) => sum + unitAttackBase(e), 0);
      return { a, near, hurt: near.length >= 2 || (near.length === 1 && unitAttackBase(near[0]) > unitAttackBase(a)) || blow >= a.hp };
    })
    .filter((x) => x.hurt && x.near.length)
    .sort((x, y) => x.a.hp - y.a.hp)[0];
  if (pressed) {
    const foe = pressed.near.slice().sort((x, y) => x.hp - y.hp)[0];
    const next = cells.filter((k) => toEnemy(k, foe) === 1).sort((x, y) => (x < y ? -1 : 1))[0];
    if (next && attackReachFrom(state, u, next)) return next;
  }
  // Closing in: nobody can be struck this turn, and the jump takes the unit at least three steps nearer the enemy.
  if (planActivation(state, u).target) return null;
  let bestCell: HexKey | null = null;
  let bestGap = here;
  for (const k of cells) {
    const gap = Math.min(...enemies.map((e) => toEnemy(k, e)));
    if (gap < bestGap || (gap === bestGap && bestCell !== null && k < bestCell)) {
      bestGap = gap;
      bestCell = k;
    }
  }
  return bestCell && here - bestGap >= 3 ? bestCell : null;
}

/** Whether a unit put on `cell` could strike an enemy from there without moving (the rescuer must be able to help at once). */
function attackReachFrom(state: GameState, u: BattleUnit, cell: HexKey): boolean {
  const b = state.battle!;
  return enemiesOf(b, u).some((e) => dist2(footprintAt(state, u, cell), cellsOf(e)) === 1) || UNITS[u.defId].attackType === 'ranged';
}

/** Bots keep heroes central, put shooters on the rows farthest from the enemy's strongest unit. */
function chooseDeployment(state: GameState, faction: TeamId): Action {
  const b = state.battle!;
  const own = Object.values(b.units).filter((u) => u.side === faction);
  const cells = deployCells(b, faction).sort((x, y) => middleDistance(b, x) - middleDistance(b, y));
  const order = own.slice().sort((x, y) => rank(x) - rank(y));
  const positions: Record<string, HexKey> = {};
  const tactical = !BATTLE_TACTICS.oldSides.has(faction) && BATTLE_TACTICS.parts.has('stance') ? tacticalDeployment(state, faction, own, cells) : null;
  if (tactical) Object.assign(positions, tactical);
  else {
    // Melee first takes central cells, shooters the outer ones. A large unit's head reaches into the next column (more than one column when the
    // hero is a Taktyk), so the cell it will take is kept free for it.
    const taken = new Set<HexKey>();
    for (const u of order) {
      const k = cells.find((c) => !taken.has(c) && (!isLarge(state, u) || deployHeads(b, faction, c).some((h) => !taken.has(h))))!;
      taken.add(k);
      if (isLarge(state, u)) taken.add(deployHeads(b, faction, k).find((h) => !taken.has(h))!);
      positions[u.id] = k;
    }
  }
  // Zasadzka Spod Piasku: the Queen lies buried on her half, as near the enemy's shooters as she can.
  for (const u of own.filter((x) => buriesAtDeploy(state, x))) {
    const cell = ambushSpot(state, faction, u, new Set(own.filter((x) => x.id !== u.id && positions[x.id]).flatMap((x) => {
      const k = positions[x.id];
      return isLarge(state, x) ? [k, ...deployHeads(b, faction, k)] : [k];
    })));
    if (cell) positions[u.id] = cell;
  }
  return { type: 'deployUnits', faction, positions };
}

/**
 * Backlog 113: the start positions of a side that has a stance. Defence: the shooters on the cells farthest from the enemy (the middle rows first),
 * the sturdiest of the others right next to them, in front where they can. Offence: the melee units on the front cells, the shooters behind.
 * Null when the side has no stance (the usual positions then).
 */
function tacticalDeployment(state: GameState, faction: TeamId, own: BattleUnit[], cells: HexKey[]): Record<string, HexKey> | null {
  const b = state.battle!;
  const shooters = (units: BattleUnit[]) => units.filter((x) => UNITS[x.defId].attackType === 'ranged');
  const power = (units: BattleUnit[]) => shooters(units).reduce((n, x) => n + unitAttackBase(x) / (x.scale ?? 1), 0);
  const foes = Object.values(b.units).filter((x) => x.side !== faction && x.alive);
  const mine = power(own), theirs = power(foes);
  const stance: Stance = theirs > 0 && theirs > mine * AI_TUNING.stanceMargin ? 'offence' : mine > 0 && mine > theirs * AI_TUNING.stanceMargin ? 'defence' : 'even';
  if (stance === 'even') return null;
  const foeSide = faction === b.attacker ? b.defender : b.attacker;
  const foeCells = foeSide === 'neutral' ? foes.filter((x) => x.pos).flatMap(cellsOf) : deployCells(b, foeSide);
  if (!foeCells.length) return null;
  // How far a cell lies from the enemy: the larger, the farther back.
  const depth = (k: HexKey) => Math.min(...foeCells.map((f) => dist(f, k)));
  const taken = new Set<HexKey>();
  const positions: Record<string, HexKey> = {};
  const place = (u: BattleUnit, worse: (k: HexKey) => number) => {
    const free = cells.filter((c) => !taken.has(c) && (!isLarge(state, u) || deployHeads(b, faction, c).some((h) => !taken.has(h))));
    const k = free.sort((x, y) => worse(x) - worse(y) || middleDistance(b, x) - middleDistance(b, y) || (x < y ? -1 : 1))[0] ?? cells.find((c) => !taken.has(c));
    if (!k) return;
    taken.add(k);
    if (isLarge(state, u)) {
      const head = deployHeads(b, faction, k).find((h) => !taken.has(h));
      if (head) taken.add(head);
    }
    positions[u.id] = k;
  };
  const back = shooters(own).sort((x, y) => rank(x) - rank(y) || (x.id < y.id ? -1 : 1));
  const rest = own.filter((x) => !back.includes(x));
  if (stance === 'defence') {
    for (const u of back) place(u, (k) => -depth(k));
    const guards = rest.sort((x, y) => y.maxHp / (y.hpScale ?? 1) - x.maxHp / (x.hpScale ?? 1) || rank(x) - rank(y) || (x.id < y.id ? -1 : 1));
    const nearShooter = (k: HexKey) => Math.min(99, ...back.map((x) => (positions[x.id] ? dist(positions[x.id], k) : 99)));
    for (const u of guards) place(u, (k) => nearShooter(k) * 10 + depth(k));
  } else {
    for (const u of rest.sort((x, y) => rank(x) - rank(y) || (x.id < y.id ? -1 : 1))) place(u, depth);
    for (const u of back) place(u, (k) => -depth(k));
  }
  return positions;
}

/** Where the buried Queen waits: the free cell of her half nearest the enemy's shooters (their hero when they have none), not right next to an enemy. */
function ambushSpot(state: GameState, faction: TeamId, u: BattleUnit, taken: Set<HexKey>): HexKey | null {
  const b = state.battle!;
  const foes = Object.values(b.units).filter((x) => x.side !== faction && x.alive && x.pos);
  const marks = foes.filter((x) => UNITS[x.defId].attackType === 'ranged');
  const aim = (marks.length ? marks : foes.filter((x) => UNITS[x.defId].kind !== 'support')).flatMap(cellsOf);
  if (!aim.length) return null;
  const busy = new Set([...taken, ...Object.values(b.units).filter((x) => x.id !== u.id && x.side !== faction && x.alive).flatMap(cellsOf)]);
  const quiet = (k: HexKey) => !busy.has(k) && !foes.some((x) => cellsOf(x).some((c) => dist(c, k) <= 1));
  // The Queen lies on two hexes: the cell is her tail's, and her head needs a free one before it.
  const cells = ambushCells(b, faction).filter((k) => quiet(k) && (!isLarge(state, u) || deployHeads(b, faction, k, true).some(quiet)));
  const near = (k: HexKey) => Math.min(...aim.map((c) => dist(c, k)));
  return cells.sort((x, y) => near(x) - near(y) || (x < y ? -1 : 1))[0] ?? null;
}

/**
 * Iskra of the Desert Empire: when both sides stand, the bot moves at most two units: the Queen nearer to the enemy's shooters it now sees, then the wounded
 * and the shooters to the start cells farthest from the enemy's melee units.
 */
function chooseRearrange(state: GameState, faction: TeamId): Action {
  const b = state.battle!;
  const own = Object.values(b.units).filter((u) => u.side === faction && u.pos);
  const positions: Record<string, HexKey> = Object.fromEntries(own.map((u) => [u.id, deployCellOf(u)!]));
  const moves: string[] = [];
  const takenBy = () => new Set(Object.values(b.units).filter((x) => x.side !== faction && x.alive).flatMap(cellsOf).concat(own.flatMap((x) => (moves.includes(x.id) ? [positions[x.id]] : cellsOf(x)))));
  for (const q of own.filter((x) => buriesAtDeploy(state, x))) {
    const spot = ambushSpot(state, faction, q, new Set(own.filter((x) => x.id !== q.id).flatMap(cellsOf)));
    const aim = Object.values(b.units).filter((x) => x.side !== faction && x.alive && x.pos && UNITS[x.defId].attackType === 'ranged').flatMap(cellsOf);
    const near = (k: HexKey) => (aim.length ? Math.min(...aim.map((c) => dist(c, k))) : 0);
    if (spot && q.pos && near(spot) + 2 <= near(q.pos)) {
      positions[q.id] = spot;
      moves.push(q.id);
    }
  }
  const melee = Object.values(b.units).filter((x) => x.side !== faction && x.alive && x.pos && UNITS[x.defId].attackType === 'melee').flatMap(cellsOf);
  const safety = (k: HexKey) => (melee.length ? Math.min(...melee.map((c) => dist(c, k))) : 0);
  const keep = own
    .filter((x) => !isLarge(state, x) && !buriesAtDeploy(state, x) && (x.hp < x.maxHp || UNITS[x.defId].attackType === 'ranged'))
    .sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp || (x.id < y.id ? -1 : 1));
  for (const u of keep) {
    if (moves.length >= FACTION_MECHANICS_REARRANGE) break;
    const busy = takenBy();
    const cell = deployCells(b, faction).filter((k) => !busy.has(k)).sort((x, y) => safety(y) - safety(x) || (x < y ? -1 : 1))[0];
    if (cell && u.pos && safety(cell) >= safety(u.pos) + 2) {
      positions[u.id] = cell;
      moves.push(u.id);
    }
  }
  return { type: 'deployUnits', faction, positions };
}

/**
 * The Desert Empire's own moves before the plan: a unit in trouble swaps places with its mirage (Pałac Mirażu III) when the mirage stands safer, and the
 * Czerw comes up from the sand next to the enemy when it cannot reach anyone on foot.
 */
function sandsMove(state: GameState, u: BattleUnit): Action | null {
  const b = state.battle!;
  const act = b.activation!;
  if (mirageSwapReady(state, u) && u.hp * 2 <= u.maxHp) {
    const threats = threatsTo(state, u);
    const m = miragesOf(b, u.id).filter((x) => x.pos).sort((x, y) => danger(threats, cellsOf(x)) - danger(threats, cellsOf(y)) || (x.id < y.id ? -1 : 1))[0];
    if (m && danger(threats, cellsOf(m)) + 2 <= danger(threats, cellsOf(u))) return { type: 'battleMirageSwap', mirageId: m.id };
  }
  if (abilityOf(u) === 'wyrmBurrow' && !act.moved && !act.attacked && !attackTargets(state, u).length) {
    const walk = [...reachableCells(state, u)].some(([c]) => attackTargets(state, u, c).length > 0);
    if (walk) return null;
    const enemies = enemiesOf(b, u);
    const gap = (k: HexKey) => Math.min(99, ...enemies.map((e) => dist2(cellsOf(e), footprintAt(state, u, k))));
    const best = wyrmCells(state, u).sort((x, y) => gap(x) - gap(y) || (x < y ? -1 : 1))[0];
    if (best && gap(best) < Math.min(99, ...enemies.map((e) => unitDistance(e, u)))) return { type: 'battleTeleport', to: best };
  }
  return null;
}

/**
 * Bractwo Przypływu, the swap before an activation (Świątynia Pływów): a badly hurt unit next to the enemy goes back to the place of a fresh ally standing safer,
 * and a fresh melee unit takes the place of a wounded ally at the front. Never onto a cell next to a trap or a mycelium of the enemy that the side can see.
 */
function tidesMove(state: GameState, u: BattleUnit): Action | null {
  if (!u.pos || !tideSwapReady(state, u)) return null;
  const b = state.battle!;
  const share = (x: BattleUnit) => x.hp / x.maxHp;
  const hazard = (k: HexKey) => seenHazard(state, u.side, k);
  if (hazard(u.pos)) return null;
  const mates = tideTargets(state, u).filter((x) => !hazard(x.pos!));
  const foesNext = (x: BattleUnit) => enemiesOf(b, x).some((e) => unitDistance(e, x) === 1);
  if (share(u) <= 0.5 && foesNext(u)) {
    const threats = threatsTo(state, u);
    const back = mates.filter((x) => share(x) >= 0.7 && !foesNext(x)).sort((x, y) => danger(threats, cellsOf(x)) - danger(threats, cellsOf(y)) || (x.id < y.id ? -1 : 1))[0];
    if (back && danger(threats, cellsOf(back)) <= danger(threats, cellsOf(u))) return { type: 'battleTideSwap', targetId: back.id };
  }
  if (share(u) >= 0.7 && UNITS[u.defId].attackType === 'melee') {
    const hurt = mates.filter((x) => share(x) <= 0.5 && foesNext(x)).sort((x, y) => x.hp - y.hp || (x.id < y.id ? -1 : 1))[0];
    if (hurt) return { type: 'battleTideSwap', targetId: hurt.id };
  }
  const ranged = (x: BattleUnit) => UNITS[x.defId].attackType === 'ranged';
  // A shooter held in melee gives its place to a fresh fighter and shoots from the fighter's cell.
  if (ranged(u) && foesNext(u)) {
    const guard = mates.filter((x) => !ranged(x) && share(x) >= 0.5 && !foesNext(x)).sort((x, y) => y.hp - x.hp || (x.id < y.id ? -1 : 1))[0];
    if (guard) return { type: 'battleTideSwap', targetId: guard.id };
  }
  // A fighter still far from the enemy takes the place of a shooter standing nearer to it (the wave carries it forward, the shooter goes back).
  if (!ranged(u) && share(u) >= 0.5 && !foesNext(u)) {
    const near = (x: BattleUnit) => Math.min(99, ...enemiesOf(b, x).map((e) => unitDistance(e, x)));
    const front = mates.filter((x) => ranged(x) && near(x) + 2 <= near(u)).sort((x, y) => near(x) - near(y) || (x.id < y.id ? -1 : 1))[0];
    if (front) return { type: 'battleTideSwap', targetId: front.id };
  }
  return null;
}

/** Whether a cell is on or next to a trap or a mycelium of another side that `side` can see (the bot of the Tides does not swap onto such a cell). */
function seenHazard(state: GameState, side: TeamId | 'neutral' | string, k: HexKey): boolean {
  const near = (c: HexKey) => c === k || dist(c, k) === 1;
  return (state.battle!.ground ?? []).some((g) => g.owner !== side && near(g.cell) && (g.kind === 'claimed' || (g.kind === 'trap' && (!g.hidden || (g.seenBy ?? []).includes(side as TeamId)))));
}

function rank(u: BattleUnit): number {
  const d = UNITS[u.defId];
  // The Kingdom of the Dead: the cheap skeletons stand in front (they rise again), the heroes and the shooters (the Lisz, the Wróżka) behind.
  if (d.side === 'undead') return d.kind === 'hero' || d.attackType === 'ranged' ? 3 : d.movement === 'fly' ? 2 : supportTier(d.id) <= 1 ? 0 : 1;
  if (d.attackType === 'ranged') return 3;
  return d.kind === 'hero' ? 0 : d.movement === 'fly' ? 2 : 1;
}

// ------------------------------------------------------------------ rulebook units
// The coop automaton's units and the neutral guardians act by the rules printed in the
// rulebook, so players at the table move them the same way:
//  - abilities are used at the first opportunity;
//  - a hero or guardian attacks the enemy hero when it can, otherwise the support with the
//    least Życie; a support prefers the enemy supports (least Życie first), then the hero;
//  - a unit with nobody to attack walks towards the nearest enemy.

const isLeader = (u: BattleUnit) => UNITS[u.defId].kind !== 'support';

/** Rulebook choice among the enemies `u` can hit: the one with the least Życie; on a tie the hero, then the stable id order. */
function rulebookTarget(targets: BattleUnit[]): BattleUnit | null {
  return targets.slice().sort((a, b) => a.hp - b.hp || Number(isLeader(b)) - Number(isLeader(a)) || (a.id < b.id ? -1 : 1))[0] ?? null;
}

export function followsRulebook(state: GameState, u: BattleUnit): boolean {
  return u.side === 'neutral' || (state.setup.mode === 'coop' && u.side === 'horde');
}

function rulebookAction(state: GameState, u: BattleUnit): Action {
  const b = state.battle!;
  const act = b.activation!;
  const canAttack = !act.attacked && !act.moveOnly;
  const attackFrom = (cell: HexKey | null) => (canAttack && (cell === u.pos || canAttackAfterMove(state, u)) ? attackTargets(state, u, cell) : []);
  const here = attackFrom(u.pos);
  const strike = (t: BattleUnit): Action => {
    const ab = abilityOf(u);
    // Rzut Sztyletem is a throw before the move, never a part of a blow at a neighbour.
    let useAbility = !u.abilityUsed && abilityActive(state) && ATTACK_ABILITIES.includes(ab) && ab !== 'daggerThrow' && (ab !== 'ramBlow' || ramCharged(state, u));
    let second: BattleUnit | null = null;
    if (useAbility && isBreath(ab)) {
      second = breathSecondTarget(state, u, t);
      // Not breathing (no second target, or an ally would burn): the second target goes too, the engine refuses it for a plain attack.
      if (!second || second.side === u.side) {
        useAbility = false;
        second = null;
      }
    }
    if (canHitTwo(state, u)) second = rulebookTarget(here.filter((x) => x.id !== t.id && dist2(cellsOf(x), cellsOf(u)) === 1));
    return { type: 'battleAttack', targetId: t.id, useAbility, secondTargetId: second?.id };
  };
  const tp = rulebookTeleport(state, u, here);
  if (tp) return tp;
  const now = rulebookTarget(here);
  if (now) return strike(now);
  if (act.moved || act.attacked) return { type: 'endActivation' };
  // Move: to a cell from which the chosen enemy can be hit (fewest steps), else towards the nearest enemy.
  const cells = [...reachableCells(state, u)].sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : 1));
  const from = new Map(cells.map(([cell]) => [cell, attackFrom(cell)]));
  const reachable = [...from.values()].flat();
  const goal = rulebookTarget([...new Map(reachable.map((t) => [t.id, t])).values()]);
  if (goal) {
    const cell = cells.find(([c]) => from.get(c)!.some((t) => t.id === goal.id));
    if (cell) return moveTo(state, u, cell[0]);
  }
  const enemies = enemiesOf(b, u);
  const field = siegeField(state, u);
  const gap = (cell: HexKey) => nearness(field, enemies, plannedFootprint(state, u, cell));
  const closer = cells.filter(([c]) => gap(c) < gap(u.pos!)).sort((x, y) => gap(x[0]) - gap(y[0]) || x[1] - y[1] || (x[0] < y[0] ? -1 : 1))[0];
  return closer ? moveTo(state, u, closer[0]) : { type: 'endActivation' };
}

/**
 * Teleports of the neutral units (the move that ends the turn): the Król Burzy jumps away from an enemy next to him (it shocks no one, but he
 * wants to shoot, and his old field stays charged) to a cell from which he can shoot; the Podkopnik digs in when no enemy can be reached on foot,
 * and comes up as near the enemy as it can.
 */
function rulebookTeleport(state: GameState, u: BattleUnit, hereTargets: BattleUnit[]): Action | null {
  const ab = abilityOf(u);
  const cells = teleportCells(state, u);
  if (!cells.length) return null;
  const b = state.battle!;
  const enemies = enemiesOf(b, u);
  const gap = (cell: HexKey) => Math.min(...enemies.map((e) => dist2(cellsOf(e), plannedFootprint(state, u, cell))));
  if (ab === 'stormKing') {
    if (!enemies.some((e) => unitDistance(e, u) === 1)) return null;
    const good = cells.filter((c) => gap(c) > 1 && targetsFrom(state, u, c).length > 0).sort((x, y) => gap(y) - gap(x) || (x < y ? -1 : 1));
    return good.length ? { type: 'battleTeleport', to: good[0] } : null;
  }
  if (ab === 'burrow') {
    if (hereTargets.length) return null;
    const walk = [...reachableCells(state, u)].some(([c]) => attackTargets(state, u, c).length > 0);
    if (walk) return null;
    const best = cells.slice().sort((x, y) => gap(x) - gap(y) || (x < y ? -1 : 1))[0];
    return best && gap(best) < Math.min(...enemies.map((e) => unitDistance(e, u))) ? { type: 'battleTeleport', to: best } : null;
  }
  return null;
}

/**
 * Podkop of a faction's digger: it comes up beside an enemy shooter it would not reach on foot, unless it would fall there. Digging merely closer
 * only carried it into the enemy's reach first.
 */
function digUp(state: GameState, u: BattleUnit): Action | null {
  const cells = teleportCells(state, u);
  if (!cells.length) return null;
  const shooters = enemiesOf(state.battle!, u).filter((e) => UNITS[e.defId].attackType === 'ranged');
  const threats = threatsTo(state, u);
  const strikes = strikesFromBurrow(u);
  const besides = (k: HexKey) => (strikes ? enemiesOf(state.battle!, u) : shooters).some((e) => dist2(cellsOf(e), plannedFootprint(state, u, k)) === 1);
  if ([u.pos!, ...reachableCells(state, u).keys()].some(besides)) return null;
  const risk = (k: HexKey) => danger(threats, plannedFootprint(state, u, k));
  const best = cells.filter(besides).sort((x, y) => risk(x) - risk(y) || (x < y ? -1 : 1))[0];
  // A digger that may strike comes up beside a shooter first, then beside anyone.
  if (strikes) {
    const far = (k: HexKey) => shooters.some((e) => dist2(cellsOf(e), plannedFootprint(state, u, k)) === 1) ? 0 : 1;
    const go = cells.filter(besides).sort((x, y) => far(x) - far(y) || risk(x) - risk(y) || (x < y ? -1 : 1))[0];
    return go ? { type: 'battleTeleport', to: go } : null;
  }
  return best && risk(best) < u.hp ? { type: 'battleTeleport', to: best } : null;
}

/**
 * Rulebook use of the abilities that need no attack (Pajęcze Sidła): at once, on the rulebook target. A faction's support that guards the map uses
 * its ability the way the bot of a faction does.
 */
function rulebookFreeAbility(state: GameState, u: BattleUnit): Action | null {
  if (u.side === 'neutral' && UNITS[u.defId].kind === 'support') return freeAbility(state, u);
  if (u.abilityUsed || !abilityActive(state) || abilityOf(u) !== 'web') return null;
  const inRange = enemiesOf(state.battle!, u).filter((e) => unitDistance(e, u) <= ABILITY.webRange);
  const t = rulebookTarget(inRange);
  return t ? { type: 'battleAbility', targetId: t.id } : null;
}

/**
 * The bot of a side never reads what that side may not see: when another side has mirages or buried units in the battle, it plans on the view of its own
 * side (`redactHidden`), where a mirage looks like the unit it copies under a mixed-up id; the engine turns the ids of its action back (`unmaskId`). Equal
 * choices are broken by those ids, so which body of a group it goes for follows the game's seed, never the truth.
 */
export function chooseBattleAction(state: GameState): Action {
  const b = state.battle!;
  const side = b.stage === 'fight' && b.activation ? b.units[b.activation.unitId]?.side : b.stage === 'deploy' ? b.needsDeploy[0] : undefined;
  if (side && Object.values(b.units).some((x) => x.side !== side && x.alive && (x.status.mirage || (x.status.veiled && x.pos)))) return planBattleAction(redactHidden(state, [side]));
  return planBattleAction(state);
}

function planBattleAction(state: GameState): Action {
  const b = state.battle!;
  if (b.stage === 'gear') return chooseGearPick(state, state.draft!.gear!.order[0]);
  if (b.stage === 'spells') return chooseSpellPick(state, state.draft!.spells!.order[0]);
  if (b.stage === 'select') return chooseSupports(state, b.needsSelection[0]);
  if (b.stage === 'deploy') return b.rearrange?.side === b.needsDeploy[0] ? chooseRearrange(state, b.needsDeploy[0]) : chooseDeployment(state, b.needsDeploy[0]);
  if (b.stage === 'draft') return chooseDraftPick(state, state.draft!.order[0]);
  const act = b.activation!;
  const u = b.units[act.unitId];
  if (act.hop) {
    const threats = threatsTo(state, u);
    const risk = (k: HexKey) => danger(threats, footprintAt(state, u, k));
    const gap = (k: HexKey) => Math.min(99, ...enemiesOf(b, u).map((e) => dist2(cellsOf(e), footprintAt(state, u, k))));
    const ranged = UNITS[u.defId].attackType === 'ranged';
    // The safest cell; of equally safe ones a shooter takes the farthest from the enemy, a fighter the nearest.
    const to = hopCells(state, u, act.hop).sort((x, y) => risk(x) - risk(y) || (ranged ? gap(y) - gap(x) : gap(x) - gap(y)) || (x < y ? -1 : 1))[0];
    // A hop is taken only to a safer cell (a shooter also gets out from beside an enemy); otherwise the ability is kept.
    const better = to && (risk(to) < risk(u.pos!) || (ranged && gap(u.pos!) === 1 && gap(to) > 1 && risk(to) <= risk(u.pos!)));
    return better ? { type: 'battleHop', to } : { type: 'endActivation' };
  }
  // Siege: the catapult shoots as soon as it may: the gate first (the way in), then the towers.
  if (b.siege && catapultTargets(state).length) {
    const target = b.siege.gate ?? b.siege.towers[0];
    if (target) return { type: 'battleCatapult', cell: target };
  }
  // Level 5: the hero's spell, when one is worth its mana.
  const cast = botSpell(state);
  if (cast) return { type: 'battleSpell', spell: cast.spell, targetId: cast.targetId };
  if (u.side !== 'neutral' && !act.acted && !isMirage(u)) {
    const item = itemToUse(state, u);
    if (item) return item;
  }
  const sands = sandsMove(state, u);
  if (sands) return sands;
  const tides = tidesMove(state, u);
  if (tides) return tides;
  if (followsRulebook(state, u)) {
    const free = rulebookFreeAbility(state, u);
    if (free) return free;
    return rulebookAction(state, u);
  }
  const free = freeAbility(state, u);
  if (free) return free;
  const plan = planActivation(state, u);
  // Zasadzka Spod Piasku: the buried Queen stays under the sand until she can strike from where she comes out.
  if (u.status.veiled && abilityOf(u) === 'sandAmbush' && !plan.target) return { type: 'endActivation' };
  // Podkop of a faction's digger: with nobody to strike it comes up next to the enemy.
  if (!plan.target && abilityOf(u) === 'burrow') {
    const dig = digUp(state, u);
    if (dig) return dig;
  }
  if (plan.moveTo && !act.moved && (!act.attacked || act.thrown)) return moveTo(state, u, plan.moveTo);
  if (plan.target && !act.attacked && !act.moveOnly) {
    // The plan may count on a charge the unit did not get on its way (Taran needs a run of 2+ cells): the engine rejects such a blow.
    const useAbility = plan.useAbility && (abilityOf(u) !== 'ramBlow' || ramCharged(state, u));
    return { type: 'battleAttack', targetId: plan.target.id, useAbility, secondTargetId: plan.second?.id };
  }
  return { type: 'endActivation' };
}
