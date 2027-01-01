import { memo, useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { TERRAIN_VARIANTS, type FactionId, type Side, type TeamId } from '../engine/data';
import type { Tile } from '../engine/types';
import { raceOf } from '../engine/teams';
import { SVG_DEFS } from './svgDefs';
import { hoverCard } from './hover';

const BASE = import.meta.env?.BASE_URL ?? '/';
export const asset = (path: string) => `${BASE}assets/${LIGHT.test(path) ? path.replace(/\.png$/, '.webp') : path}`;
/**
 * A picture for a CSS variable: the whole address. A relative `url()` in a variable is read from the style sheet that uses it (assets/ in the published
 * game), not from the page, so it works on the development server only.
 */
export const assetVar = (path: string) => `url('${new URL(asset(path), document.baseURI).href}')`;
/** Pictures drawn from a WebP copy a third of the PNG's size; the PNG next to it is the source the scripts work on (scripts/assets/lekkie_webp.py makes the copies). */
export const LIGHT = /^(cards\/(abilities|crests|frames)\/[^/]+|ui\/(logo|logo_en))\.png$/;
/** Id of the files (portrait, card art) a unit is drawn from: its own id. */
export const artId = (unitId: string) => unitId;
/** Units whose ability has a picture of its own (the same ability on another unit keeps the shared one): `cards/abilities/u_<unit>.png`. */
export const UNIT_ABILITY_ART: ReadonlySet<string> = new Set(['silverFox', 'dryadArcher', 'whiteStag', 'goblinSlinger', 'gargoyle', 'caveTroll', 'shadowWyvern', 'doomBehemoth',
  'willOWisp', 'kostucha', 'wardCaptain', 'spectralArcher', 'ermine', 'blizzardWitch', 'iceKnight', 'camelPrince', 'sandScorpion', 'oasisCrocodile', 'caravanArcher', 'desertAstrologer', 'beeQueen', 'firefly', 'dustMoth', 'beetleGuard', 'fireflyArcher', 'mushroomSeer', 'toadGunner']);
export const abilityArt = (ability: string, unitId?: string) => (unitId && UNIT_ABILITY_ART.has(unitId) ? `u_${unitId}` : ability);
export const portrait = (unitId: string) => asset(`cards/portraits/${artId(unitId)}.jpg`);
/**
 * Tile art made for the land of one faction (the rest of the factions share the Przymierze / Horda tiles): name of the picture without extension -> number of
 * variants. Files are `tiles/<faction>_<name>[_<n>].jpg` and the reverse `tiles/back_<faction>.jpg`; `scripts/assets/herds_tiles.py` makes the Wild Herd's.
 * A new faction's land is a new entry here (backlog: "G4 for a faction" includes the tiles).
 */
export const FACTION_TILE_ART: Partial<Record<FactionId, Record<string, number>>> = {
  herds: {
    back: 1, hill: 2, river: 2, bridge: 1, mountain: 2, chasm: 2, barren: 2, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/free_map.py`: the glade, the hideout and the treasury are new terrain types (glade_<n>, baseFree_1, treasureFree_1), the rest replaces the shared ground.
  free: {
    back: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/tides_map.py`: the shore tiles, the harbour and treasury are new terrain types (shore_<n>, baseTides_1, treasureTides_1), the rest replaces the shared ground.
  tides: {
    back: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/clans_map.py`: the mountain meadow, the stronghold and the treasury are new terrain types (highland_<n>, baseClans_1, treasureClans_1), the rest replaces the shared ground.
  clans: {
    back: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/undead_map.py`: own ground, base, treasury, shared ground replaced, objects and settlement (keyed by the shared terrain names; the back is `back_undead.jpg`).
  undead: {
    meadow: 2, baseDawn: 1, treasureDawn: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/frost_map.py`: own ground, base, treasury, shared ground replaced, objects and settlement (keyed by the shared terrain names; the back is `back_frost.jpg`).
  frost: {
    meadow: 2, baseDawn: 1, treasureDawn: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/sands_map.py`: own ground, base, treasury, shared ground replaced, objects and settlement (keyed by the shared terrain names; the back is `back_sands.jpg`).
  sands: {
    meadow: 2, baseDawn: 1, treasureDawn: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  // `scripts/assets/swarm_map.py`: own ground, base, treasury, shared ground replaced, objects and settlement (keyed by the shared terrain names; the back is `back_swarm.jpg`).
  // `scripts/assets/horde_map.py`: the Horde's own pictures of the map objects (its ground, base, treasury and settlement are the older ones).
  horde: {
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
  swarm: {
    meadow: 2, baseDawn: 1, treasureDawn: 1, hill: 1, river: 1, bridge: 1, mountain: 1, chasm: 1, barren: 1, osada_1: 1,
    obj_shrine: 1, obj_camp: 1, obj_chest: 1, obj_studnia: 1, obj_tartak: 1, obj_kopalnia: 1, obj_kopalnia_ruda: 1, obj_zrodlo_pylu: 1, obj_chatka: 1,
    obj_skladnica: 1, obj_odlamek: 1, obj_mlyn: 1,
  },
};
/** Factions whose land has no tile pictures of its own yet, only the reverse of the tiles (`scripts/assets/rewersy_kafelkow.py`). */
const REVERSE_ONLY: ReadonlySet<FactionId> = new Set<FactionId>(['undead', 'frost', 'sands', 'swarm']);
export const hasTileArt = (race: FactionId | undefined, name: string) => !!(race && FACTION_TILE_ART[race]?.[name]);
/**
 * Face of a map tile (one of the art variants, or `art`: the picture of a settlement or an object standing on it), or the back of its deck while hidden.
 * `race` is the faction of the tile's side: its own pictures, when it has them, replace the shared ones.
 */
/** The painted landscape of a faction's land (every faction has its own): the settlement screen and the backdrop of the map. */
export const landPicture = (race: FactionId): string => `osady/land_${race}.jpg`;
/** The same land far away in the mist, soft at any size: the background of the world map (scripts/assets/tla_mapy.py). */
export const mistPicture = (race: FactionId): string => `osady/mgla_${race}.webp`;

/** How strongly the reverse of a hidden tile is drawn over the dark ground: every faction's a little darker than the uncovered land, the bright ones (snow, sand, steel) more. */
const REVERSE_STRENGTH: Partial<Record<FactionId, number>> = { frost: 0.68, sands: 0.76, clans: 0.8, swarm: 0.84, dawn: 0.84 };
export const reverseStrength = (race?: FactionId): number => (race && REVERSE_STRENGTH[race]) || 0.87;

export const tileImage = (t: Tile, art?: string, race?: FactionId) => {
  const own = race ? FACTION_TILE_ART[race] : undefined;
  // The reverse of the faction's own deck; the Covenant and the Horde have theirs (a Horde in the first seat, whose side is called 'dawn', is still
  // the Horde), the others without one borrow the reverse of their seat.
  if (!t.revealed) return asset(own?.back || race === 'dawn' || race === 'horde' || (race && REVERSE_ONLY.has(race)) ? `tiles/back_${race}.jpg` : `tiles/back_${t.side === 'third' ? 'dawn' : t.side === 'fourth' ? 'horde' : t.side}.jpg`);
  if (art) return asset(own?.[art] ? `tiles/${race}_${art}.jpg` : `tiles/${art}.jpg`);
  const n = own?.[t.terrain];
  // A tile turned into another terrain (a Boss's lair) keeps its old variant number, which the new terrain may not have.
  return asset(n ? `tiles/${race}_${t.terrain}_${((t.variant - 1) % n) + 1}.jpg` : `tiles/${t.terrain}_${((t.variant - 1) % TERRAIN_VARIANTS[t.terrain]) + 1}.jpg`);
};

/** The colour of each side (also of the seats in the setup): green, red, amber and violet; the neutral creatures are blue. */
export const SIDE_RING: Record<Side, string> = { dawn: '#2C7048', horde: '#9A2226', third: '#B9801A', fourth: '#6A3E98', neutral: '#2A5E9A' };
/** The thin outline round the base of the active 3D figure (the only mark a figure gets). */
export const ACTIVE_FIGURE_RING = '#F3C842';
/** Every faction has a ribbon in its guide colour (docs/frakcje/BARWY.md); the Covenant and the Horde use the painted originals, the rest come from scripts/assets/barwy_ui.py. */
export const FACTION_RIBBON: Record<FactionId, string> = {
  dawn: 'g', horde: 'r', undead: 'undead', frost: 'frost', herds: 'herds', clans: 'clans', free: 'free', sands: 'sands', swarm: 'swarm', tides: 'tides',
};
/** The ring round a portrait that belongs to a faction (the hero pickers of the setup screens): the colour of the faction, whatever seat it sits in. */
export const FACTION_RING: Record<FactionId, string> = {
  dawn: '#2C7048', horde: '#9A2226', herds: '#93603A', undead: '#5E4391', clans: '#6A7686', frost: '#C9D6E2', free: '#6B1A33', sands: '#F0C22E', swarm: '#8A8330', tides: '#20927C',
};
/** The light of a chosen thing in the colour of a faction: the guide colour, made bright enough to glow on any background. */
export const FACTION_GLOW: Record<FactionId, string> = {
  dawn: '#58DC86', horde: '#F4484F', herds: '#E0924E', undead: '#A07CE8', clans: '#BCCADC', frost: '#F4F9FF', free: '#E24C82', sands: '#FFDA4E', swarm: '#CFC64E', tides: '#42DABC',
};
/** The ribbon (or ring) key of a team seat: the faction that sits there, not the seat itself (a Covenant player in the second seat does not get the Horde's red). */
export const teamFaction = (state: unknown, team: Side | FactionId | 'draw' | null | undefined): Side | FactionId => (!team || team === 'draw' || team === 'neutral' ? 'neutral' : raceOf(state, team as TeamId));

/** The ring of a team seat's portrait: the colour of the faction that sits there (neutral creatures keep blue). */
export const sideRing = (state: unknown, side: Side): string => (side === 'neutral' ? SIDE_RING.neutral : FACTION_RING[raceOf(state, side)]);

/** The ribbons of the sides that are not a faction (the third and fourth team borrow green and red; the neutral creatures are blue). */
export const SIDE_RIBBON: Record<Side, 'g' | 'r' | 'b'> = { dawn: 'g', horde: 'r', third: 'g', fourth: 'r', neutral: 'b' };

/** The phone layout (the same condition as the media query in styles.css). */
/** A phone held sideways. */
export const SIDEWAYS_QUERY = '(max-height: 560px) and (max-width: 1100px) and (orientation: landscape)';
export const COMPACT_QUERY = '(max-width: 900px), (max-height: 560px) and (max-width: 1100px)';

function mediaMatches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** Whether a media query matches, kept up to date as the window turns or resizes. */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => mediaMatches(query));
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const m = window.matchMedia(query);
    const on = () => setMatches(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return matches;
}

const TILE_FRAME_DEFS =
  '<linearGradient id="tileFrameGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffefb4"/><stop offset="0.3" stop-color="#d9a640"/><stop offset="0.62" stop-color="#83580f"/><stop offset="1" stop-color="#e6c26a"/></linearGradient>';

export function SvgDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs dangerouslySetInnerHTML={{ __html: SVG_DEFS + TILE_FRAME_DEFS }} />
    </svg>
  );
}

export function Frame(props: {
  children?: ReactNode;
  crest?: boolean;
  style?: CSSProperties;
  innerStyle?: CSSProperties;
  innerClass?: string;
  className?: string;
  /** The torn parchment instead of the golden frame: for windows that are read. */
  paper?: boolean;
}) {
  if (props.paper)
    return (
      <div className={`sheet paper ${props.className ?? ''}`} style={props.style}>
        <div className={`paper-in ${props.innerClass ?? ''}`} style={props.innerStyle}>{props.children}</div>
      </div>
    );
  return (
    <div className={`gf ${props.className ?? ''}`} style={props.style}>
      <div className={`gi ${props.innerClass ?? 'slate'}`} style={props.innerStyle}>
        {props.children}
      </div>
      {props.crest && (
        <svg className="crest" viewBox="0 0 140 66" aria-hidden="true">
          <use href="#ornCrest" />
        </svg>
      )}
    </div>
  );
}

/** Heraldic ribbon: a painted silk band with gold embroidery (Scenario), one colour per faction (the neutral creatures are blue). */
export function Ribbon({ side, children, style }: { side?: Side | FactionId; children: ReactNode; style?: CSSProperties }) {
  // Without a side the ribbon follows the faction at the screen (css `.rib.auto`).
  const cls = side === undefined ? 'auto' : side in FACTION_RIBBON ? FACTION_RIBBON[side as FactionId] : SIDE_RIBBON[side as Side];
  return (
    <div className={`rib ${cls}`} style={style}>
      <span className={`rib-text ${typeof children === 'string' && children.length > 16 ? 'long' : ''}`}>{children}</span>
    </div>
  );
}

/** A button of the common family (kit.css): the main one on the faction's cloth, a dangerous one on red, the others on parchment. An important one gets a medal with an icon (public/assets/ikony/przyciski). */
export function GameButton({ kind = 'plain', icon, small, className = '', children, ...rest }: { kind?: 'main' | 'danger' | 'plain'; icon?: string; /** For bars and side panels. */ small?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={`btn gb ${kind === 'plain' ? 'plate parch' : kind === 'danger' ? 'prim r' : 'prim'} ${icon ? 'has-medal' : ''} ${small ? 'gb-s' : ''} ${className}`}>
      {icon && <i className="gb-medal" aria-hidden="true"><img src={asset(`ikony/przyciski/${icon}.webp`)} alt="" draggable={false} /></i>}
      {children}
    </button>
  );
}

/** The storyteller (Żbiczka Bajdurka) who gives the tips. */
export function Teller() {
  return <span className="teller" aria-hidden="true"><img src={asset('cards/portraits/wildcatBajka.jpg')} alt="" /></span>;
}

/** The painted cross of the close buttons; kit.css picks its colour (bone on cloth, onyx on parchment). */
export function CloseX() {
  return <i className="close-x" aria-hidden="true" />;
}

/** The six corners of a map tile (100 wide) moved `inset` inwards. */
const hexPoints = (inset: number) => Array.from({ length: 6 }, (_, i) => {
  const r = 57.735 - inset * 1.1547;
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return [50 + r * Math.cos(a), 57.735 + r * Math.sin(a)].map((v) => Number(v.toFixed(2)));
});
const HEX_SHADE = hexPoints(2).join(' ');
const HEX_OUTER = hexPoints(0.5).join(' ');
const HEX_EDGE = hexPoints(0).join(' ');
const HEX_INNER = hexPoints(2.7).join(' ');

/** The frame of a map tile: a thin double line of gold on the very edge, so that the lines of two neighbours join into one. */
export const TileFrame = memo(function TileFrame() {
  return (
    <svg className="tile-frame" viewBox="0 0 100 115.47" aria-hidden="true">
      <polygon points={HEX_SHADE} stroke="#000" strokeWidth="4" opacity="0.28" />
      <polygon points={HEX_OUTER} stroke="url(#tileFrameGold)" strokeWidth="1.1" />
      <polygon points={HEX_INNER} stroke="url(#tileFrameGold)" strokeWidth="0.5" opacity="0.75" />
    </svg>
  );
});

/**
 * A tile marked by light alone, soft from the edge inwards like the glow of the portraits (no drawn ornaments: author 28.12): `show` (a settlement picked
 * on the list, a golden flash), `pick` (chosen for the Magic Map, violet) and `cursor` (the arrows stand here, golden).
 */
export function HexMark({ kind, ...rest }: { kind: 'show' | 'pick' | 'cursor' } & Record<`data-${string}`, string>) {
  return (
    <span className={`hex-clip hex-mark ${kind}`} aria-hidden="true" data-hex-mark={kind} {...rest}>
      <svg viewBox="0 0 100 115.47">
        <polygon className="haze" points={HEX_EDGE} />
        <polygon className="rim" points={HEX_EDGE} />
      </svg>
    </span>
  );
}

/** Open dialogs, newest last: Enter belongs to the one on top. */
const openModals: object[] = [];

/**
 * A dialog over the screen: it fades and scales in, and plays a closing animation before unmounting
 * (`open` drives it; the last children stay on screen while it closes). Enter presses its button marked `data-enter` (confirm / close / next),
 * or closes it when it has none; typing in a text field and a focused button keep their own Enter.
 */
export function Modal({ open, onClose, children, dim = true, cross = true }: { open: boolean; onClose?: () => void; children: ReactNode; dim?: boolean; /** False in a window that is closed by a button of its own (a question, a message): the cross or a button, never both. */ cross?: boolean }) {
  const [shown, setShown] = useState(open);
  const body = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const me = {};
    openModals.push(me);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || openModals[openModals.length - 1] !== me || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'BUTTON' && body.current?.contains(t)))) return; // a button under the window (the one that opened it) keeps the focus: Enter is for the window
      const button = body.current?.querySelector<HTMLButtonElement>('button[data-enter]:not(:disabled)');
      if (button) button.click();
      else if (closeRef.current) closeRef.current();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      openModals.splice(openModals.indexOf(me), 1);
    };
  }, [open]);
  const [leaving, setLeaving] = useState(false);
  // What was on screen last, for the closing animation (kept in a ref: an open dialog gets new children
  // on every render of its parent, and state would render it twice).
  const content = useRef<ReactNode>(children);
  if (open) content.current = children;
  useEffect(() => {
    if (open) {
      setShown(true);
      setLeaving(false);
    } else if (shown) setLeaving(true);
  }, [open, shown]);
  // Fallback in case animationend never fires (background tabs, reduced-motion quirks, tests).
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => {
      setShown(false);
      setLeaving(false);
    }, body.current?.querySelector('.chestbox, .spellbook') ? 760 : 320);
    return () => window.clearTimeout(t);
  }, [leaving]);
  if (!shown) return null;
  return (
    <div
      className={`overlay ${dim ? '' : 'clear'} ${leaving ? 'leaving' : ''}`}
      onClick={onClose}
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) {
          setShown(false);
          setLeaving(false);
        }
      }}
    >
      <div ref={body} className="modal-body" onClick={(e) => e.stopPropagation()}>
        {/* The cross in the corner, always in sight however long the window is; a window with a cross of its own hides this one (styles.css). */}
        {onClose && cross && (
          <button className="close-seal modal-x" data-modal-x aria-label="Zamknij okno" title="Zamknij okno" onClick={onClose}>
            <CloseX />
          </button>
        )}
        {open ? children : content.current}
      </div>
    </div>
  );
}

export type SealName = 'info' | 'move' | 'battle' | 'death' | 'item' | 'crystal' | 'victory' | 'ability';

/** A painted seal of the game log (public/assets/ikony/dziennik); the crossed swords also mark a garrison on the map. */
export function Seal({ name, size = 22 }: { name: SealName; size?: number }) {
  return <img src={asset(`ikony/dziennik/${name}.webp`)} alt="" width={size} height={size} style={{ flex: 'none', objectFit: 'contain' }} />;
}

/** A round portrait in a gold rim; with `ring` (the colour of its side) the picture has no rim: a glow of that colour spreads from its edge outwards and inwards. */
export function Portrait({ unitId, size = 50, ring, glow, dim, title, preview = true }: { unitId: string; size?: number; ring?: string; glow?: string; dim?: boolean; title?: string; preview?: boolean }) {
  return (
    <div
      className={`medal-ring ${ring ? 'hazy' : ''}`}
      {...(preview ? hoverCard(unitId) : {})}
      title={preview ? undefined : title}
      style={{ ['--ring' as string]: ring, ['--s' as string]: `${size}px`, ['--mark' as string]: glow, width: size, height: size, boxShadow: ring ? undefined : glow ?? '0 0 0 1.5px #1E1204', opacity: dim ? 0.45 : 1, filter: dim ? 'grayscale(0.8)' : undefined }}
    >
      <img src={portrait(unitId)} alt={title ?? ''} />
    </div>
  );
}

/** A square portrait with a glow in the colour of its side (`ring`); its size comes from the style or the style sheet. */
export function SquarePortrait({ unitId, ring, className = '', style, ...rest }: { unitId: string; ring: string; className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={`unit-square ${className}`} {...rest} style={{ ...(typeof style?.width === 'number' ? { ['--s' as string]: `${style.width}px` } : {}), ...style, ['--ring' as string]: ring }}>
      <img src={portrait(unitId)} alt="" />
    </span>
  );
}

/** The colour of a bar of life: green, amber from half down, red from a quarter. */
export const lifeColour = (hp: number, max: number): string => (hp / max > 0.5 ? 'linear-gradient(180deg, #7FD06B, #3E9A3F 48%, #1F6B2C)' : hp / max > 0.25 ? 'linear-gradient(180deg, #F5CF5C, #D09A1F 48%, #8E6209)' : 'linear-gradient(180deg, #F2795A, #C43A22 48%, #7E1B10)');

/** A bar of life: a dark groove in a thin gold rim, the life in it shining like glass, and with `label` the number on it. */
export function HpBar({ hp, max, label }: { hp: number; max: number; label?: string }) {
  return (
    <div className="hpbar" title={label ? 'Życie' : undefined}>
      <i style={{ width: `${Math.max(0, Math.min(1, hp / max)) * 100}%`, background: lifeColour(hp, max) }} />
      {label && <b>{label}</b>}
    </div>
  );
}

/**
 * A section that unfolds when `open` turns on and folds when it turns off. Its content is built only while it is shown (or still folding),
 * and stays unclipped once unfolded, so tooltips may reach out of it. Without motion (the option, "reduce motion") it just appears.
 */
export function Reveal({ open, children, className }: { open: boolean; children: ReactNode; className?: string }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(open);
  const [settled, setSettled] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      // One frame later, so that the closed state has been drawn and the unfolding has something to run from.
      const f = requestAnimationFrame(() => setShown(true));
      const t = window.setTimeout(() => setSettled(true), 320);
      return () => (cancelAnimationFrame(f), window.clearTimeout(t));
    }
    setSettled(false);
    setShown(false);
    const t = window.setTimeout(() => setMounted(false), 300);
    return () => window.clearTimeout(t);
  }, [open]);
  if (!mounted && !open) return null;
  return (
    <div className={`unfold${shown && open ? ' open' : ''}${settled && open ? ' settled' : ''}${className ? ` ${className}` : ''}`} aria-hidden={!open || undefined}>
      <div className="unfold-in">{children}</div>
    </div>
  );
}
