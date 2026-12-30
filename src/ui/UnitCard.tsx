// Unit card composed at runtime from separate pieces (docs/grafika, cut by
// scripts/assets/extract.py): frame for the faction and role, portrait, type glyph,
// ability medallion, stat icons, and the text from the unit data.
// Coordinates are in frame pixels (551×713), measured on each frame.

import { useLang } from '../i18n/lang';
import { translate } from '../i18n/translate';
import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { CARD_CROPS } from './cardCrops';
import { abilityTextFor, battleStats, boardRangedBonus, DIGITAL_RANGED_BONUS, scaleText, UNITS } from '../engine/data';
import { unitTier } from '../engine/unitTier';
import { abilityArt, artId, asset } from './common';
import { StatText } from './markers';
import { abilityTextAt, milestoneTier } from '../engine/growth';
import { HeroLevelsContext, useScales } from './statScale';

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface FrameLayout {
  file: string;
  /** Visible card edge inside the frame image; it is stretched to fill the card exactly. */
  bounds: Box;
  art: Box;
  name: Box;
  role: Box;
  /** Role plate is a dark band on support frames, a parchment plate on hero frames. */
  roleOnDark: boolean;
  stats: [Box, Box, Box];
  type: { cx: number; cy: number; r: number };
  ability: { cx: number; cy: number; r: number };
  band: Box;
  desc: Box;
}

const b = (x0: number, y0: number, x1: number, y1: number): Box => ({ x0, y0, x1, y1 });

const FRAMES: Record<string, FrameLayout> = {
  dawn_hero: {
    file: 'dawn_hero',
    bounds: b(45, 1, 506, 666),
    art: b(63, 32, 488, 320),
    name: b(132, 337, 404, 372),
    role: b(216, 384, 338, 402),
    roleOnDark: false,
    stats: [b(78, 419, 201, 495), b(207, 419, 345, 495), b(350, 420, 472, 495)],
    type: { cx: 458.5, cy: 361.5, r: 32.5 },
    ability: { cx: 115.5, cy: 551.5, r: 47 },
    band: b(181, 507, 444, 549),
    desc: b(151, 560, 446, 627),
  },
  dawn_support: {
    file: 'dawn_support',
    bounds: b(29, 3, 518, 685),
    art: b(46, 34, 500, 324),
    name: b(103, 339, 415, 380),
    role: b(187, 386, 358, 415),
    roleOnDark: true,
    stats: [b(61, 428, 193, 505), b(199, 428, 346, 507), b(352, 428, 486, 507)],
    type: { cx: 468.5, cy: 367.5, r: 34.5 },
    ability: { cx: 100, cy: 565.5, r: 48 },
    band: b(174, 519, 458, 561),
    desc: b(128, 572, 464, 643),
  },
  horde_hero: {
    file: 'horde_hero',
    bounds: b(34, 5, 517, 691),
    art: b(51, 37, 499, 334),
    name: b(135, 354, 400, 387),
    role: b(213, 403, 338, 420),
    roleOnDark: false,
    stats: [b(80, 442, 196, 512), b(202, 442, 349, 515), b(355, 442, 471, 511)],
    type: { cx: 470.5, cy: 378, r: 34 },
    ability: { cx: 111.5, cy: 571, r: 48 },
    band: b(177, 527, 452, 566),
    desc: b(172, 584, 438, 644),
  },
  horde_support: {
    file: 'horde_support',
    bounds: b(32, 5, 519, 684),
    art: b(48, 36, 502, 326),
    name: b(96, 344, 411, 384),
    role: b(187, 389, 362, 417),
    roleOnDark: true,
    stats: [b(68, 434, 195, 510), b(201, 435, 349, 510), b(355, 436, 486, 510)],
    type: { cx: 472, cy: 370, r: 35 },
    ability: { cx: 102, cy: 568, r: 47 },
    band: b(170, 521, 470, 563),
    desc: b(147, 577, 461, 644),
  },
  neutral_hero: {
    file: 'neutral_hero',
    bounds: b(35, 5, 516, 692),
    art: b(51, 36, 500, 336),
    name: b(123, 353, 415, 392),
    role: b(212, 405, 339, 423),
    roleOnDark: false,
    stats: [b(72, 443, 196, 517), b(203, 443, 348, 517), b(355, 443, 482, 517)],
    type: { cx: 468.5, cy: 380.5, r: 34 },
    ability: { cx: 105.5, cy: 576.5, r: 48.5 },
    band: b(186, 535, 462, 570),
    desc: b(144, 586, 448, 651),
  },
};

// The Wild Herd's frames are the Covenant's recoloured (ochre), so they share its layout (scripts/assets/herds_frames.py).
FRAMES.herds_hero = { ...FRAMES.dawn_hero, file: 'herds_hero' };
FRAMES.herds_support = { ...FRAMES.dawn_support, file: 'herds_support' };
// The Brotherhood of the Tide's frames are the Covenant's recoloured (jade), same layout (scripts/assets/tides_frames.py).
FRAMES.tides_hero = { ...FRAMES.dawn_hero, file: 'tides_hero' };
FRAMES.tides_support = { ...FRAMES.dawn_support, file: 'tides_support' };
// The Iron Clans' frames are the Covenant's recoloured (steel-brown), same layout (scripts/assets/clans_frames.py).
FRAMES.clans_hero = { ...FRAMES.dawn_hero, file: 'clans_hero' };
FRAMES.clans_support = { ...FRAMES.dawn_support, file: 'clans_support' };
// The Free Company's frames are the Covenant's recoloured (burgundy), same layout (scripts/assets/free_frames.py).
FRAMES.free_hero = { ...FRAMES.dawn_hero, file: 'free_hero' };
FRAMES.free_support = { ...FRAMES.dawn_support, file: 'free_support' };
// The Barrow Kingdom (ash), the Court of Everfrost (pearl), the Desert Empire (terracotta) and the Forest Swarm (olive): scripts/assets/faction_frames.py.
for (const f of ['undead', 'frost', 'sands', 'swarm']) {
  FRAMES[`${f}_hero`] = { ...FRAMES.dawn_hero, file: `${f}_hero` };
  FRAMES[`${f}_support`] = { ...FRAMES.dawn_support, file: `${f}_support` };
}

const FRAME_W = 551;
const SRC_H = 713;
/** Every card (units and treasures) renders at the same 63:88 proportions. */
export const CARD_H = Math.round((FRAME_W * 88) / 63);

/** Maps frame-image pixels onto the card box (frames have different margins). */
export function cardSpace(bounds: Box) {
  const kx = FRAME_W / (bounds.x1 - bounds.x0);
  const ky = CARD_H / (bounds.y1 - bounds.y0);
  const X = (x: number) => (x - bounds.x0) * kx;
  const Y = (y: number) => (y - bounds.y0) * ky;
  return {
    kx,
    ky,
    X,
    Y,
    at: (r: Box) => ({ position: 'absolute' as const, left: X(r.x0), top: Y(r.y0), width: (r.x1 - r.x0) * kx, height: (r.y1 - r.y0) * ky }),
    circle: (cx: number, cy: number, r: number) => ({ position: 'absolute' as const, left: X(cx - r), top: Y(cy - r), width: 2 * r * kx, height: 2 * r * ky }),
  };
}
/**
 * The picture in the card's window. Units with a known portrait crop (cardCrops.ts) show the same framing as their portrait: the window's height is the
 * crop's side and the window is centred on the crop's centre (moved inside the picture when it would stick out). The others fill the window (cover).
 */
function CardArt({ src, alt, box, crop }: { src: string; alt: string; box: CSSProperties; crop?: [number, number, number] }) {
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  if (!crop) return <img src={src} alt={alt} style={{ ...box, objectFit: 'cover', objectPosition: 'center 35%' }} />;
  const aspect = (Number(box.width) || 1) / (Number(box.height) || 1);
  let [cx, cy, side] = crop;
  if (nat) {
    // the window shows aspect * side * h of width: not more than the picture has
    const fw = (aspect * side * nat.h) / nat.w;
    if (fw > 1) side /= fw;
    const hw = Math.min(1, (aspect * side * nat.h) / nat.w) / 2;
    cx = Math.min(Math.max(cx, hw), 1 - hw);
    cy = Math.min(Math.max(cy, side / 2), 1 - side / 2);
  }
  return (
    <div style={{ ...box, overflow: 'hidden' }}>
      <img src={src} alt={alt} onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} style={{ position: 'absolute', left: '50%', top: '50%', height: `${100 / side}%`, width: 'auto', maxWidth: 'none', transform: `translate(${-cx * 100}%, ${-cy * 100}%)` }} />
    </div>
  );
}

/** Units whose card art in the printed board edition is the older, brighter picture (public/assets/cards/art_board/); the digital game uses the new one. */
const BOARD_ART = new Set(['goblinShaman', 'caveSpider', 'shadowBat', 'cyclops', 'hydra', 'griffin', 'goldDragon', 'unicornKing', 'ancientBear', 'elfDruid', 'nymph', 'pegasus']);

/** Role plate: the Horde has its own names for heroes and supports (the rules call them all heroes and supports). */
const ROLE = { hero: 'Bohater', support: 'Pomocnik', neutral: 'Strażnik' } as const;
const HORDE_ROLE = { hero: 'Wódz', support: 'Poplecznik', neutral: 'Strażnik' } as const;
const TIER_ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** Frames with a light bottom strip: the level on them is dark. */
const LIGHT_STRIP = ['frost_support', 'clans_support', 'sands_support'];
const STAT_LABEL = ['Życie', 'Atak', 'Szybkość'];
const STAT_ICON = ['hp', 'attack', 'speed'];

function frameFor(unitId: string): FrameLayout {
  const def = UNITS[unitId];
  if (def.side === 'neutral') return FRAMES.neutral_hero;
  // A faction without frames of its own (placeholders, docs/BACKLOG.md 2a) borrows the frame of Przymierze.
  const kind = def.kind === 'support' ? 'support' : 'hero';
  return FRAMES[`${def.side}_${kind}`] ?? FRAMES[`dawn_${kind}`];
}

/** One type per unit: a shooter shows the bow (also when it flies), a flyer that fights in melee the wing. */
export function unitType(unitId: string): 'ranged' | 'fly' | 'melee' {
  const def = UNITS[unitId];
  if (def.attackType === 'ranged') return 'ranged';
  return def.movement === 'fly' ? 'fly' : 'melee';
}
const TYPE_TITLE = { ranged: 'Strzelec', fly: 'Latający', melee: 'Walka wręcz' } as const;

const centered = { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' as const };

/**
 * Largest font (in frame pixels) at which `text` fits a box when wrapped word by word.
 * Glyph widths are estimated (about 0.47 em for this serif at weight 600).
 */
export function fitFont(text: string, width: number, height: number, max = 26, min = 13): number {
  const words = text.split(/\s+/);
  for (let size = max; size > min; size -= 0.5) {
    const charW = size * 0.47;
    let lines = 1;
    let line = 0;
    for (const w of words) {
      const len = w.length * charW;
      if (line && line + charW + len > width) {
        lines++;
        line = len;
      } else line += (line ? charW : 0) + len;
    }
    if (lines * size * 1.12 <= height) return size;
  }
  return min;
}

/** One size for the names of units (the abilities' usual size), in frame pixels. */
const NAME_SIZE = 27;
/** Eagle Lake has a single weight: the names on the card are made bold with an outline in the colour of the letters. */
const BOLD_STROKE = '1.1px currentColor';

/**
 * A unit's name in the ornate letters, the same size on every card. A name slightly too long for its plate gets narrower letters of the same height;
 * one much too long (a few English names) a smaller font. Measured on the page, so a translated text and a font that loads late are fitted too.
 */
function UnitName({ name, box }: { name: string; box: { left: number; top: number; width: number; height: number } }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState(1);
  const width = box.width + 16; // the plate has some room beside the measured box, more on the left (the type medallion is on the right)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const natural = (el.offsetWidth / parseFloat(el.style.fontSize)) * NAME_SIZE;
      if (natural) setFit(Math.min(1, Math.round(((width - 4) / natural) * 100) / 100));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [name, width]);
  const narrow = fit >= 0.88;
  return (
    <div className="fancy-name" data-card-name style={{ ...centered, position: 'absolute', ...box, left: box.left - 12, width, lineHeight: 1, color: '#20160C', whiteSpace: 'nowrap', WebkitTextStroke: BOLD_STROKE }}>
      <span ref={ref} style={{ display: 'inline-block', flex: 'none', fontSize: narrow ? NAME_SIZE : NAME_SIZE * fit, transform: narrow && fit < 1 ? `scaleX(${fit})` : undefined }}>{name}</span>
    </div>
  );
}

/** Light blue of the guardians' duel cards (their back in the box is light blue too). */
const DUEL_BLUE = '#8FD3F4';

/**
 * A unit's card; `duel` shows a guardian's duel card instead (the duel on the board): its Życie and ability,
 * "Pojedynek" on the role plate and a light-blue edge.
 */
/** Set by the app while a digital game is on, so every card (hover, dialogs, helper pick) shows the digital stats. */
export const DigitalCardsContext = createContext(false);
/** True in the arena: the factions' digital bonus (`FACTION_DIGITAL_BONUS`) is not on the cards there. */
export const ArenaCardsContext = createContext<boolean | 3 | 6>(false);
/** The share of its digital bonus each faction keeps in this game (engine `bonusShare`; missing = all of it) and the level whose own bonus it has
 * (engine `bonusTier`), so the cards show what the battle uses. */
export const BonusShareContext = createContext<Partial<Record<string, { share: number; tier?: string }>>>({});

export function UnitCard({ unitId, width = 300, hp, attack, speed, duel = false, digital: digitalProp, boardArt = false }: { unitId: string; width?: number; hp?: number; attack?: number; speed?: number; duel?: boolean; /** The digital edition's Życie, Atak and Szybkość (where they differ from the printed card). */ digital?: boolean; /** The printed board edition: the Horde's first three helpers and the three guardians keep their old art there (BOARD_ART). */ boardArt?: boolean }) {
  const [lang] = useLang();
  const inDigitalGame = useContext(DigitalCardsContext);
  const [statScale, hpScale] = useScales();
  const inArena = useContext(ArenaCardsContext);
  const shares = useContext(BonusShareContext);
  const digital = digitalProp ?? inDigitalGame;
  const base = UNITS[unitId];
  const card = duel ? base.duel : undefined;
  const level = useContext(HeroLevelsContext)[unitId];
  const def = card ? { ...base, hp: card.hp * hpScale, abilityName: card.abilityName, abilityText: card.abilityText } : level ? { ...base, abilityText: abilityTextAt(unitId, abilityTextFor(unitId, digital), milestoneTier(level)) } : { ...base, abilityText: abilityTextFor(unitId, digital) };
  // The name as the player reads it: an English one may be longer than the Polish one.
  const abilityShown = lang === 'en' ? translate(def.abilityName) ?? def.abilityName : def.abilityName;
  const tier = unitTier(unitId);
  const L = frameFor(unitId);
  const scale = width / FRAME_W;
  const { at, circle, kx, ky, X, Y } = cardSpace(L.bounds);
  const nameW = L.name.x1 - L.name.x0;
  const nameSize = Math.min(40, (nameW / Math.max(8, def.name.length)) * 2);
  const stats = card ? def : battleStats(unitId, digital, statScale, hpScale, inArena, shares[base.side]?.share ?? 1, shares[base.side]?.tier);
  // In the digital ruleset a shooter hits one harder than the printed Atak says; the card shows what the unit really deals.
  const shooterBonus = def.attackType === 'ranged' ? (digital ? DIGITAL_RANGED_BONUS : boardRangedBonus(unitId)) * statScale : 0;
  const values = [hp ?? stats.hp, (attack ?? stats.attack) + shooterBonus, speed ?? stats.speed];
  // The description starts right of the ability medallion and gets the largest font that fits.
  const desc = { ...L.desc, x0: Math.max(L.desc.x0, L.ability.cx + L.ability.r + 8), y0: L.desc.y0 - 4, y1: L.desc.y1 + 3 };
  // Fitted to the text as the player reads it (this game's numbers, the chosen language): an English one is often longer.
  const descPlain = scaleText(def.abilityText, statScale, hpScale);
  const descShown = lang === 'en' ? translate(descPlain) ?? descPlain : descPlain;
  const descSize = fitFont(descShown, (desc.x1 - desc.x0) * kx - 16, (desc.y1 - desc.y0) * ky);
  return (
    <div className="card-sheen" style={{ position: 'relative', width, height: CARD_H * scale, flex: 'none', filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.6))', ...(card ? { borderRadius: 12 * scale, boxShadow: `0 0 0 ${Math.max(2, 4 * scale)}px ${DUEL_BLUE}` } : {}) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: FRAME_W, height: CARD_H, overflow: 'hidden', transform: `scale(${scale})`, transformOrigin: '0 0', fontFamily: "var(--body)" }}>
        <CardArt src={asset(`cards/${boardArt && BOARD_ART.has(unitId) ? 'art_board' : 'art'}/${artId(unitId)}.jpg`)} alt={def.name} box={at(L.art)} crop={boardArt && BOARD_ART.has(unitId) ? undefined : CARD_CROPS[artId(unitId)]} />
        <img src={asset(`cards/frames/${L.file}.png`)} alt="" style={{ position: 'absolute', left: X(0), top: Y(0), width: FRAME_W * kx, height: SRC_H * ky }} />

        {/* The printed board edition keeps its plain letters. */}
        {boardArt ? (
          <div style={{ ...at(L.name), ...centered, fontWeight: 800, fontSize: nameSize, lineHeight: 1, color: '#20160C', whiteSpace: 'nowrap', letterSpacing: '0.01em' }}>{def.name}</div>
        ) : (
          <UnitName name={def.name} box={at(L.name)} />
        )}
        <div style={{ ...at(L.role), ...centered, fontFamily: 'var(--caps)', fontWeight: 800, fontSize: 19, letterSpacing: '0.1em', textTransform: 'uppercase', color: L.roleOnDark ? '#F7EDD2' : '#2B1D10', textShadow: L.roleOnDark ? '0 1px 0 rgba(0,0,0,0.6)' : 'none' }}>
          <span>{card ? 'Pojedynek' : (def.side === 'horde' ? HORDE_ROLE : ROLE)[def.kind]}</span>
        </div>

        {/* The unit's level, small on the frame's bottom strip, to the right of its gem. */}
        {!boardArt && !card && tier > 0 && (
          <span data-card-tier className={LIGHT_STRIP.includes(L.file) ? 'on-light' : ''} title={def.kind === 'neutral' ? `Siła strażnika: poziom ${TIER_ROMAN[tier]}` : `Poziom ${TIER_ROMAN[tier]}`} style={{ left: X(298), top: Y(L.file === 'neutral_hero' ? 672 : 665) }}>{TIER_ROMAN[tier]}</span>
        )}

        <img
          src={asset(`cards/types/${unitType(unitId)}.png`)}
          alt=""
          title={def.attackType === 'ranged' && def.movement === 'fly' ? 'Strzelec, lata' : TYPE_TITLE[unitType(unitId)]}
          style={{ ...circle(L.type.cx, L.type.cy, L.type.r * 0.78), objectFit: 'contain' }}
        />

        {L.stats.map((box, i) => {
          const h = (box.y1 - box.y0) * ky;
          return (
            <div key={i} style={{ ...at(box), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, height: h * 0.64 }}>
                <img src={asset(`cards/stats/${STAT_ICON[i]}.png`)} alt="" style={{ width: h * 0.56, height: h * 0.56, objectFit: 'contain' }} />
                <span style={{ fontWeight: 800, fontSize: h * 0.56, lineHeight: 1, color: '#17100A' }}>{values[i]}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1, color: '#2B1D10' }}>{STAT_LABEL[i]}</div>
            </div>
          );
        })}

        {/* A duel card keeps the guardian's medallion (no picture of its own yet). */}
        <img
          src={asset(`cards/abilities/${abilityArt(def.ability, def.id)}_inner.png`)}
          alt=""
          style={{ ...circle(L.ability.cx, L.ability.cy, L.ability.r), borderRadius: '50%' }}
        />
        <div className={boardArt ? undefined : 'fancy-name'} data-card-ability style={{ ...at(L.band), ...centered, ...(boardArt ? { fontWeight: 800, fontSize: def.abilityName.length > 15 ? 17 : 20, letterSpacing: def.abilityName.length > 15 ? '0.05em' : '0.1em', textTransform: 'uppercase' as const } : { fontSize: Math.min(27, 520 / abilityShown.length), WebkitTextStroke: BOLD_STROKE }), lineHeight: 1, paddingTop: 1, boxSizing: 'border-box', color: base.side === 'frost' ? '#1F2C38' : '#F7EDD2', textShadow: base.side === 'frost' ? '0 1px 0 rgba(255,255,255,0.45)' : '0 2px 0 rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>{def.abilityName}</div>
        <div style={{ ...at(desc), ...centered, padding: '0 8px', boxSizing: 'border-box', fontWeight: 600, fontSize: descSize, lineHeight: 1.12, color: '#1A1209' }}><StatText rule words text={def.abilityText} /></div>
      </div>
    </div>
  );
}
