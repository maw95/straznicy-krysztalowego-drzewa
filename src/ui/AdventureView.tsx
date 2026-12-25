import { useKeyCursor } from './keyCursor';
import { useScrollHint } from './useScrollHint';
import { raceOf } from '../engine/teams';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MAX_HEX_W, useMapZoom } from './mapZoom';
import { awaitsRansom, heroLabel, mayRansom, ransomPrice } from '../engine/realm';
import { shardsOf, shardTotal } from '../engine/empire';
import { MAGIC, manaOf, maxMana, portalTarget, SPELLS, spellIconId } from '../engine/magic';
import { FACTION_NAMES, itemDef, UNITS, type FactionId, type ItemKind, type TeamId } from '../engine/data';
import { activeHero, heroesAt, hordeMayFightGuardian, isChildHero, legalHeroMoves, moveAllowance, moveBreakdown, reviveSpots, sneakMoves, gateMoves, switchTargets } from '../engine/game';
import { HeroGrowth, HeroSheet, PackDialog, XpIcon } from './growthUi';
import { ChestFrame, groupTreasures, TreasureButton, TreasureSlot } from './TreasureButton';
import { ReviveDialog } from './ReviveDialog';
import { SettlementDialog } from './SettlementDialog';
import { chestPreview, garrisonAt, hasParent, hutPayable, KINGDOM, settlementAt } from '../engine/kingdom';
import { objectReady, thingsText, type ResourceId } from '../engine/economy';
import { RESOURCE_ICON } from './resources';
import { ManaIcon } from './SpellBook';
import { sfx } from './sfx';
import { ARTIFACT_BY_ID } from '../engine/sites';
import { heroTileCost, passTargets, SHARDS_ID, isFind, SITE } from '../engine/sites';
import { controlHolder, objectiveOf, OBJECTIVES } from '../engine/objectives';
import { parseKey, type HexKey } from '../engine/hex';
import { mapNeighbors } from '../engine/map';
import { isDigital, type Action, type GameState, type Tile } from '../engine/types';
import { itemArt } from './statScale';
import { details, useDetailsShown } from './details';
import { aimedCursor } from './cursors';
import { figureFor, FigureLayer, type Piece } from './FigureLayer';
import { StatText } from './markers';
import { RoundTrack } from './RoundTrack';
import { roundWarning, roundExplained } from './roundWarning';
import { ACTIVE_FIGURE_RING, asset, COMPACT_QUERY, SIDEWAYS_QUERY, FACTION_RING, Frame, landPicture, Medal, Modal, Pips, Portrait, Ribbon, SIDE_RING, tileImage, useMedia } from './common';
import { ControlFlag, OwnerBanner, placeOwner, placeTitle, showsCrystal, TileDetails, TileStrip, tileArt, tileName, typeBadge } from './mapTileInfo';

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

/** Cheapest paths the active hero can still walk this turn (revealed hexes only). */
export function reachablePaths(state: GameState): Map<HexKey, { cost: number; path: HexKey[]; hostile: boolean }> {
  const hero = activeHero(state);
  const out = new Map<HexKey, { cost: number; path: HexKey[]; hostile: boolean }>();
  if (!hero || state.phase !== 'adventure' || !hero.alive) return out;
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

/** How many settlements the side panel lists before "+N więcej" (author 1.12). */
const SETTLEMENTS_SHOWN = 3;

export function AdventureView({ state, viewer, canAct, onAction, onPath, onShowCard, footer, hintHex, loot = [], mapFx = [], onSettlementRace }: Props) {
  const sideHint = useScrollHint();
  const detailsShown = useDetailsShown();
  const compact = useMedia(COMPACT_QUERY);
  const sideways = useMedia(SIDEWAYS_QUERY);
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
  /** The list of settlements in the side panel shows the first SETTLEMENTS_SHOWN until it is unrolled. */
  const [allSettlements, setAllSettlements] = useState(false);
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
  // The round track lies over the top left corner of the view. The map can be scrolled that much past its left and top edge, so whatever
  // is under the track can be brought out. Normally the view stands at (padX, padY), where the extra room is out of sight.
  const trackSize = Math.max(120, Math.min(218, box.w * 0.195, box.h * 0.31));
  const padX = compact ? 0 : Math.round(trackSize + 40);
  const warning = roundWarning(state.round, state.roundLimit);
  const padY = compact ? 0 : Math.round(trackSize * 0.95 + (warning ? 64 : 44));
  const { W, zoomTo } = useMapZoom(boardRef, mapRef, { fitW, padX, padY, measured: box.measured });
  const H = W * 1.1547;
  const boardW = extent.cols * W;
  const boardH = H + (rows - 1) * 0.75 * H;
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
  // The arrows and Enter: the cursor hovers like the pointer does (the way there is shown), Enter clicks. An own settlement opens on Enter
  // when the hero stands on it; else the hero walks there.
  const keyHex = useKeyCursor({
    enabled: canAct,
    start: () => hero?.pos,
    has: (k) => Boolean(state.tiles[k]),
    onMove: setHover,
    onEnter: (k) => {
      const place = state.tiles[k].place;
      if (place?.kind === 'settlement' && hero?.pos === k && viewer && state.kingdom?.settlements[place.id]?.owner === viewer) setSettlementOpen(place.id);
      else clickTile(k);
    },
  });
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
  const usableTreasure = (kind: string) => canAct && hero?.faction === viewer && itemDef(kind as ItemKind, isDigital(state.rules)).usableIn.includes('map') && (kind !== 'resurrection' || deadUnits.length + spentHeroes.length > 0);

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
                {state.sim && <div data-sim-badge title="Strony, które jeszcze nie mogą się spotkać, grają naraz i nie czekają na siebie. Gdy dwie mogą się spotkać, ich tury idą po kolei." style={{ fontSize: 12, color: '#6b4a1f' }}>⇄ Tury jednoczesne</div>}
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
                    {keyHex === t.key && <div className="key-cursor" data-key-cursor={t.key} />}
                    {hintHex === t.key && <div className="hint-ring" data-hint="hex" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5 }} />}
                    {t.revealed && t.site && !t.site.used && isFind(t.site.kind) && (
                      <img src={asset(`ikony/mapa/${t.site.kind}.webp`)} alt="" data-find={t.site.kind} style={{ position: 'absolute', left: W * 0.29, top: H * 0.34, width: W * 0.42, height: W * 0.42, pointerEvents: 'none', filter: 'drop-shadow(0 3px 3px rgba(0, 0, 0, 0.55))' }} />
                    )}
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
            // Sideways the buttons lie in a row in the bottom corner: at the top they went under the frame.
            <div data-map-zoom style={{ position: 'absolute', right: sideways ? 14 : 10, ...(sideways ? { bottom: 14, flexDirection: 'row-reverse' } : { top: 14, flexDirection: 'column' }), display: 'flex', gap: 6, zIndex: 5 }}>
              <button className="btn plate parch zoom-btn" aria-label="Przybliż mapę" disabled={W >= MAX_HEX_W} onClick={() => zoomTo(W * 1.3)}>+</button>
              <button className="btn plate parch zoom-btn" aria-label="Oddal mapę" disabled={W <= fitW + 0.5} onClick={() => zoomTo(W / 1.3)}>−</button>
            </div>
          )}
          {viewer && !sideways && (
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
          {/* Everything but "Zakończ turę" scrolls when it does not fit (author 1.12: with five settlements the button fell off the panel). */}
          <div className="side-scroll" data-side-scroll ref={sideHint}>
          {!hero && <div style={{ fontWeight: 800, fontSize: 20, textAlign: 'center' }}>Koniec gry</div>}
          {hero && (
            <div className="hero-head" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="hero-top" style={{ display: 'flex', gap: compact ? 8 : 12, alignItems: 'flex-start' }}>
                <div className="hero-ident" style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 'none', maxWidth: compact ? 100 : 170 }}>
                  <div style={{ display: 'flex', gap: compact ? 8 : 12, alignItems: 'center' }}>
                    <img src={asset(`cards/crests/${raceOf(state, hero.faction)}.png`)} alt={FACTION_NAMES[raceOf(state, hero.faction)]} title={FACTION_NAMES[raceOf(state, hero.faction)]} style={{ height: compact ? 44 : 64, width: 'auto', flex: 'none' }} />
                    <button className="btn btn-bare" onClick={() => state.rules.heroGrowth && setSheet(true)} title={state.rules.heroGrowth ? 'Karta bohatera' : undefined} data-hero-portrait>
                      <Portrait unitId={hero.id} size={compact ? 48 : 64} ring={FACTION_RING[raceOf(state, hero.faction)]} glow="0 0 0 2.5px #9EE4FF, 0 0 12px 3px rgba(158,228,255,0.5)" />
                    </button>
                  </div>
                  {(() => {
                    const owner = hero.playerId ? state.players.find((p) => p.id === hero.playerId)?.name : 'Automat zła';
                    return owner ? <div data-hero-owner title={owner} style={{ fontWeight: 800, fontSize: compact ? 13 : 15, color: ({ horde: '#F08A7A', third: '#E8B04A', fourth: '#B58CE8' } as Record<string, string>)[hero.faction] ?? '#F3D27A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textShadow: '0 1px 2px #000' }}>{owner}</div> : null;
                  })()}
                </div>
                <div data-hero-name className="hero-name" style={{ fontWeight: 800, fontSize: 20, color: '#F3D27A', minWidth: 0 }}>{heroLabel(hero)}</div>
              </div>
              {/* Under the portrait and the player's name, in one line (author 1.12): the Shards, the mana and the move. */}
              <div className="hero-stats" data-hero-stats style={{ display: 'flex', alignItems: 'center', gap: '4px 16px', flexWrap: 'wrap', fontSize: 15 }}>
                {state.rules.empire && (
                  <div data-shards {...details(() => (
                    <div className="plate parch" style={{ width: 280, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <b style={{ fontSize: 18 }}>Odłamki Pierwotnej Iskry</b>
                      <div style={{ fontSize: 15 }}>Niesie ten bohater: <b>{hero.shards ?? 0}</b></div>
                      <div style={{ fontSize: 15 }}>Razem u frakcji: <b>{shardsOf(state, hero.faction)}</b></div>
                      <div style={{ fontSize: 15 }}>Wszystkich w grze: <b>{shardTotal(state)}</b></div>
                    </div>
                  ))} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <img src={asset('ikony/mapa/odlamek.webp')} alt="" width={24} height={24} />
                    <b>{hero.shards ?? 0} / {shardsOf(state, hero.faction)} / {shardTotal(state)}</b>
                  </div>
                )}
                {state.rules.realm && (hero.spells?.length ?? 0) > 0 && (
                  <span className="map-mana" title={`Mana: ${manaOf(hero)} z ${maxMana(hero)}, wraca po ${MAGIC.regen} na rundę`}><ManaIcon /><b data-mana>{manaOf(hero)}/{maxMana(hero)}</b></span>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }} data-move-box title={`Liczba punktów ruchu do wykorzystania. W tej turze: ${moveBreakdown(state).map((p) => `${p.points > 0 && p.label !== 'podstawa' ? '+' : ''}${p.points} ${p.label}`).join(', ')} = ${moveAllowance(state)}.`}>
                  <Pips total={Math.max(state.rules.heroMovePoints, moveAllowance(state), state.movePoints)} left={state.movePoints} />
                  <span data-move>Ruch <b>{state.movePoints}/{Math.max(state.rules.heroMovePoints, moveAllowance(state), state.movePoints)}</b></span>
                  {hero.crystals.includes('artifact') && <span style={{ color: '#F3D27A' }} data-carrier-slow>· Artefakt spowalnia: −1 ruchu</span>}
                  {hero.crystals.length > 0 && <span style={{ color: '#9EE4FF' }}>· niesie {hero.crystals.length} kryształ(y)</span>}
                </div>
              </div>
            {state.rules.empire && (hero.shards ?? 0) > 0 && canAct && passTargets(state, hero).length > 0 && (
              <div data-pass-row style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {passTargets(state, hero).map((h) => (
                      <button key={h.id} className="btn plate parch" data-pass-shards={h.id} style={{ padding: '1px 8px', fontSize: 13 }} onClick={() => onAction({ type: 'passArtifact', artifactId: SHARDS_ID, toHeroId: h.id })}>Przekaż Odłamki: {UNITS[h.id].name}</button>
                    ))}
              </div>
            )}
            {state.rules.realm && canAct && hero.faction === viewer && (hero.spells ?? []).some((id) => SPELLS[id].where === 'map') && (
              <div data-map-spells style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 14 }}>
                {hero.spells!.filter((id) => SPELLS[id].where === 'map').map((id) => (
                    <button key={id} className="btn plate parch" data-map-spell={id} disabled={manaOf(hero) < SPELLS[id].mana || (id === 'portal' && !portalTarget(state, hero))} title={`${SPELLS[id].name} (mana ${SPELLS[id].mana}): ${SPELLS[id].text}`} onClick={() => { sfx.play(id === 'portal' ? 'portal' : 'magic_cast'); onAction({ type: 'mapSpell', spell: id }); }} style={{ padding: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <img src={asset(`ikony/czary/${spellIconId(id)}.webp`)} alt="" width={30} height={30} />
                      <span style={{ paddingRight: 4 }}>{SPELLS[id].name}</span>
                    </button>
                  ))}
              </div>
            )}
            </div>
          )}
          {hero && (() => {
            const mates = Object.values(state.heroes).filter((h) => h.faction === hero.faction && h.id !== hero.id);
            if (!mates.length) return null;
            return (
              <div data-hero-mates style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, letterSpacing: 1, color: '#9FB3B0' }}>DRUGI BOHATER</span>
                {mates.map((h) => {
                  // The main hero and the commander share a turn: a click (or Tab) hands it to the other one; the right button shows the card.
                  const switchable = canAct && switchTargets(state).some((x) => x.id === h.id);
                  const card = () => { setSheetId(h.id); if (state.rules.heroGrowth) setSheet(true); };
                  const when = switchable
                    ? h.turnMoves === undefined ? 'Kliknij albo Tab: poprowadź (jeszcze się nie ruszał).' : `Kliknij albo Tab: poprowadź (ruch ${h.turnMoves}).`
                    : h.alive && h.secondary && !state.turnOrder.includes(h.id) ? 'Rusza od następnej rundy.' : null;
                  return (
                    <button key={h.id} className="btn btn-bare" data-hero-mate={h.id} data-switchable={switchable || undefined}
                      title={switchable ? `Poprowadź: ${heroLabel(h)} (Tab). Prawy przycisk: karta bohatera.` : `Karta bohatera: ${heroLabel(h)}${h.alive ? '' : ' (poległ)'}`}
                      onClick={() => (switchable ? onAction({ type: 'switchHero', heroId: h.id }) : card())}
                      onContextMenu={(e) => { e.preventDefault(); card(); }}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: h.alive ? 1 : 0.55, textAlign: 'left' }}>
                      <Portrait unitId={h.id} size={compact ? 40 : 48} ring={FACTION_RING[raceOf(state, h.faction)]} />
                      <span style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 700, fontSize: 16, color: '#F3D27A' }}>{heroLabel(h)}</span>
                        {when && <i data-mate-when style={{ fontSize: 13, color: '#9FB3B0' }}>{when}</i>}
                      </span>
                    </button>
                  );
                })}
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
          {hero && viewer && hero.faction === viewer && !hero.alive && awaitsRansom(state, hero) && (() => {
            // Levels Królestwo and Imperium: the fallen main hero's turn, while its side holds a settlement.
            const own = Object.values(state.kingdom?.settlements ?? {}).filter((x) => x.owner === viewer);
            const tavern = own.find((x) => (x.buildings.tavern ?? 0) >= 1);
            return (
              <div className="plate parch" data-exile style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <b style={{ fontSize: 14, color: '#6B4A22', letterSpacing: 1 }}>BOHATER POLEGŁ</b>
                <div style={{ fontSize: 15 }}>{mayRansom(state, hero) ? `Wykup go w karczmie za ${ransomPrice(hero)} zł albo najmij dowódcę.` : `Wykup w karczmie będzie możliwy od następnej rundy (${ransomPrice(hero)} zł).`}</div>
                <div style={{ fontSize: 15 }}>{tavern ? 'Dopóki masz osadę, Twoja strona jest w grze.' : 'Najpierw zbuduj karczmę w swojej osadzie (wymaga Targu).'}</div>
                {canAct && (tavern ?? own[0]) && (
                  <button className="btn prim" data-exile-open style={{ padding: '4px 12px', fontSize: 16 }} onClick={() => setSettlementOpen((tavern ?? own[0]).id)}>
                    {tavern ? `Karczma w osadzie ${tavern.name}` : `Osada ${own[0].name}`}
                  </button>
                )}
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
              <>
                {here && here.owner === viewer && canAct && !childTurn && (
                  <button className="btn prim" data-enter-settlement style={{ padding: '6px 12px', fontSize: 18 }} onClick={() => setSettlementOpen(here.id)}>Wejdź do osady {here.name}</button>
                )}
                {/* Family mode: in a child's turn the settlement is run for it; say so where the button would stand (author 1.12: it looked like a fault). */}
                {childTurn && (() => {
                  const adult = hasParent(state, hero!) ? state.players.find((p) => p.faction === hero!.faction && p.controller === 'human' && !p.child && p.id !== hero!.playerId) : undefined;
                  return (
                    <div className="plate parch" data-autopilot style={{ padding: '6px 12px', textAlign: 'center', fontSize: 16, fontWeight: 700 }}>
                      {adult ? <>Osadami i surowcami zarządza <b>{adult.name}</b></> : 'Osadami i surowcami zarządza autopilot'}
                      <div style={{ fontSize: 13, fontWeight: 400 }}>{adult ? 'w swojej turze (tryb rodzinny)' : '(tryb rodzinny)'}</div>
                    </div>
                  );
                })()}
              {/* The settlements, a section of their own like the goals (author 1.12). */}
              <div className="well settlement-list" data-settlements style={{ padding: '8px 10px' }}>
                <div className="lbl">Osady</div>
                <div className="settlement-rows" title="Klik: pokaż na mapie, drugi klik: otwórz okno osady">
                  {(allSettlements || mine.length <= SETTLEMENTS_SHOWN ? mine : mine.slice(0, SETTLEMENTS_SHOWN)).map((x) => (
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
                  {mine.length > SETTLEMENTS_SHOWN && (
                    <button className="settlement-more" data-settlements-more onClick={() => setAllSettlements((v) => !v)}>
                      {allSettlements ? 'Zwiń listę' : `+${mine.length - SETTLEMENTS_SHOWN} więcej`}
                    </button>
                  )}
                </div>
              </div>
              </>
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
          </div>
          <div className="end-row" style={{ display: 'flex', flexDirection: sideways ? 'row' : 'column', alignItems: sideways ? 'center' : 'stretch', gap: 10, flex: 'none' }}>
            <button className="btn prim" disabled={!canAct} style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 21, flex: sideways ? '1 1 0' : 'none' }} onClick={() => onAction({ type: 'endTurn' })}>
              <Medal fill="mGreen" glyph="gHourglass" size={32} />
              Zakończ turę
            </button>
            {/* On a phone held sideways the chest stands here, off the map's tiles. */}
            {viewer && sideways && <TreasureButton count={inventory.length} onClick={() => setTreasuresOpen(true)} open={treasuresOpen} />}
          </div>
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
          <SettlementDialog state={state} settlementId={settlementOpen} faction={viewer} onAction={onAction} onClose={() => setSettlementOpen(null)} startWith={hero && !hero.alive && (state.kingdom?.settlements[settlementOpen]?.buildings.tavern ?? 0) >= 1 ? 'tavern' : undefined} />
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
