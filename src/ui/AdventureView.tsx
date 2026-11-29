import { raceOf } from '../engine/teams';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { heroLabel } from '../engine/realm';
import { shardsOf, shardTotal } from '../engine/empire';
import { MAGIC, manaOf, maxMana, portalTarget, SPELLS } from '../engine/magic';
import { FACTION_NAMES, itemDef, TERRAIN_COST, TERRAIN_NAMES, UNITS, type FactionId, type TeamId } from '../engine/data';
import { activeHero, heroesAt, hordeMayFightGuardian, isChildHero, legalHeroMoves, moveAllowance, moveBreakdown, reviveSpots, sneakMoves, gateMoves } from '../engine/game';
import { fightLevelAt } from './fightBadges';
import { EnemyPill, FightPill } from './fightBadges';
import type { FightLevel } from '../engine/difficulty';
import { HeroGrowth, HeroSheet, PackDialog, XpIcon } from './growthUi';
import { ChestFrame, groupTreasures, TreasureButton, TreasureSlot } from './TreasureButton';
import { ReviveDialog } from './ReviveDialog';
import { SettlementDialog } from './SettlementDialog';
import { BUILDING_NAMES, chestPreview, garrisonAt, hasParent, hutPayable, KINGDOM, goldOf, incomeBreakdown, incomeOf, settlementAt } from '../engine/kingdom';
import { ECONOMY, MINE_NAMES, OBJECT_NAMES, OBJECTS, objectReady, RESOURCE_NAMES, thingsText, type ResourceId } from '../engine/economy';
import { RESOURCE_ICON, ResourceStrip } from './resources';
import { ManaIcon } from './SpellBook';
import { sfx } from './sfx';
import { ARTIFACT_BY_ID } from '../engine/sites';
import { heroTileCost, passTargets, SHARDS_ID, SITE } from '../engine/sites';
import { controlHolder, controlWeight, objectiveOf, OBJECTIVES } from '../engine/objectives';
import { parseKey, type HexKey } from '../engine/hex';
import { mapNeighbors } from '../engine/map';
import { isDigital, type Action, type GameState, type Tile } from '../engine/types';
import { itemArt } from './statScale';
import { details, useDetailsShown } from './details';
import { aimedCursor } from './cursors';
import { figureFor, FigureLayer, type Piece } from './FigureLayer';
import { StatIcon, StatText, ThingIcon } from './markers';
import { RoundTrack } from './RoundTrack';
import { roundWarning, roundExplained } from './roundWarning';
import { ACTIVE_FIGURE_RING, asset, COMPACT_QUERY, FACTION_RING, Frame, hasTileArt, landPicture, Medal, Modal, Pips, Portrait, Ribbon, SIDE_RING, tileImage, useMedia } from './common';

interface Props {
  state: GameState;
  viewer: TeamId | null;
  canAct: boolean;
  onAction: (a: Action) => void;
  onPath: (steps: HexKey[], hostile: boolean) => void;
  onShowCard: (unitId: string) => void;
  footer: React.ReactNode;
  /** Family mode: the hex the hint points at (a pulsing ring). */
  hintHex?: HexKey | null;
  /** What heroes just took from the map: floats up over the hero for a moment. */
  loot?: LootFloat[];
  /** Light effects over hexes (map spells, a shard, the Iskra). */
  mapFx?: Array<{ key: number; kind: string; hex: HexKey }>;
  /** The faction whose settlement window is open (null when none): the music of that faction plays there. */
  onSettlementRace?: (race: FactionId | null) => void;
}

export interface LootFloat {
  key: number;
  heroId: string;
  gold?: number;
  res?: Partial<Record<ResourceId, number>>;
  /** Experience points just gained: "+X <icon>". */
  xp?: number;
}

/** The biggest hex a player can zoom the map to (pixels across). */
const MAX_HEX_W = 150;
/** The Boss's lair and the Artifact use a crystal record, but only a real crystal (and the Artifact) is drawn as one. */
const showsCrystal = (c: { id: string; decoy?: boolean }) => !c.decoy && c.id !== 'boss';

/** Cheapest paths the active hero can still walk this turn (revealed hexes only). */
export function reachablePaths(state: GameState): Map<HexKey, { cost: number; path: HexKey[]; hostile: boolean }> {
  const hero = activeHero(state);
  const out = new Map<HexKey, { cost: number; path: HexKey[]; hostile: boolean }>();
  if (!hero || state.phase !== 'adventure') return out;
  // A reserve hero coming in: any of its entry hexes, one click each (not in a turn already spent on a battle).
  if (hero.entering) {
    if (state.turnBattleDone) return out;
    for (const k of hero.entering) out.set(k, { cost: 0, path: [hero.pos, k], hostile: false });
    return out;
  }
  out.set(hero.pos, { cost: 0, path: [hero.pos], hostile: false });
  const open = [hero.pos];
  while (open.length) {
    open.sort((a, b) => out.get(a)!.cost - out.get(b)!.cost);
    const cur = open.shift()!;
    const base = out.get(cur)!;
    if (base.hostile) continue;
    for (const n of mapNeighbors(state.tiles, cur)) {
      const t = state.tiles[n];
      const c = heroTileCost(hero, t);
      if (!t.revealed || c === null) continue;
      const there = heroesAt(state, n);
      const foes = there.some((h) => h.faction !== hero.faction);
      // One hero per hex (as in the engine's heroMoves): a hex held by an ally is closed, so it is neither a goal nor a way through (no cost hint on it).
      if (!foes && there.length && t.home !== hero.faction) continue;
      const guarded = Boolean(t.crystalId && state.crystals[t.crystalId].guardian);
      if (guarded && hero.faction === 'horde' && !hordeMayFightGuardian(state, t.crystalId!)) continue;
      const hostile = foes || guarded || Boolean(garrisonAt(state, n, hero.faction));
      // A fight is entered like any hex, at its terrain cost; the walk stops there.
      const cost = base.cost + c;
      if (cost > state.movePoints) continue;
      const old = out.get(n);
      if (!old || cost < old.cost) {
        out.set(n, { cost, path: [...base.path, n], hostile });
        if (!open.includes(n)) open.push(n);
      }
    }
  }
  out.delete(hero.pos);
  return out;
}

export function AdventureView({ state, viewer, canAct, onAction, onPath, onShowCard, footer, hintHex, loot = [], mapFx = [], onSettlementRace }: Props) {
  const detailsShown = useDetailsShown();
  const compact = useMedia(COMPACT_QUERY);
  // A finger has no hover: the tapped hex is described in a strip instead of a note beside it.
  const touch = useMedia('(hover: none)');
  const boardRef = useRef<HTMLDivElement>(null);
  /** The hexes' board inside the scrolled area. */
  const mapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 800, h: 600, measured: false });
  const [selected, setSelected] = useState<HexKey | null>(null);
  const [hover, setHover] = useState<HexKey | null>(null);
  /** The hex last touched with a finger (a finger has no hover). */
  const [touched, setTouched] = useState<HexKey | null>(null);
  const [mapPicks, setMapPicks] = useState<{ itemId: string; picks: HexKey[] } | null>(null);
  const [resPick, setResPick] = useState<string | null>(null);
  /** The hero's sheet (left click on the portrait), the gear and backpack window, and the treasure list. */
  const [sheet, setSheet] = useState(false);
  /** Whose sheet is open (a hero of the same faction as the active one); the active hero when null. */
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [packOpen, setPackOpen] = useState(false);
  const [treasuresOpen, setTreasuresOpen] = useState(false);
  /** Level 3: the settlement window. */
  const [settlementOpen, setSettlementOpen] = useState<string | null>(null);
  // The music follows the settlement window: the faction whose land the settlement stands on (App picks the theme).
  const openLand = settlementOpen ? state.kingdom?.settlements[settlementOpen]?.land : undefined;
  useEffect(() => {
    onSettlementRace?.(openLand ? raceOf(state, openLand) : null);
    return () => onSettlementRace?.(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openLand]);
  const [flash, setFlash] = useState<HexKey | null>(null);
  /** A fallen hero being revived: the player picks a free hex next to the active hero. */
  const [revive, setRevive] = useState<{ itemId: string; unitId: string } | null>(null);
  /** Brama Wydm (the Desert Empire): the gate is open and the next click on a lit hex steps there. */
  const [gatePick, setGatePick] = useState(false);

  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight, measured: true }));
    ro.observe(el);
    setBox({ w: el.clientWidth, h: el.clientHeight, measured: true });
    return () => ro.disconnect();
  }, []);

  const hero = activeHero(state);
  // The board is as wide and tall as the map is (any shape): x counts hex widths from the leftmost hex, y rows from the top one.
  const extent = useMemo(() => {
    let x0 = Infinity, x1 = -Infinity, r0 = Infinity, r1 = -Infinity;
    for (const k of Object.keys(state.tiles)) {
      const { q, r } = parseKey(k);
      x0 = Math.min(x0, q + r / 2); x1 = Math.max(x1, q + r / 2); r0 = Math.min(r0, r); r1 = Math.max(r1, r);
    }
    return { x0, cols: x1 - x0 + 1, r0, rows: r1 - r0 + 1 };
  }, [state.tiles]);
  const rows = extent.rows;
  // Path the active hero walked this turn (drawn as a flowing dotted line). It grows from one render to the next,
  // so it is state adjusted during render (React re-renders at once, before anything is drawn).
  const [trail, setTrail] = useState<{ turn: string; hexes: HexKey[] }>({ turn: '', hexes: [] });
  if (hero && !hero.entering) {
    const turn = `${state.round}:${state.turnIndex}:${hero.id}`;
    if (trail.turn !== turn) setTrail({ turn, hexes: [hero.pos] });
    else if (trail.hexes[trail.hexes.length - 1] !== hero.pos) setTrail({ turn, hexes: [...trail.hexes, hero.pos] });
  }

  // Only hexes revealed since the previous render turn over (not the whole map on remount).
  const seenRevealed = useRef<Set<HexKey> | null>(null);
  const nowRevealed = useMemo(() => new Set(Object.values(state.tiles).filter((t) => t.revealed).map((t) => t.key)), [state.tiles]);
  const freshlyRevealed = new Set<HexKey>();
  if (seenRevealed.current) for (const k of nowRevealed) if (!seenRevealed.current.has(k)) freshlyRevealed.add(k);
  useEffect(() => {
    seenRevealed.current = nowRevealed;
  }, [nowRevealed]);
  // Fit the triangle into the frame; on phones start with finger-sized hexes and let the map scroll.
  // Phones can zoom (buttons, two fingers) between the whole map and big hexes.
  const fitW = Math.min(118, (box.w - 24) / extent.cols, (box.h - 24) / (1.1547 * (0.75 * (rows - 1) + 1)));
  const [zoomW, setZoomW] = useState<number | null>(null);
  const W = Math.max(fitW, Math.min(MAX_HEX_W, zoomW ?? MAX_HEX_W));
  const H = W * 1.1547;
  const boardW = extent.cols * W;
  const boardH = H + (rows - 1) * 0.75 * H;
  // The round track lies over the top left corner of the view. The map can be scrolled that much past its left and top edge, so whatever
  // is under the track can be brought out. Normally the view stands at (padX, padY), where the extra room is out of sight.
  const trackSize = Math.max(120, Math.min(218, box.w * 0.195, box.h * 0.31));
  const padX = compact ? 0 : Math.round(trackSize + 40);
  const warning = roundWarning(state.round, state.roundLimit);
  const padY = compact ? 0 : Math.round(trackSize * 0.95 + (warning ? 64 : 44));
  const placedPad = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el || !box.measured) return;
    el.scrollLeft += padX - placedPad.current.x;
    el.scrollTop += padY - placedPad.current.y;
    placedPad.current = { x: padX, y: padY };
  }, [box.measured, padX, padY]);

  // Zooming keeps the point of the map under the cursor (or in the middle of the view) where it was.
  const zoomAnchor = useRef<{ fx: number; fy: number; x: number; y: number; minX: number; minY: number } | null>(null);
  const dragged = useRef(false);
  const zoomTo = (w: number, at?: { x: number; y: number }) => {
    const el = boardRef.current;
    const map = mapRef.current;
    if (el && map) {
      const { x, y } = at ?? { x: el.clientWidth / 2, y: el.clientHeight / 2 };
      zoomAnchor.current = { fx: (el.scrollLeft + x - map.offsetLeft) / Math.max(1, map.offsetWidth), fy: (el.scrollTop + y - map.offsetTop) / Math.max(1, map.offsetHeight), x, y,
        // Zooming goes past the map's left or top edge only when the view already is there.
        minX: el.scrollLeft < padX ? 0 : padX, minY: el.scrollTop < padY ? 0 : padY };
    }
    setZoomW(Math.max(fitW, Math.min(MAX_HEX_W, w)));
  };
  useLayoutEffect(() => {
    const el = boardRef.current;
    const map = mapRef.current;
    const a = zoomAnchor.current;
    if (!el || !map || !a) return;
    zoomAnchor.current = null;
    // Zoomed all the way out: back to the normal view of the whole map.
    const whole = W <= fitW + 0.5;
    el.scrollLeft = whole ? padX : Math.max(a.minX, map.offsetLeft + a.fx * map.offsetWidth - a.x);
    el.scrollTop = whole ? padY : Math.max(a.minY, map.offsetTop + a.fy * map.offsetHeight - a.y);
  }, [W]);
  // Two fingers on the map zoom it (the page itself does not zoom there).
  const pinch = useRef<{ d: number; w: number } | null>(null);
  const zoomRef = useRef(zoomTo);
  zoomRef.current = zoomTo;
  const wRef = useRef(W);
  wRef.current = W;
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const spread = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    const start = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch.current = { d: spread(e), w: wRef.current };
    };
    const move = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinch.current) return;
      e.preventDefault();
      zoomRef.current(pinch.current.w * (spread(e) / pinch.current.d));
    };
    const end = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch.current = null;
    };
    // Mouse wheel zooms around the cursor; dragging with the left button scrolls (a drag never counts as a click).
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomRef.current(wRef.current * (e.deltaY < 0 ? 1.15 : 1 / 1.15), { x: e.clientX - rect.left, y: e.clientY - rect.top });
    };
    let drag: { x: number; y: number; sl: number; st: number; moved: boolean } | null = null;
    const down = (e: MouseEvent) => {
      if (e.button !== 0) return;
      dragged.current = false;
      drag = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false };
    };
    const drive = (e: MouseEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      el.scrollLeft = drag.sl - dx;
      el.scrollTop = drag.st - dy;
    };
    const up = () => {
      if (drag?.moved) dragged.current = true;
      drag = null;
    };
    const swallow = (e: MouseEvent) => {
      if (!dragged.current) return;
      dragged.current = false;
      e.stopPropagation();
      e.preventDefault();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('mousedown', down);
    window.addEventListener('mousemove', drive);
    window.addEventListener('mouseup', up);
    el.addEventListener('click', swallow, true);
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('mousedown', down);
      window.removeEventListener('mousemove', drive);
      window.removeEventListener('mouseup', up);
      el.removeEventListener('click', swallow, true);
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, []);
  const gates = useMemo(() => (canAct ? gateMoves(state) : []), [state, canAct]);
  const reviveAt = useMemo(() => (revive && hero ? reviveSpots(state, hero) : gatePick && gates.length ? gates : null), [revive, hero, state, gatePick, gates]);
  useEffect(() => setGatePick(false), [hero?.id, gates.length === 0]);
  const reach = useMemo(() => {
    if (!canAct) return new Map();
    // While placing a revived hero (or stepping through the Brama Wydm) the highlighted hexes are the spots it may go to, not the walk.
    if (reviveAt && hero) return new Map(reviveAt.map((k) => [k, { cost: 0, path: [hero.pos, k], hostile: false }]));
    return reachablePaths(state);
  }, [state, canAct, reviveAt, hero]);
  /** Hexes the hero may step on next, and whether stepping there is a walk or a fight. */
  const legal = useMemo(() => new Map(legalHeroMoves(state).map((m) => [m.to, m.kind])), [state]);
  const preview = hover && reach.get(hover) ? reach.get(hover)!.path : null;
  const tiles = Object.values(state.tiles);
  const pos = (t: Tile) => ({ x: (parseKey(t.key).q + parseKey(t.key).r / 2 - extent.x0) * W, y: (parseKey(t.key).r - extent.r0) * 0.75 * H });
  const trailPoints = trail.hexes.length > 1
    ? trail.hexes.map((k) => {
        const p = pos(state.tiles[k]);
        return `${p.x + W / 2},${p.y + H / 2}`;
      }).join(' ')
    : null;
  /** Where a hero stands on its hex: the middle of the base (heroes sharing a hex stand side by side). */
  const heroSpot = (h: (typeof state.heroes)[string]) => {
    const p = pos(state.tiles[h.pos]);
    const stack = Object.values(state.heroes).filter((o) => o.alive && !o.entering && o.pos === h.pos);
    const i = stack.findIndex((o) => o.id === h.id);
    const stacked = stack.length > 1;
    const spread = stacked ? (i - (stack.length - 1) / 2) * W * 0.3 : 0;
    const size = stacked ? W * 0.56 : W * 0.78;
    return { x: p.x + W / 2 + spread, y: p.y + H * 0.66 - (stacked ? (i % 2) * H * 0.12 : 0), size, spread, i, stacked };
  };
  // When the map scrolls (phones, zoomed in), the active hero comes into view at the start of its turn
  // and whenever it walks out of sight or under the round track.
  const heroAt = hero && !hero.entering ? hero.pos : null;
  useEffect(() => setTouched(null), [hero?.id]);
  useEffect(() => {
    const el = boardRef.current;
    const map = mapRef.current;
    if (!el || !map || !heroAt || !box.measured) return;
    const p = pos(state.tiles[heroAt]);
    const cx = map.offsetLeft + p.x + W / 2;
    const cy = map.offsetTop + p.y + H / 2;
    /** Where the hero is in the view. */
    const x = cx - el.scrollLeft;
    const y = cy - el.scrollTop;
    const margin = Math.min(W * 1.2, el.clientWidth / 4, el.clientHeight / 4);
    // A map that fits the view keeps no distance from its edges.
    const out = (v: number, view: number, size: number) => v < (size > view ? margin : 0) || v > view - (size > view ? margin : 0);
    const underTrack = padX > 0 && x - W * 0.3 < padX && y - H * 0.3 < padY;
    if (!underTrack && !out(x, el.clientWidth, boardW) && !out(y, el.clientHeight, boardH)) return;
    let left = cx - el.clientWidth / 2;
    let top = cy - el.clientHeight / 2;
    // The view stops at the map's left and top edge, unless the hero would stay under the track there.
    if (cx - Math.max(padX, left) - W * 0.3 >= padX || cy - Math.max(padY, top) - W * 0.3 >= padY) {
      left = Math.max(padX, left);
      top = Math.max(padY, top);
    }
    el.scrollTo?.({ left, top, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hero?.id, heroAt, fitW, box.measured]);

  const figurePieces: Piece[] = Object.values(state.heroes)
    .filter((h) => h.alive && !h.entering && figureFor(h.id))
    .map((h): Piece => {
      const { x, y, size } = heroSpot(h);
      return { key: h.id, unitId: h.id, x, y, size, moveMs: 300, ring: hero?.id === h.id ? ACTIVE_FIGURE_RING : null };
    })
    // Guardians stand by the crystals they keep, on revealed hexes, the crystal glowing in front of them.
    .concat(
      Object.values(state.crystals)
        .filter((c) => c.guardian && figureFor(c.guardian) && state.tiles[c.at]?.revealed)
        .map((c): Piece => {
          const p = pos(state.tiles[c.at]);
          return { key: `guard-${c.id}`, unitId: c.guardian!, x: p.x + W / 2, y: p.y + H * 0.6, size: W * 0.72 };
        }),
    );
  const inventory = viewer ? state.factions[viewer].inventory.map((id) => state.items[id]) : [];
  const usableTreasure = (kind: string) => canAct && hero?.faction === viewer && itemDef(kind as import('../engine/data').ItemKind, isDigital(state.rules)).usableIn.includes('map') && (kind !== 'resurrection' || deadUnits.length + spentHeroes.length > 0);

  /** The cursor over a hex says what a click does: walk there, start a fight, or pick it (map, revival). */
  function hexCursor(k: HexKey): string {
    if (mapPicks) return state.tiles[k].revealed ? 'cur-idle' : 'cur-pointer';
    if (!canAct) return 'cur-idle';
    if (reviveAt) return reviveAt.includes(k) ? 'cur-pointer' : 'cur-idle';
    const r = reach.get(k);
    if (r) return r.hostile ? 'cur-melee' : 'cur-move';
    if (legal.has(k)) return legal.get(k) === 'move' ? 'cur-move' : 'cur-melee';
    return 'cur-idle';
  }

  /** Over a hex where walking in starts a fight: the sword turned from the hero towards it. */
  function fightCursor(k: HexKey, plain: string): { cursor?: string } {
    if (!hero || plain !== 'cur-melee') return {};
    const from = pos(state.tiles[hero.pos]);
    const to = pos(state.tiles[k]);
    const cursor = aimedCursor('atak', (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI);
    return cursor ? { cursor } : {};
  }

  /** The last click on a settlement of the viewer's: a second click (or tap) within this time is a double click and opens the settlement window. */
  const lastTownClick = useRef<{ k: HexKey; at: number; timer: number } | null>(null);
  const DOUBLE_CLICK_MS = 380;

  function clickTile(k: HexKey) {
    setSelected(k);
    // The viewer's own settlement: a click selects it, a double click opens its window (whatever the hero stands on); a single click
    // goes on to move the hero as for any hex, but only after the double-click time has passed, so the first click of a double one moves nothing.
    const town = state.tiles[k].place?.kind === 'settlement' ? state.kingdom?.settlements[state.tiles[k].place!.id] : undefined;
    const own = town && viewer && town.owner === viewer && canAct && !mapPicks && !revive && !(hero && isChildHero(state, hero));
    if (own) {
      const last = lastTownClick.current;
      if (last && last.k === k && Date.now() - last.at < DOUBLE_CLICK_MS) {
        window.clearTimeout(last.timer);
        lastTownClick.current = null;
        setSettlementOpen(town.id);
        return;
      }
      if (last) window.clearTimeout(last.timer);
      lastTownClick.current = { k, at: Date.now(), timer: window.setTimeout(() => { lastTownClick.current = null; stepTo(k); }, DOUBLE_CLICK_MS) };
      return;
    }
    if (mapPicks) {
      if (state.tiles[k].revealed) return;
      const picks = mapPicks.picks.includes(k) ? mapPicks.picks.filter((x) => x !== k) : [...mapPicks.picks, k].slice(0, 3);
      setMapPicks({ ...mapPicks, picks });
      return;
    }
    if (!canAct) return;
    if (revive) {
      if (reviveAt?.includes(k)) onAction({ type: 'useMapItem', itemId: revive.itemId, unitId: revive.unitId, targets: [k] });
      setRevive(null);
      return;
    }
    if (gatePick) {
      if (gates.includes(k)) onAction({ type: 'gateHero', to: k });
      setGatePick(false);
      return;
    }
    stepTo(k);
  }

  /** A click on a hex of the map that moves the hero there when it can. */
  function stepTo(k: HexKey) {
    const r = reach.get(k);
    if (r) onPath(r.path.slice(1), r.hostile);
    else if (legal.has(k)) onPath([k], legal.get(k) !== 'move');
  }

  const deadUnits = viewer
    ? [
        ...Object.values(state.heroes).filter((h) => h.faction === viewer && !h.alive && !h.revived).map((h) => h.id),
        ...state.factions[viewer].supportsDead,
      ]
    : [];
  // Heroes who already came back once cannot be revived again: the revive window shows them greyed out with the reason.
  const spentHeroes = viewer ? Object.values(state.heroes).filter((h) => h.faction === viewer && !h.alive && h.revived).map((h) => h.id) : [];

  return (
    <div className="screen slate screen-enter play">
      <div className="main-row play-row">
        <Frame crest className="grow map-frame" innerClass="" innerStyle={{ background: '#0B1416' }}>
          {/* The land of the faction at the screen, behind the map. A touch of blur keeps it in the background (and soft on very wide screens). */}
          <img data-map-backdrop src={asset(landPicture(raceOf(state, viewer ?? 'dawn')))} alt="" style={{ position: 'absolute', inset: -4, width: 'calc(100% + 8px)', height: 'calc(100% + 8px)', objectFit: 'cover', opacity: 0.5, filter: 'blur(1px)' }} />
          <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 140px 50px rgba(4,10,12,0.85)' }} />
          {/* Phones: the round is in the bar below, so the map gets the whole frame. */}
          {/* The track lies over the map (which takes the whole frame): the board and the round label block the pointer, the space around them does not. */}
          <div className="hide-mobile" style={{ position: 'absolute', left: 18, top: 16, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, zIndex: 2, pointerEvents: 'none' }}>
            <div style={{ marginLeft: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <RoundTrack round={state.round} limit={state.roundLimit} ritual={state.ritual} ritualRounds={state.rules.ritualRounds} size={trackSize} />
              <div className="plate parch" style={{ padding: '2px 14px', fontWeight: 700, fontSize: 15, pointerEvents: 'auto', textAlign: 'center' }}>
                {warning && <div data-round-warning={warning.level} style={{ fontWeight: 900, fontSize: 17, color: warning.level === 'last' ? '#9A140C' : '#8A4B00' }}>{warning.text}</div>}
                <div>Runda {state.round} z {state.roundLimit}</div>
              </div>
            </div>
          </div>
          <div ref={boardRef} className="scroll map-scroll" style={{ position: 'absolute', inset: 6, overflow: 'auto', display: 'flex' }}>
            {/* The scrolled area: the view's size at least, plus the room to move the map out from under the track. */}
            <div style={{ display: 'flex', flex: 'none', margin: 'auto', boxSizing: 'content-box', paddingLeft: padX, paddingTop: padY, width: compact ? boardW : Math.max(boardW, box.w), height: compact ? boardH : Math.max(boardH, box.h) }}>
            <div ref={mapRef} style={{ position: 'relative', flex: 'none', margin: 'auto', width: boardW, height: boardH }}>
              {tiles.map((t) => {
                const p = pos(t);
                const r = reach.get(t.key);
                const isSel = selected === t.key;
                const onPath = preview?.includes(t.key);
                const crystal = t.revealed ? Object.values(state.crystals).find((c) => c.at === t.key) : undefined;
                const picked = mapPicks?.picks.includes(t.key);
                const tileDetails = details(() => <TileDetails state={state} k={t.key} />);
                const rim = picked || isSel ? 'linear-gradient(135deg,#F2FCFF,#9EE4FF 40%,#2A6FB0)' : 'linear-gradient(135deg,#FFF0B0 0%,#E2B04A 30%,#9A6A18 62%,#F0CF78 100%)';
                return (
                  <button
                    key={t.key}
                    type="button"
                    className="hexbtn"
                    data-hex={t.key}
                    {...(t.place?.kind === 'settlement' ? { 'data-settlement-hex': t.place.id } : {})}
                    aria-label={tileName(state, t)}
                    onClick={() => clickTile(t.key)}
                    {...tileDetails}
                    onPointerDown={(e) => {
                      tileDetails.onPointerDown(e);
                      if (e.pointerType === 'touch') setTouched(t.key);
                    }}
                    onMouseEnter={() => setHover(t.key)}
                    onMouseLeave={() => setHover(null)}
                    // Only the hexagonal hit area below takes the pointer: rectangular button boxes
                    // overlap the next row, which used to swallow clicks meant for this hex.
                    style={{ position: 'absolute', left: p.x, top: p.y, width: W, height: H, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.6))', pointerEvents: 'none' }}
                  >
                    <div className="hex-clip" style={{ position: 'absolute', inset: 0, background: '#1E1204' }} />
                    <div className="hex-clip" style={{ position: 'absolute', inset: 2, background: rim }} />
                    <div className="hex-clip" style={{ position: 'absolute', inset: W * 0.055, background: '#1E1204' }} />
                    <div key={t.revealed ? 'r' : 'h'} className={`hex-clip ${freshlyRevealed.has(t.key) ? 'flip-in' : ''}`} style={{ position: 'absolute', inset: W * 0.065, overflow: 'hidden', background: '#10201F' }}>
                      <img src={tileImage(t, tileArt(state, t), raceOf(state, t.side))} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: 'scale(1.08)', ...(t.revealed && t.place?.kind === 'object' && state.kingdom && !objectReady(state.kingdom.objects?.[t.place.id] ?? { kind: 'mill' }, state.round) ? { filter: 'saturate(0.4) brightness(0.7)' } : {}) }} />
                      {!t.revealed && <div className="fog" style={{ opacity: 0.18, animationDelay: `${-((t.row * 7 + t.col * 13) % 60)}s` }} />}
                      {(r || onPath) && <div style={{ position: 'absolute', inset: 0, background: onPath ? 'rgba(158,228,255,0.35)' : 'rgba(158,228,255,0.18)', boxShadow: 'inset 0 0 18px rgba(158,228,255,0.7)' }} />}
                    </div>
                    {t.tree && (
                      <>
                        <div className="tree-glow" style={{ ['--glow' as string]: 0.35 + (0.65 * state.factions.dawn.delivered) / state.crystalsNeeded } as React.CSSProperties} />
                        {Array.from({ length: 4 + state.factions.dawn.delivered * 3 }, (_, i) => (
                          <span key={i} className="spark" style={{ left: `${25 + ((i * 37) % 50)}%`, top: `${45 + ((i * 23) % 30)}%`, ['--sx' as string]: `${((i * 17) % 21) - 10}px`, ['--sd' as string]: `${2.4 + (i % 4) * 0.6}s`, ['--sdl' as string]: `${-(i * 0.7)}s` } as React.CSSProperties} />
                        ))}
                      </>
                    )}
                    {state.control?.points.includes(t.key) && <ControlFlag holder={controlHolder(state, t.key)} race={controlHolder(state, t.key) ? raceOf(state, controlHolder(state, t.key)!) : null} centre={state.control.points[0] === t.key} size={W} />}
                    {t.revealed && t.treasureId && (
                      <div className="glint" style={{ position: 'absolute', left: W * 0.12, top: H * 0.24 }} title="Skarb">
                        <img src={asset('ikony/mapa/treasure.webp')} alt="" width={W * 0.34} height={W * 0.34} style={{ display: 'block' }} />
                      </div>
                    )}
                    {hintHex === t.key && <div className="hint-ring" data-hint="hex" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5 }} />}
                    {t.revealed && t.site && !t.site.used && !t.place && (
                      <div style={{ position: 'absolute', left: W * 0.27, top: H * 0.42, width: W * 0.46, height: W * 0.46, pointerEvents: 'none' }} title={`${SITE.names[t.site.kind]}: ${SITE.texts[t.site.kind]}`} data-site={t.site.kind} />
                    )}
                    {t.revealed && t.place && state.kingdom && (
                      <>
                        <div style={{ position: 'absolute', left: W * 0.27, top: H * 0.42, width: W * 0.46, height: W * 0.46, pointerEvents: 'none' }} data-place={t.place.kind} title={placeTitle(state, t.key)} />
                        {placeOwner(state, t) && (
                          <div style={{ position: 'absolute', left: W * 0.5 - W * 0.17, top: H * 0.9 - W * 0.34, zIndex: 3, pointerEvents: 'none' }} data-mine-owner={t.place.kind === 'mine' ? placeOwner(state, t) : undefined} data-settlement-owner={t.place.kind === 'settlement' ? placeOwner(state, t) : undefined}>
                            <OwnerBanner owner={placeOwner(state, t)!} race={raceOf(state, placeOwner(state, t)!)} size={W * 0.34} />
                          </div>
                        )}
                        {t.place.kind === 'settlement' && (state.kingdom.settlements[t.place.id]?.garrison?.length ?? 0) > 0 && (
                          <span data-garrison-badge title="Garnizon broni tej osady" style={{ position: 'absolute', left: W * 0.12, bottom: H * 0.16, zIndex: 3, minWidth: W * 0.17, height: W * 0.17, borderRadius: W * 0.1, background: '#3B2A12', border: '2px solid #F3D27A', color: '#F7EDD2', fontWeight: 800, fontSize: W * 0.11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {state.kingdom.settlements[t.place.id].garrison!.length}
                          </span>
                        )}
                      </>
                    )}
                    {crystal && (
                      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center' }}>
                        {crystal.guardian && !figureFor(crystal.guardian) && <Portrait unitId={crystal.guardian} size={W * 0.5} ring={SIDE_RING.neutral} title={UNITS[crystal.guardian].name} />}
                        {showsCrystal(crystal) && (
                          <div className="twinkle" style={{ marginLeft: crystal.guardian && !figureFor(crystal.guardian) ? -W * 0.12 : 0 }} title="Kryształ">
                            <Medal fill="mBlue" glyph="gCrystal" size={W * 0.28} />
                          </div>
                        )}
                      </div>
                    )}
                    {(() => {
                      const kind = typeBadge(state, t);
                      if (!kind) return null;
                      const w = W * 0.34;
                      return (
                        <svg className={`type-badge ${kind.used ? 'used' : ''}`} data-type-badge={kind.icon} viewBox="0 0 100 50" width={w} height={w / 2} style={{ position: 'absolute', left: W * 0.5 - w / 2, top: H * 0.07 }} aria-hidden="true">
                          <defs><radialGradient id="tbg" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="#3a4a52" /><stop offset="1" stopColor="#12191c" /></radialGradient></defs>
                          <path d="M50 1 L99 29 Q50 71 1 29 Z" fill="url(#tbg)" stroke="#d9a93f" strokeWidth="2.4" strokeLinejoin="round" />
                          <image href={asset(`ikony/mapa/${kind.icon}.webp`)} x="33" y="9" width="34" height="34" />
                        </svg>
                      );
                    })()}
                    {r && !onPath && (
                      <div className="plate parch cost-tag" style={{ position: 'absolute', left: W * 0.57, top: H * 0.65, minWidth: W * 0.18, height: H * 0.15, padding: '0 2px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: W * 0.15, color: r.hostile ? '#8A1A1A' : '#12304E' }}>
                        {r.hostile ? '⚔' : r.cost}
                      </div>
                    )}
                    {(() => {
                      const plain = hexCursor(t.key);
                      const turned = fightCursor(t.key, plain);
                      return <span className={`hex-clip ${turned.cursor ? '' : plain}`} style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'auto', ...turned }} />;
                    })()}
                  </button>
                );
              })}
              {trailPoints && (
                <svg aria-hidden="true" width={boardW} height={boardH} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 6 }}>
                  <polyline
                    points={trailPoints}
                    fill="none"
                    stroke="#1E1204"
                    strokeWidth={W * 0.08}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.5"
                  />
                  <polyline
                    className="trail"
                    points={trailPoints}
                    fill="none"
                    stroke="#F3D27A"
                    strokeWidth={W * 0.04}
                    strokeDasharray="2 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {/* Heroes with a model stand on the board as 3D figures, the rest as portrait tokens; both glide between hexes. */}
              <FigureLayer width={boardW} height={boardH} pieces={figurePieces} style={{ zIndex: 7 }} />
              {Object.values(state.heroes)
                .filter((h) => h.alive && !h.entering)
                .map((h) => {
                  const { x, y, size, spread, i, stacked } = heroSpot(h);
                  const isActive = hero?.id === h.id;
                  if (figureFor(h.id)) {
                    // The figure is on the 3D layer: only the crystal it carries shows here, by its base.
                    return h.crystals.length > 0 ? (
                      <div key={h.id} className="token" style={{ position: 'absolute', left: x + size * 0.3, top: y - size * 0.75, zIndex: 8, pointerEvents: 'none' }}>
                        <Medal fill="mBlue" glyph="gCrystal" size={W * 0.24} />
                      </div>
                    ) : null;
                  }
                  const p = pos(state.tiles[h.pos]);
                  const tokenSize = stacked ? W * 0.48 : W * 0.58;
                  return (
                    <div
                      key={h.id}
                      className={`token ${isActive ? 'active-token' : ''}`}
                      style={{ position: 'absolute', left: p.x + W / 2 - tokenSize / 2 + spread, top: p.y + H * 0.45 - tokenSize / 2 - (stacked ? (i % 2) * H * 0.12 : 0), zIndex: isActive ? 8 : 7, pointerEvents: 'none' }}
                    >
                      <Portrait unitId={h.id} size={tokenSize} ring={FACTION_RING[raceOf(state, h.faction)]} glow={isActive ? '0 0 0 2.5px #9EE4FF, 0 0 14px 4px rgba(158,228,255,0.6)' : '0 0 0 1.5px #1E1204, 0 8px 14px rgba(0,0,0,0.7)'} title={UNITS[h.id].name} />
                      {h.crystals.length > 0 && (
                        <div style={{ position: 'absolute', right: -6, top: -6 }}>
                          <Medal fill="mBlue" glyph="gCrystal" size={W * 0.24} />
                        </div>
                      )}
                    </div>
                  );
                })}
              {mapFx.map((e) => {
                const t = state.tiles[e.hex];
                if (!t) return null;
                const p = pos(t);
                return <span key={e.key} data-map-fx={e.kind} className={`fx-sheet fx-map ${e.kind}`} style={{ left: p.x + W / 2, top: p.y + H * 0.5 }} />;
              })}
              {loot.map((f, n) => {
                const h = state.heroes[f.heroId];
                if (!h?.alive || !state.tiles[h.pos]) return null;
                const p = pos(state.tiles[h.pos]);
                return (
                  <div key={f.key} className="loot-float" data-loot-float={f.heroId} style={{ left: p.x + W / 2, top: p.y - H * 0.05 - n * 26 }}>
                    {f.gold ? <span><img src={asset('ikony/mapa/zloto.webp')} alt="" width={22} height={22} />+{f.gold}</span> : null}
                    {(Object.entries(f.res ?? {}) as Array<[ResourceId, number]>).map(([r, amount]) => (
                      <span key={r}><img src={asset(RESOURCE_ICON[r])} alt="" width={22} height={22} />+{amount}</span>
                    ))}
                    {f.xp ? <span data-xp-float>+{f.xp}<XpIcon size={26} /></span> : null}
                  </div>
                );
              })}
            </div>
            </div>
          </div>
          {compact && (
            <div style={{ position: 'absolute', right: 10, top: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 5 }}>
              <button className="btn plate parch zoom-btn" aria-label="Przybliż mapę" disabled={W >= MAX_HEX_W} onClick={() => zoomTo(W * 1.3)}>+</button>
              <button className="btn plate parch zoom-btn" aria-label="Oddal mapę" disabled={W <= fitW + 0.5} onClick={() => zoomTo(W / 1.3)}>−</button>
            </div>
          )}
          {viewer && (
            <div style={{ position: 'absolute', right: 10, bottom: 10, zIndex: 5 }}>
              <TreasureButton count={inventory.length} onClick={() => setTreasuresOpen(true)} open={treasuresOpen} />
            </div>
          )}
          {touch && !compact && touched && !mapPicks && !detailsShown && <TileStrip state={state} k={touched} reach={reach.get(touched)} heroName={hero ? UNITS[hero.id].name : ''} />}
          {mapPicks && (
            <div className="plate parch" style={{ position: 'absolute', left: '50%', bottom: 16, transform: 'translateX(-50%)', padding: '8px 14px', display: 'flex', gap: 12, alignItems: 'center', zIndex: 4 }}>
              <b>Magiczna Mapa:</b> wybierz do 3 zakrytych pól ({mapPicks.picks.length}/3)
              <button className="btn prim" style={{ padding: '4px 14px', fontSize: 16 }} disabled={!mapPicks.picks.length} onClick={() => { onAction({ type: 'useMapItem', itemId: mapPicks.itemId, targets: mapPicks.picks }); setMapPicks(null); }}>Odkryj</button>
              <button className="btn plate parch" style={{ padding: '4px 10px', fontSize: 16 }} onClick={() => setMapPicks(null)}>Anuluj</button>
            </div>
          )}
        </Frame>

        <Frame className="side side-adv" innerStyle={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {!hero && <div style={{ fontWeight: 800, fontSize: 20, textAlign: 'center' }}>Koniec gry</div>}
          {hero && (
            <div className="hero-head" style={{ display: 'flex', gap: compact ? 8 : 12, alignItems: 'flex-start' }}>
              <div className="hero-ident" style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 'none', maxWidth: compact ? 100 : 170 }}>
                <div style={{ display: 'flex', gap: compact ? 8 : 12, alignItems: 'center' }}>
                  <img src={asset(`cards/crests/${raceOf(state, hero.faction)}.png`)} alt={FACTION_NAMES[raceOf(state, hero.faction)]} title={FACTION_NAMES[raceOf(state, hero.faction)]} style={{ height: compact ? 44 : 64, width: 'auto', flex: 'none' }} />
                  <button className="btn btn-bare" onClick={() => (state.rules.heroGrowth ? setSheet(true) : onShowCard(hero.id))} title={state.rules.heroGrowth ? 'Karta bohatera' : 'Pokaż kartę'} data-hero-portrait>
                    <Portrait unitId={hero.id} size={compact ? 48 : 64} ring={FACTION_RING[raceOf(state, hero.faction)]} glow="0 0 0 2.5px #9EE4FF, 0 0 12px 3px rgba(158,228,255,0.5)" />
                  </button>
                </div>
                {(() => {
                  const owner = hero.playerId ? state.players.find((p) => p.id === hero.playerId)?.name : 'Automat zła';
                  return owner ? <div data-hero-owner title={owner} style={{ fontWeight: 800, fontSize: compact ? 13 : 15, color: ({ horde: '#F08A7A', third: '#E8B04A', fourth: '#B58CE8' } as Record<string, string>)[hero.faction] ?? '#F3D27A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textShadow: '0 1px 2px #000' }}>{owner}</div> : null;
                })()}
              </div>
              <div className="hero-info" style={{ minWidth: 0 }}>
                <div data-hero-name style={{ fontWeight: 800, fontSize: 20, color: '#F3D27A' }}>{heroLabel(hero)}</div>
                {state.rules.empire && (
                  <div data-shards {...details(() => (
                    <div className="plate parch" style={{ width: 280, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <b style={{ fontSize: 18 }}>Odłamki Pierwotnej Iskry</b>
                      <div style={{ fontSize: 15 }}>Niesie ten bohater: <b>{hero.shards ?? 0}</b></div>
                      <div style={{ fontSize: 15 }}>Razem u frakcji: <b>{shardsOf(state, hero.faction)}</b></div>
                      <div style={{ fontSize: 15 }}>Wszystkich w grze: <b>{shardTotal(state)}</b></div>
                    </div>
                  ))} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15 }}>
                    <img src={asset('ikony/mapa/odlamek.webp')} alt="" width={26} height={26} />
                    <b>{hero.shards ?? 0} / {shardsOf(state, hero.faction)} / {shardTotal(state)}</b>
                    {(hero.shards ?? 0) > 0 && canAct && passTargets(state, hero).map((h) => (
                      <button key={h.id} className="btn plate parch" data-pass-shards={h.id} style={{ padding: '1px 8px', fontSize: 13 }} onClick={() => onAction({ type: 'passArtifact', artifactId: SHARDS_ID, toHeroId: h.id })}>Przekaż Odłamki: {UNITS[h.id].name}</button>
                    ))}
                  </div>
                )}
                {state.rules.realm && (hero.spells?.length ?? 0) > 0 && (
                  <div data-map-spells style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 14 }}>
                    <span className="map-mana" title={`Mana: ${manaOf(hero)} z ${maxMana(hero)}, wraca po ${MAGIC.regen} na rundę`}><ManaIcon /><b data-mana>{manaOf(hero)}/{maxMana(hero)}</b></span>
                    {canAct && hero.faction === viewer && hero.spells!.filter((id) => SPELLS[id].where === 'map').map((id) => (
                      <button key={id} className="btn plate parch" data-map-spell={id} disabled={manaOf(hero) < SPELLS[id].mana || (id === 'portal' && !portalTarget(state, hero))} title={`${SPELLS[id].name} (mana ${SPELLS[id].mana}): ${SPELLS[id].text}`} onClick={() => { sfx.play(id === 'portal' ? 'portal' : 'magic_cast'); onAction({ type: 'mapSpell', spell: id }); }} style={{ padding: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <img src={asset(`ikony/czary/${id}.webp`)} alt="" width={30} height={30} />
                        <span style={{ paddingRight: 4 }}>{SPELLS[id].name}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 3, fontSize: 15 }} data-move-box title={`Liczba punktów ruchu do wykorzystania. W tej turze: ${moveBreakdown(state).map((p) => `${p.points > 0 && p.label !== 'podstawa' ? '+' : ''}${p.points} ${p.label}`).join(', ')} = ${moveAllowance(state)}.`}>
                  <Pips total={Math.max(state.rules.heroMovePoints, moveAllowance(state), state.movePoints)} left={state.movePoints} />
                  <span data-move>Ruch <b>{state.movePoints}/{Math.max(state.rules.heroMovePoints, moveAllowance(state), state.movePoints)}</b></span>
                  {hero.crystals.includes('artifact') && <span style={{ color: '#F3D27A' }} data-carrier-slow>· Artefakt spowalnia: −1 ruchu</span>}
                  {hero.crystals.length > 0 && <span style={{ color: '#9EE4FF' }}>· niesie {hero.crystals.length} kryształ(y)</span>}
                </div>
              </div>
            </div>
          )}
          {hero && (() => {
            const mates = Object.values(state.heroes).filter((h) => h.faction === hero.faction && h.id !== hero.id);
            if (!mates.length) return null;
            return (
              <div data-hero-mates style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, letterSpacing: 1, color: '#9FB3B0' }}>DRUGI BOHATER</span>
                {mates.map((h) => (
                  <button key={h.id} className="btn btn-bare" data-hero-mate={h.id} title={`Karta bohatera: ${heroLabel(h)}${h.alive ? '' : ' (poległ)'}`} onClick={() => { setSheetId(h.id); if (state.rules.heroGrowth) setSheet(true); else onShowCard(h.id); }} style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: h.alive ? 1 : 0.55 }}>
                    <Portrait unitId={h.id} size={compact ? 40 : 48} ring={FACTION_RING[raceOf(state, h.faction)]} />
                    <span style={{ fontWeight: 700, fontSize: 16, color: '#F3D27A' }}>{heroLabel(h)}</span>
                  </button>
                ))}
              </div>
            );
          })()}
          {state.kingdom?.huts && viewer && hero && hero.faction === viewer && canAct && state.kingdom.huts[hero.pos] && !state.kingdom.huts[hero.pos].done && (() => {
            const hut = state.kingdom!.huts![hero.pos];
            return (
              <div className="plate parch" data-hut style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <b style={{ fontSize: 14, color: '#6B4A22', letterSpacing: 1 }}>CHATKA: ZADANIE</b>
                <div style={{ fontSize: 15 }}>Przynieś: <b><StatText text={thingsText(hut.want)} /></b>. Nagroda: <b><StatText text={thingsText(hut.reward)} /></b>.</div>
                <button className="btn prim" data-hut-deliver disabled={!hutPayable(state, hero)} title={hutPayable(state, hero) ? undefined : hut.want.artifact ? 'Chatka chce artefaktu z plecaka, a plecak jest pusty.' : 'Nie masz jeszcze tego, o co prosi chatka.'} style={{ padding: '4px 12px', fontSize: 16 }} onClick={() => { sfx.play('coins_buy'); onAction({ type: 'hutDeliver' }); }}>Wykonaj zadanie</button>
              </div>
            );
          })()}
          {state.kingdom && viewer && (() => {
            const mine = Object.values(state.kingdom.settlements).filter((x) => x.owner === viewer && state.tiles[x.at]?.revealed);
            const here = hero && hero.faction === viewer ? settlementAt(state, hero.pos) : undefined;
            // Family mode: in a child's turn the economy is run for it (the autopilot or the adult), so the settlement window stays shut.
            const childTurn = Boolean(hero && canAct && isChildHero(state, hero));
            if (!mine.length) return null;
            return (
              <div className="settlement-list" data-settlements>
                {childTurn && <i data-autopilot style={{ fontSize: 14 }}>{hasParent(state, hero!) ? 'Osadami i surowcami zarządza dorosły z Twojej drużyny.' : 'Osadami i surowcami zarządza autopilot.'}</i>}
                {here && here.owner === viewer && canAct && !childTurn && (
                  <button className="btn prim" data-enter-settlement style={{ padding: '6px 12px', fontSize: 18 }} onClick={() => setSettlementOpen(here.id)}>Wejdź do osady {here.name}</button>
                )}
                <div className="settlement-rows" title="Klik: pokaż na mapie, drugi klik: otwórz okno osady">
                  {mine.map((x) => (
                    <button key={x.id} className={`settlement-row ${flash === x.at ? 'flash' : ''}`} data-settlement-link={x.id} onClick={() => {
                      if (selected === x.at && canAct && !childTurn) return setSettlementOpen(x.id);
                      setSelected(x.at);
                      setFlash(x.at);
                      window.setTimeout(() => setFlash((f) => (f === x.at ? null : f)), 1800);
                      const el = boardRef.current;
                      const inner = el?.firstElementChild as HTMLElement | null;
                      if (el && inner) {
                        const p = pos(state.tiles[x.at]);
                        el.scrollTo?.({ left: inner.offsetLeft + p.x + W / 2 - el.clientWidth / 2, top: inner.offsetTop + p.y + H / 2 - el.clientHeight / 2, behavior: 'smooth' });
                      }
                    }}>
                      {/* The crest of the land the settlement stands on: a conquered one keeps its own. */}
                      <img src={asset(`cards/crests/${raceOf(state, x.land)}.png`)} alt={FACTION_NAMES[raceOf(state, x.land)]} data-settlement-crest={raceOf(state, x.land)} style={{ height: 32, width: 30, objectFit: 'contain' }} />
                      <span>{x.name}</span>
                      {(x.garrison?.length ?? 0) > 0 && <span className="settlement-garrison" title={`Garnizon: ${x.garrison!.length}`}>⚔ {x.garrison!.length}</span>}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
          {hero && state.rules.heroGrowth && <HeroGrowth hero={hero} compact={compact} onOpenPack={() => setPackOpen(true)} />}
          <div className="well" data-goals title={OBJECTIVES[objectiveOf(state)].summary} style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 5, fontSize: 16 }}>
            <div className="lbl">Cele</div>
            {objectiveOf(state) !== 'crystals' ? (
              OBJECTIVES[objectiveOf(state)].progress(state).map((l, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {l.crest && l.tone && l.tone !== 'warn' && <img src={asset(`cards/crests/${raceOf(state, l.tone)}.png`)} alt={FACTION_NAMES[raceOf(state, l.tone)]} title={FACTION_NAMES[raceOf(state, l.tone)]} style={{ height: 22, width: 'auto' }} />}
                    {l.label}
                  </span>
                  <b style={{ color: ({ horde: '#F08A7A', third: '#E8B04A', fourth: '#B58CE8' } as Record<string, string>)[l.tone ?? ''] ?? '#F3D27A' }}>{l.value}</b>
                </div>
              ))
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Kryształy przy Drzewie</span><b style={{ color: '#F3D27A' }}>{state.factions.dawn.delivered} / {state.crystalsNeeded}</b></div>
            )}
            <div data-round-row title={roundExplained(state.round, state.roundLimit)} style={{ display: 'flex', justifyContent: 'space-between' }}><span>Runda</span><b style={{ color: warning?.color ?? '#F3D27A' }}>{state.round} / {state.roundLimit}</b></div>
            {state.ritual > 0 && <div style={{ color: '#F08A7A', fontWeight: 700 }}>Rytuał przy Drzewie: {state.ritual}/{state.rules.ritualRounds}</div>}
          </div>

          {revive && (
            <div className="plate parch" style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <b>Gdzie stanie {UNITS[revive.unitId].name}?</b>
              <div style={{ fontSize: 14 }}>{reviveAt?.length ? 'Kliknij podświetlone wolne pole obok swojego bohatera.' : 'Obok nie ma wolnego pola — przejdź gdzie indziej i spróbuj ponownie.'}</div>
              <button className="btn plate parch" style={{ padding: '2px 8px', alignSelf: 'flex-start' }} onClick={() => setRevive(null)}>Anuluj</button>
            </div>
          )}
          {canAct && gates.length > 0 && (
            <button className="btn plate parch" data-gate aria-pressed={gatePick} style={{ padding: '6px 10px', fontSize: 15 }} title="Brama Wydm: bohater stojący w osadzie z bramą przenosi się na odkryte, wolne pole w zasięgu (raz na kilka rund)." onClick={() => setGatePick((v) => !v)}>
              {gatePick ? 'Wskaż pole na mapie (Anuluj)' : 'Brama Wydm'}
            </button>
          )}
          {canAct && sneakMoves(state).map((m) => (
            <button key={m.to} className="btn plate parch" data-sneak={m.to} style={{ padding: '6px 10px', fontSize: 15 }} title="Szlaki Przemytnicze: raz na rundę bohater Kompanii przechodzi przez pole strażników bez walki." onClick={() => onAction({ type: 'sneakHero', to: m.to })}>
              Przemknij obok strażników ({UNITS[state.crystals[state.tiles[m.to].crystalId!].guardian!]?.name ?? 'strażnicy'})
            </button>
          ))}
          <button className="btn prim" disabled={!canAct} style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 21, flex: 'none' }} onClick={() => onAction({ type: 'endTurn' })}>
            <Medal fill="mGreen" glyph="gHourglass" size={32} />
            Zakończ turę
          </button>
        </Frame>
      </div>
      <Modal open={treasuresOpen} onClose={() => setTreasuresOpen(false)}>
        {treasuresOpen && (
          <ChestFrame
            label={`Wspólne skarby frakcji${viewer ? ` · ${FACTION_NAMES[raceOf(state, viewer)]}` : ''}`}
            onClose={() => setTreasuresOpen(false)}
            items={groupTreasures(inventory, (kind) => usableTreasure(kind)).map((g) => {
              const it = g.items[0];
              const def = itemDef(it.kind, isDigital(state.rules));
              return (
                <TreasureSlot
                  key={it.kind}
                  kind={it.kind}
                  art={itemArt(it.kind, isDigital(state.rules))}
                  name={def.name}
                  usable={g.usable}
                  count={g.items.length}
                  use={() => { setTreasuresOpen(false); if (it.kind === 'map') setMapPicks({ itemId: it.id, picks: [] }); else setResPick(it.id); }}
                  onShowCard={() => onShowCard(`item:${it.kind}`)}
                />
              );
            })}
          />
        )}
      </Modal>
      <Modal open={resPick !== null} onClose={() => setResPick(null)}>
        {resPick && (
          <ReviveDialog
            choices={[...deadUnits.map((id) => ({ id, unitId: id })), ...spentHeroes.map((id) => ({ id, unitId: id, spent: true }))]}
            onClose={() => setResPick(null)}
            onConfirm={(id) => {
              // A hero comes back on a free hex next to the active hero; a support joins at once.
              if (state.heroes[id]) setRevive({ itemId: resPick, unitId: id });
              else onAction({ type: 'useMapItem', itemId: resPick, unitId: id });
              setResPick(null);
            }}
          />
        )}
      </Modal>
      <Modal open={settlementOpen !== null} onClose={() => setSettlementOpen(null)}>
        {settlementOpen && viewer && state.kingdom?.settlements[settlementOpen] && (
          <SettlementDialog state={state} settlementId={settlementOpen} faction={viewer} onAction={onAction} onClose={() => setSettlementOpen(null)} />
        )}
      </Modal>
      <Modal open={Boolean(state.kingdom?.chest) && canAct && Boolean(viewer)}>
        {state.kingdom?.chest && hero && (
          <div className="hero-sheet" data-chest style={{ width: 'min(520px, 94vw)', alignItems: 'center' }}>
            <Ribbon style={{ width: 'min(380px, 90vw)' }}>Skrzynia</Ribbon>
            <div style={{ textAlign: 'center', fontSize: 18 }}>Co bierzesz: artefakt czy złoto?</div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn prim" data-chest-artifact style={{ padding: '10px 20px', fontSize: 20 }} onClick={() => onAction({ type: 'chestTake', what: 'artifact' })}>Artefakt</button>
              <button className="btn plate parch" data-chest-gold aria-label={`${KINGDOM.chestGold} złota`} style={{ padding: '10px 20px', fontSize: 20, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => onAction({ type: 'chestTake', what: 'gold' })}>{KINGDOM.chestGold} <img src={asset('ikony/mapa/zloto.webp')} alt="" width={28} height={28} /></button>
            </div>
            <div style={{ fontSize: 14, color: '#6B4A22' }}>Artefakt jest losowany: od zwykłego po legendarny (np. {ARTIFACT_BY_ID[chestPreview(state, hero)].name}).</div>
          </div>
        )}
      </Modal>
      <Modal open={sheet} onClose={() => { setSheet(false); setSheetId(null); }}>
        {sheet && hero && (() => {
          const shown = (sheetId && state.heroes[sheetId]) || hero;
          return <HeroSheet hero={shown} state={state} onAction={canAct && shown.id === hero.id && hero.faction === viewer ? onAction : undefined} onClose={() => { setSheet(false); setSheetId(null); }} />;
        })()}
      </Modal>
      <Modal open={packOpen} onClose={() => setPackOpen(false)}>
        {packOpen && hero && <PackDialog hero={hero} state={state} onAction={canAct && hero.faction === viewer ? onAction : undefined} onClose={() => setPackOpen(false)} />}
      </Modal>
      {footer}
    </div>
  );
}

/** Right button on a hex: the terrain, what lies there and who stands there, and how a fight with them would go, near or far. */
function TileDetails({ state, k }: { state: GameState; k: HexKey }) {
  const t = state.tiles[k];
  const crystal = t.revealed ? Object.values(state.crystals).find((c) => c.at === k) : undefined;
  const heroes = t.revealed ? heroesAt(state, k) : [];
  const cost = t.revealed ? TERRAIN_COST[t.terrain] : undefined;
  const note = (text: string) => <div style={{ fontSize: 15, lineHeight: 1.3 }}>{text}</div>;
  const level = t.revealed ? foeLevelAt(state, k) : null;
  return (
    <div className="plate parch" style={{ width: 300, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <img className="hex-clip" src={tileImage(t, tileArt(state, t), raceOf(state, t.side))} alt="" style={{ width: 70, height: 80, flex: 'none', objectFit: 'cover' }} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 20, lineHeight: 1.1 }} data-tile-title>{tileName(state, t)}</div>
          {t.revealed && tileName(state, t) !== TERRAIN_NAMES[t.terrain] && <div style={{ fontSize: 13, fontStyle: 'italic', color: '#6B5233' }}>{TERRAIN_NAMES[t.terrain]}</div>}
          <div style={{ fontWeight: 600, fontSize: 15, marginTop: 3 }}>
            {!t.revealed ? (t.side === 'dawn' ? 'Kraina Przymierza' : 'Kraina Hordy') : cost === null ? 'Nieprzechodnie' : `Koszt ruchu: ${cost}${cost === 2 ? ' (teren trudny)' : ''}`}
          </div>
        </div>
      </div>
      {level && <FightPills foes={[]} level={level} size={15} />}
      {!t.revealed && note('Teren i to, co tu leży, są jeszcze ukryte.')}
      {t.tree && objectiveOf(state) === 'crystals' && note(`Kryształowe Drzewo: Przymierze oddaje tu kryształy (${state.factions.dawn.delivered}/${state.crystalsNeeded}).`)}
      {state.control?.points.includes(t.key) && note(controlNote(state, t.key))}
      {crystal && !crystal.guardian && showsCrystal(crystal) && note('Leży tu kryształ.')}
      {crystal?.guardian && (
        <div className="well" style={{ padding: '6px 8px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <Portrait unitId={crystal.guardian} size={44} ring={SIDE_RING.neutral} preview={false} />
          <div style={{ fontSize: 15, color: '#F7EDD2' }}>
            <div style={{ fontWeight: 700 }}>{crystal.encounter ? 'Strażnicy' : crystal.decoy ? 'Strażnik' : 'Kryształ pod strażą'}: {crystal.encounter ? crystal.encounter.map((id) => UNITS[id].name).join(', ') : UNITS[crystal.guardian].name}</div>
            {crystal.encounter && <div>Nagroda: {['zwykły', 'rzadki', 'legendarny'][crystal.tier ?? 0]} artefakt i skarb.</div>}
            <div>
              <StatIcon stat="Ż" light /> {UNITS[crystal.guardian].hp} · <StatIcon stat="A" light /> {UNITS[crystal.guardian].attack} · <StatIcon stat="S" light /> {UNITS[crystal.guardian].speed}
            </div>
          </div>
        </div>
      )}
      {t.revealed && t.place && state.kingdom && (
        <div className="well" data-tile-place={t.place.kind} style={{ padding: '6px 8px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <img src={asset(`ikony/mapa/${placeIcon(state, k)}.webp`)} alt="" width={44} height={44} style={{ flex: 'none', display: 'block' }} />
          <div style={{ fontSize: 15, color: '#F7EDD2', lineHeight: 1.3 }}><StatText text={placeTitle(state, k)} /></div>
        </div>
      )}
      {t.revealed && t.treasureId && note('Leży tu skarb.')}
      {t.revealed && t.site && note(t.site.used ? `${SITE.names[t.site.kind]} (już użyta).` : `${SITE.names[t.site.kind]}: ${SITE.texts[t.site.kind]}`)}
      {heroes.map((h) => (
        <div key={h.id} className="well" style={{ padding: '6px 8px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <Portrait unitId={h.id} size={44} ring={FACTION_RING[raceOf(state, h.faction)]} preview={false} />
          <div style={{ fontSize: 15, color: '#F7EDD2' }}>
            <div style={{ fontWeight: 700 }}>{heroLabel(h)}</div>
            <div style={{ color: 'var(--muted)' }}>
              {h.playerId ? state.players.find((p) => p.id === h.playerId)?.name : 'Automat zła'} · {FACTION_NAMES[raceOf(state, h.faction)]}
            </div>
            {h.crystals.length > 0 && <div style={{ color: '#9EE4FF' }}>Niesie {h.crystals.length === 1 ? 'kryształ' : `${h.crystals.length} kryształy`}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The small half-medallion at the top of a location tile: the icon of what stands there, greyed out when entering gives nothing now (settlements have a crest instead). */
function typeBadge(state: GameState, t: GameState['tiles'][HexKey]): { icon: string; used: boolean } | null {
  if (!t.revealed) return null;
  if (t.site) return { icon: t.site.kind, used: Boolean(t.site.used) };
  const place = t.place;
  if (!place || !state.kingdom || place.kind === 'settlement') return null;
  const icon = placeIcon(state, t.key);
  if (place.kind === 'hut') return { icon, used: Boolean(state.kingdom.huts?.[place.id]?.done) };
  if (place.kind === 'object') {
    const o = state.kingdom.objects?.[place.id];
    return { icon, used: o ? !objectReady(o, state.round) : false };
  }
  return { icon, used: false };
}

/** What the tile is called: the object standing on it (a mine, a shrine, a well...) or else its terrain. */
function tileName(state: GameState, t: GameState['tiles'][HexKey]): string {
  if (!t.revealed) return 'Nieodkryte pole';
  if (t.site) return SITE.names[t.site.kind];
  const place = t.place;
  if (place && state.kingdom) {
    if (place.kind === 'hut') return 'Chatka';
    if (place.kind === 'shard') return 'Odłamek Pierwotnej Iskry';
    if (place.kind === 'object') {
      const o = state.kingdom.objects?.[place.id];
      if (o) return OBJECT_NAMES[o.kind];
    }
    if (place.kind === 'mine') return MINE_NAMES[state.kingdom.mines[place.id]?.res ?? 'gold'];
  }
  return TERRAIN_NAMES[t.terrain];
}

/** How a fight of the active hero with what stands on a hex would go, wherever the hex lies; null when there is nobody it could fight there. */
function foeLevelAt(state: GameState, k: HexKey): FightLevel | null {
  const hero = activeHero(state);
  if (!hero) return null;
  // The Horde of the crystals' story leaves the guardians alone: there is no fight to judge.
  const crystal = Object.values(state.crystals).find((c) => c.at === k);
  if (crystal?.guardian && hero.faction === 'horde' && !hordeMayFightGuardian(state, crystal.id)) return null;
  return fightLevelAt(state, k);
}

/** What a hex holds that stands against the hero: guardians and enemy heroes (each shown as a red pill when a fight is announced). */
function foesAt(state: GameState, k: HexKey): string[] {
  const crystal = Object.values(state.crystals).find((c) => c.at === k);
  const guards = crystal?.guardian ? (crystal.encounter ? crystal.encounter.map((id) => UNITS[id].name) : [UNITS[crystal.guardian].name]) : [];
  const mine = activeHero(state)?.faction;
  return [...guards, ...heroesAt(state, k).filter((h) => h.faction !== mine).map((h) => UNITS[h.id].name)];
}

/** The lines describing the hovered hex: terrain, contents, and whether the hero gets there this turn. A fight gets pills instead of lines. */
function tileLines(state: GameState, k: HexKey, reach: { cost: number; hostile: boolean } | undefined, heroName: string): { title: string; lines: string[]; foes: string[]; level: FightLevel | null } {
  const t = state.tiles[k];
  const lines: string[] = [];
  let foes: string[] = [];
  let level: FightLevel | null = null;
  if (t.revealed) {
    // A fight, near or far: how it would go (the bots play it out on copies of the game; level, artifacts and abilities count, treasures do not).
    level = foeLevelAt(state, k);
    if (reach?.hostile) {
      foes = foesAt(state, k);
    } else {
      const cost = TERRAIN_COST[t.terrain];
      lines.push(cost === null ? 'Nieprzechodnie' : `Koszt ruchu: ${cost}${cost === 2 ? ' (teren trudny)' : ''}`);
    }
    const crystal = Object.values(state.crystals).find((c) => c.at === k);
    if (crystal?.guardian && !reach?.hostile) lines.push(crystal.encounter ? `Strażnicy: ${crystal.encounter.map((id) => UNITS[id].name).join(', ')}` : `${crystal.decoy ? 'Strażnik' : 'Kryształ pod strażą'}: ${UNITS[crystal.guardian].name}`);
    else if (crystal && !crystal.guardian && showsCrystal(crystal)) lines.push('Leży tu kryształ');
    if (t.treasureId) lines.push('Leży tu skarb');
    if (t.site && !t.site.used) lines.push(SITE.names[t.site.kind]);
    if (t.place && state.kingdom) lines.push(placeTitle(state, k));
    if (t.tree && objectiveOf(state) === 'crystals') lines.push(`Oddaj tu kryształy (${state.factions.dawn.delivered}/${state.crystalsNeeded})`);
    if (state.control?.points.includes(k)) lines.push(controlNote(state, k));
    if (!reach?.hostile) for (const h of heroesAt(state, k)) lines.push(`${UNITS[h.id].name}${h.crystals.length ? ' · niesie kryształ' : ''}`);
    if (reach && !reach.hostile) lines.push(`${heroName} dojdzie tu za ${reach.cost} pkt`);
  } else lines.push(t.side === 'dawn' ? 'Kraina Przymierza — teren nieznany' : 'Kraina Hordy — teren nieznany');
  return { title: tileName(state, t), lines, foes, level };
}

/** The pills of a hex where a fight would start. */
function FightPills({ foes, level, size }: { foes: string[]; level: FightLevel | null; size?: number }) {
  if (!foes.length && !level) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, margin: '3px 0' }}>
      {foes.map((f) => <EnemyPill key={f} name={f} size={size} />)}
      {level && <FightPill level={level} size={size} />}
    </div>
  );
}

/** On a touch screen: the tapped hex in one strip along the bottom of the map, not over the board. */
function TileStrip({ state, k, reach, heroName }: { state: GameState; k: HexKey; reach?: { cost: number; hostile: boolean }; heroName: string }) {
  const { title, lines, foes, level } = tileLines(state, k, reach, heroName);
  return (
    <div className="plate parch" style={{ position: 'absolute', left: 8, right: 8, bottom: 8, padding: '4px 10px', fontSize: 14, lineHeight: 1.25, zIndex: 4, pointerEvents: 'none' }}>
      <b>{title}</b>{lines.map((l) => <span key={l}> · <StatText text={l} /></span>)} <FightPills foes={foes} level={level} size={11} />
    </div>
  );
}

/** The text about a control point for the tile description. */
function controlNote(state: GameState, k: HexKey): string {
  const holder = controlHolder(state, k);
  const who = holder ? `trzyma ${FACTION_NAMES[raceOf(state, holder)]}` : 'nikt go nie trzyma';
  return `Punkt kontrolny (wart ${controlWeight(state, k)}): ${who}. Trzyma go ten, czyj bohater stoi tu na koniec rundy.`;
}

/** A control point: a painted medallion with a banner (grey while nobody holds it, the Przymierze's green and gold, the Horda's red and iron); the middle one has a second ring. */
function ControlFlag({ holder, race, centre, size }: { holder: TeamId | null; race: FactionId | null; centre: boolean; size: number }) {
  const w = size * 0.46;
  return (
    <span className="control-flag" title="Punkt kontrolny" data-control={holder ?? 'none'} style={{ position: 'absolute', left: size * 0.27, top: size * 0.02, width: w, height: w, pointerEvents: 'none', display: 'block', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.8))' }}>
      <img src={asset(`ikony/mapa/kontrola_${race ?? 'none'}.webp`)} alt="" width={w} height={w} style={{ display: 'block' }} />
      {centre && <span style={{ position: 'absolute', inset: -3, borderRadius: '50%', boxShadow: '0 0 0 2px #F3D27A, 0 0 8px 2px rgba(243, 210, 122, 0.7)' }} />}
    </span>
  );
}

/** The picture of what stands on a tile, instead of its terrain: a settlement (by its land), a site, a mine, a hut or another object. Each has its own tile in tiles/. */
function tileArt(state: GameState, t: Tile): string | undefined {
  if (!t.revealed) return undefined;
  if (t.place?.kind === 'settlement') {
    const land = state.kingdom?.settlements[t.place.id]?.land;
    if (!land) return undefined;
    return hasTileArt(raceOf(state, land), 'osada_1') ? 'osada_1' : `osada${land === 'dawn' ? 'Dawn' : 'Horde'}_1`;
  }
  if (t.place && state.kingdom) return `obj_${placeIcon(state, t.key)}`;
  if (t.site && !t.site.used) return `obj_${t.site.kind}`;
  return undefined;
}

/** Who holds a mine or a settlement; nobody for an unclaimed one (it then gets no crest). */
function placeOwner(state: GameState, t: Tile): TeamId | undefined {
  const place = t.place;
  if (!place || !state.kingdom) return undefined;
  if (place.kind === 'mine') return state.kingdom.mines[place.id]?.owner ?? undefined;
  if (place.kind === 'settlement') return state.kingdom.settlements[place.id]?.owner ?? undefined;
  return undefined;
}

/** The sign of the faction that holds a mine or a settlement: its big crest from the hero cards (nothing for an unclaimed one). */
function OwnerBanner({ owner, race, size }: { owner: TeamId; race: FactionId; size: number }) {
  return (
    <img data-owner-banner={owner} src={asset(`cards/crests/${race}.png`)} alt={`Trzyma: ${FACTION_NAMES[owner]}`} title={`Trzyma: ${FACTION_NAMES[owner]}`} width={size} height={size} style={{ display: 'block', objectFit: 'contain', pointerEvents: 'none', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.8))' }} />
  );
}

/** The icon (file name in ikony/mapa) of a settlement (by owner) or a mine. */
function placeIcon(state: GameState, k: HexKey): string {
  const place = state.tiles[k].place;
  if (!place) return 'osada_neutral';
  if (place.kind === 'hut') return 'chatka';
  if (place.kind === 'shard') return 'odlamek';
  if (place.kind === 'object') return ({ mill: 'mlyn', well: 'studnia', store: 'skladnica' } as const)[state.kingdom?.objects?.[place.id]?.kind ?? 'mill'];
  if (place.kind === 'mine') return ({ wood: 'tartak', ore: 'kopalnia_ruda', dust: 'zrodlo_pylu' } as Record<string, string>)[state.kingdom?.mines[place.id]?.res ?? ''] ?? 'kopalnia';
  const owner = state.kingdom?.settlements[place.id]?.owner;
  return owner ? `osada_${raceOf(state, owner)}` : 'osada_neutral';
}

/** One line about a settlement or a mine: name, holder and buildings. */
function placeTitle(state: GameState, k: HexKey): string {
  const place = state.tiles[k].place;
  if (!place || !state.kingdom) return '';
  if (place.kind === 'hut') {
    const hut = state.kingdom.huts?.[place.id];
    return hut ? (hut.done ? 'Chatka: zadanie wykonane' : `Chatka: przynieś ${thingsText(hut.want)}, dostaniesz ${thingsText(hut.reward)}`) : 'Chatka';
  }
  if (place.kind === 'shard') return `Odłamek Pierwotnej Iskry: bohater, który tu wejdzie, zabiera go (w grze jest ich ${shardTotal(state)})`;
  if (place.kind === 'object') {
    const o = state.kingdom.objects?.[place.id];
    if (!o) return '';
    const ready = objectReady(o, state.round);
    if (o.kind === 'mill') return `${OBJECT_NAMES.mill}: ${ready ? `daje ${OBJECTS.millGold} zł temu, kto wejdzie` : `miele, gotowy w rundzie ${(o.used ?? 0) + OBJECTS.millRounds}`} (co ${OBJECTS.millRounds} rundy)`;
    if (o.kind === 'well') return `${OBJECT_NAMES.well}: ${ready ? `+${OBJECTS.wellMove} do ruchu dla bohatera, który wejdzie` : 'w tej rundzie już z niej pito'} (raz na rundę)`;
    return `${OBJECT_NAMES.store}: ${o.done ? 'pusta' : `${o.amount} × ${RESOURCE_NAMES[o.res!]} dla tego, kto wejdzie pierwszy`}`;
  }
  if (place.kind === 'mine') {
    const mine = state.kingdom.mines[place.id];
    const gives = mine?.res ? `+${ECONOMY.incomeMine[mine.res]} ${RESOURCE_NAMES[mine.res]} na rundę` : '+1 zł na rundę';
    return `${MINE_NAMES[mine?.res ?? 'gold']} (${gives}): ${mine?.owner ? `zajęta przez ${FACTION_NAMES[raceOf(state, mine.owner)]}` : 'nikt jej nie trzyma'}`;
  }
  const s = state.kingdom.settlements[place.id];
  const built = (['barracks', 'market', 'hospital', 'treasury', 'forge', 'walls'] as const).filter((b) => s.buildings[b]).map((b) => BUILDING_NAMES[b][Math.min(s.buildings[b], BUILDING_NAMES[b].length) - 1]);
  return `Osada ${s.name} (${FACTION_NAMES[raceOf(state, s.land)]}): ${s.owner ? `należy do ${FACTION_NAMES[raceOf(state, s.owner)]}` : 'broniona przez neutralnych'}${built.length ? ` · ${built.join(', ')}` : ''}${s.garrison?.length ? ` · garnizon: ${s.garrison.map((id) => UNITS[id].name).join(', ')}` : ''}`;
}

/** The gold in the bottom bar: stock and income per round in short ("2 (+2)"); the right button shows where the income comes from. */
export function GoldBox({ state, faction }: { state: GameState; faction: TeamId }) {
  const detail = details(() => <GoldDetails state={state} faction={faction} />);
  // Gold counts as a resource: no plate or frame, big icon, a shadow keeps the numbers readable on any background. The right button on the gold shows the gold income, on a resource its own.
  return (
    <div data-gold-box style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#FFF4D8', textShadow: '0 1px 3px #000, 0 0 6px #000' }}>
      <span title="Złoto" {...detail} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <img src={asset('ikony/mapa/zloto.webp')} alt="Złoto" width={44} height={44} style={{ filter: 'drop-shadow(0 2px 3px #000)' }} />
        <b style={{ fontSize: 33 }}><span data-gold>{goldOf(state, faction)}</span> <span style={{ fontSize: 24, color: '#E8D5A8' }}>(+{incomeOf(state, faction)})</span></b>
      </span>
      {state.kingdom?.res && <ResourceStrip state={state} faction={faction} size={44} light bubble />}
    </div>
  );
}

/** Held right button over the gold: where the income comes from. */
function GoldDetails({ state, faction }: { state: GameState; faction: TeamId }) {
  const rows = incomeBreakdown(state, faction);
  return (
    <div className="plate parch" style={{ width: 280, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <b style={{ fontSize: 18 }}>Złoto: dochód na rundę +{rows.reduce((s, r) => s + r.gold, 0)}<ThingIcon word="zł" /></b>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}><span>{r.label}</span><b>+{r.gold}</b></div>
      ))}
    </div>
  );
}
