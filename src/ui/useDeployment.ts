// Setting up units before a battle: the faction that deploys picks a unit, then a gold cell in its column.

import { useEffect, useState } from 'react';
import type { TeamId } from '../engine/data';
import { ambushCells, buriesAtDeploy, cellsOf, deployCellOf, deployCells, deployHeads, isLarge, mirageCandidates, mirageSlots, trapZone } from '../engine/battle';
import type { HexKey } from '../engine/hex';
import type { BattleState, BattleUnit, GameState } from '../engine/types';

export type Deployment = ReturnType<typeof useDeployment>;

/**
 * `walk` holds the cells of units shown mid-walk; other units stand where the state (or the new setup) puts them.
 * `posOf` is the cell a unit is shown on; while deploying, a large unit's deploy cell is its tail (the head lies one column further).
 */
export function useDeployment(b: BattleState, canAct: boolean, walk: Record<string, HexKey>, slots = 0, state?: GameState) {
  const deploySide: TeamId | null = b.stage === 'deploy' && canAct ? b.needsDeploy[0] ?? null : null;
  const [placing, setPlacing] = useState<Record<string, HexKey>>({});
  const [picked, setPicked] = useState<string | null>(null);
  /** The Free Companies: the cells chosen for hidden traps (at most `slots`; the rest are laid for the faction), and whether a click on the arena picks one. */
  const [traps, setTraps] = useState<HexKey[]>([]);
  const [trapMode, setTrapMode] = useState(false);
  /** Pałac Mirażu: how many mirages the side has, the units picked to get one, and whether a click on a unit picks it (instead of moving it). */
  const mirageSlotsNow = deploySide && state && !b.rearrange ? mirageSlots(state, deploySide) : 0;
  const mirageNow = Object.values(b.units).filter((u) => u.side === deploySide && u.status.mirage).map((u) => u.status.mirage!.of);
  const mirageKey = mirageNow.join();
  const [mirageChoice, setMirageChoice] = useState<string[]>([]);
  const [mirageMode, setMirageMode] = useState(false);
  useEffect(() => {
    // Start from the current (default) placement each time a faction gets to deploy.
    if (!deploySide) return;
    const init: Record<string, HexKey> = {};
    for (const u of Object.values(b.units)) {
      const cell = deployCellOf(u);
      if (u.side === deploySide && cell) init[u.id] = cell;
    }
    setPlacing(init);
    setPicked(null);
    setTraps([]);
    setTrapMode(false);
    setMirageChoice(mirageNow);
    setMirageMode(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deploySide, b.needsDeploy.length, mirageKey]);
  const deployable = new Set(deploySide ? deployCells(b, deploySide) : []);
  // Zasadzka Spod Piasku: the picked Queen may lie anywhere on her half.
  const pickedUnit = picked ? b.units[picked] : undefined;
  if (deploySide && state && pickedUnit && buriesAtDeploy(state, pickedUnit)) for (const k of ambushCells(b, deploySide)) if (!Object.values(b.units).some((u) => u.side !== deploySide && (u.pos === k || u.tail === k))) deployable.add(k);
  const trapCells = new Set<HexKey>(deploySide && trapMode ? trapZone(b, deploySide) : []);
  const posOf = (u: BattleUnit): HexKey | null => (deploySide && u.side === deploySide ? placing[u.id] ?? deployCellOf(u) : walk[u.id] ?? u.pos);

  const large = (id: string) => Boolean(state && b.units[id] && isLarge(state, b.units[id]));
  /** The head of the large unit `id` whose deploy cell (tail) is `tail` (the start columns hold the whole unit; the buried Queen lies anywhere on her half). */
  const headAt = (id: string, tail: HexKey): HexKey | undefined => (deploySide ? deployHeads(b, deploySide, tail, Boolean(state && buriesAtDeploy(state, b.units[id])))[0] : undefined);
  /** The cells each unit of the deploying side covers in a placement: its deploy cell and, for a large one, its head. */
  const coverOf = (pl: Record<string, HexKey>, id: string): HexKey[] => {
    const at = pl[id];
    if (!at) return [];
    const head = large(id) ? headAt(id, at) : undefined;
    return head ? [at, head] : [at];
  };
  /** Whether a placement can be sent: no two units share a hex, every large unit has room for its head. */
  function fits(pl: Record<string, HexKey>): boolean {
    const used = new Set<HexKey>(Object.values(b.units).filter((u) => u.side !== deploySide).flatMap(cellsOf));
    for (const id of Object.keys(pl)) {
      const cover = coverOf(pl, id);
      if (large(id) && cover.length < 2) return false;
      for (const c of cover) {
        if (used.has(c)) return false;
        used.add(c);
      }
    }
    return true;
  }
  /** The own unit shown on a cell while deploying (a large unit on either of its hexes). */
  const unitOnCell = (k: HexKey): string | undefined => Object.keys(placing).find((id) => coverOf(placing, id).includes(k));

  /** The game as it would be with the units where they are being put now (the state itself keeps the old places until the setup is confirmed). */
  function setUp(s: GameState): GameState {
    if (!deploySide || !s.battle) return s;
    const units = { ...s.battle.units };
    for (const id of Object.keys(placing)) {
      const [cell, head] = coverOf(placing, id);
      if (!units[id] || !cell) continue;
      // A large unit's deploy cell is its tail.
      units[id] = head ? { ...units[id], pos: head, tail: cell } : { ...units[id], pos: cell };
    }
    return { ...s, battle: { ...s.battle, units } };
  }

  function placeAt(k: HexKey) {
    if (!picked || !deployable.has(k)) return;
    // A large unit lies on two hexes of the start columns: a click on the inner column puts its head there and its tail one column back.
    let cell = k;
    if (large(picked) && !headAt(picked, k)) {
      const tail = [...deployable].find((t) => headAt(picked, t) === k);
      if (!tail) return;
      cell = tail;
    }
    const covered = large(picked) ? [cell, headAt(picked, cell)!] : [cell];
    const occupants = Object.keys(placing).filter((id) => id !== picked && coverOf(placing, id).some((c) => covered.includes(c)));
    const next = { ...placing, [picked]: cell };
    // One unit in the way swaps places with the picked one (when it fits there).
    if (occupants.length === 1) next[occupants[0]] = placing[picked];
    if (occupants.length > 1 || !fits(next)) return;
    setPlacing(next);
    setPicked(null);
  }

  /** A click on a cell in trap mode: lays a trap there or takes it back. */
  function trapAt(k: HexKey) {
    if (!trapCells.has(k)) return;
    setTraps((t) => (t.includes(k) ? t.filter((x) => x !== k) : t.length < slots ? [...t, k] : t));
  }

  /** A click on a unit in mirage mode: it gets a mirage or loses it (at most `mirageSlotsNow`). */
  function mirageAt(clicked: string) {
    // A click on a mirage stands for its unit; with every mirage taken the oldest pick gives way.
    const id = b.units[clicked]?.status.mirage?.of ?? clicked;
    if (!deploySide || !mirageCandidates(b, deploySide).some((u) => u.id === id)) return;
    setMirageChoice((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id].slice(-mirageSlotsNow)));
  }

  return { mirageSlots: mirageSlotsNow, mirageChoice, mirageMode, setMirageMode, mirageAt, mirageChanged: mirageChoice.slice().sort().join() !== mirageNow.slice().sort().join(), deploySide, placing, picked, setPicked, deployable, posOf, setUp, placeAt, unitOnCell, slots, traps, trapMode, setTrapMode, trapCells, trapAt };
}
