// What the adventure map tells about a hex (the details window, the strip and the hover note), the place markers on it, and the gold box.

import type { ReactNode } from 'react';
import { questText } from '../engine/quests';
import { ruleTier } from '../engine/game';
import { raceOf } from '../engine/teams';
import { heroLabel } from '../engine/realm';
import { shardTotal } from '../engine/empire';
import { namedFoes } from '../engine/encounters';
import { hpScaleOf, scaleOf } from '../engine/battle';
import { battleStats, boardRangedBonus, BOSS, DIGITAL_RANGED_BONUS, FACTION_NAMES, TERRAIN_COST, TERRAIN_NAMES, UNITS, type FactionId, type TeamId } from '../engine/data';
import { activeHero, heroesAt, hordeMayFightGuardian } from '../engine/game';
import { EnemyPill, FightPill, fightLevelAt } from './fightBadges';
import type { FightLevel } from '../engine/difficulty';
import { BUILDING_NAMES, goldOf, incomeBreakdown, incomeOf } from '../engine/kingdom';
import { ECONOMY, MINE_NAMES, OBJECT_NAMES, OBJECTS, objectReady, RESOURCE_NAMES } from '../engine/economy';
import { ResourceStrip } from './resources';
import { isFind, SITE } from '../engine/sites';
import { controlHolder, controlWeight, objectiveOf } from '../engine/objectives';
import type { HexKey } from '../engine/hex';
import { isDigital, type GameState, type Tile } from '../engine/types';
import { details } from './details';
import { inkMiddle } from './growthUi';
import { StatIcon, StatText, ThingIcon } from './markers';
import { asset, FACTION_RING, hasTileArt, Portrait, SIDE_RING, tileImage } from './common';

/** The Boss's lair and the Artifact use a crystal record, but only a real crystal (and the Artifact) is drawn as one. */
export const showsCrystal = (c: { id: string; decoy?: boolean }) => !c.decoy && c.id !== 'boss';

/** What lies on a hex or in a hero's hands, by its crystal records: the Artifact is the crown from the choice of the goal, the rest are crystals in a golden setting. */
export function CrystalSign({ ids, size }: { ids: string[]; size: number }) {
  const artifact = ids.includes('artifact');
  return <img src={asset(artifact ? 'ikony/mapa/artefakt.webp' : 'ui/krysztal_oprawa.webp')} alt="" {...(artifact ? { 'data-artifact-sign': '' } : { 'data-crystal-sign': '' })} width={size} height={size} style={{ display: 'block', objectFit: 'contain', filter: `drop-shadow(0 2px 2px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 7px ${artifact ? 'rgba(255, 214, 110, 0.95)' : 'rgba(158, 228, 255, 0.8)'})` }} />;
}

/** The first guard's Życie, Atak and Szybkość as the battle has them: in this game's scale, a shooter with its bonus, the Boss with its wounds. */
export function guardStats(state: GameState, k: HexKey, id: string): { hp: number; attack: number; speed: number } {
  const s = battleStats(id, false, scaleOf(state), hpScaleOf(state));
  const boss = state.boss?.at === k ? state.boss : null;
  const shooter = UNITS[id].attackType === 'ranged' ? (isDigital(state.rules) ? DIGITAL_RANGED_BONUS : boardRangedBonus(id)) : 0;
  const rivalry = boss && state.setup.mode === 'pvp' ? BOSS.tierAttack[ruleTier(state.rules)] ?? 0 : 0;
  return { hp: boss?.hp ?? s.hp, attack: s.attack + (shooter + rivalry) * scaleOf(state), speed: s.speed };
}

/** What a hero carries, in words. */
const carried = (ids: string[]) => (ids.includes('artifact') ? 'Artefakt' : ids.length === 1 ? 'kryształ' : `${ids.length} kryształy`);

/** Right button on a hex: the terrain, what lies there and who stands there, and how a fight with them would go, near or far. */
export function TileDetails({ state, k }: { state: GameState; k: HexKey }) {
  const t = state.tiles[k];
  const crystal = t.revealed ? Object.values(state.crystals).find((c) => c.at === k) : undefined;
  const heroes = t.revealed ? heroesAt(state, k) : [];
  const cost = t.revealed ? TERRAIN_COST[t.terrain] : undefined;
  const note = (text: string) => <div style={{ fontSize: 15, lineHeight: 1.3 }}><StatText text={text} /></div>;
  const level = t.revealed ? foeLevelAt(state, k) : null;
  const guard = crystal?.guardian ? guardStats(state, k, crystal.guardian) : null;
  return (
    <div className="plate parch" style={{ width: 300, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <img className="hex-clip" src={tileImage(t, tileArt(state, t), raceOf(state, t.side))} alt="" style={{ width: 70, height: 80, flex: 'none', objectFit: 'cover' }} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 20, lineHeight: 1.1 }} data-tile-title>{tileName(state, t)}</div>
          {t.revealed && tileName(state, t) !== TERRAIN_NAMES[t.terrain] && <div style={{ fontSize: 14, fontStyle: 'italic', color: '#6B5233' }}>{TERRAIN_NAMES[t.terrain]}</div>}
          <div style={{ fontWeight: 600, fontSize: 15, marginTop: 3 }}>
            {!t.revealed ? (t.side === 'dawn' ? 'Kraina Przymierza' : 'Kraina Hordy') : cost === null ? 'Nieprzechodnie' : `Koszt ruchu: ${cost}${cost === 2 ? ' (teren trudny)' : ''}`}
          </div>
        </div>
      </div>
      {level && <FightPills foes={[]} level={level} size={15} />}
      {!t.revealed && note('Teren i to, co tu leży, są jeszcze ukryte.')}
      {t.tree && objectiveOf(state) === 'crystals' && note(`Kryształowe Drzewo: Przymierze oddaje tu kryształy (${state.factions.dawn.delivered}/${state.crystalsNeeded}).`)}
      {state.control?.points.includes(t.key) && note(controlNote(state, t.key))}
      {crystal && !crystal.guardian && showsCrystal(crystal) && note(crystal.id === 'artifact' ? 'Leży tu Artefakt.' : 'Leży tu kryształ.')}
      {crystal?.guardian && (
        <div className="well" style={{ padding: '6px 8px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <Portrait unitId={crystal.guardian} size={44} ring={SIDE_RING.neutral} preview={false} />
          <div style={{ fontSize: 15, color: '#F7EDD2' }}>
            <div style={{ fontWeight: 700 }}>{crystal.encounter ? 'Strażnicy' : crystal.decoy ? 'Strażnik' : 'Kryształ pod strażą'}: {crystal.encounter ? namedFoes(crystal.encounter).map((id) => UNITS[id].name).join(', ') : UNITS[crystal.guardian].name}</div>
            {crystal.encounter && <div>Nagroda: {['zwykły', 'rzadki', 'legendarny'][crystal.tier ?? 0]} artefakt i skarb.</div>}
            <div>
              <StatIcon stat="Ż" light /> {guard!.hp} · <StatIcon stat="A" light /> {guard!.attack} · <StatIcon stat="S" light /> {guard!.speed}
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
            {h.crystals.length > 0 && <div style={{ color: '#9EE4FF' }}>Niesie {carried(h.crystals)}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * A sign in the top or bottom corner of a hex: a slice of a circle whose two straight sides run along the edges of the hex, so it takes only
 * the corner of the picture. `r` is the radius of the circle in px. The drawing uses a radius of 100 with the corner at (0, 0); the biggest disc
 * that fits in the slice has the radius TAG_DISC.r and its middle at (0, ±TAG_DISC.y): the content goes there.
 */
const TAG_DISC = { r: 46.4, y: 53.6 };
export function HexTag({ at, r, hexW, hexH, tone = 'dark', used = false, children, ...rest }: { at: 'top' | 'bottom'; r: number; hexW: number; hexH: number; tone?: 'dark' | 'parchment' | 'red'; used?: boolean; children: ReactNode } & Record<`data-${string}`, string | number>) {
  const top = at === 'top';
  const [inner, outer] = { dark: ['#3A4A52', '#12191C'], parchment: ['#FFF6DA', '#DCC08A'], red: ['#A5232A', '#4A0B10'] }[tone];
  return (
    <svg className={`hex-tag ${used ? 'used' : ''}`} viewBox={top ? '-90 0 180 104' : '-90 -104 180 104'} width={r * 1.8} height={r * 1.04} {...rest} style={{ left: hexW / 2 - r * 0.9, top: top ? 0 : hexH - r * 1.04 }} aria-hidden="true">
      <defs>
        <radialGradient id={`hexTag-${tone}`}><stop offset="0.2" stopColor={inner} /><stop offset="1" stopColor={outer} /></radialGradient>
      </defs>
      <g transform={top ? undefined : 'scale(1 -1)'}>
        <path d="M0 1 L86.6 51 A100 100 0 0 1 -86.6 51 Z" fill="#D9A93F" stroke="#1E1204" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M0 8 L78 53 A93 93 0 0 1 -78 53 Z" fill={`url(#hexTag-${tone})`} stroke="#1E1204" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
      <g transform={`translate(0 ${top ? TAG_DISC.y : -TAG_DISC.y})`}>{children}</g>
    </svg>
  );
}

/** The sign of what stands on a tile. A mine shows the pile of what it gives (its own picture is already the whole tile); the others their painted medallion. */
export function TypeTag({ icon, used, hexW, hexH }: { icon: string; used: boolean; hexW: number; hexH: number }) {
  const pile = MINE_PILES[icon];
  const half = pile ? 41 : 45;
  return (
    <HexTag at="top" r={hexW * 0.3} hexW={hexW} hexH={hexH} used={used} data-type-badge={icon}>
      <image href={asset(`ikony/mapa/${pile ?? icon}.webp`)} x={-half} y={-half + (pile ? 3 : 0)} width={half * 2} height={half * 2} />
    </HexTag>
  );
}
const MINE_PILES: Record<string, string> = { kopalnia: 'zloto', kopalnia_ruda: 'ruda', tartak: 'drewno', zrodlo_pylu: 'pyl' };

/** The radius of the bottom signs, in widths of the hex: a fight takes no more room than a movement cost. */
const COST_TAG = 0.23;
/** The sign of a hex the hero can enter: the move points it takes, or crossed swords where entering starts a fight. */
export function CostTag({ cost, hostile, hexW, hexH }: { cost: number; hostile: boolean; hexW: number; hexH: number }) {
  if (hostile) {
    return (
      <HexTag at="bottom" r={hexW * COST_TAG} hexW={hexW} hexH={hexH} tone="red" data-cost="fight">
        {/* The biggest size at which the blades stay under the arc and the pommels inside the two straight sides. */}
        <image href={asset('ikony/mapa/walka.webp')} x={-30} y={-31} width={60} height={60} />
      </HexTag>
    );
  }
  const font = 62;
  return (
    <HexTag at="bottom" r={hexW * COST_TAG} hexW={hexW} hexH={hexH} tone="parchment" data-cost={cost}>
      <text y={inkMiddle(cost) * font - 4} fontSize={font} fill="#12304E" stroke="#12304E" strokeWidth="1.5">{cost}</text>
    </HexTag>
  );
}

/** What the sign at the top of a location tile shows: the icon of what stands there, greyed out when entering gives nothing now (settlements have a crest instead). */
export function typeBadge(state: GameState, t: GameState['tiles'][HexKey]): { icon: string; used: boolean } | null {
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
export function tileName(state: GameState, t: GameState['tiles'][HexKey]): string {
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
  const guards = crystal?.guardian ? (crystal.encounter ? namedFoes(crystal.encounter).map((id) => UNITS[id].name) : [UNITS[crystal.guardian].name]) : [];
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
    if (crystal?.guardian && !reach?.hostile) lines.push(crystal.encounter ? `Strażnicy: ${namedFoes(crystal.encounter).map((id) => UNITS[id].name).join(', ')}` : `${crystal.decoy ? 'Strażnik' : 'Kryształ pod strażą'}: ${UNITS[crystal.guardian].name}`);
    else if (crystal && !crystal.guardian && showsCrystal(crystal)) lines.push(crystal.id === 'artifact' ? 'Leży tu Artefakt' : 'Leży tu kryształ');
    if (t.treasureId) lines.push('Leży tu skarb');
    if (t.site && !t.site.used) lines.push(SITE.names[t.site.kind]);
    if (t.place && state.kingdom) lines.push(placeTitle(state, k));
    if (t.tree && objectiveOf(state) === 'crystals') lines.push(`Oddaj tu kryształy (${state.factions.dawn.delivered}/${state.crystalsNeeded})`);
    if (state.control?.points.includes(k)) lines.push(controlNote(state, k));
    if (!reach?.hostile) for (const h of heroesAt(state, k)) lines.push(`${UNITS[h.id].name}${h.crystals.includes('artifact') ? ' · niesie Artefakt' : h.crystals.length ? ' · niesie kryształ' : ''}`);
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
export function TileStrip({ state, k, reach, heroName }: { state: GameState; k: HexKey; reach?: { cost: number; hostile: boolean }; heroName: string }) {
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
export function ControlFlag({ holder, race, centre, size }: { holder: TeamId | null; race: FactionId | null; centre: boolean; size: number }) {
  const w = size * 0.46;
  return (
    <span className="control-flag" title="Punkt kontrolny" data-control={holder ?? 'none'} style={{ position: 'absolute', left: size * 0.27, top: size * 0.02, width: w, height: w, pointerEvents: 'none', display: 'block', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.8))' }}>
      <img src={asset(`ikony/mapa/kontrola_${race ?? 'none'}.webp`)} alt="" width={w} height={w} style={{ display: 'block' }} />
      {centre && <span style={{ position: 'absolute', inset: -3, borderRadius: '50%', boxShadow: '0 0 0 2px #F3D27A, 0 0 8px 2px rgba(243, 210, 122, 0.7)' }} />}
    </span>
  );
}

/** The picture of what stands on a tile, instead of its terrain: a settlement (by its land), a site, a mine, a hut or another object. Each has its own tile in tiles/. */
export function tileArt(state: GameState, t: Tile): string | undefined {
  if (!t.revealed) return undefined;
  if (t.place?.kind === 'settlement') {
    const land = state.kingdom?.settlements[t.place.id]?.land;
    if (!land) return undefined;
    return hasTileArt(raceOf(state, land), 'osada_1') ? 'osada_1' : `osada${land === 'dawn' ? 'Dawn' : 'Horde'}_1`;
  }
  if (t.place && state.kingdom) return `obj_${placeIcon(state, t.key)}`;
  // A campfire and a wagon stand on the plain ground (AdventureView draws their picture on it).
  if (t.site && !t.site.used && !isFind(t.site.kind)) return `obj_${t.site.kind}`;
  return undefined;
}

/** Who holds a mine or a settlement; nobody for an unclaimed one (it then gets no crest). */
export function placeOwner(state: GameState, t: Tile): TeamId | undefined {
  const place = t.place;
  if (!place || !state.kingdom) return undefined;
  if (place.kind === 'mine') return state.kingdom.mines[place.id]?.owner ?? undefined;
  if (place.kind === 'settlement') return state.kingdom.settlements[place.id]?.owner ?? undefined;
  return undefined;
}

/** The sign of the faction that holds a mine or a settlement: its big crest from the hero cards (nothing for an unclaimed one). */
export function OwnerBanner({ owner, race, size }: { owner: TeamId; race: FactionId; size: number }) {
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
export function placeTitle(state: GameState, k: HexKey): string {
  const place = state.tiles[k].place;
  if (!place || !state.kingdom) return '';
  if (place.kind === 'hut') {
    const hut = state.kingdom.huts?.[place.id];
    if (!hut) return 'Chatka';
    if (hut.done) return 'Chatka: zadanie wykonane';
    const { ask, reward } = questText(state, hut);
    return `Chatka: ${ask}, dostaniesz ${reward}`;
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
      <b style={{ fontSize: 18 }}>{`Złoto: dochód na rundę +${rows.reduce((s, r) => s + r.gold, 0)}`}<ThingIcon word="zł" /></b>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}><span>{r.label}</span><b>+{r.gold}</b></div>
      ))}
    </div>
  );
}
