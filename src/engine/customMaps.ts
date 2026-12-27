// Hand-made adventure maps (digital ruleset, shape "custom"): plain data, so a map can also come from a JSON file (`parseCustomMap`)
// and the story campaign can ship its own. Rows are drawn like the rectangle: pointy-topped hexes, odd rows shifted half a hex to the right.
//   .  land (the terrain is drawn from the side's tile pool, as everywhere)
//   #  water or rock: impassable
//   =  a bridge (passable)
//   T  the Tree        D  the base of the Przymierza        H  the base of the Horda        (space)  no hex
// The players' own maps (playerMaps.ts, the map editor) also paint the ground and put things on it (`things`):
//   3  the base of the third side        4  the base of the fourth side (both optional)
//   ,  easy ground (costs 1)        ;  hard ground (costs 2)        ~  water: impassable and visible from the start

import { SCENARIO_MAPS } from './scenarioMaps';
import type { StoryNote } from './story';
import { key, type HexKey } from './hex';
import type { ItemKind, TeamId } from './data';
import type { BuildingId } from './kingdom';

/**
 * What a map can fix on a hex. A kind the map does not mention is still drawn from the seed as on any map; a kind it does mention stands only where
 * the map says (the crystals: there are as many as the rules ask for, so spare places are drawn from, and missing ones are added at random).
 * What a level does not have (a mine on Wyprawa) is left out, and nothing else takes its place.
 */
export const MAP_THINGS = {
  crystal: 'K', treasure: 't', chest: 'c', shrine: 's', camp: 'n', fire: 'f', wagon: 'w', guard1: '1', guard2: '2', guard3: '3', settlement: 'S',
  gold: 'g', wood: 'd', ore: 'r', dust: 'p', hut: 'h', mill: 'm', well: 'u', store: 'k', shard: 'O', centre: 'C', point: 'P',
} as const;
export type MapThing = keyof typeof MAP_THINGS;
export const THING_OF = Object.fromEntries(Object.entries(MAP_THINGS).map(([kind, ch]) => [ch, kind])) as Record<string, MapThing>;

/** What the author of a player's map has settled about one hex; what is left out is drawn as usual. */
export interface CellProps {
  /** The hex as [row, column] of the map's rows. */
  at: [number, number];
  /** A group of guards or a settlement to take: exactly these units (ids), the first one leads. */
  guards?: string[];
  /** A chest: the artifact in it. */
  artifact?: string;
  /** A treasure: which one. */
  item?: ItemKind;
  /** A settlement or a base: the levels of the buildings that already stand there. */
  buildings?: Partial<Record<BuildingId, number>>;
}

/** What a side starts with. Whatever is given takes the place of what the level gives; the rest stays. */
export interface SideStart {
  gold?: number;
  wood?: number;
  ore?: number;
  dust?: number;
  /** The treasures in hand; `random` is one drawn from the box. */
  items?: Array<ItemKind | 'random'>;
}

export interface CustomMap {
  id: string;
  name: string;
  /** One line about the map for the setup screen. */
  summary: string;
  rows: string[];
  /** Story: windows with text that open when a trigger fires (story.ts). */
  story?: StoryNote[];
  /** The things with a fixed place (the players' maps): rows under `rows`, a letter of `MAP_THINGS` a hex, a dot for nothing. Text, because the state is copied all the time. */
  things?: string[];
  /** Settled hexes and starts (the players' maps). */
  cells?: CellProps[];
  start?: Partial<Record<TeamId, SideStart>>;
  /** A map of the campaign (campaign.ts): it is not on the lists of ready maps of the new-game wizard. */
  campaign?: boolean;
}

/** The maps a player can choose for a game of their own (the campaign's maps are played through the campaign). */
export const readyMaps = (): CustomMap[] => Object.values(CUSTOM_MAPS).filter((m) => !m.campaign);

export const CUSTOM_MAPS: Record<string, CustomMap> = {};

/** The `customMapId` of a game on a player's own map: the map itself travels in the set-up (`SetupOptions.customMap`), so a save needs nothing else. */
export const PLAYER_MAP_ID = 'moja-mapa';

/** The hand-made map of a game, if it has one: the player's own, or a registered one. */
export const mapOf = (setup: { customMap?: CustomMap; customMapId?: string }): CustomMap | undefined => setup.customMap ?? CUSTOM_MAPS[setup.customMapId ?? ''];

/** The letter of each side's base in the rows of a map. */
export const BASE_MARKS: Record<TeamId, string> = { dawn: 'D', horde: 'H', third: '3', fourth: '4' };

/** The sides that have a base on the map, in the order of the table. A game with fewer sides leaves the spare bases as ordinary land. */
export const basesOf = (map: Pick<CustomMap, 'rows'>): TeamId[] => (Object.keys(BASE_MARKS) as TeamId[]).filter((t) => map.rows.some((r) => r.includes(BASE_MARKS[t])));

/** The hex of a row and column of a map drawn as text. */
export const cellKey = (row: number, col: number): HexKey => key({ q: col - Math.floor(row / 2), r: row });

/** Everything the map gives a place, row by row. */
export const thingsOf = (map: { things?: string[] } | undefined): Array<{ row: number; col: number; kind: MapThing }> =>
  (map?.things ?? []).flatMap((line, row) => [...line].flatMap((ch, col) => (THING_OF[ch] ? [{ row, col, kind: THING_OF[ch] }] : [])));

/** Where the player's own map puts things of these kinds, row by row (none on any other map). */
export const planned = (setup: { customMap?: CustomMap }, ...kinds: MapThing[]): HexKey[] =>
  setup.customMap?.things ? thingsOf(setup.customMap).filter((t) => kinds.includes(t.kind)).map((t) => cellKey(t.row, t.col)) : [];

/** Every hex the player's own map has given to something: nothing drawn at random may take it. */
export const plannedHexes = (setup: { customMap?: CustomMap }): Set<HexKey> => new Set(thingsOf(setup.customMap).map((t) => cellKey(t.row, t.col)));

/** What the author of the player's own map has settled about this hex. */
export const propsAt = (setup: { customMap?: CustomMap }, hex: HexKey): CellProps | undefined => setup.customMap?.cells?.find((c) => cellKey(...c.at) === hex);

/** Registers a map (a campaign adds its own); an invalid one is refused with the reason. */
export function registerCustomMap(map: CustomMap): CustomMap {
  validateCustomMap(map);
  CUSTOM_MAPS[map.id] = map;
  return map;
}

/** A map from JSON text: {"id": ..., "name": ..., "summary": ..., "rows": [...]}. */
export function parseCustomMap(json: string): CustomMap {
  const m = JSON.parse(json) as Partial<CustomMap>;
  if (typeof m.id !== 'string' || typeof m.name !== 'string' || !Array.isArray(m.rows)) throw new Error('Mapa: potrzebne pola id, name i rows.');
  return { id: m.id, name: m.name, summary: m.summary ?? '', rows: m.rows.map(String), ...(Array.isArray(m.story) ? { story: m.story } : {}), ...(m.campaign ? { campaign: true } : {}) };
}

export function validateCustomMap(map: CustomMap): void {
  const count = (ch: string) => map.rows.join('').split(ch).length - 1;
  for (const ch of ['T', 'D', 'H']) if (count(ch) !== 1) throw new Error(`Mapa ${map.id}: znak ${ch} musi wystąpić dokładnie raz.`);
  const bad = map.rows.join('').match(/[^.#=THD ]/);
  if (bad) throw new Error(`Mapa ${map.id}: nieznany znak „${bad[0]}”.`);
  if (map.rows.length < 3) throw new Error(`Mapa ${map.id}: za mało rzędów.`);
  const ids = new Set<string>();
  for (const n of map.story ?? []) {
    if (!n.id || ids.has(n.id)) throw new Error(`Mapa ${map.id}: fabuła ma pusty albo powtórzony identyfikator „${n.id}”.`);
    ids.add(n.id);
    if (n.lines ? !n.lines.length || n.lines.some((l) => !l.text?.trim()) : !n.text?.trim()) throw new Error(`Mapa ${map.id}: notatka fabularna „${n.id}” nie ma tekstu.`);
    const w = n.when ?? {};
    if (w.round === undefined && !w.faction && !w.enter && !w.defeated && !w.beaten) throw new Error(`Mapa ${map.id}: notatka „${n.id}” nie ma wyzwalacza.`);
    if (w.enter && (map.rows[w.enter[0]]?.[w.enter[1]] ?? ' ') === ' ') throw new Error(`Mapa ${map.id}: notatka „${n.id}” wskazuje pole poza mapą.`);
  }
}

const bundled: CustomMap[] = [
  {
    id: 'ciesnina',
    name: 'Cieśnina',
    summary: 'Dwie cieśniny oddzielają brzegi od wyspy z Drzewem; przez każdą prowadzą trzy mosty.',
    rows: [
      '..#...#..',
      '..=...=..',
      '..#...#..',
      'D.=.T.=.H',
      '..#...#..',
      '..=...=..',
      '..#...#..',
    ],
  },
  {
    id: 'dolina',
    name: 'Dolina',
    summary: 'Otwarta dolina z dwoma skalnymi grzbietami; Drzewo pośrodku, bazy na brzegach.',
    rows: [
      '.........',
      '..##.##..',
      '.........',
      'D...T...H',
      '.........',
      '..##.##..',
      '.........',
    ],
  },
];
for (const m of [...bundled, ...SCENARIO_MAPS]) registerCustomMap(m);
