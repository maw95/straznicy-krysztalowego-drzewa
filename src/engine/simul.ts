// Simultaneous turns of the online game (backlog 109, docs/TURY_JEDNOCZESNE.md).
//
// While two sides cannot meet in the round, they need not wait for each other. At the start of every round the engine finds the pairs of sides whose
// reach (where their heroes could walk this round, with every jump) touches; the sides that are in contact, directly or through a third one, make a
// GROUP, and the groups play the round at once. A pair that has touched once plays one after another for good (`sim.contacts`).
//
// The engine itself stays sequential: a round of groups is only a turn order that lists the groups one after another. The server plays it in BRANCHES:
// `splitRound` copies the state of the round's start once per group, each group plays on its own copy (as it would in a hot-seat game: nothing in it
// is aware of the others), and `mergeRound` applies the groups' actions one group after another to the start state, which is the real game's state.
// Groups that cannot touch change disjoint parts of the state, so the merge repeats what every branch saw. `groupFingerprint` / `branchMismatch` are
// the safety net that tells when they did not. Everything is guarded by `state.sim`: without `rules.simTurns` nothing here runs.

import { distance, parseKey, type HexKey } from './hex';
import { shortestPaths, tileCost, homeOf } from './map';
import { copyState } from './copy';
import { CUSTOM_MAPS } from './customMaps';
import { raceOf, sideName, teamsOf } from './teams';
import { logPublic } from './log';
import { applyActionInPlace, createGame, moveBreakdown, startHeroTurn } from './game';
import { buildingLevel } from './kingdom';
import { FACTION_MECHANICS } from './empire';
import { OBJECTS } from './economy';
import { MAGIC } from './magic';
import { ARTIFACTS, packOf } from './sites';
import { isDigital, type Action, type GameState, type HeroState, type SetupOptions } from './types';
import type { TeamId } from './data';
import { simAtRoundStart, simSeed } from './simGroups';

export { simAtRoundStart, simEnterGroup, simGroup, simGroupEnd, simItemId, simItems, simSeed } from './simGroups';

/**
 * Move points a hero may gain during its turn beyond what its turn starts with, added to its reach so that the reach never falls short, counting
 * only what the game has: a Studnia Wędrowców on the map, the spell Przyspieszenie (level 5 on), one point of a skill gained in the turn (Leśny
 * Tropiciel) and boots put on or bought in the turn (hero growth).
 */
export function reachSlack(state: GameState): number {
  const well = Object.values(state.kingdom?.objects ?? {}).some((o) => o.kind === 'well') ? OBJECTS.wellMove : 0;
  const spell = state.rules.realm ? MAGIC.quickenPoints : 0;
  const growth = state.rules.heroGrowth ? 1 + Math.max(0, ...ARTIFACTS.map((a) => a.move ?? 0)) : 0;
  return well + spell + growth;
}

/** One entry of the server's log of a game: an action, and (in a simultaneous round) the branch it was played on. */
export type LoggedAction = { action: Action; branch?: number };

// ------------------------------------------------------------------ whether the mode runs

/** Whether the game may use simultaneous turns: a digital skirmish at an online table with people on at least two sides, no map story. */
export function simEligible(state: Pick<GameState, 'setup' | 'rules'>): boolean {
  const { setup, rules } = state;
  if (!rules.simTurns || setup.mode !== 'pvp' || !isDigital(rules)) return false;
  if (setup.campaign || setup.training || setup.expedition) return false;
  if (CUSTOM_MAPS[setup.customMapId ?? '']?.story) return false;
  return new Set(setup.seats.filter((s) => s.controller === 'human').map((s) => s.faction)).size >= 2;
}

// ------------------------------------------------------------------ reach and contact

/** The most move points a hero of this side has in a turn, with the slack (and what it carries in its backpack that adds points). */
export function heroBudget(state: GameState, hero: HeroState): number {
  // moveBreakdown reads the active hero: show it a state in which this hero is the active one.
  const shim = { ...state, turnOrder: [hero.id], turnIndex: 0, phase: 'adventure' } as GameState;
  const base = moveBreakdown(shim).reduce((sum, p) => sum + Math.max(0, p.points), 0);
  const pack = packOf(hero).reduce((sum, a) => sum + (a.move ?? 0), 0);
  return base + pack + reachSlack(state);
}

/** Whether a gate of the Brama Wydm may open for the side this round (built, or one step from it: the parent building stands). */
function gatePossible(state: GameState, f: TeamId): boolean {
  if (!state.rules.empire || raceOf(state, f) !== 'sands') return false;
  const last = state.factions[f].gateRound;
  return last === undefined || state.round - last >= FACTION_MECHANICS.gateEvery;
}

/**
 * The hexes the side's heroes could reach this round, whatever they do: from every hero's hex (a reserve: from each hex it may enter) with its
 * move points, and from every own settlement and the base with the most any hero of the side has (a portal, an Ostoja, a ransom, a stand-in). A
 * hex costs 1 whatever its terrain (the Trzewiki Trapera); other heroes, guardians and the Boss do not stop the walk. A side with no hero to move reaches nothing.
 */
export function sideReach(state: GameState, f: TeamId): Set<HexKey> {
  const out = new Set<HexKey>();
  if (!state.turnOrder.some((id) => state.heroes[id]?.faction === f)) return out;
  const costOf = (k: HexKey) => (tileCost(state.tiles[k]) === null ? null : 1);
  const run = (start: HexKey, budget: number) => {
    if (!(start in state.tiles)) return;
    for (const k of shortestPaths(state.tiles, start, costOf, budget).keys()) out.add(k);
  };
  const own = Object.values(state.heroes).filter((h) => h.faction === f);
  const most = Math.max(state.rules.heroMovePoints + reachSlack(state), ...own.map((h) => heroBudget(state, h)));
  for (const h of own) {
    if (!h.alive) continue;
    const budget = heroBudget(state, h);
    if (h.entering) for (const k of h.entering) run(k, budget);
    else run(h.pos, budget);
  }
  const settlements = Object.values(state.kingdom?.settlements ?? {}).filter((s) => s.owner === f);
  const starts = new Set<HexKey>([homeOf(state, f), ...settlements.map((s) => s.at)]);
  for (const k of starts) run(k, most);
  // The gate: from a settlement with it (or one that could build it in this very turn) a hero steps up to gateReach hexes away, and walks on from there.
  if (gatePossible(state, f)) {
    const radius = FACTION_MECHANICS.gateReach + most;
    for (const s of settlements) {
      if (buildingLevel(s, 'sandGate') < 1 && buildingLevel(s, 'tavern') < 1) continue;
      const at = parseKey(s.at);
      for (const k of Object.keys(state.tiles)) if (distance(at, parseKey(k)) <= radius && tileCost(state.tiles[k]) !== null) out.add(k);
    }
  }
  return out;
}

/** What the side holds that others may fight over, with its reach: its settlements, mines and base, and (the Court of Everfrost) the blizzard of the tower round each settlement. */
export function sideZone(state: GameState, f: TeamId, reach: Set<HexKey> = sideReach(state, f)): Set<HexKey> {
  const zone = new Set<HexKey>(reach);
  zone.add(homeOf(state, f));
  const k = state.kingdom;
  const settlements = Object.values(k?.settlements ?? {}).filter((s) => s.owner === f);
  for (const s of settlements) zone.add(s.at);
  for (const [hex, m] of Object.entries(k?.mines ?? {})) if (m.owner === f) zone.add(hex);
  if (raceOf(state, f) === 'frost') {
    const radius = Math.max(...FACTION_MECHANICS.blizzardRadius);
    for (const s of settlements) {
      const at = parseKey(s.at);
      for (const hex of Object.keys(state.tiles)) if (distance(at, parseKey(hex)) <= radius) zone.add(hex);
    }
  }
  return zone;
}

const touches = (a: Set<HexKey>, b: Set<HexKey>): boolean => {
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const k of small) if (big.has(k)) return true;
  return false;
};

/** The connected parts of the contact graph over the sides, each in the order of `teams`. */
function components(teams: readonly TeamId[], contacts: ReadonlyArray<readonly [TeamId, TeamId]>): TeamId[][] {
  const parent = new Map<TeamId, TeamId>(teams.map((t) => [t, t]));
  const find = (t: TeamId): TeamId => (parent.get(t) === t ? t : find(parent.get(t)!));
  for (const [a, b] of contacts) if (parent.has(a) && parent.has(b)) parent.set(find(a), find(b));
  const out = new Map<TeamId, TeamId[]>();
  for (const t of teams) (out.get(find(t)) ?? out.set(find(t), []).get(find(t))!).push(t);
  return [...out.values()];
}

/**
 * The pairs of sides, not yet in contact (nor joined through others), that could meet this round: the reach of one touches the reach or the zone of
 * the other. Never misses a pair that may meet; may name one that cannot (a false contact only ends the mode early).
 */
export function findContacts(state: GameState): [TeamId, TeamId][] {
  const teams = teamsOf(state);
  const known: Array<[TeamId, TeamId]> = [...(state.sim?.contacts ?? [])];
  const reach = new Map<TeamId, Set<HexKey>>();
  const zone = new Map<TeamId, Set<HexKey>>();
  const reachOf = (f: TeamId) => reach.get(f) ?? reach.set(f, sideReach(state, f)).get(f)!;
  const zoneOf = (f: TeamId) => zone.get(f) ?? zone.set(f, sideZone(state, f, reachOf(f))).get(f)!;
  const found: [TeamId, TeamId][] = [];
  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const [a, b] = [teams[i], teams[j]];
      const parts = components(teams, known);
      if (parts.some((p) => p.includes(a) && p.includes(b))) continue;
      if (touches(reachOf(a), reachOf(b)) || touches(reachOf(a), zoneOf(b)) || touches(reachOf(b), zoneOf(a))) {
        found.push([a, b]);
        known.push([a, b]);
      }
    }
  }
  return found;
}

// ------------------------------------------------------------------ the round of groups

/**
 * The start of a round (and of the game) of a table with simultaneous turns: the contacts, the groups, the turn order as groups one after another.
 * One group (every side in contact with the others) ends the mode for good. Needs `state.turnOrder` of the round, with `turnIndex` 0.
 */
export function startSimRound(state: GameState): void {
  const first = !state.sim;
  const sim = (state.sim ??= { contacts: [], groups: [], groupStart: [], itemSeq: [] });
  delete sim.branch;
  delete sim.done;
  const teams = teamsOf(state);
  const found = state.turnOrder.length ? findContacts(state) : [];
  for (const [a, b] of found) {
    sim.contacts.push([a, b]);
    logPublic(state, 'round', `Koniec tur jednoczesnych: ${sideName(state, a)} i ${sideName(state, b)} mogą się spotkać.`);
  }
  // The groups, in the order their sides first appear in the turn order; a part with no hero to move is no group.
  const factionAt = (id: string) => state.heroes[id].faction;
  const order = [...new Set(state.turnOrder.map(factionAt))];
  const parts = components(teams, sim.contacts).filter((p) => p.some((t) => order.includes(t)));
  parts.sort((x, y) => Math.min(...x.map((t) => order.indexOf(t)).filter((i) => i >= 0)) - Math.min(...y.map((t) => order.indexOf(t)).filter((i) => i >= 0)));
  if (parts.length <= 1) {
    delete state.sim;
    logPublic(state, 'round', 'Koniec tur jednoczesnych.');
    return;
  }
  const grouped = parts.map((p) => state.turnOrder.filter((id) => p.includes(factionAt(id))));
  sim.groups = parts;
  sim.groupStart = [];
  let at = 0;
  for (const heroes of grouped) (sim.groupStart.push(at), (at += heroes.length));
  sim.itemSeq = parts.map(() => 0);
  state.turnOrder = grouped.flat();
  state.turnIndex = 0;
  state.rng = simSeed(state, 0);
  if (first) logPublic(state, 'round', 'Tury jednoczesne: strony, które jeszcze nie mogą się spotkać, grają naraz.');
}

// ------------------------------------------------------------------ branches and the merge

/** The branches of a round: a copy of its start for each group, the group's first hero ready to move. */
export function splitRound(base: GameState): GameState[] {
  const sim = base.sim;
  if (!sim || !simAtRoundStart(base)) throw new Error('Tury jednoczesne: to nie jest początek rundy.');
  return sim.groups.map((_, g) => {
    const branch = copyState(base);
    branch.sim!.branch = g;
    if (g > 0) {
      branch.turnIndex = sim.groupStart[g];
      branch.rng = simSeed(branch, g);
      startHeroTurn(branch);
    }
    return branch;
  });
}

/** Whether the groups of a round have all played (up to the first branch that ended the game: later groups would not have played). */
export function roundReady(branches: readonly GameState[]): boolean {
  const over = branches.findIndex((b) => b.phase === 'over');
  const last = over >= 0 ? over : branches.length - 1;
  for (let g = 0; g <= last; g++) if (!branches[g].sim?.done && branches[g].phase !== 'over') return false;
  return true;
}

/** The groups of a finished round whose actions count: up to the first branch that ended the game. */
export function mergedGroups(branches: readonly GameState[]): number {
  const over = branches.findIndex((b) => b.phase === 'over');
  return over >= 0 ? over + 1 : branches.length;
}

/** A stable text of a value: objects with their keys in order, so equal data is equal text. */
function stable(v: unknown): string {
  return JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : x));
}

/** The parts of the state a group may change, as stable text, one entry per part (so a mismatch can say which). */
function fingerprintParts(state: GameState, sides: readonly TeamId[]): Record<string, string> {
  const own = (f: TeamId) => sides.includes(f);
  const k = state.kingdom;
  const parts: Record<string, string> = {};
  parts.phase = stable([state.phase, state.winner]);
  parts.heroes = stable(Object.values(state.heroes).filter((h) => own(h.faction)).sort((a, b) => (a.id < b.id ? -1 : 1)));
  parts.factions = stable(sides.map((f) => state.factions[f]));
  parts.items = stable(Object.values(state.items).filter((i) => i.owner && own(i.owner)).sort((a, b) => (a.id < b.id ? -1 : 1)));
  if (k) {
    parts.gold = stable(sides.map((f) => [k.gold[f], k.res?.[f], k.dwellings?.[f] ?? []]));
    parts.settlements = stable(Object.values(k.settlements).filter((s) => s.owner && own(s.owner)).sort((a, b) => (a.id < b.id ? -1 : 1)));
    parts.mines = stable(Object.entries(k.mines).filter(([, m]) => m.owner && own(m.owner)).sort(([a], [b]) => (a < b ? -1 : 1)));
  }
  const carried = Object.values(state.crystals).filter((c) => c.at.startsWith('hero:') && own(state.heroes[c.at.slice(5)]?.faction));
  parts.crystals = stable(carried);
  return parts;
}

/** The fingerprint of a group in a state: what its sides own and the heroes of its sides (see `branchMismatch`). */
export function groupFingerprint(state: GameState, sides: readonly TeamId[]): string {
  return stable(fingerprintParts(state, sides));
}

/** What a hex holds that a hero can change by walking in: its objects, and the settlement, mine, crystal and quest on it. */
function hexSignature(state: GameState, hex: HexKey): string {
  const t = state.tiles[hex];
  const k = state.kingdom;
  const settlement = t.place?.kind === 'settlement' ? k?.settlements[t.place.id] : undefined;
  return stable([t.crystalId, t.treasureId, t.site, t.place, t.crystalId ? state.crystals[t.crystalId] : null, settlement, k?.mines[hex], k?.huts?.[hex], k?.objects?.[hex], k?.shards?.[hex]]);
}

/**
 * Why a group's branch and the merge disagree (null: they agree). `merged` is a state in which the group has played its last action on top of the
 * earlier groups' work (a state of the merge just before the group's last action, with that action applied on a copy that stops at the group's end,
 * which `mergeRoundChecked` makes: the whole merge has also ended the round, so it no longer looks like the branch). Compares the fingerprint of the
 * group's sides and every hex the group changed in its branch.
 */
export function branchMismatch(base: GameState, branch: GameState, merged: GameState, g: number): string | null {
  const sides = base.sim!.groups[g];
  const a = fingerprintParts(branch, sides);
  const b = fingerprintParts(merged, sides);
  for (const part of Object.keys(a)) if (a[part] !== b[part]) return `group ${g} (${sides.join('+')}): ${part} differ (round ${base.round})`;
  for (const hex of Object.keys(base.tiles)) {
    const was = hexSignature(base, hex);
    const now = hexSignature(branch, hex);
    if (was !== now && now !== hexSignature(merged, hex)) return `group ${g} (${sides.join('+')}): hex ${hex} differs (round ${base.round})`;
  }
  return null;
}

/**
 * The merge of a round, with the check of every branch (when the played `branches` are given): `logs[g]` are the actions group g played on its branch,
 * in order. A refused action ends the merge and is reported: the state returned is then the real game up to there.
 */
export function mergeRoundChecked(base: GameState, logs: ReadonlyArray<readonly Action[] | undefined>, branches?: readonly GameState[]): { state: GameState; mismatches: string[] } {
  const state = copyState(base);
  const mismatches: string[] = [];
  const groups = base.sim!.groups.length;
  outer: for (let g = 0; g < groups; g++) {
    const played = logs[g];
    if (!played || state.phase === 'over') break;
    for (let i = 0; i < played.length; i++) {
      try {
        if (i === played.length - 1 && branches) {
          // The group's last action on a copy that stops at the group's end: what the branch looked like, in the merged state.
          const probe = copyState(state);
          probe.sim!.branch = g;
          applyActionInPlace(probe, played[i]);
          const why = branchMismatch(base, branches[g], probe, g);
          if (why) mismatches.push(why);
        }
        applyActionInPlace(state, played[i]);
      } catch (e) {
        mismatches.push(`group ${g}: action ${i} refused in the merge: ${(e as Error).message} (round ${base.round})`);
        break outer;
      }
      if ((state.phase as GameState['phase']) === 'over') break;
    }
  }
  return { state, mismatches };
}

/** The state of the game after the groups of a round have played their actions (`logs`, one list per group, in the order of the groups). */
export function mergeRound(base: GameState, logs: ReadonlyArray<readonly Action[] | undefined>): GameState {
  return mergeRoundChecked(base, logs).state;
}

/**
 * The state of a game from its log, as the server keeps it: `state` is the real game (in a simultaneous round: the state at the round's start),
 * `branches` the groups' branches of the round in play (null outside a simultaneous round) with `logs` their actions so far.
 * Entries of a simultaneous round carry their branch and may come in any order; a round that is complete is merged at once.
 */
export function replayLog(setup: SetupOptions, entries: readonly LoggedAction[]): { state: GameState; branches: GameState[] | null; logs: Action[][] } {
  let state = createGame(setup);
  let branches: GameState[] | null = null;
  let logs: Action[][] = [];
  const open = () => {
    if (state.phase !== 'over' && simAtRoundStart(state)) {
      branches = splitRound(state);
      logs = branches.map(() => []);
    } else {
      branches = null;
      logs = [];
    }
  };
  open();
  for (const { action, branch } of entries) {
    if (branch === undefined) {
      if (branches) throw new Error('Tury jednoczesne: akcja bez gałęzi w rundzie jednoczesnej.');
      applyActionInPlace(state, action);
      open();
      continue;
    }
    if (!branches || !branches[branch]) throw new Error('Tury jednoczesne: akcja gałęzi poza rundą jednoczesną.');
    applyActionInPlace(branches[branch], action);
    logs[branch].push(action);
    if (roundReady(branches)) {
      state = mergeRound(state, logs.slice(0, mergedGroups(branches)));
      open();
    }
  }
  return { state, branches, logs };
}
