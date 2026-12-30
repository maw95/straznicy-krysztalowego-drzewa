// One hex of the adventure map: the picture of its land, what lies on it (treasure, crystal, building, settlement), the marks of the turn (the way, the cost,
// the hint) and the hexagon that takes the pointer. It is drawn again only when one of its own props changes, so moving the pointer redraws just the hexes of the shown way.

import { memo } from 'react';
import { raceOf } from '../engine/teams';
import { UNITS } from '../engine/data';
import { objectReady } from '../engine/economy';
import { isFind, SITE } from '../engine/sites';
import { controlHolder } from '../engine/objectives';
import { type HexKey } from '../engine/hex';
import { type GameState, type Tile } from '../engine/types';
import { details } from './details';
import { figureFor } from './FigureLayer';
import { asset, Portrait, SIDE_RING, tileImage, reverseStrength, TileFrame, HexMark } from './common';
import { ControlFlag, CostTag, CrystalSign, OwnerBanner, placeOwner, placeTitle, showsCrystal, TileDetails, tileArt, tileName, typeBadge, TypeTag } from './mapTileInfo';

export interface MapTileActions { click: (k: HexKey) => void; hover: (k: HexKey | null) => void; touch: (k: HexKey) => void }

interface Props {
  state: GameState;
  tile: Tile;
  /** Place of the hex on the board and its width (px). */
  x: number;
  y: number;
  width: number;
  /** The hero can get here this turn: at what cost, and whether a fight waits. */
  reach?: { cost: number; hostile: boolean };
  /** On the way to the hex under the pointer. */
  onPath: boolean;
  /** Revealed just now: the hex turns over. */
  fresh: boolean;
  /** Chosen for a Magic Map. */
  picked: boolean;
  /** Just picked on the list of settlements. */
  flash: boolean;
  quest: boolean;
  keyCursor: boolean;
  hint: boolean;
  /** The class of the cursor over the hex, or the cursor itself (the turned sword). */
  cursorClass: string;
  cursor?: string;
  on: MapTileActions;
}

export const MapTile = memo(function MapTile({ state, tile: t, x, y, width: W, reach: r, onPath, fresh, picked, flash, quest, keyCursor, hint, cursorClass, cursor, on }: Props) {
  const H = W * 1.1547;
  const crystal = t.revealed ? Object.values(state.crystals).find((c) => c.at === t.key) : undefined;
  const badge = typeBadge(state, t);
  const tileDetails = details(() => <TileDetails state={state} k={t.key} />);
  return (
    <button
      type="button"
      className="hexbtn"
      data-hex={t.key}
      {...(t.place?.kind === 'settlement' ? { 'data-settlement-hex': t.place.id } : {})}
      aria-label={tileName(state, t)}
      onClick={(e) => {
        // A clicked hex keeps no focus: the next key would draw the browser's blue ring on it (Tab still shows it).
        if (e.detail > 0) e.currentTarget.blur();
        on.click(t.key);
      }}
      {...tileDetails}
      onPointerDown={(e) => {
        tileDetails.onPointerDown(e);
        if (e.pointerType === 'touch') on.touch(t.key);
      }}
      onMouseEnter={() => on.hover(t.key)}
      onMouseLeave={() => on.hover(null)}
      // Only the hexagonal hit area below takes the pointer: rectangular button boxes
      // overlap the next row, which used to swallow clicks meant for this hex.
      style={{ position: 'absolute', left: x, top: y, width: W, height: H, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.6))', pointerEvents: 'none' }}
    >
      <div className="hex-clip" style={{ position: 'absolute', inset: -0.5, background: '#7A5518' }} />
      <div key={t.revealed ? 'r' : 'h'} className={`hex-clip ${fresh ? 'flip-in' : ''}`} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#10201F' }}>
        <img src={tileImage(t, tileArt(state, t), raceOf(state, t.side))} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: 'scale(1.08)', opacity: t.revealed ? undefined : reverseStrength(raceOf(state, t.side)), ...(t.revealed && t.place?.kind === 'object' && state.kingdom && !objectReady(state.kingdom.objects?.[t.place.id] ?? { kind: 'mill' }, state.round) ? { filter: 'saturate(0.4) brightness(0.7)' } : {}) }} />
        {!t.revealed && <div className="fog" style={{ opacity: 0.18, animationDelay: `${-((t.row * 7 + t.col * 13) % 60)}s` }} />}
        {(r || onPath) && <div style={{ position: 'absolute', inset: 0, background: onPath ? 'rgba(158,228,255,0.35)' : 'rgba(158,228,255,0.18)', boxShadow: 'inset 0 0 18px rgba(158,228,255,0.7)' }} />}
      </div>
      <TileFrame />
      {/* A click leaves no mark (author 28.12): only a settlement just picked on the list flashes, and the hexes chosen for a Magic Map stay lit. */}
      {picked && <HexMark kind="pick" />}
      {picked && <img src={asset('ikony/przyciski/mapa.webp')} alt="" className="hex-mark-sign" style={{ width: W * 0.4, height: W * 0.4 }} />}
      {flash && <HexMark kind="show" />}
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
      {quest && <div className="hint-ring" data-quest-target={t.key} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5 }} />}
      {keyCursor && <HexMark kind="cursor" data-key-cursor={t.key} />}
      {hint && <div className="hint-ring" data-hint="hex" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5 }} />}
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
            <div style={{ position: 'absolute', left: W * 0.5 - W * 0.17, top: H * 0.9 - W * (r && !onPath ? 0.47 : 0.34), zIndex: 3, pointerEvents: 'none' }} data-mine-owner={t.place.kind === 'mine' ? placeOwner(state, t) : undefined} data-settlement-owner={t.place.kind === 'settlement' ? placeOwner(state, t) : undefined}>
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
            <div className={crystal.id === 'artifact' ? '' : 'twinkle'} style={{ marginLeft: crystal.guardian && !figureFor(crystal.guardian) ? -W * 0.12 : 0 }} title={crystal.id === 'artifact' ? 'Artefakt' : 'Kryształ'}>
              <CrystalSign ids={[crystal.id]} size={W * (crystal.id === 'artifact' ? 0.58 : 0.44)} />
            </div>
          )}
        </div>
      )}
      {badge && <TypeTag icon={badge.icon} used={badge.used} hexW={W} hexH={H} />}
      {r && !onPath && <CostTag cost={r.cost} hostile={r.hostile} hexW={W} hexH={H} />}
      <span className={`hex-clip ${cursor ? '' : cursorClass}`} style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'auto', cursor }} />
    </button>
  );
});
