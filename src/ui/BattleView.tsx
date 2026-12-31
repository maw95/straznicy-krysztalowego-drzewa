import { blowParts } from './blowParts';
import { useKeyCursor } from './keyCursor';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ABILITY, UNITS, type TeamId, type Side } from '../engine/data';
import {
  abilityActive,
  abilityOf,
  ATTACK_ABILITIES,
  ramCharged,
  predictDamage, unitAttackBase,
  attackTargets,
  breathSecondTarget,
  isBreath,
  hasLineOfSight,
  FREE_ABILITIES,
  UNTARGETED_ABILITIES,
  cellsOf,
  footprintAt,
  hopCells,
  livingUnits,
  movePath,
  isLarge,
  leapOnlyCells, reachableCells,
  canAttackAfterMove,
  unitReach,
  tailOptions,
  unitAt,
  unitDistance,
  catapultTargets,
  CELL_ABILITIES,
  inLayout,
  mayLayTrap,
  trapSlots,
  trapZone,
  trapsOf,
  throwTargets,
  portalCells,
  mirageMakeCells,
  sandsAllyTargets,
  mirageSwapReady,
  flies,
  sporeCells,
  ebbTargets,
  tideSwapReady,
  tideTargets,
} from '../engine/battle';
import { windCells } from '../engine/magicElemental';
import { castableInBattle, SPELLS, spellPreview, spellTargets, type SpellId } from '../engine/magic';
import { sfx } from './sfx';
import { distance, neighborKeys, parseKey, type HexKey } from '../engine/hex';
import type { Action, BattleUnit, GameState } from '../engine/types';
import { COMPACT_QUERY, useMedia } from './common';
import { useImpactHold, type AttackNow } from './useImpactHold';
import { geometryOf, TOKEN_H as H, TOKEN_W as W } from './arenaGeometry';
import { aimedCursor, preloadAimedCursors, type AimedCursor } from './cursors';
import { ArenaBoard } from './ArenaBoard';
import { sideName } from '../engine/teams';
import { ActivationBar, activationHint } from './ActivationBar';
import { riseChoices } from '../engine/primitives';
import { SidePanel } from './BattleSidePanel';
import { ItemsPanel, type ItemTargeting } from './ItemsPanel';
import { useBattleAnimations, WALK_STEP_MS } from './useBattleAnimations';
import { useDeployment } from './useDeployment';
import { scaledMs } from './animSpeed';

export { WALK_STEP_MS };


interface Props {
  state: GameState;
  canAct: boolean;
  onAction: (a: Action) => void;
  onShowCard: (unitId: string) => void;
  footer: React.ReactNode;
  /** An attack to animate while the screen holds the state before it (the end of a battle). */
  attack?: AttackNow | null;
}

/** How far the arena zooms in on a phone, as a multiple of the scale that shows all of it. */
const MAX_ARENA_ZOOM = 2.6;

const NO_REACH = { walk: new Set<HexKey>(), hit: new Set<HexKey>() };

export function BattleView({ state: liveState, canAct: canActNow, onAction: sendAction, onShowCard, footer, attack: heldAttack }: Props) {
  // The blow of a unit with sprites lands when its attack animation does: until then the state before it stays on screen.
  const impact = useImpactHold(liveState);
  const state = impact.view;
  const canAct = canActNow && !impact.holding;
  const attackNow = heldAttack ?? impact.attack;
  // The outline of the active unit goes out with the click, before the answer comes (online it takes a moment), and stays out while a
  // unit walks up to strike. A refused action changes no state: the outline comes back after a while.
  const [sentFrom, setSentFrom] = useState<GameState | null>(null);
  const [striking, setStriking] = useState(false);
  const liveRef = useRef(liveState);
  liveRef.current = liveState;
  const onAction = useCallback((a: Action) => {
    setSentFrom(liveRef.current);
    sendAction(a);
  }, [sendAction]);
  useEffect(() => {
    if (!sentFrom) return;
    const t = window.setTimeout(() => setSentFrom(null), 3000);
    return () => window.clearTimeout(t);
  }, [sentFrom]);
  // A walk that was refused (the server, a guided training) leaves no new state: the outline comes back after a while all the same.
  useEffect(() => {
    if (!striking) return;
    const t = window.setTimeout(() => setStriking(false), 5000);
    return () => window.clearTimeout(t);
  }, [striking]);
  const acting = sentFrom === liveState || striking || impact.holding;
  const b = state.battle!;
  const geo = geometryOf(b.layout);
  const { cellPos } = geo;
  // On phones only the cells and a little of the painting round them are shown, so the hexes come out bigger.
  const phone = useMedia(COMPACT_QUERY);
  const view = phone ? geo.phoneView : geo.fullView;
  const wrapRef = useRef<HTMLDivElement>(null);
  // The scale that shows the whole arena (what fits the frame), and the phone player's zoom on top of it.
  const [fitScale, setFitScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const scale = fitScale * zoom;
  const [useAbility, setUseAbility] = useState(false);
  const [freeAbility, setFreeAbility] = useState(false);
  const [riseOpen, setRiseOpen] = useState(false);
  /** Piaskowa Brama, Lustro Wydm: the ally picked first (then a cell). */
  const [allyPick, setAllyPick] = useState<string | null>(null);
  /** Świątynia Pływów (the Tides): the swap button is on, the next click on a lit ally swaps places with it. */
  const [tideMode, setTideMode] = useState(false);
  const [targeting, setTargeting] = useState<ItemTargeting | null>(null);
  const [showItems, setShowItems] = useState(false);
  const [hover, setHover] = useState<HexKey | null>(null);
  /** Which tail cell a large unit takes when it moves to the cell under the pointer (right click cycles). */
  const [tailPick, setTailPick] = useState(0);
  useEffect(() => setTailPick(0), [hover]);

  // Keep the active unit in view when the arena is scrollable (phones): when it changes or moves, not on every hit.
  const activePos = b.activation ? b.units[b.activation.unitId]?.pos : null;
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !activePos || (el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2)) return;
    const { x, y } = cellPos(activePos);
    el.scrollTo({ left: Math.max(0, (x + W / 2 - view.x) * scale - el.clientWidth / 2), top: Math.max(0, (y + H / 2 - view.y) * scale - el.clientHeight / 2), behavior: 'smooth' });
  }, [b.activation?.unitId, activePos, scale, view]);

  const anim = useBattleAnimations(state);
  // Ctrl held over a unit shows its reach: where it can walk and what it can hit next.
  const [ctrlHeld, setCtrlHeld] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => setCtrlHeld(e.ctrlKey);
    const off = () => setCtrlHeld(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', off);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', off);
    };
  }, []);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // The whole arena always shows (no row is cut off); on phones the + and − buttons zoom in, and the arena scrolls then.
    const fit = () => setFitScale(Math.min(el.clientWidth / view.w, el.clientHeight / view.h));
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    fit();
    return () => ro.disconnect();
  }, [view]);

  const act = b.activation;
  const active = act ? b.units[act.unitId] : null;
  const myTurn = canAct && b.stage === 'fight' && Boolean(active);
  // Przypływ (Świątynia Pływów): the active unit may swap places with an ally before it acts; the button arms it.
  const tideReady = Boolean(myTurn && active && tideSwapReady(state, active));
  const tideOn = tideMode && tideReady && !freeAbility;
  const side: TeamId | undefined = active && active.side !== 'neutral' ? active.side : undefined;
  // Level 5: the spells the active hero may cast now, and the one picked (the next click on a unit is its target).
  const castable = myTurn && !targeting ? castableInBattle(state) : [];
  const [spell, setSpell] = useState<SpellId | null>(null);
  const spellNow = spell && castable.includes(spell) ? spell : null;
  const spellAims = useMemo(() => (spellNow ? spellTargets(state, spellNow) : []), [state, spellNow]);
  // Zew Wiatru (experimental magic): a second step. After the ally is picked the hexes it may land on are lit and the next click on one casts the spell.
  const [windAlly, setWindAlly] = useState<string | null>(null);
  const windPick = spellNow === 'windCall' && windAlly && active && b.units[windAlly]?.alive ? b.units[windAlly] : null;
  const windAim = useMemo<HexKey[]>(() => (windPick && active ? windCells(state, windPick, active) : []), [state, windPick, active]);
  useEffect(() => { if (spellNow !== 'windCall') setWindAlly(null); }, [spellNow]);
  const [spellsOpen, setSpellsOpen] = useState(false);
  // Rzut Sztyletem: after the throw the Beduin may still walk.
  const moves = useMemo(() => (myTurn && active && !act!.moved && (!act!.attacked || act!.thrown) && !targeting && !spellNow ? reachableCells(state, active) : new Map<HexKey, number>()), [state, myTurn, active, act, targeting, spellNow]);
  /**
   * A large unit covers two hexes, so the lit reach shows every hex it can come to lie on: the heads it can walk to and the tails those heads
   * allow. A hex only a tail reaches maps to the nearest head that puts the tail there (otherwise the last lit hex would be one short of
   * what the unit can touch and attack).
   */
  const tailReach = useMemo(() => {
    const out = new Map<HexKey, HexKey>();
    if (!active || !moves.size || !isLarge(state, active)) return out;
    const own = new Set(cellsOf(active));
    for (const [head] of [...moves].sort((x, y) => x[1] - y[1])) for (const t of tailOptions(state.battle!, active, head)) if (!moves.has(t) && !own.has(t) && !out.has(t)) out.set(t, head);
    return out;
  }, [state, active, moves]);
  const shownMoves = useMemo(() => (tailReach.size ? new Map([...moves, ...[...tailReach].map(([t, h]) => [t, moves.get(h)!] as [HexKey, number])]) : moves), [moves, tailReach]);
  /** Rzut Sztyletem is switched on: the targets are the enemies in sight that do not stand next to the Beduin. */
  const throwing = Boolean(useAbility && active && abilityOf(active) === 'daggerThrow' && !active.abilityUsed);
  const targets = useMemo(() => (myTurn && active && !act!.attacked && !act!.moveOnly && !act!.hop && !targeting && !freeAbility && !spellNow ? (throwing ? throwTargets(state, active) : attackTargets(state, active)) : []), [state, myTurn, active, act, targeting, spellNow, freeAbility, throwing]);
  const hops = myTurn && active && act!.hop ? hopCells(state, active, act!.hop) : [];
  // Siege: what the viewer's catapult may shoot now.
  const catapult = myTurn && !targeting ? catapultTargets(state) : [];

  // ---------------------------------------------------------------- one click: walk up and attack
  /**
   * Where a melee unit can attack an enemy it does not stand next to: the free cells beside the enemy
   * that it can walk to now. Clicking the enemy walks there and attacks, as in Heroes III.
   */
  const approachCellsOf = (u: BattleUnit): HexKey[] => {
    if (!myTurn || !active?.pos || !u.pos || u.side === active.side || act!.moved || act!.attacked || act!.moveOnly || act!.hop || targeting || freeAbility || throwing) return [];
    // An enemy already in reach is attacked from where the unit stands, unless the pointer aims at another side it can walk to (see aimApproach).
    // A shooter with the enemy in its sights shoots; it walks up and strikes only one it cannot hit from where it stands.
    if (UNITS[active.defId].attackType !== 'melee' && (!canAttackAfterMove(state, active) || targets.some((t) => t.id === u.id))) return [];
    // A large unit (target or attacker) lies on two cells: any cell of the attacker's footprint beside any cell of the target counts.
    const theirs = cellsOf(u);
    return [...moves.keys()].filter((k) => approachTailAt(k, theirs) !== undefined);
  };
  /**
   * The tail a large unit takes when it walks to `head` to hit a unit on `theirs`: the engine's own first tail when that footprint already
   * touches the enemy, otherwise any other legal tail cell beside the enemy (the tail swings forward). Null for a small unit that can hit
   * from the head, undefined when no footprint at `head` touches the enemy.
   */
  function approachTailAt(head: HexKey, theirs: HexKey[]): HexKey | null | undefined {
    const touches = (m: HexKey) => theirs.some((c) => distanceBetween(m, c) === 1);
    const first = footprintAt(state, active!, head);
    if (first.some(touches)) return first[1] ?? null;
    if (!isLarge(state, active!)) return undefined;
    return tailOptions(b, active!, head).find(touches);
  }
  /** The enemy about to be attacked this way and the cell the attack comes from (lit before the click). */
  const [approach, setApproach] = useState<{ targetId: string; cell: HexKey } | null>(null);
  /**
   * The side to attack from: with a mouse, the cell in the direction the pointer points at from the
   * enemy's centre; without one (touch), the cell nearest to walk to.
   */
  function aimApproach(u: BattleUnit, pointer: { x: number; y: number; box: DOMRect } | null, origin: HexKey = u.pos!) {
    const all = approachCells(u);
    if (!all.length) return setApproach(null);
    // As in Heroes III: the edge of the hex under the pointer says which side the blow comes from. Of a large unit's two hexes the one under the
    // pointer counts, and the side is a hex next to that very one (when the walk can reach one).
    const beside = all.filter((k) => distanceBetween(k, origin) === 1);
    const cells = beside.length ? beside : all;
    let cell: HexKey;
    if (pointer) {
      const aim = Math.atan2(pointer.y - (pointer.box.top + pointer.box.height / 2), pointer.x - (pointer.box.left + pointer.box.width / 2));
      const from = cellPos(origin);
      const off = (k: HexKey) => {
        const p = cellPos(k);
        const a = Math.atan2(p.y - from.y, p.x - from.x);
        return Math.abs(Math.atan2(Math.sin(a - aim), Math.cos(a - aim)));
      };
      cell = cells.reduce((best, k) => (off(k) < off(best) ? k : best));
      // Already next to this hex: when the pointer aims at the side the unit attacks from now, the attack stays where it is (no walk).
      if (targets.some((t) => t.id === u.id)) {
        const here = cellsOf(active!).filter((c) => distanceBetween(c, origin) === 1);
        if (here.length && Math.min(...here.map(off)) <= off(cell)) return setApproach(null);
      }
    } else if (targets.some((t) => t.id === u.id)) return setApproach(null);
    else cell = cells.reduce((best, k) => (moves.get(k)! < moves.get(best)! ? k : best));
    if (approach?.targetId !== u.id || approach.cell !== cell) setApproach({ targetId: u.id, cell });
  }
  /** The attack that follows the approach step, once the unit has walked there. */
  const pendingAttack = useRef<{ unitId: string; targetId: string; useAbility: boolean; at: number } | null>(null);
  useEffect(() => {
    const p = pendingAttack.current;
    if (!p) return;
    // The walk ended the activation (a trap, a fall): the attack is off, it must not pass to whoever acts next.
    if (act?.unitId !== p.unitId) {
      pendingAttack.current = null;
      return setStriking(false);
    }
    if (!myTurn || !act.moved) return;
    pendingAttack.current = null;
    if (!targets.some((t) => t.id === p.targetId)) return setStriking(false);
    window.setTimeout(() => {
      setStriking(false);
      onAction({ type: 'battleAttack', targetId: p.targetId, useAbility: p.useAbility });
    }, Math.max(0, p.at - Date.now()));
    // The timer is not cleared on purpose: a second run of this effect (React's development mode) must not lose the attack.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  useEffect(() => setApproach(null), [state]);
  useEffect(() => setStriking(false), [b.activation?.unitId]);
  /**
   * The cursor over a unit: a sword for an attack on a neighbour (ranged units fight adjacent enemies too),
   * an arrow for a shot, and a crossed-out arrow when an obstacle hides an enemy from a ranged unit
   * that could otherwise shoot (nobody next to it).
   */
  const unitCursorOf = (u: BattleUnit, approachable: boolean, engaged: boolean): string => {
    if (!active?.pos || !u.pos) return '';
    // A spell is being aimed: the wand over its possible targets, nothing else reacts.
    if (spellNow) return myTurn && !windPick && spellAims.some((t) => t.id === u.id) ? 'cur-spell' : '';
    // A free ability is armed (Dar Życia, Sieć): a wand over every unit it can be cast on.
    if (freeAbility && myTurn && u.alive) {
      const ability = UNITS[active.defId].ability;
      if (ability === 'giftOfLife' && u.side === active.side) return 'cur-spell';
      if (ability === 'web' && u.side !== active.side && unitDistance(active, u) <= ABILITY.webRange) return 'cur-spell';
      if (ability === 'rhythm' && u.side === active.side && u.id !== active.id) return 'cur-spell';
      if (ability === 'roar' && u.side !== active.side && unitDistance(active, u) <= ABILITY.roarRange) return 'cur-spell';
      if ((ability === 'stoneRune' || ability === 'temper') && u.side === active.side && u.id !== active.id && (ability === 'stoneRune' || unitDistance(active, u) === 1)) return 'cur-spell';
      if (ability === 'misleadLight' && u.side !== active.side && unitDistance(active, u) <= ABILITY.misleadRange) return 'cur-spell';
      if (ability === 'viyGaze' && u.side !== active.side && unitDistance(active, u) <= ABILITY.gazeRange) return 'cur-spell';
      if (ability === 'bellOfGlass' && u.side !== active.side && unitDistance(active, u) <= ABILITY.bellRange && (u.status.frost ?? 0) >= 1) return 'cur-spell';
      if (ability === 'beardChill' && u.side !== active.side && unitDistance(active, u) <= ABILITY.beardRange) return 'cur-spell';
      if (ability === 'ravenEye' && u.side !== active.side && unitDistance(active, u) <= ABILITY.ravenRange) return 'cur-spell';
      // Pustynne Cesarstwo: the Sfinks puzzles an enemy in range; the Wezyr, the Dancer and the Rok first pick an ally.
      if (ability === 'riddle' && u.side !== active.side && unitDistance(active, u) <= ABILITY.riddleRange) return 'cur-spell';
      if ((ability === 'sandPortal' || ability === 'mirageMake' || ability === 'rocLift') && !allyPick && sandsAllyTargets(state, active).some((x) => x.id === u.id)) return 'cur-spell';
      // Bractwo Przypływu: the Syrena and the Wąż pull an enemy in range, the Kapłanka shields an ally, the Wiedźma first picks one of the two units she swaps.
      if (ability === 'sirenSong' && u.side !== active.side && unitDistance(active, u) <= ABILITY.songRange) return 'cur-spell';
      if (ability === 'deepCoil' && u.side !== active.side && unitDistance(active, u) <= ABILITY.deepCoilRange) return 'cur-spell';
      if (ability === 'pearlShield' && u.side === active.side) return 'cur-spell';
      if (ability === 'ebbTide' && ebbTargets(state, active).some((x) => x.id === u.id && x.id !== allyPick)) return 'cur-spell';
    }
    // Przypływ: a wand over every ally the active unit may swap places with.
    if (tideOn && myTurn && active && tideTargets(state, active).some((x) => x.id === u.id)) return 'cur-spell';
    // A treasure is being aimed (Eliksir, Zwój, Róg...): the same wand as for an ability, over every unit it can be used on.
    if (targeting && myTurn && u.alive) {
      const k = targeting.kind;
      const own = u.side === side;
      if (((k === 'ownLiving' || k === 'courage' || k === 'teleport') && own) || ((k === 'enemy' || k === 'lightning') && !own) || (k === 'horn' && own && UNITS[u.defId].kind === 'support')) return 'cur-spell';
    }
    if (approachable) return 'cur-melee';
    // A ranged unit shoots even at a neighbour (it must, when one stands next to it), but then it strikes: the sword, not the arrow.
    if (targets.some((t) => t.id === u.id)) return !throwing && (UNITS[active.defId].attackType === 'melee' || unitDistance(active, u) === 1) ? 'cur-melee' : 'cur-ranged';
    const canShoot = myTurn && !act!.attacked && !act!.moveOnly && !act!.hop && !targeting && !freeAbility && UNITS[active.defId].attackType === 'ranged';
    if (!canShoot || u.side === active.side) return '';
    return !engaged && !hasLineOfSight(state, active.pos, u.pos) ? 'cur-blocked' : '';
  };
  /** Approach cells and cursor of every unit, worked out once per change instead of on each use. */
  const unitInfo = useMemo(() => {
    const engaged = Boolean(active?.pos) && livingUnits(b).some((e) => e.side !== active!.side && unitDistance(active!, e) === 1);
    const out = new Map<string, { approach: HexKey[]; cursor: string }>();
    for (const u of Object.values(b.units)) {
      const approach = approachCellsOf(u);
      out.set(u.id, { approach, cursor: unitCursorOf(u, approach.length > 0, engaged) });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, b, myTurn, active, act, moves, targets, targeting, freeAbility, spellNow, spellAims, allyPick, throwing, tideOn]);
  const approachCells = (u: BattleUnit): HexKey[] => unitInfo.get(u.id)?.approach ?? [];
  const unitCursor = (u: BattleUnit): string => unitInfo.get(u.id)?.cursor ?? '';
  useEffect(preloadAimedCursors, []);
  /** The sword or the arrow over a unit, turned the way the blow or the shot goes; null for an unturned cursor. */
  const aimedOver = (u: BattleUnit): string | null => {
    const kind = ({ 'cur-melee': 'atak', 'cur-ranged': 'strzal', 'cur-blocked': 'strzal_zablokowany' } as Record<string, AimedCursor>)[unitCursor(u)];
    if (!kind || !active?.pos || !u.pos) return null;
    // The sword strikes from the lit approach cell (or from where the attacker stands); shots fly from the shooter.
    const from = kind === 'atak' && approach?.targetId === u.id ? approach.cell : active.pos;
    const a = cellPos(from);
    const t = cellPos(u.pos);
    return aimedCursor(kind, (Math.atan2(t.y - a.y, t.x - a.x) * 180) / Math.PI);
  };
  /** Walking or flying to a cell: the boot or the wing. */
  const moveCursor = active && flies(active) ? 'cur-fly' : 'cur-move';
  const ab = active ? abilityOf(active) : null;
  const abilityReady = Boolean(active && !active.abilityUsed && abilityActive(state));
  const attackAbility = abilityReady && ab !== null && ATTACK_ABILITIES.includes(ab) && (ab !== 'ramBlow' || ramCharged(state, active!));
  const freeAbilityReady = abilityReady && ab !== null && FREE_ABILITIES.includes(ab);

  function reset() {
    setTargeting(null);
    setFreeAbility(false);
    setPloyFrom(null);
    setAllyPick(null);
    setTideMode(false);
  }

  const twoStep = freeAbility && (ab === 'sandPortal' || ab === 'mirageMake' || ab === 'ebbTide');
  // A free ability that works on a cell (Fortel, Tama, Ładunek): the cells it may be aimed at are lit, the next click on one fires it (Fortel: a click on an own trap first picks it up to move).
  const [ployFrom, setPloyFrom] = useState<HexKey | null>(null);
  const cellAbility = freeAbility && myTurn && active && ab !== null && CELL_ABILITIES.includes(ab) ? ab : null;
  const aimCells = useMemo<HexKey[]>(() => {
    // Piaskowa Brama and Lustro Wydm: once the ally is picked, the cells it (or its mirage) may go to.
    const picked = allyPick && active ? b.units[allyPick] : undefined;
    if (freeAbility && active && picked && ab === 'sandPortal') return portalCells(state, active, picked);
    if (freeAbility && active && picked && ab === 'mirageMake') return mirageMakeCells(state, active, picked);
    // Odpływ: once the first unit is picked, the cells of the units it may change places with.
    if (freeAbility && active && picked && ab === 'ebbTide') return ebbTargets(state, active).filter((x) => x.id !== picked.id).map((x) => x.pos!);
    // Przypływ: the cells of the allies the active unit may swap places with.
    if (tideOn && active) return tideTargets(state, active).map((x) => x.pos!);
    if (!cellAbility || !active) return [];
    const own = trapsOf(b, active.side).map((g) => g.cell);
    if (cellAbility === 'blast') return own;
    // Rozsiew: any cell within the Matka's range (the mycelium covers it and its neighbours).
    if (cellAbility === 'spreadSpores') return sporeCells(state, active);
    if (cellAbility === 'dam') return cellsOf(active).flatMap((c) => neighborKeys(c)).filter((k, i, all) => all.indexOf(k) === i && inLayout(b, k) && !b.obstacles.includes(k) && !unitAt(b, k));
    return [...trapZone(b, active.side).filter((k) => mayLayTrap(b, active.side, k)), ...own];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cellAbility, b, active, allyPick, freeAbility, tideOn]);

  // Battle shortcuts: Space ends the activation, Z ability, S treasures.
  const manyRise = Boolean(active && riseChoices(state, active).length > 1);
  const keyState = useRef({ myTurn, attackAbility, freeAbilityReady, ab, spellNow, manyRise, windPick: Boolean(windPick) });
  keyState.current = { myTurn, attackAbility, freeAbilityReady, ab, spellNow, manyRise, windPick: Boolean(windPick) };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || document.querySelector('.overlay:not(.leaving)')) return;
      const k = e.key.toLowerCase();
      const ks = keyState.current;
      if (!ks.myTurn) return;
      if (e.key === 'Escape' && ks.spellNow) {
        if (ks.windPick) setWindAlly(null);
        else setSpell(null);
        return;
      }
      if (k === ' ') {
        e.preventDefault();
        reset();
        onAction({ type: 'endActivation' });
      } else if (k === 'z') {
        if (ks.attackAbility) setUseAbility((v) => !v);
        else if (ks.freeAbilityReady) {
          if (ks.ab && UNTARGETED_ABILITIES.includes(ks.ab)) {
            if (ks.manyRise) setRiseOpen(true);
            else onAction({ type: 'battleAbility' });
          }
          else setFreeAbility((v) => !v);
        }
      } else if (k === 's') setShowItems((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onAction]);

  /** Predicted result of attacking `t` now (shown on hover). */
  function attackPreview(t: BattleUnit, moved = act?.movedDistance ?? 0, leaped = Boolean(act?.leaped)): { text: string; lethal: boolean; parts?: string } {
    if (!active) return { text: '', lethal: false };
    // The engine's own reckoning (reactions in its order), so the preview and the blow always agree.
    // A blow after a jump that is only planned yet: reckoned as if the unit had already jumped (Szalony Skok hits harder).
    const then = leaped && act && !act.leaped ? { ...state, battle: { ...b, activation: { ...act, leaped: true as const } } } : state;
    const p = predictDamage(then, active, t, { useAbility: useAbility && attackAbility, movedDistance: moved });
    if (p.shield) return { text: 'Tarcza zablokuje', lethal: false };
    const note = p.bearGuard === 'ally' ? ` (${UNITS[p.victim.defId].name} przyjmie cios)` : p.bearGuard === 'self' ? ' (Opiekun Gaju)' : p.hardHead !== null ? ' (Twardogłowy)' : '';
    const parts = blowParts(unitAttackBase(active), p.base, p.damage);
    if (p.bearGuard === 'ally') return { text: `−${p.damage}${note}`, lethal: false, parts };
    const left = Math.max(0, t.hp - p.damage);
    return p.lethal ? { text: `−${p.damage} · pokona${note}`, lethal: true, parts } : { text: `−${p.damage} → ${left} Ż${note}`, lethal: false, parts };
  }

  // ---------------------------------------------------------------- deployment
  const deploy = useDeployment(b, canAct, anim.walk, b.stage === 'deploy' && canAct && b.needsDeploy[0] && !b.rearrange ? trapSlots(state, b.needsDeploy[0]) : 0, state);
  const { deploySide, picked, setPicked, posOf, placeAt } = deploy;

  /** The reach of the unit under the cursor while Ctrl is held: the cells it can walk to, and the ones it can
   *  hit (melee: from any of those; shooters: only from where they stand, see unitReach). While units
   *  are being set up it is counted from where the player has just put them. */
  const setUp = useMemo(() => (ctrlHeld ? deploy.setUp(state) : state), [ctrlHeld, deploy.placing, deploySide, state]); // eslint-disable-line react-hooks/exhaustive-deps
  const reachOf = ctrlHeld && hover ? livingUnits(setUp.battle!).find((u) => cellsOf(u).includes(hover)) ?? null : null;
  const reach = useMemo(() => (reachOf?.pos ? unitReach(setUp, reachOf) : null), [reachOf, setUp]);
  /** What the two colours mean for this unit: a shooter that walks does not shoot, so its red cells are counted from where it stands. */
  const reachNote = !reach ? null : reach.from === 'walk' ? 'Niebieskie pola: dokąd dojdzie. Czerwone: w co uderzy po dojściu.' : reach.from === 'stand' ? 'Czerwone pola: w co trafi, strzelając z miejsca. Niebieska linia: dokąd dojdzie zamiast strzału (po ruchu może uderzyć wręcz).' : 'Wróg stoi tuż obok, więc strzelec atakuje tylko sąsiednie pola (czerwone). Może też odejść i uderzyć wręcz kogoś innego.';

  function clickUnit(u: BattleUnit): void {
    if (deploySide) {
      if (deploy.mirageMode) return u.side === deploySide ? deploy.mirageAt(u.id) : undefined;
      if (u.side !== deploySide) return;
      // With a unit picked, a click on another of ours swaps the two (as a click on its hex does); on the picked one it lets go.
      else if (picked && picked !== u.id && posOf(u) && deploy.deployable.has(posOf(u)!)) placeAt(posOf(u)!);
      else setPicked(picked === u.id ? null : u.id);
      return;
    }
    if (!myTurn || !active) return;
    if (spellNow) {
      if (!spellAims.some((t) => t.id === u.id)) return;
      // Zew Wiatru: the ally is only picked here; the landing hex comes with the next click (an ally that cannot land anywhere is cast at once, the log says why).
      if (spellNow === 'windCall' && windCells(state, u, active).length) return setWindAlly(u.id === windAlly ? null : u.id);
      onAction({ type: 'battleSpell', spell: spellNow, targetId: u.id });
      setSpell(null);
      return;
    }
    if (targeting) return pickForItem(u);
    if (cellAbility) return clickCell(u.pos ?? '');
    if (tideOn) {
      if (tideTargets(state, active).some((x) => x.id === u.id)) onAction({ type: 'battleTideSwap', targetId: u.id });
      reset();
      return;
    }
    if (twoStep) {
      if (allyPick) return clickCell(u.pos ?? '');
      if ((ab === 'ebbTide' ? ebbTargets(state, active) : sandsAllyTargets(state, active)).some((x) => x.id === u.id)) setAllyPick(u.id);
      return;
    }
    if (freeAbility) {
      onAction({ type: 'battleAbility', targetId: u.id });
      reset();
      return;
    }
    const inReach = targets.some((t) => t.id === u.id);
    if (inReach && !(approach?.targetId === u.id && approachCells(u).includes(approach.cell))) {
      onAction({ type: 'battleAttack', targetId: u.id, useAbility: useAbility && attackAbility });
      setUseAbility(false);
      return;
    }
    if (approach?.targetId === u.id && approachCells(u).includes(approach.cell)) {
      const steps = movePath(state, active, approach.cell).length - 1;
      pendingAttack.current = { unitId: active.id, targetId: u.id, useAbility: useAbility && attackAbility, at: Date.now() + scaledMs(steps * WALK_STEP_MS) };
      setUseAbility(false);
      setApproach(null);
      setStriking(true);
      const tail = approachTailAt(approach.cell, cellsOf(u));
      onAction({ type: 'battleMove', to: approach.cell, ...(tail ? { tail } : {}) });
      return;
    }
    // A touch has no pointer to aim with: the first tap shows where the attack would come from, the second attacks. (A unit's card is under the
    // right button, never under this click.)
    if (approachCells(u).length) aimApproach(u, null);
  }

  function clickCell(k: HexKey): void {
    if (deploySide && deploy.trapMode) return deploy.trapAt(k);
    if (deploySide && deploy.mirageMode) {
      const own = Object.values(b.units).find((u) => u.side === deploySide && (posOf(u) === k || u.pos === k || u.tail === k));
      if (own) deploy.mirageAt(own.id);
      return;
    }
    if (deploySide) {
      const own = deploy.unitOnCell(k);
      if (own && !picked) setPicked(own);
      else placeAt(k);
      return;
    }
    if (windPick && spellNow) {
      if (!windAim.includes(k)) return;
      onAction({ type: 'battleSpell', spell: spellNow, targetId: windPick.id, cell: k });
      setWindAlly(null);
      setSpell(null);
      return;
    }
    if (twoStep && allyPick && active) {
      if (!aimCells.includes(k)) return;
      onAction({ type: 'battleAbility', targetId: allyPick, cell: k });
      reset();
      return;
    }
    if (cellAbility && active) {
      if (!aimCells.includes(k)) return;
      const ownTrap = trapsOf(b, active.side).some((g) => g.cell === k);
      if (cellAbility === 'ploy' && ownTrap) return setPloyFrom(k === ployFrom ? null : k);
      onAction({ type: 'battleAbility', cell: k, ...(cellAbility === 'ploy' && ployFrom ? { from: ployFrom } : {}) });
      reset();
      return;
    }
    const u = unitAt(b, k);
    if (u) return clickUnit(u);
    if (!myTurn) return;
    if (targeting?.kind === 'teleport' && targeting.unitId) {
      onAction({ type: 'battleItem', itemId: targeting.itemId, targetId: targeting.unitId, to: k });
      reset();
      return;
    }
    if (hops.includes(k)) return onAction({ type: 'battleHop', to: k });
    if (moves.has(k)) onAction({ type: 'battleMove', to: k, ...(previewTail && hoverPreview === k ? { tail: previewTail } : {}) });
    // A cell only the tail of a large unit can reach: the unit walks to the nearest head that puts its tail there.
    else if (tailReach.has(k)) onAction({ type: 'battleMove', to: tailReach.get(k)!, tail: k });
  }

  /** A tap on a cell with nothing to do, within a finger's width of a unit that can be attacked: that unit is meant (the units are small on a phone). */
  function touchTarget(k: HexKey, e: React.MouseEvent): BattleUnit | null {
    if ((e.nativeEvent as PointerEvent).pointerType !== 'touch' || !myTurn || deploySide || spellNow || targeting || freeAbility || tideOn) return null;
    if (unitAt(b, k) || moves.has(k) || hops.includes(k) || tailReach.has(k)) return null;
    let best: { u: BattleUnit; d: number } | null = null;
    for (const t of targets) {
      const r = document.querySelector(`[data-unit="${t.id}"]`)?.getBoundingClientRect();
      if (!r) continue;
      const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (d <= 16 && (!best || d < best.d)) best = { u: t, d };
    }
    return best?.u ?? null;
  }

  /** Right click on a cell the active large unit can move to: show the next possible tail cell. */
  function altCell(k: HexKey) {
    if (moves.has(k) && active && isLarge(state, active)) {
      setHover(k);
      setTailPick((n) => n + 1);
    }
  }

  function pickForItem(u: BattleUnit) {
    const t = targeting!;
    const fire = (extra: Partial<Extract<Action, { type: 'battleItem' }>>) => {
      onAction({ type: 'battleItem', itemId: t.itemId, ...extra });
      reset();
    };
    if (t.kind === 'ownLiving' && u.side === side && u.alive) fire({ targetId: u.id });
    else if (t.kind === 'enemy' && u.side !== side) fire({ targetId: u.id });
    else if (t.kind === 'lightning' && u.side !== side) {
      const picks = t.picks.includes(u.id) ? t.picks : [...t.picks, u.id];
      if (picks.length >= 2) fire({ targetIds: picks });
      else setTargeting({ ...t, picks });
    } else if (t.kind === 'courage' && u.side === side) {
      const picks = [...t.picks, u.id];
      if (picks.length >= 2) fire({ targetIds: picks });
      else setTargeting({ ...t, picks });
    } else if (t.kind === 'teleport' && u.side === side) setTargeting({ ...t, unitId: u.id });
    else if (t.kind === 'horn' && u.side === side && UNITS[u.defId].kind === 'support') {
      if (t.mode === 'extra') fire({ targetId: u.id, hornMode: 'extra' });
      else setTargeting({ ...t, unitId: u.id });
    }
  }

  const living = livingUnits(b);
  const tailOnly = hover && !moves.has(hover) ? tailReach.get(hover) ?? null : null;
  const hoverPreview = hover && active && moves.has(hover) ? hover : tailOnly;
  const tailChoices = hoverPreview && active && isLarge(state, active) ? tailOptions(b, active, hoverPreview) : [];
  const previewTail = tailOnly ? hover : tailChoices.length ? tailChoices[tailPick % tailChoices.length] : null;
  // A large unit walking up to attack: where its tail will lie (the tail the move names, see approachTailAt).
  const approachTail = approach && active && isLarge(state, active) ? (approachTailAt(approach.cell, cellsOf(b.units[approach.targetId])) ?? null) : null;
  const breathPreview = useAbility && ab !== null && isBreath(ab) && active ? targets.map((t) => breathSecondTarget(state, active, t)).filter(Boolean) : [];

  const keyCell = useKeyCursor({
    enabled: myTurn || Boolean(deploySide),
    start: () => active?.pos ?? [...deploy.deployable][0] ?? geo.cells[Math.floor(geo.cells.length / 2)],
    has: (k) => geo.cellPoints.has(k),
    onMove: setHover,
    // A unit stands over its cells, so the pointer always clicks the unit there, not the cell.
    onEnter: (k) => {
      const unit = livingUnits(b).find((u) => (deploySide ? posOf(u) : u.pos) === k || (!deploySide && u.tail === k));
      if (unit) clickUnit(unit);
      else clickCell(k);
    },
  });

  /** The note over a unit under the pointer: the blow it would take, or why it cannot be shot. */
  const previewOf = (u: BattleUnit): { text: string; lethal: boolean; parts?: string } | null => {
    const approaching = approach?.targetId === u.id && active ? approach.cell : null;
    if (hover !== u.pos && !approaching) return null;
    // Aiming a spell: the spell's own result, never the active unit's weapon blow.
    if (spellNow) return spellAims.some((t) => t.id === u.id) ? spellPreview(state, spellNow, u) : null;
    // The approach first: a target already next to the unit can still be hit from its far side (a walk, so a charge counts).
    if (approaching) return attackPreview(u, moves.get(approaching) ?? movePath(state, active!, approaching).length - 1, leapOnlyCells(state, active!).has(approaching));
    if (targets.some((t) => t.id === u.id)) return attackPreview(u);
    return unitCursor(u) === 'cur-blocked' ? { text: 'Przeszkoda zasłania cel', lethal: false } : null;
  };

  const sides: Side[] = [b.attacker, b.defender];
  return (
    <div className="screen slate screen-enter play">
      <div className="battle-curtain" />
      <div className="main-row battle-row play-row">
        <SidePanel s={sides[0]} state={state} active={active} onUnit={clickUnit} />
        <ArenaBoard
          aims={spellNow && !windPick ? spellAims : []}
          state={state}
          wrapRef={wrapRef}
          view={view}
          scale={scale}
          zoomed={zoom > 1.01}
          zoomControls={phone ? (
            <div style={{ position: 'absolute', left: 8, top: 8, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 5 }}>
              <button className="btn plate parch zoom-btn" aria-label="Przybliż arenę" data-arena-zoom-in disabled={zoom >= MAX_ARENA_ZOOM - 0.01} onClick={() => setZoom((z) => Math.min(MAX_ARENA_ZOOM, z * 1.3))}>+</button>
              <button className="btn plate parch zoom-btn" aria-label="Oddal arenę" data-arena-zoom-out disabled={zoom <= 1.01} onClick={() => setZoom((z) => Math.max(1, z / 1.3))}>−</button>
            </div>
          ) : null}
          anim={anim}
          deploy={deploy}
          aimCells={windPick ? windAim : aimCells}
          ployFrom={ployFrom}
          targeting={targeting}
          hover={hover}
          setHover={setHover}
          active={active}
          living={living}
          moves={shownMoves}
          hops={hops}
          targets={windPick ? [] : spellNow ? spellAims : targets}
          hoverPreview={hoverPreview}
          moveCursor={moveCursor}
          approach={approach}
          setApproach={setApproach}
          reach={reach ?? NO_REACH}
          reachNote={reachNote}
          reachFrom={reach?.from ?? null}
          breathPreview={breathPreview}
          approachCells={approachCells}
          unitCursor={unitCursor}
          aimedOver={aimedOver}
          previewOf={previewOf}
          aimApproach={aimApproach}
          keyCell={keyCell}
          onCell={clickCell}
          touchTarget={touchTarget}
          attackNow={attackNow}
          acting={acting}
          onCellAlt={altCell}
          previewTail={previewTail}
          approachTail={approachTail}
          onUnit={clickUnit}
          catapult={catapult}
          onCatapult={(cell) => { sfx.play('catapult'); onAction({ type: 'battleCatapult', cell }); }}
        />
        <SidePanel s={sides[1]} state={state} active={active} onUnit={clickUnit} />
      </div>

      <ActivationBar
        state={state}
        active={active}
        hint={(windPick ? `Czar ${SPELLS[spellNow!].name}: wskaż pole lądowania (Esc: inny sojusznik) · ` : spellNow ? `Czar ${SPELLS[spellNow].name}: wskaż ${SPELLS[spellNow].target === 'enemy' ? 'wroga' : 'sojusznika'} · ` : '') + (catapult.length ? 'Katapulta gotowa: wskaż mur, bramę lub wieżyczkę · ' : '') + activationHint(b, { deploySide, trapMode: deploy.trapMode, mirageMode: deploy.mirageMode, mirageSlots: deploy.mirageSlots, picked, myTurn, moves: moves.size, leap: Boolean(active && moves.size && leapOnlyCells(state, active).size), targets: targets.length, sideName: (t) => sideName(state, t) })}
        myTurn={myTurn}
        deploySide={deploySide}
        placing={deploy.placing}
        trapSlots={deploy.slots}
        traps={deploy.traps}
        trapMode={deploy.trapMode}
        setTrapMode={deploy.setTrapMode}
        mirage={deploy.mirageSlots ? { slots: deploy.mirageSlots, choice: deploy.mirageChoice, mode: deploy.mirageMode, setMode: deploy.setMirageMode, changed: deploy.mirageChanged } : undefined}
        attackAbility={attackAbility}
        useAbility={useAbility}
        setUseAbility={setUseAbility}
        freeAbilityReady={freeAbilityReady}
        freeAbility={freeAbility}
        setFreeAbility={setFreeAbility}
        riseOpen={riseOpen}
        setRiseOpen={setRiseOpen}
        allyPick={twoStep ? allyPick : null}
        tideSwap={tideReady}
        tideMode={tideOn}
        setTideMode={(v) => {
          setFreeAbility(false);
          setAllyPick(null);
          setTideMode(v);
        }}
        mirageSwap={Boolean(myTurn && active && mirageSwapReady(state, active))}
        onAction={onAction}
        reset={reset}
        footer={footer}
      />

      {myTurn && side && (
        <ItemsPanel
          state={state}
          side={side}
          active={active!}
          targeting={targeting}
          setTargeting={setTargeting}
          freeAbility={freeAbility}
          ab={ab}
          showItems={showItems}
          setShowItems={setShowItems}
          onAction={onAction}
          onShowCard={onShowCard}
          reset={reset}
          magic={state.rules.realm && state.heroes[active!.id] && (state.heroes[active!.id].spells ?? []).some((id) => SPELLS[id].where === 'battle') ? { open: spellsOpen, setOpen: setSpellsOpen, castable, onPick: (id) => setSpell(id) } : undefined}
        />
      )}
    </div>
  );
}

const distanceBetween = (a: HexKey, b: HexKey) => distance(parseKey(a), parseKey(b));
