// The arena itself: the painted board with its grid and lit cells, the unit tokens and 3D figures,
// and the animations over them.

import { Area, Blocked, GridLines, type AreaTone } from './arenaGrid';
import { memo, useEffect, useState, useMemo, useRef } from 'react';
import { cellsOf, deployHeads, leapOnlyCells, movePath, scaleOf, unitAt, unitDistance, wideCell, WIDE_ROWS } from '../engine/battle';
import { SIEGE } from '../engine/economy';
import { ABILITY, UNITS } from '../engine/data';
import type { HexKey } from '../engine/hex';
import { SPELLS, spellFx, type SpellId } from '../engine/magic';
import { isDigital, type BattleState, type BattleUnit, type GameState } from '../engine/types';
import { abilityArt, asset, Frame, Portrait, ACTIVE_FIGURE_RING, sideRing } from './common';
import { geometryOf, TOKEN_H as H, TOKEN_W as W } from './arenaGeometry';
import { wideObstacleGroups } from '../engine/battle';
import { obstacleStyle } from './obstacleFit';
import { DamageDrop, DieFace, LastAttack, Marker, StatText } from './markers';
import { details } from './details';
import { figureFor, FigureLayer, type Piece } from './FigureLayer';
import { SpriteLayer, type SpritePiece } from './SpriteLayer';
import { hasSprites, spriteIdOf } from './sprites';
import type { AttackNow } from './useImpactHold';
import { statusList, StatusBadge, UnitDetails } from './battleStatus';
import type { ItemTargeting } from './ItemsPanel';
import { WALK_STEP_MS, type BattleAnimations } from './useBattleAnimations';
import { onRelease } from './impact';
import { scaledMs } from './animSpeed';
import { burstOf, flightMs, isMagic, markFlown, muzzle, shotKind, shotPictures, type ShotKind } from './projectiles';
import type { Deployment } from './useDeployment';

/** The painted boards draw each hex with its own gold rim, and neighbouring rims do not always lie on
 *  each other (doubled, overlapping edges). One even gold grid on top covers them. */
type XY = { x: number; y: number };
/** How long the light of a shot stays after it has landed. */
const SHOT_FADE_MS = 700;
/** The chest of a unit on a cell: a shot goes to it, and comes from it when the shooter has no bow to show. */
const chest = (c: XY): XY => ({ x: c.x, y: c.y - 26 });
/** A shot on its way: it flies nose first; an arrow rises and falls a little; magic bursts where it lands. */
function Shot({ kind, from, to }: { kind: ShotKind; from: XY; to: XY }) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const burst = burstOf(kind);
  const vars = { ['--px' as string]: `${dx}px`, ['--py' as string]: `${dy}px`, ['--ang' as string]: `${Math.atan2(dy, dx)}rad`, ['--fly' as string]: `${flightMs(kind, dist)}ms`,
    ['--arc' as string]: `${-Math.min(34, dist * 0.07)}px`, ['--tilt' as string]: `${(dx < 0 ? 1 : -1) * Math.min(14, dist * 0.03)}deg` } as React.CSSProperties;
  return (
    <div className="shot" data-shot={kind} style={{ left: from.x, top: from.y, ...vars }}>
      <div className="shot-way">
        <div className={`projectile ${isMagic(kind) ? 'magic' : kind}`} style={isMagic(kind) ? { backgroundImage: `url(${asset(`efekty/pocisk_magia_${kind}.webp`)})` } : undefined} />
      </div>
      {burst && <span className={`fx-sheet shot-burst ${burst}`} style={{ backgroundImage: `url(${asset(`efekty/rozblysk_${burst}.webp`)})` }} />}
    </div>
  );
}

const GoldGrid = memo(function GoldGrid({ cells, points }: { cells: readonly HexKey[]; points: Map<HexKey, string> }) {
  const dark = { stroke: 'rgba(52,34,8,0.85)', width: 3.4 };
  const light = { stroke: '#E4C16E', width: 1.6 };
  return (
    <>
      {cells.map((k) => (
        <polygon key={`gd${k}`} points={points.get(k)} fill="none" stroke={dark.stroke} strokeWidth={dark.width} strokeLinejoin="round" />
      ))}
      {cells.map((k) => (
        <polygon key={`gl${k}`} points={points.get(k)} fill="none" stroke={light.stroke} strokeWidth={light.width} strokeLinejoin="round" />
      ))}
    </>
  );
});

/** Mirror copies of the picture round the board: [columns, rows] away from it (a very wide screen needs two columns each side). */
const MIRRORS: Array<[number, number]> = [-2, -1, 0, 1, 2].flatMap((dx) => [-1, 0, 1].map((dy): [number, number] => [dx, dy])).filter(([dx, dy]) => dx !== 0 || dy !== 0);
/**
 * Wide arenas whose landscape is painted further on every side (public/assets/arena/cyfrowa/<name>_szeroka.webp, scripts/assets/arena_szeroka.py): on a wide
 * screen it shows instead of the mirror copies. The margins are shares of the board's picture; the outer edge fades into a blurred copy.
 */
const SCENERY = new Set<string>(['dawn', 'horde', 'herds', 'undead', 'clans', 'frost', 'free', 'sands', 'swarm', 'tides']);
const SCENERY_SIDE = 1024 / 1536;
const SCENERY_TOP = 256 / 1024;
const SCENERY_FADE = 'linear-gradient(to right, transparent 0, #000 3%, #000 97%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 6%, #000 94%, transparent 100%)';
/** The edge of the board's own picture is painted anew in the wide one, so only its middle lies on top. */
const SCENERY_MIDDLE = 'linear-gradient(to right, transparent 10.5%, #000 11.5%, #000 88.5%, transparent 89.5%), linear-gradient(to bottom, transparent 5.6%, #000 6.6%, #000 93.4%, transparent 94.4%)';
/** A picture laid over one cell of the arena (its box is the bounding box of the cell's outline). */
function HexImage({ points, href, opacity, filter }: { points: string; href: string; opacity?: number; filter?: string }) {
  const pts = points.split(' ').map((q) => q.split(',').map(Number));
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return <image href={href} x={x} y={y} width={Math.max(...xs) - x} height={Math.max(...ys) - y} preserveAspectRatio="none" opacity={opacity} style={filter ? { filter } : undefined} />;
}

export interface ArenaView {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Props {
  state: GameState;
  wrapRef: React.RefObject<HTMLDivElement>;
  /** The part of the painting shown, and the scale it is shown at. */
  view: ArenaView;
  scale: number;
  anim: BattleAnimations;
  deploy: Deployment;
  /** Cells a free ability that works on a cell (Fortel, Tama, Ładunek) may be aimed at, and the own trap Fortel has picked up to move. */
  aimCells?: HexKey[];
  ployFrom?: HexKey | null;
  targeting: ItemTargeting | null;
  hover: HexKey | null;
  setHover: (k: HexKey | null) => void;
  active: BattleUnit | null;
  living: BattleUnit[];
  moves: Map<HexKey, number>;
  hops: HexKey[];
  targets: BattleUnit[];
  /** Possible targets of the spell being aimed (a violet outline); nothing else of the active unit is shown meanwhile. */
  aims?: BattleUnit[];
  /** The move cell under the pointer. */
  hoverPreview: HexKey | null;
  moveCursor: string;
  approach: { targetId: string; cell: HexKey } | null;
  setApproach: (a: null) => void;
  /** Ctrl-hover reach of the unit under the pointer. */
  reach: { walk: Set<HexKey>; hit: Set<HexKey> };
  breathPreview: Array<BattleUnit | null>;
  approachCells: (u: BattleUnit) => HexKey[];
  unitCursor: (u: BattleUnit) => string;
  aimedOver: (u: BattleUnit) => string | null;
  /** The cell under the keyboard's cursor (keyCursor.ts). */
  keyCell: HexKey | null;
  previewOf: (u: BattleUnit) => { text: string; lethal: boolean; parts?: string } | null;
  aimApproach: (u: BattleUnit, pointer: { x: number; y: number; box: DOMRect } | null, origin?: HexKey) => void;
  onCell: (k: HexKey) => void;
  /** The attack of a unit with sprites being animated (its damage shows when the blow lands). */
  attackNow: AttackNow | null;
  /** An action is on its way or playing: no unit is outlined. */
  acting?: boolean;
  /** Right click on a cell: another tail cell for a large unit about to move there. */
  onCellAlt: (k: HexKey) => void;
  /** Where the tail of the active large unit would lie if it moved to the cell under the pointer. */
  previewTail: HexKey | null;
  /** A finger that missed: the lit target right beside an empty cell where nothing can be done. */
  touchTarget: (k: HexKey, e: React.MouseEvent) => BattleUnit | null;
  /** The tail cell of a large attacker that walks up to its target (next to the lit approach cell). */
  approachTail: HexKey | null;
  onUnit: (u: BattleUnit) => void;
  /** Siege: the cells the catapult may shoot now (empty when it is not the viewer's shot). */
  catapult: HexKey[];
  onCatapult: (k: HexKey) => void;
  /** Phones: the board is zoomed in (it scrolls then). */
  zoomed?: boolean;
  /** Phones: the zoom buttons laid over the frame. */
  zoomControls?: React.ReactNode;
}

/** Rim of the blocked cells on both arenas (scripts/assets/arenas.py paints the same one). */
const OBSTACLE_RIM = '#A88414';
/** How far below the middle of its hex(es) a sprite unit stands (its feet). */
const FEET = 24;

export function ArenaBoard(p: Props) {
  const { state, view, scale, anim, deploy, targeting, hover, setHover, active, moves, hops, targets, approach } = p;
  /**
   * A unit's box reaches over its neighbours' hexes. When the pointer is over the hex of an attackable unit and the box belongs
   * to a unit that is not a target (an ally standing in front), the click and the cursor go to the target under the pointer.
   */
  const behind = (e: { clientX: number; clientY: number }, u: BattleUnit): BattleUnit => {
    if (targets.some((t) => t.id === u.id)) return u;
    const cell = (document.elementsFromPoint?.(e.clientX, e.clientY) ?? []).find((el) => el.hasAttribute('data-cell'))?.getAttribute('data-cell');
    const under = cell ? unitAt(p.state.battle!, cell as HexKey) : undefined;
    return under && targets.some((t) => t.id === under.id) ? under : u;
  };
  const b = state.battle!;
  const geo = geometryOf(b.layout);
  const wide = b.layout === 'wide';
  const teleportTo = (k: HexKey) => targeting?.kind === 'teleport' && Boolean(targeting.unitId) && !unitAt(b, k) && !b.obstacles.includes(k);
  /** A lit area of the digital arena (the board one marks its cells one by one). */
  const area = (id: string, tone: AreaTone, cells: Iterable<HexKey>, strong = false) => wide && <Area key={id} id={id} tone={tone} strong={strong} arena={b.arena} outlines={CELL_POINTS} cells={[...cells]} />;
  const { cellCenter, cellPos, hexPoints, cells: CELLS, cellPoints: CELL_POINTS, canvasW: CANVAS_W, canvasH: CANVAS_H, art: ART_SIZE } = geo;
  const { deployable, picked, deploySide, posOf } = deploy;
  const scenery = wide && SCENERY.has(b.arena) ? asset(`arena/cyfrowa/${b.arena}_szeroka.webp`) : null;
  const artSrc = asset(wide ? `arena/cyfrowa/${b.arena}.webp` : `arena/${b.arena}.jpg`);
  /** Phones show only the cells and a little of the painting (see arenaGeometry), and the rest of the frame gets a soft backdrop. */
  const phone = view !== geo.fullView;
  const { walk, hitIds, strikes, seals, shards, bursts, fxs, flights, standing, ghosts, rollPops, floaters, lastStrike } = anim;
  const lastRoll = b.rolls?.[b.rolls.length - 1];

  // A shot leaves when the attack clip lets go; the blow lands with it (projectiles.ts, impact.ts).
  const [shots, setShots] = useState<Array<{ key: number; kind: ShotKind; from: XY; to: XY }>>([]);
  const release = useRef<(unitId: string) => number>(() => 0);
  release.current = (unitId) => {
    const at = p.attackNow;
    const u = b.units[unitId];
    const target = at && at.unitId === unitId ? b.units[at.targetId] : undefined;
    if (!u?.pos || !target?.pos || target === u || UNITS[u.defId].attackType !== 'ranged' || unitDistance(u, target) <= 1) return 0;
    const to = chest(cellCenter(target.pos));
    const shot = { key: Math.random(), kind: shotKind(u.defId), from: muzzle(u.defId, anchorOf({ head: u.pos, tail: u.tail }), to.x) ?? chest(cellCenter(u.pos)), to };
    const ms = scaledMs(flightMs(shot.kind, Math.hypot(shot.to.x - shot.from.x, shot.to.y - shot.from.y)));
    markFlown(unitId);
    setShots((x) => [...x, shot]);
    window.setTimeout(() => setShots((x) => x.filter((o) => o !== shot)), ms + scaledMs(SHOT_FADE_MS));
    return ms;
  };
  useEffect(() => onRelease((id) => release.current(id)), []);
  // The first shot must not fly unseen while its picture is still on the way.
  const shooters = Object.values(b.units).filter((u) => UNITS[u.defId].attackType === 'ranged').map((u) => u.defId).join();
  useEffect(() => {
    for (const file of shotPictures(shooters.split(','))) new Image().src = asset(`efekty/${file}.webp`);
  }, [shooters]);
  // The same for the spells the heroes of this battle know.
  const spells = Object.values(b.units).flatMap((u) => state.heroes[u.id]?.spells ?? []).filter((id) => SPELLS[id].where === 'battle').join();
  useEffect(() => {
    for (const file of new Set((spells ? spells.split(',') : []).map((id) => spellFx(id as SpellId)))) new Image().src = asset(`efekty/${file}.webp`);
  }, [spells]);

  // Digital ruleset: units with sprites are drawn by the sprite layer (corpses too), on one hex or two.
  // The way a walker took over the board since the last state (worked out here, from the two states, so the sprite layer gets it
  // together with the new position).
  const prevState = useRef(state);
  const movePaths = useRef<Record<string, HexKey[]>>({});
  if (prevState.current !== state) {
    const before = prevState.current;
    const next: Record<string, HexKey[]> = {};
    if (before.battle && before.battle !== b) {
      for (const u of Object.values(b.units)) {
        const was = before.battle.units[u.id];
        if (was?.pos && u.pos && was.pos !== u.pos && was.alive && u.alive) next[u.id] = movePath(before, was, u.pos);
      }
    }
    movePaths.current = next;
    prevState.current = state;
  }
  const spriteUnits = isDigital(state.rules) ? Object.values(b.units).filter((u) => hasSprites(u.defId) && !u.swappedOut && (u.alive ? u.pos || posOf(u) : u.corpse)) : [];
  const spriteIds = new Set(spriteUnits.filter((u) => u.alive).map((u) => u.id));
  /** The cells a sprite unit lies on: head and (large units) tail. While deploying, the deploy cell is the tail. */
  const footprintOf = (u: BattleUnit): { head: HexKey; tail?: HexKey } | null => {
    if (!u.alive) return u.corpse ? { head: u.corpse, tail: u.corpseTail } : null;
    if (deploySide === u.side) {
      const at = posOf(u);
      if (!at) return null;
      if (!u.tail) return { head: at };
      return { head: u.tail === at ? u.pos! : deployHeads(b, u.side, at)[0] ?? at, tail: at };
    }
    return u.pos ? { head: u.pos, tail: u.tail } : null;
  };
  /** Feet of a sprite unit: the middle of its hex, or between its two hexes. */
  const anchorOf = (fp: { head: HexKey; tail?: HexKey }) => {
    const h = cellCenter(fp.head);
    if (!fp.tail) return { x: h.x, y: h.y + FEET };
    const t = cellCenter(fp.tail);
    return { x: (h.x + t.x) / 2, y: (h.y + t.y) / 2 + FEET };
  };
  const spritePieces: SpritePiece[] = spriteUnits.flatMap((u): SpritePiece[] => {
    const fp = footprintOf(u);
    if (!fp) return [];
    const a = anchorOf(fp);
    // A large unit faces away from its tail; a single-hex one faces the enemies until it moves.
    let flip = false;
    if (fp.tail) flip = cellCenter(fp.tail).x > cellCenter(fp.head).x;
    else {
      let enemies = p.living.filter((e) => e.side !== u.side && e.pos).map((e) => cellCenter(e.pos!).x);
      // Nobody left standing (the end of a battle): it keeps facing the fallen, not turning back to the default side.
      if (!enemies.length) enemies = Object.values(b.units).filter((e) => e.side !== u.side && e.corpse).map((e) => cellCenter(e.corpse!).x);
      if (enemies.length) flip = enemies.reduce((m, x) => m + x, 0) / enemies.length < a.x;
    }
    const way = movePaths.current[u.id];
    const off = way ? { x: a.x - cellCenter(fp.head).x, y: a.y - (cellCenter(fp.head).y + FEET) } : null;
    const path = way && off ? way.map((k) => ({ x: cellCenter(k).x + off.x, y: cellCenter(k).y + FEET + off.y })) : null;
    // In a fight the blue cells already mark the active unit; the ring only shows which unit is picked while deploying.
    const ring = deploySide && (picked === u.id || (deploy.mirageMode && deploy.mirageChoice.includes(u.id))) ? ACTIVE_FIGURE_RING : null;
    const lastJump = b.teleports?.[b.teleports.length - 1];
    const blink = lastJump?.unitId === u.id && lastJump.to === u.pos && lastJump.kind !== 'burrow';
    // The unit whose turn it is (or the one picked while deploying) has a thin outline round its whole silhouette.
    const outline = (deploySide ? picked === u.id : active?.id === u.id && !p.acting) && u.alive ? ACTIVE_FIGURE_RING : null;
    return [{ key: u.id, defId: spriteIdOf(u), x: a.x, y: a.y, flip, dead: !u.alive, blink, ring, outline, attack: p.attackNow && p.attackNow.unitId === u.id ? { key: p.attackNow.key, melee: b.units[p.attackNow.targetId] ? unitDistance(u, b.units[p.attackNow.targetId]) === 1 : false, towardX: cellCenter(b.units[p.attackNow.targetId]?.pos ?? b.units[p.attackNow.targetId]?.corpse ?? fp.head).x, towardY: cellCenter(b.units[p.attackNow.targetId]?.pos ?? b.units[p.attackNow.targetId]?.corpse ?? fp.head).y } : null, hit: hitIds.includes(u.id), snap: b.stage === 'deploy', path, rebirth: u.pos ? fxs.find((e) => e.kind === 'odrodzenie' && e.cell === u.pos)?.key : undefined }];
  });
  /** What lies on a cell, in words: a charged field, the Swarm's mycelium, a trap this screen may know of. */
  const groundHint = (k: HexKey): string | undefined => {
    const lying = (b.ground ?? []).filter((g) => g.cell === k);
    const trap = lying.find((g) => g.kind === 'trap');
    if (trap || (b.stage === 'deploy' && deploy.traps.includes(k))) return !trap || trap.owner === (b.stage === 'deploy' ? deploySide : active?.side) ? 'Twoje sidła: wróg ich nie widzi, dopóki nie zadziałają' : 'Odsłonięte sidła wroga';
    if ((b.fields ?? []).some((f) => f.cell === k && f.kind === 'lava')) return `Lawa: rani o ${ABILITY.lavaDamage * scaleOf(state)} każdego, kto na nią wejdzie albo zacznie na niej aktywację`;
    if ((b.fields ?? []).some((f) => f.cell === k)) return `Pole Naładowane: rani o ${ABILITY.chargedFieldDamage * scaleOf(state)} każdego, kto na nie wejdzie`;
    return lying.some((g) => g.kind === 'claimed') ? 'Grzybnia Roju: jednostki Roju są na niej silniejsze' : undefined;
  };
  const leaps = useMemo(() => (active && moves.size ? leapOnlyCells(state, active) : new Set<HexKey>()), [state, active, moves]);
  return (
    <Frame crest className="grow arena-frame" innerClass="" innerStyle={{ background: '#14100A' }}>
      {/* On a wide screen the board does not fill the window: the picture goes on past its edges as mirror images of itself
          (the seams match, the frame of trees and rocks simply continues), laid out like the board so they line up with it. */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {phone ? (
          <>
            {/* A phone: the painting, blurred and darkened, fills what the board leaves free; the painting itself fades out at its sides
                (a mirrored copy of it looked like a seam). It fills the strip the board's view cuts off too, while the board is not zoomed. */}
            <img src={artSrc} alt="" style={{ position: 'absolute', inset: -20, width: 'calc(100% + 40px)', height: 'calc(100% + 40px)', objectFit: 'cover', filter: 'blur(7px) brightness(0.85) saturate(1.05)' }} />
            {!p.zoomed && (
              <div style={{ position: 'absolute', left: '50%', top: '50%', width: CANVAS_W, height: CANVAS_H, transformOrigin: '0 0', transform: `translate(${-(view.w * scale) / 2 - view.x * scale}px, ${-(view.h * scale) / 2 - view.y * scale}px) scale(${scale})` }}>
                <img src={artSrc} alt="" style={{ width: ART_SIZE.w, height: ART_SIZE.h, display: 'block', maskImage: 'linear-gradient(to right, transparent 0, #000 40px, #000 calc(100% - 40px), transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0, #000 40px, #000 calc(100% - 40px), transparent 100%)' }} />
              </div>
            )}
          </>
        ) : (
          <>
          {scenery && <img src={scenery} alt="" style={{ position: 'absolute', inset: -20, width: 'calc(100% + 40px)', height: 'calc(100% + 40px)', objectFit: 'cover', filter: 'blur(9px) brightness(0.7)' }} />}
          <div style={{ position: 'absolute', left: '50%', top: '50%', width: CANVAS_W, height: CANVAS_H, transformOrigin: '0 0', transform: `translate(${-(view.w * scale) / 2 - view.x * scale}px, ${-(view.h * scale) / 2 - view.y * scale}px) scale(${scale})` }}>
            {scenery ? (
              <img
                src={scenery}
                alt=""
                data-scenery
                style={{ position: 'absolute', maxWidth: 'none', left: -SCENERY_SIDE * CANVAS_W, top: -SCENERY_TOP * CANVAS_H, width: (1 + 2 * SCENERY_SIDE) * CANVAS_W, height: (1 + 2 * SCENERY_TOP) * CANVAS_H, maskImage: SCENERY_FADE, WebkitMaskImage: SCENERY_FADE, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}
              />
            ) : MIRRORS.map(([dx, dy]) => (
              <div key={`${dx},${dy}`} style={{ position: 'absolute', left: dx * CANVAS_W, top: dy * CANVAS_H, width: CANVAS_W, height: CANVAS_H, overflow: 'hidden', transform: `scale(${dx % 2 ? -1 : 1}, ${dy % 2 ? -1 : 1})` }}>
                <img src={artSrc} alt="" style={{ width: ART_SIZE.w, height: ART_SIZE.h, display: 'block' }} />
              </div>
            ))}
          </div>
          </>
        )}
      </div>
      <div ref={p.wrapRef} className="scroll" style={{ position: 'absolute', inset: 0, overflow: 'auto', display: 'flex' }}>
        <div style={{ position: 'relative', flex: 'none', margin: 'auto', width: view.w * scale, height: view.h * scale, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: CANVAS_W, height: CANVAS_H, transform: `translate(${-view.x * scale}px, ${-view.y * scale}px) scale(${scale})`, transformOrigin: '0 0' }}>
          {/* The painted board of the half of the map where the fight broke out. */}
          <img src={asset(wide ? `arena/cyfrowa/${b.arena}.webp` : `arena/${b.arena}.jpg`)} alt="" style={{ position: 'absolute', left: 0, top: 0, width: ART_SIZE.w, height: ART_SIZE.h, ...(scenery ? { maskImage: SCENERY_MIDDLE, WebkitMaskImage: SCENERY_MIDDLE, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' } : {}) }} />
          {/* The ground of the blocked cells darkens under the obstacles, not over them. */}
          {wide && <svg aria-hidden="true" width={CANVAS_W} height={CANVAS_H} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}><Blocked outlines={CELL_POINTS} cells={b.obstacles} /></svg>}
          {/* Digital arena: obstacles are pictures standing on their cells. */}
          {wide && b.siege && <SiegeArt b={b} siege={standing ?? b.siege} cellCenter={cellCenter} scale={scaleOf(state)} />}
          {wide && !b.siege &&
            wideObstacleGroups(b.arena, b.obstacleLayout).map((g) => (
              <img key={`ob${g.art}${g.cells[0]}`} data-obstacle={g.art} src={asset(`arena/cyfrowa/${g.art}.webp`)} alt="" style={{ position: 'absolute', maxWidth: 'none', pointerEvents: 'none', ...obstacleStyle(g.art, g.cells.map(cellCenter)), filter: b.arena === 'horde' ? 'brightness(1.55) contrast(1.05)' : undefined }} />
            ))}
          {/* Fortyfikacja (Kolos Kuźni): the cells of wall put up in the battle. */}
          {wide && (b.raised ?? []).map((k) => {
            const has = (id: string) => Object.values(b.units).some((u) => u.defId === id);
            // Rosnący Las: the Leszy's trees; the Kolos' wall; the wall of ice and any other.
            const art = (b.ice ?? []).some((i) => i.cell === k) ? 'wall' : has('leshy') ? 'crookedbirch' : has('clanColossus') ? 'clanwall' : 'wall';
            return <img key={`raised${k}`} data-raised-wall={k} src={asset(`arena/cyfrowa/${art}.webp`)} alt="" style={{ position: 'absolute', maxWidth: 'none', pointerEvents: 'none', ...obstacleStyle(art, [cellCenter(k)]) }} />;
          })}
          <svg width={CANVAS_W} height={CANVAS_H} style={{ position: 'absolute', left: 0, top: 0 }}>
            <g pointerEvents="none">
              {wide ? <GridLines outlines={CELL_POINTS} /> : <GoldGrid cells={CELLS} points={CELL_POINTS} />}
              {!wide && b.obstacles.map((k) => (
                <polygon key={`ob${k}`} points={hexPoints(k, 1.5)} fill="none" stroke={OBSTACLE_RIM} strokeWidth="3.2" strokeLinejoin="round" />
              ))}
            </g>
            {area('reach', 'reach', new Set([...moves.keys()].filter((k) => !leaps.has(k)).concat(hops)))}
            {area('leap', 'spell', [...moves.keys()].filter((k) => leaps.has(k)))}
            {area('teleport', 'spell', CELLS.filter(teleportTo))}
            {area('aim', 'deploy', p.aimCells ?? [])}
            {area('traps', 'deploy', deploy.trapCells)}
            {CELLS.map((k) => {
              // Szalony Skok: the far cells only a leap reaches are violet, so the once-a-battle leap is not spent by accident.
              const leap = moves.has(k) && leaps.has(k);
              let fill = 'transparent';
              if (deployable.has(k)) fill = picked ? (hover === k ? 'rgba(243,210,122,0.5)' : 'rgba(243,210,122,0.28)') : 'rgba(243,210,122,0.18)';
              else if (leap) fill = p.hoverPreview === k ? 'rgba(196,140,255,0.55)' : 'rgba(196,140,255,0.3)';
              else if (moves.has(k)) fill = p.hoverPreview === k ? 'rgba(158,228,255,0.45)' : 'rgba(158,228,255,0.2)';
              else if (hops.includes(k)) fill = 'rgba(158,228,255,0.28)';
              else if (teleportTo(k)) fill = 'rgba(200,160,255,0.25)';
              else if (deploy.trapCells.has(k)) fill = deploy.traps.includes(k) ? 'rgba(200,100,40,0.5)' : hover === k ? 'rgba(200,100,40,0.4)' : 'rgba(200,100,40,0.2)';
              else if (p.aimCells?.includes(k)) fill = hover === k ? 'rgba(200,100,40,0.5)' : 'rgba(200,100,40,0.26)';
              // Every hex of a unit carries the cursor and the aim of the attack itself (a large unit's tail has no button; the box of a small one
              // covers only the middle of its hex, so the sword used to show only there: report 216950).
              // The digital arena draws all these as whole areas (above): only the cell under the pointer, and a trap already laid, is lit on its own.
              if (wide) fill = deploy.trapCells.has(k) && deploy.traps.includes(k) ? 'rgba(200,100,40,0.4)'
                : p.hoverPreview === k || (hover === k && ((deployable.has(k) && picked) || teleportTo(k) || deploy.trapCells.has(k) || p.aimCells?.includes(k))) ? 'rgba(255,252,236,0.34)' : 'transparent';
              const owner = unitAt(b, k) ?? undefined;
              return (
                <polygon
                  key={k}
                  points={CELL_POINTS.get(k)}
                  data-cell={k}
                  data-lit={p.aimCells?.includes(k) || deploy.trapCells.has(k) ? '' : undefined}
                  fill={fill}
                  stroke={wide ? 'none' : leap ? '#D3AEFF' : moves.has(k) || hops.includes(k) ? 'rgba(190,240,255,0.75)' : 'none'}
                  strokeWidth="1.5"
                  onClick={(e) => { const near = p.touchTarget(k, e); if (near) p.onUnit(near); else p.onCell(k); }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    p.onCellAlt(k);
                  }}
                  // What lies on the cell (a charged field, mycelium, traps) explains itself under the right button.
                  data-title={owner ? undefined : groundHint(k)}
                  onMouseEnter={() => setHover(k)}
                  onPointerMove={owner ? (e) => e.pointerType !== 'touch' && p.aimApproach(owner, { x: e.clientX, y: e.clientY, box: e.currentTarget.getBoundingClientRect() }, k) : undefined}
                  onMouseLeave={() => {
                    setHover(null);
                    if (owner && approach?.targetId === owner.id) p.setApproach(null);
                  }}
                  className={moves.has(k) || hops.includes(k) ? p.moveCursor : (deployable.has(k) && picked) || teleportTo(k) ? 'cur-pointer' : owner ? `${p.aimedOver(owner) ? '' : p.unitCursor(owner)}` : undefined}
                  style={owner && p.aimedOver(owner) ? { cursor: p.aimedOver(owner)! } : undefined}
                />
              );
            })}
            {p.catapult.map((k) => (
              <polygon key={`cat${k}`} data-catapult={k} points={hexPoints(k, 2)} fill={hover === k ? 'rgba(255,170,60,0.5)' : 'rgba(255,170,60,0.22)'} stroke="#FFAA3C" strokeWidth="3" strokeDasharray="7 4" className="cur-pointer" onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onClick={() => p.onCatapult(k)} data-title={`Strzał katapulty (jeden na rundę): ${b.siege?.gate === k ? `brama, wytrzyma jeszcze ${b.siege.gateHp}` : b.siege?.towers.includes(k) ? 'wieżyczka' : 'mur'}`} />
            ))}
            {active && area('active', 'reach', cellsOf(active), true)}
            {area('deploy', 'deploy', deployable, Boolean(picked))}
            {!wide && active &&
              cellsOf(active).map((k) => <polygon key={`ac${k}`} points={hexPoints(k, 2)} fill="rgba(158,228,255,0.15)" stroke="#9EE4FF" strokeWidth="3" pointerEvents="none" />)}
            {(b.fields ?? []).map((f) => {
              // Pole Naładowane (Król Burzy): a bluish glow under the lightning sheet (the .fx-field layer below), not a plain yellow hex.
              return (
                <g key={`cf${f.cell}`} className="charged-field" data-field={f.kind ?? 'storm'} pointerEvents="none">
                  <polygon points={hexPoints(f.cell, 3)} fill={f.kind === 'lava' ? 'rgba(255,90,20,0.3)' : 'rgba(70,130,255,0.26)'} stroke={f.kind === 'lava' ? '#FF9A3C' : '#9EE4FF'} strokeWidth="2.5" />
                  <polygon points={hexPoints(f.cell, 9)} fill={f.kind === 'lava' ? 'rgba(255,190,90,0.16)' : 'rgba(190,230,255,0.16)'} stroke="none" />
                </g>
              );
            })}
            {/* Grzybnia (the Swarm): the claimed cells of the arena, seen by everybody; the own mycelium in moss green, an enemy's in rusty ochre. */}
            {(b.ground ?? []).filter((g) => g.kind === 'claimed').map((g) => {
              const own = g.owner === (b.stage === 'deploy' ? deploySide : active?.side) || (!active && !deploySide);
              return (
                <g key={`myc${g.owner}${g.cell}`} data-mycelium={g.cell} pointerEvents="none">
                  <HexImage points={hexPoints(g.cell)} href={asset('markers/swarm_mycelium.png')} opacity={own ? 0.85 : 0.7} filter={own ? undefined : 'sepia(0.9) hue-rotate(-25deg) saturate(1.4)'} />
                  <polygon points={hexPoints(g.cell, 6)} fill="none" stroke={own ? 'rgba(200,220,110,0.6)' : 'rgba(220,150,90,0.7)'} strokeWidth="1.5" strokeDasharray="2 4" />
                </g>
              );
            })}
            {/* Ślad Zamieci (the Dwór Szronu): the cells the Ryś Śnieżny has run through, until the round they last in. */}
            {(b.trail ?? []).filter((t) => t.until >= b.round).map((t) => (
              <g key={`trail${t.cell}`} data-frost-trail={t.cell} pointerEvents="none">
                <HexImage points={hexPoints(t.cell)} href={asset('markers/frost_trail.png')} opacity={0.8} />
              </g>
            ))}
            {/* Sidła (the Free Companies): the traps this screen may know of (the state it is given has the hidden ones of the others left out), the ones being laid while deploying, the one picked up by Fortel. */}
            {[...(b.ground ?? []).filter((g) => g.kind === 'trap').map((g) => ({ k: g.cell, own: g.owner === (b.stage === 'deploy' ? deploySide : active?.side) })), ...(b.stage === 'deploy' ? deploy.traps.map((k) => ({ k, own: true })) : [])].filter(({ k }, i, all) => all.findIndex((x) => x.k === k) === i).map(({ k, own }) => (
              <g key={`trap${k}`} data-trap={k} pointerEvents="none">
                <polygon points={hexPoints(k, 4)} fill={own ? 'rgba(200,100,40,0.18)' : 'rgba(224,60,40,0.22)'} stroke={own ? '#D9803A' : '#E0503C'} strokeWidth={p.ployFrom === k ? 4 : 2} strokeDasharray="5 3" />
                <image href={asset('markers/free_snare.png')} x={cellCenter(k).x - 23} y={cellCenter(k).y - 23} width="46" height="46" />
              </g>
            ))}
            {p.keyCell && <polygon data-key-cursor={p.keyCell} points={hexPoints(p.keyCell, 1)} fill="none" stroke="#FFF6DC" strokeWidth="3.5" pointerEvents="none" />}
            {p.previewTail && <polygon points={hexPoints(p.previewTail, 3)} fill="rgba(158,228,255,0.2)" stroke="#9EE4FF" strokeWidth="2" strokeDasharray="5 4" pointerEvents="none" />}
            {approach && <polygon points={hexPoints(approach.cell, 2)} fill="rgba(243,210,122,0.35)" stroke="#F3D27A" strokeWidth="3.5" pointerEvents="none" />}
            {approach && p.approachTail && <polygon points={hexPoints(p.approachTail, 2)} fill="rgba(243,210,122,0.25)" stroke="#F3D27A" strokeWidth="2.5" strokeDasharray="6 4" pointerEvents="none" />}
            {!wide && [...deployable].map((k) => (
              <polygon key={`dp${k}`} points={hexPoints(k, 3)} fill="none" stroke="#F3D27A" strokeWidth={hover === k && picked ? 3.5 : 2} strokeDasharray={picked ? undefined : '5 4'} pointerEvents="none" />
            ))}
            {area('ctrl-walk', 'reach', p.reach.walk)}
            {area('ctrl-hit', 'foe', p.reach.hit)}
            {!wide && [...p.reach.walk].map((k) => (
              <polygon key={`rw${k}`} points={hexPoints(k, 3)} fill="rgba(158,228,255,0.24)" stroke="rgba(190,240,255,0.8)" strokeWidth="1.5" pointerEvents="none" />
            ))}
            {!wide && [...p.reach.hit].map((k) => (
              <polygon key={`rh${k}`} points={hexPoints(k, 3)} fill="rgba(224,60,40,0.3)" stroke="rgba(240,100,80,0.85)" strokeWidth="1.5" strokeDasharray="4 3" pointerEvents="none" />
            ))}
            {wide && (p.aims ?? []).map((t) => <g key={`aim${t.id}`} data-spell-aim={t.id}>{area(`aim-${t.id}`, 'spell', cellsOf(t), true)}</g>)}
            {!wide && (p.aims ?? []).flatMap((t) =>
              cellsOf(t).map((k) => <polygon key={`aim${t.id}${k}`} data-spell-aim={t.id} points={hexPoints(k, 2)} fill="rgba(170,110,255,0.22)" stroke="#B58CFF" strokeWidth="3.5" pointerEvents="none" />),
            )}
            {targets.map((t) => area(`foe-${t.id}`, 'foe', cellsOf(t)))}
            {!wide && targets.flatMap((t) =>
              cellsOf(t).map((k) => <polygon key={`${t.id}${k}`} points={hexPoints(k, 2)} fill="rgba(224,80,60,0.16)" stroke="#E0503C" strokeWidth="3" pointerEvents="none" />),
            )}
            {p.breathPreview.map((t) => (
              <polygon key={`b${t!.id}`} points={hexPoints(t!.pos!, 6)} fill="none" stroke="#FF9A3A" strokeWidth="2" strokeDasharray="5 4" pointerEvents="none" />
            ))}
          </svg>
          {/* Digital ruleset: sprites (and corpses) of the units that have them. */}
          {spritePieces.length > 0 && <SpriteLayer width={CANVAS_W} height={CANVAS_H} scale={scale} style={{ zIndex: 1 }} pieces={spritePieces} />}
          {/* Units with a model stand on the arena as 3D figures; their tokens below keep only the HP and markers. */}
          <FigureLayer
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ zIndex: 1 }}
            pieces={p.living
              .filter((u) => figureFor(u.defId) && posOf(u) && !spriteIds.has(u.id))
              .map((u): Piece => {
                const c = cellCenter(posOf(u)!);
                const melee = lastStrike(u.id, false);
                const shot = lastStrike(u.id, true);
                // Until it moves, a unit faces the enemies (the middle of where they stand).
                const enemies = p.living.filter((e) => e.side !== u.side && e.pos).map((e) => cellCenter(e.pos!));
                const face = enemies.length ? { x: enemies.reduce((s, e) => s + e.x, 0) / enemies.length - c.x, y: enemies.reduce((s, e) => s + e.y, 0) / enemies.length - c.y } : undefined;
                const isActive = deploySide ? picked === u.id : active?.id === u.id;
                return {
                  key: u.id,
                  unitId: u.defId,
                  x: c.x,
                  y: c.y + 8,
                  // A little wider than the hex: figures may lean over the neighbouring cells.
                  size: 70,
                  moveMs: walk[u.id] ? WALK_STEP_MS : 300,
                  ring: isActive ? ACTIVE_FIGURE_RING : null,
                  lungeAt: melee ? { ...cellCenter(melee.to), key: melee.key } : null,
                  lookAt: shot ? cellCenter(shot.to) : null,
                  hit: hitIds.includes(u.id),
                  face,
                };
              })}
          />
          {p.living.map((u) => {
            const sprite = spriteIds.has(u.id);
            const figure = sprite || figureFor(u.defId);
            const fp = sprite ? footprintOf(u) : null;
            const { x, y } = fp ? (() => { const a = anchorOf(fp); return { x: a.x - W / 2, y: a.y - FEET - H / 2 }; })() : cellPos(posOf(u)!);
            const isActive = deploySide ? picked === u.id : active?.id === u.id;
            const isTarget = targets.some((t) => t.id === u.id);
            const strike = lastStrike(u.id, false);
            const lunge = strike ? (() => {
              const a = cellPos(strike.from);
              const t = cellPos(strike.to);
              return { dx: (t.x - a.x) * 0.35, dy: (t.y - a.y) * 0.35 };
            })() : null;
            const aimed = p.aimedOver(u);
            const statuses = statusList(u);
            const preview = p.previewOf(u);
            return (
              <button
                key={u.id}
                className={`hexbtn token ${walk[u.id] ? 'walking' : ''} ${hitIds.includes(u.id) ? 'hit' : ''} ${lunge ? 'lunge' : ''} ${aimed ? '' : p.unitCursor(u)}`}
                data-unit={u.id}
                onClick={(e) => p.onUnit(behind(e, u))}
                {...details(() => <UnitDetails u={u} />, { pin: true })}
                onMouseEnter={() => setHover(u.pos)}
                onPointerMove={(e) => {
                  if (e.pointerType === 'touch') return;
                  // Over the hex of a target hidden behind this box: the cursor and the aim belong to that target.
                  const t = behind(e, u);
                  const own = e.currentTarget;
                  const el = t === u ? own : (document.querySelector<HTMLElement>(`[data-unit="${t.id}"]`) ?? own);
                  // Back over its own hex the box keeps the turned cursor React gave it: clearing the style here left the plain cursor in the middle of the hex.
                  own.style.cursor = t === u ? (aimed ?? '') : getComputedStyle(el).cursor;
                  // The hex of the unit under the pointer (a large unit lies on two): its edges say the side of the attack.
                  const cellEl = (document.elementsFromPoint?.(e.clientX, e.clientY) ?? []).find((x) => x.hasAttribute('data-cell') && cellsOf(t).includes(x.getAttribute('data-cell') as HexKey));
                  p.aimApproach(t, { x: e.clientX, y: e.clientY, box: (cellEl ?? el).getBoundingClientRect() }, cellEl ? (cellEl.getAttribute('data-cell') as HexKey) : undefined);
                }}
                onMouseLeave={() => {
                  setHover(null);
                  if (approach?.targetId === u.id) p.setApproach(null);
                }}
                // A figure is taller than a portrait token: the box covers it, so clicking the figure works. A sprite unit's box stays
                // small (it may lie on two hexes and reach over its neighbours): a click on either of its hexes finds it through the cell.
                style={{ position: 'absolute', left: x + W / 2 - 27, top: y + H / 2 - (sprite ? 50 : figure ? 58 : 38), width: 54, height: sprite ? 64 : figure ? 80 : 60, zIndex: lunge ? 4 : 2, ...(aimed ? { cursor: aimed } : {}), ...(lunge && !figure ? ({ '--lx': `${lunge.dx}px`, '--ly': `${lunge.dy}px` } as React.CSSProperties) : {}) }}
              >
                {!figure && <div style={{ position: 'absolute', left: 4, right: 4, bottom: -4, height: 16, borderRadius: '50%', background: 'rgba(6,10,2,0.55)', pointerEvents: 'none' }} />}
                {!figure && <Portrait
                  unitId={u.defId}
                  size={54}
                  // No card popping up over an enemy you are about to attack: it would hide the lit cell (the card is under the right button).
                  preview={!isTarget && !p.approachCells(u).length}
                  ring={sideRing(state, u.side)}
                  glow={isActive ? '0 0 0 3px #9EE4FF, 0 0 20px 6px rgba(158,228,255,0.75)' : isTarget ? '0 0 0 3px #E0503C, 0 0 18px 5px rgba(224,80,60,0.7)' : '0 0 0 1.5px #1E1204, 0 8px 12px rgba(0,0,0,0.55)'}
                />}
                {statuses.length > 0 && (
                  <div style={{ position: 'absolute', left: '50%', top: -13, transform: 'translateX(-50%)', pointerEvents: 'none', display: 'flex', gap: 1, zIndex: 3 }}>
                    {statuses.map((st) => (
                      <StatusBadge key={st.label} st={st} size={25} />
                    ))}
                  </div>
                )}
                {u.abilityUsed && (
                  <span style={{ position: 'absolute', left: -12, bottom: -2, pointerEvents: 'none', zIndex: 3 }}>
                    <Marker name="ability_used" size={24} title="Zdolność zużyta" />
                  </span>
                )}
                {isDigital(state.rules) ? (
                  // Digital ruleset: a slim life bar (green → red) with the number inside, instead of the big plate.
                  <div title={`Życie ${u.hp}/${u.maxHp}`} style={{ position: 'absolute', left: '50%', bottom: sprite ? -4 : 2, transform: 'translateX(-50%)', width: 42, height: 9, borderRadius: 5, background: 'rgba(12,8,4,0.78)', border: '1px solid rgba(228,193,110,0.7)', overflow: 'hidden', pointerEvents: 'none' }}>
                    <div style={{ width: `${Math.max(0, Math.min(1, u.hp / u.maxHp)) * 100}%`, height: '100%', background: u.hp / u.maxHp > 0.5 ? '#6FB45A' : u.hp / u.maxHp > 0.25 ? '#D9A93A' : '#C8452E' }} />
                    <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: '#FFF6DC', textShadow: '0 0 2px #000, 0 0 2px #000' }}>{u.hp}</span>
                  </div>
                ) : (
                <div className="plate parch" style={{ position: 'absolute', right: -16, bottom: 0, height: 22, padding: '0 6px 0 4px', display: 'flex', alignItems: 'center', gap: 3, fontWeight: 800, fontSize: 16, pointerEvents: 'none' }}>
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 64 64"><use href="#iHeart" /></svg>
                  {u.hp}
                </div>
                )}
                {preview && (
                  <div
                    className="plate parch"
                    style={{ position: 'absolute', left: '50%', top: preview.parts ? -48 : -34, transform: 'translateX(-50%)', padding: '1px 8px', whiteSpace: 'nowrap', fontWeight: 800, fontSize: 15, color: preview.lethal ? '#8A1A1A' : '#2B1D10', boxShadow: preview.lethal ? '0 0 0 2px #E0503C, 0 0 10px rgba(224,80,60,0.6)' : undefined, pointerEvents: 'none', zIndex: 5 }}
                  >
                    <StatText text={preview.text} />
                    {preview.parts && <div data-blow-parts style={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.1, color: '#5A4420', paddingBottom: 2 }}>{preview.parts}</div>}
                  </div>
                )}
              </button>
            );
          })}
          {seals.map((se) => {
            const { x, y } = cellPos(se.pos);
            return (
              <div key={se.key}>
                <div className="ring-wave" style={{ left: x + W / 2, top: y + H / 2 - 8, ['--rc' as string]: se.color } as React.CSSProperties} />
                <img className="seal" src={asset(`cards/abilities/${abilityArt(se.ability)}.png`)} alt="" style={{ left: x + W / 2, top: y + H / 2 - 40 }} />
              </div>
            );
          })}
          {(b.fields ?? []).map((f) => {
            const c = cellCenter(f.cell);
            return <span key={`fx${f.cell}`} className={`fx-sheet fx-field ${f.kind ?? ''}`} style={{ left: c.x, top: c.y }} />;
          })}
          {bursts.map((e) => {
            const { x, y } = cellPos(e.pos);
            return <span key={e.key} className={`fx-sheet fx-teleport ${e.kind} ${e.late ? 'late' : ''}`} style={{ left: x + W / 2, top: y + H / 2 + 4 }} />;
          })}
          {fxs.map((e) => {
            const { x, y } = cellPos(e.cell);
            if (e.to) {
              // A rope (harpoon, coil): a sheet stretched from this cell to the other, turned towards it.
              const t = cellPos(e.to);
              const dx = t.x - x, dy = t.y - y;
              return <span key={e.key} data-fx={e.kind} className={`fx-sheet fx-battle ${e.kind}`} style={{ left: x + W / 2, top: y + H / 2, width: Math.hypot(dx, dy), transform: `rotate(${Math.atan2(dy, dx)}rad)` }} />;
            }
            return <span key={e.key} data-fx={e.kind} className={`fx-sheet fx-battle ${e.kind}`} style={{ left: x + W / 2, top: y + H / 2 }} />;
          })}
          {shards.map((sh) => {
            const { x, y } = cellPos(sh.pos);
            return Array.from({ length: sh.gold ? 14 : 8 }, (_, i) => {
              const a = (i / (sh.gold ? 14 : 8)) * Math.PI * 2 + (i % 3) * 0.3;
              const d = 28 + (i % 4) * 10;
              return <span key={`${sh.key}${i}`} className={`shard ${sh.gold ? 'gold' : ''}`} style={{ left: x + W / 2, top: y + H / 2 - 8, ['--hx' as string]: `${Math.cos(a) * d}px`, ['--hy' as string]: `${Math.sin(a) * d}px` } as React.CSSProperties} />;
            });
          })}
          {ghosts.filter((g) => !(isDigital(state.rules) && hasSprites(g.defId))).map((g) => {
            const { x, y } = cellPos(g.pos);
            return (
              <div key={g.key} className="ghost" style={{ position: 'absolute', left: x + W / 2 - 27, top: y + H / 2 - 38, pointerEvents: 'none', zIndex: 3 }}>
                <Portrait unitId={g.defId} size={54} ring={sideRing(state, g.side)} preview={false} />
              </div>
            );
          })}
          {strikes.filter((st) => st.ranged && !st.flown).map((st) => <Shot key={st.key} kind={shotKind(b.units[st.attacker]?.defId ?? '')} from={chest(cellCenter(st.from))} to={chest(cellCenter(st.to))} />)}
          {[...shots, ...flights].map((sh) => <Shot key={sh.key} kind={sh.kind} from={sh.from} to={sh.to} />)}
          {rollPops.map((r) => (
            <div key={r.key} className="roll-pop" style={{ left: r.x, top: r.y }}>
              {r.roll.die !== null && <DieFace value={r.roll.die} size={28} />}
              {r.roll.damage === 0 && <DamageDrop amount={0} size={28} />}
            </div>
          ))}
          {floaters.map((f) => (
            <div key={f.key} className={`dmg ${f.amount > 0 ? 'heal' : ''}`} style={{ left: f.x, top: f.y }}>
              {f.amount > 0 ? `+${f.amount}` : <DamageDrop amount={-f.amount} size={26} />}
            </div>
          ))}
          {lastRoll && b.units[lastRoll.attackerId] && (
            // Along the bottom edge of the painting, clear of the title and the cells.
            <div className="plate parch" style={{ position: 'absolute', left: view.x + 14, top: CANVAS_H - 38, padding: '4px 10px', fontSize: 14, zIndex: 6, pointerEvents: 'none', maxWidth: view.w - 28, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <LastAttack roll={lastRoll} units={b.units} size={20} />
            </div>
          )}
        </div>
        </div>
      </div>
      {p.zoomControls}
    </Frame>
  );
}

/** Siege: the moat, the wall with its gate and towers (rubble where the catapult hit), and the attacker's catapult by its edge of the board. */
function SiegeArt({ b, siege: s, cellCenter, scale }: { b: BattleState; siege: NonNullable<BattleState['siege']>; cellCenter: (k: HexKey) => { x: number; y: number }; scale: number }) {
  const rows = Array.from({ length: WIDE_ROWS }, (_, r) => r);
  const wallCells = s.level >= 2 ? rows.map((r) => wideCell(SIEGE.wallColumn, r)) : [];
  // The wall, gate and tower are drawn in the defender's style (the Alliance's pale marble and gold, the Horde's black iron); the rest is neutral.
  const style = b.defender === 'dawn' || b.defender === 'horde' ? b.defender : null;
  const piece = (k: HexKey, art: string, w: number, h: number, base: number, title: string) => {
    const c = cellCenter(k);
    const file = style && ['mur', 'brama', 'wieza'].includes(art) ? `${art}_${style}` : art;
    return (
      <div key={`sg${art}${k}`} title={title} data-siege={art} data-siege-style={style ?? undefined} style={{ position: 'absolute', left: c.x - w / 2, top: c.y + base - h, width: w, height: h, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', pointerEvents: 'none' }}>
        <img src={asset(`arena/oblezenie/${file}.webp`)} alt="" style={{ maxWidth: '100%', maxHeight: '100%', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.55))' }} />
      </div>
    );
  };
  const first = cellCenter(wideCell(0, WIDE_ROWS - 1));
  return (
    <>
      {s.moat.map((k) => piece(k, 'fosa', 78, 62, 30, `Fosa: wejście kończy turę jednostki i zadaje ${SIEGE.moatDamage * scale} obrażeń`))}
      {wallCells.map((k) =>
        s.gate === k ? piece(k, 'brama', 84, 70, 30, 'Brama: burzy ją tylko katapulta')
          : s.towers.includes(k) ? piece(k, 'wieza', 64, 112, 30, `Wieżyczka: co rundę strzela do najsłabszego napastnika (${SIEGE.towerDamage * scale} obrażeń)`)
          : s.walls.includes(k) ? piece(k, 'mur', 84, 56, 30, 'Mur: burzy go tylko katapulta')
          : piece(k, 'gruz', 70, 36, 26, 'Gruzy: przejście wolne'),
      )}
      <div title="Katapulta atakującego: jeden strzał na rundę w mur, bramę albo wieżyczkę" data-siege="katapulta" style={{ position: 'absolute', left: first.x - 118, top: first.y - 30, width: 84, pointerEvents: 'none', display: s.level >= 2 ? 'block' : 'none' }}>
        <img src={asset('arena/oblezenie/katapulta.webp')} alt="" style={{ width: '100%', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.55))' }} />
      </div>
    </>
  );
}
