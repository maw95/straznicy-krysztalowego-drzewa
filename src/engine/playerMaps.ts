// The players' own maps (the map editor, src/ui/MapEditor.tsx): what a map may hold, how it is checked, and the set-up of a game on it. The game server
// runs the same checks on a map a room's owner sends, so nothing here trusts its input. The map's text format is described in customMaps.ts.

import { BASE_MARKS, basesOf, cellKey, PLAYER_MAP_ID, THING_OF, thingsOf, type CellProps, type CustomMap, type MapThing, type SideStart } from './customMaps';
import { FACTION_HEROES, GUARDIANS, ITEMS, NEUTRAL_BOSSES, NEUTRAL_WEAK, WILD_BOSSES, WILD_GUARDIANS, type FactionId, type ItemKind, type MapSize, type TeamId } from './data';
import { ECONOMY } from './economy';
import { FACTION_PACKS, PLAYABLE_IDS } from './factions';
import { createGame } from './game';
import { distance, neighborKeys, parseKey, type HexKey } from './hex';
import { KINGDOM, type BuildingId } from './kingdom';
import { resolveTier, withRuleset, type Tier } from './presets';
import { ARTIFACTS } from './sites';
import { STORY_EVENTS, type StoryEvent, type StoryNote } from './story';
import { ALL_TEAM_IDS, ROLE_GOALS } from './teams';
import { levelSettings, type ObjectiveId, type SetupOptions } from './types';

/** The limits of a player's map. The widest and highest one is about the size of the largest random rectangle. */
export const MAP_LIMITS = { minWidth: 5, maxWidth: 25, minHeight: 5, maxHeight: 15, name: 40, summary: 160, story: 600, things: 90, guards: 5, startItems: 8, notes: 20, lines: 8, line: 300, words: 10000, noteHexes: 30, lastRound: 99, startGold: 99, startRes: 99, minLand: 20, minBases: 4 } as const;

/** The level and the goal the author made the map for: "Zagraj" on the list of maps starts with them. */
export interface MapPlan {
  tier: Exclude<Tier, 'custom'>;
  objective: ObjectiveId;
}

export interface PlayerMap extends CustomMap {
  play: MapPlan;
}

const GROUND = '.,;~#=TDH34 ';
const PLAN_TIERS: ReadonlyArray<MapPlan['tier']> = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];

/** The goals a level offers (the same as in the new-game wizard). */
export function goalsOf(tier: MapPlan['tier']): ObjectiveId[] {
  if (tier === 'adventure') return ['crystals'];
  return [
    'crystals', 'control', 'survival', 'boss', 'artifact',
    ...(['economy', 'realm', 'empire'].includes(tier) ? (['conquest'] as const) : []),
    ...(tier === 'empire' ? (['relic'] as const) : []),
  ];
}

/** From which level a thing is in the game; the ones for some goals or levels only say it in `thingUsed`. */
const THING_FROM: Record<MapThing, MapPlan['tier']> = {
  crystal: 'adventure', treasure: 'adventure', chest: 'expedition', shrine: 'expedition', camp: 'expedition', fire: 'expedition', wagon: 'expedition',
  guard1: 'expedition', guard2: 'expedition', guard3: 'expedition', centre: 'expedition', point: 'expedition', settlement: 'kingdom', gold: 'kingdom',
  wood: 'economy', ore: 'economy', dust: 'economy', hut: 'economy', mill: 'economy', well: 'economy', store: 'economy', shard: 'empire',
};

/** Whether a game with this level and goal has the thing on its map at all (what it does not have is left out). */
export function thingUsed(kind: MapThing, { tier, objective }: MapPlan): boolean {
  if (PLAN_TIERS.indexOf(tier) < PLAN_TIERS.indexOf(THING_FROM[kind])) return false;
  if (kind === 'point') return objective === 'control';
  if (kind === 'centre') return objective === 'control' || objective === 'boss' || objective === 'artifact';
  if (kind === 'fire' || kind === 'wagon') return tier === 'expedition';
  return true;
}

/** The units a group of guards may be made of: the neutral ones, then the supports of every faction. */
export const MAP_GUARDS: ReadonlyArray<{ faction: FactionId | null; units: string[] }> = [
  { faction: null, units: [...NEUTRAL_WEAK, ...GUARDIANS, ...WILD_GUARDIANS, ...NEUTRAL_BOSSES, ...WILD_BOSSES] },
  ...PLAYABLE_IDS.map((f) => { const p = FACTION_PACKS[f]; return { faction: f, units: [...p.supports, ...p.tierUnits.flatMap((u, i) => [u, p.altUnits[i]]), p.legend] }; }),
];
const GUARD_IDS = new Set(MAP_GUARDS.flatMap((g) => g.units));
/** The buildings a map may put up beforehand: those every faction builds, with the most levels any game has of them. */
export const MAP_BUILDINGS = ['barracks', 'market', 'hospital', 'treasury', 'forge', 'walls', 'tavern', 'magic'] as const satisfies readonly BuildingId[];
/** How many levels of a building this level of the game has (0: it does not have the building). */
export function buildingLevels(b: (typeof MAP_BUILDINGS)[number], tier: MapPlan['tier']): number {
  const n = PLAN_TIERS.indexOf(tier);
  if (n < PLAN_TIERS.indexOf('kingdom') || (['forge', 'walls'].includes(b) && n < PLAN_TIERS.indexOf('economy')) || (['tavern', 'magic'].includes(b) && n < PLAN_TIERS.indexOf('realm'))) return 0;
  return (tier === 'kingdom' ? KINGDOM.cost[b] : ECONOMY.cost[b]!).length;
}

/** What stands on a hex that its author may say more about: a thing, or a base. */
export function placeAt(map: CustomMap, [row, col]: readonly [number, number]): MapThing | 'base' | undefined {
  const ground = map.rows[row]?.[col];
  if (ground && Object.values(BASE_MARKS).includes(ground)) return 'base';
  return THING_OF[map.things?.[row]?.[col] ?? '.'];
}
/** What may be settled about each place. */
export const PLACE_PROPS: Partial<Record<MapThing | 'base', ReadonlyArray<Exclude<keyof CellProps, 'at'>>>> = {
  guard1: ['guards'], guard2: ['guards'], guard3: ['guards'], settlement: ['guards', 'buildings'], chest: ['artifact'], treasure: ['item'], base: ['buildings'],
};

const onMap = (map: CustomMap, [row, col]: readonly [number, number]): boolean => (map.rows[row]?.[col] ?? ' ') !== ' ';

/** The map without what was settled about hexes and sides that are no longer there (or that say nothing). */
export function tidyMap<M extends CustomMap>(map: M): M {
  if (!map.cells && !map.start && !map.story) return map;
  const { cells, start, story, ...rest } = map;
  const kept = (cells ?? []).flatMap((c) => {
    const place = placeAt(map, c.at);
    const props = Object.fromEntries((place ? PLACE_PROPS[place] ?? [] : []).flatMap((p) => (c[p] === undefined || (typeof c[p] === 'object' && !Object.keys(c[p]!).length) ? [] : [[p, c[p]]])));
    return Object.keys(props).length ? [{ at: c.at, ...props } as CellProps] : [];
  });
  const sides = Object.fromEntries(basesOf(map).flatMap((t) => (start?.[t] && Object.keys(start[t]!).length ? [[t, start[t]]] : [])));
  // A note keeps only the hexes that are still on the map.
  const notes = (story ?? []).map((n) => (n.when.at?.some((c) => !onMap(map, c)) ? { ...n, when: { ...n.when, at: n.when.at.filter((c) => onMap(map, c)) } } : n));
  return { ...rest, ...(notes.length ? { story: notes } : {}), ...(kept.length ? { cells: kept } : {}), ...(Object.keys(sides).length ? { start: sides } : {}) } as M;
}

const whole = (v: unknown, max: number): number | undefined => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max ? (v as number) : undefined);
const record = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const isItem = (v: unknown): v is ItemKind => typeof v === 'string' && Object.hasOwn(ITEMS, v);

/** The settled hexes from outside: only known units, artifacts, treasures and buildings, one entry a hex. */
function parseCells(input: unknown): CellProps[] {
  const seen = new Set<string>();
  return (Array.isArray(input) ? input : []).slice(0, MAP_LIMITS.things + 4).flatMap((raw): CellProps[] => {
    const c = record(raw);
    const at = Array.isArray(c.at) ? [whole(c.at[0], MAP_LIMITS.maxHeight), whole(c.at[1], MAP_LIMITS.maxWidth)] : [];
    if (at.length !== 2 || at.includes(undefined) || seen.has(at.join())) return [];
    seen.add(at.join());
    const guards = (Array.isArray(c.guards) ? c.guards : []).filter((u): u is string => typeof u === 'string' && GUARD_IDS.has(u)).slice(0, MAP_LIMITS.guards);
    const built = record(c.buildings);
    const buildings = Object.fromEntries(MAP_BUILDINGS.flatMap((b) => { const n = whole(built[b], buildingLevels(b, 'empire')); return n ? [[b, n]] : []; }));
    return [{
      at: at as [number, number],
      ...(guards.length ? { guards } : {}),
      ...(typeof c.artifact === 'string' && ARTIFACTS.some((a) => a.id === c.artifact) ? { artifact: c.artifact } : {}),
      ...(isItem(c.item) ? { item: c.item } : {}),
      ...(Object.keys(buildings).length ? { buildings } : {}),
    }];
  });
}

function parseStart(input: unknown): Partial<Record<TeamId, SideStart>> {
  return Object.fromEntries(ALL_TEAM_IDS.map((t) => {
    const s = record(record(input)[t]);
    const amounts = Object.fromEntries((['gold', 'wood', 'ore', 'dust'] as const).flatMap((k) => { const n = whole(s[k], k === 'gold' ? MAP_LIMITS.startGold : MAP_LIMITS.startRes); return n === undefined ? [] : [[k, n]]; }));
    return [t, { ...amounts, ...(Array.isArray(s.items) ? { items: s.items.filter((k): k is ItemKind | 'random' => k === 'random' || isItem(k)).slice(0, MAP_LIMITS.startItems) } : {}) }];
  }));
}

const cleanText = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');

/** Who may speak in the notes of a map besides the sides and the hero who set the note off: the heroes and units of every faction, the neutral ones. */
export const MAP_SPEAKERS: ReadonlyArray<{ faction: FactionId | null; units: string[] }> = MAP_GUARDS.map((g) => ({ faction: g.faction, units: g.faction ? [...FACTION_HEROES[g.faction], ...g.units] : g.units }));
const SPEAKER_IDS = new Set<string>([...MAP_SPEAKERS.flatMap((g) => g.units), ...ALL_TEAM_IDS, 'hero']);

/** The notes a map tells during the game (its opening words are not among them). */
export const notesOf = (map: Pick<CustomMap, 'story'>): StoryNote[] => (map.story ?? []).filter((n) => n.when.on);
export const openingOf = (map: Pick<CustomMap, 'story'>): StoryNote | undefined => map.story?.find((n) => !n.when.on);
/** The letters in the notes of a map. */
export const wordsOf = (notes: readonly StoryNote[]): number => notes.reduce((sum, n) => sum + (n.lines ?? []).reduce((a, l) => a + l.text.length, 0), 0);

/** The notes from outside: known triggers and speakers, texts of a limited length; a note without a word is dropped. */
function parseNotes(input: unknown): StoryNote[] {
  let words: number = MAP_LIMITS.words;
  const out: StoryNote[] = [];
  for (const raw of (Array.isArray(input) ? input : []).slice(0, MAP_LIMITS.notes + 1)) {
    const n = record(raw);
    const w = record(n.when);
    if (!STORY_EVENTS.includes(w.on as StoryEvent) || out.length >= MAP_LIMITS.notes) continue;
    const on = w.on as StoryEvent;
    const lines = (Array.isArray(n.lines) ? n.lines : []).slice(0, MAP_LIMITS.lines).flatMap((l) => {
      const { who, text } = record(l);
      const said = cleanText(text, Math.min(MAP_LIMITS.line, words));
      words -= said.length;
      return said ? [{ ...(typeof who === 'string' && SPEAKER_IDS.has(who) ? { who } : {}), text: said }] : [];
    });
    if (!lines.length) continue;
    const at = new Map((Array.isArray(w.at) ? w.at : []).flatMap((c): Array<[string, [number, number]]> => {
      const [row, col] = Array.isArray(c) ? [whole(c[0], MAP_LIMITS.maxHeight), whole(c[1], MAP_LIMITS.maxWidth)] : [];
      return row === undefined || col === undefined ? [] : [[`${row},${col}`, [row, col]]];
    }).slice(0, MAP_LIMITS.noteHexes));
    out.push({
      id: `n${out.length + 1}`,
      lines,
      when: {
        on,
        ...(on === 'round' ? { round: Math.max(1, whole(w.round, MAP_LIMITS.lastRound) ?? 1) } : { at: [...at.values()] }),
        ...(ALL_TEAM_IDS.includes(w.faction as TeamId) ? { faction: w.faction as TeamId } : {}),
        ...(w.all === true && on !== 'round' ? { all: true } : {}),
      },
    });
  }
  return out;
}

/** A map from outside (a file, a code, the browser's storage, a client of the server) with only the fields a map has; a Polish reason when it is not a map. */
export function parsePlayerMap(input: unknown): PlayerMap | string {
  const m = input as Partial<PlayerMap> | null;
  if (!m || typeof m !== 'object' || !Array.isArray(m.rows)) return 'To nie jest mapa z kreatora.';
  const { minWidth, maxWidth, minHeight, maxHeight } = MAP_LIMITS;
  const rows: unknown[] = m.rows;
  if (rows.length < minHeight || rows.length > maxHeight || !rows.every((r): r is string => typeof r === 'string' && r.length <= maxWidth)) return 'Mapa ma nieprawidłowy rozmiar.';
  const width = Math.max(...(rows as string[]).map((r) => r.length));
  if (width < minWidth) return 'Mapa ma nieprawidłowy rozmiar.';
  if ((rows as string[]).some((r) => [...r].some((ch) => !GROUND.includes(ch)))) return 'Mapa ma nieznany teren.';
  if (m.things !== undefined && (!Array.isArray(m.things) || m.things.length > rows.length || !m.things.every((r) => typeof r === 'string' && r.length <= width && [...r].every((ch) => ch === '.' || ch in THING_OF)))) return 'Mapa ma nieznany obiekt.';
  const tier = PLAN_TIERS.includes(m.play?.tier as MapPlan['tier']) ? m.play!.tier : 'expedition';
  const objective = goalsOf(tier).includes(m.play?.objective as ObjectiveId) ? m.play!.objective : 'crystals';
  const story = Array.isArray(m.story) ? cleanText(record(m.story[0]).text, MAP_LIMITS.story) : '';
  const notes = parseNotes(m.story);
  const name = cleanText(m.name, MAP_LIMITS.name) || 'Moja mapa';
  return tidyMap<PlayerMap>({
    id: PLAYER_MAP_ID,
    name,
    summary: cleanText(m.summary, MAP_LIMITS.summary),
    rows: (rows as string[]).map((r) => r.padEnd(width)),
    ...(m.things ? { things: rows.map((_, i) => (m.things![i] ?? '').padEnd(width, '.')) } : {}),
    // One window with the author's text at the start, then the notes told during the game; the triggers of the campaigns are not for the players' maps.
    ...(story || notes.length ? { story: [...(story ? [{ id: 'start', title: name, text: story, when: { round: 1 } }] : []), ...notes] } : {}),
    cells: parseCells(m.cells),
    start: parseStart(m.start),
    play: { tier, objective },
  });
}

/** A map to start from: random land with the bases on the two sides and the Tree in the middle. */
export function blankMap(width: number, height: number): PlayerMap {
  const mid = Math.floor(height / 2);
  const at: Record<number, string> = { 0: 'D', [Math.floor(width / 2)]: 'T', [width - 1]: 'H' };
  // Odd rows are half a hex to the right: without their last hex the left half is the mirror of the right one.
  const rows = Array.from({ length: height }, (_, r) => Array.from({ length: width }, (_, c) => (r === mid ? at[c] : undefined) ?? (r % 2 && c === width - 1 ? ' ' : '.')).join(''));
  return { id: PLAYER_MAP_ID, name: 'Moja mapa', summary: '', rows, things: rows.map(() => '.'.repeat(width)), play: { tier: 'expedition', objective: 'crystals' } };
}

const WALLS = '#~ ';

/** How big the map counts (the rounds, the guardians, the treasures and the Boss follow the size): by its walkable hexes, like the ready maps. */
export function sizeOfMap(map: Pick<CustomMap, 'rows'>): MapSize {
  const land = map.rows.join('').split('').filter((ch) => !WALLS.includes(ch)).length;
  const steps: Array<[number, MapSize]> = [[50, 'short'], [72, 'medium'], [98, 'long'], [140, 'veryLong'], [212, 'huge'], [290, 'giant']];
  return steps.find(([max]) => land <= max)?.[1] ?? 'colossal';
}

export interface MapProblem {
  /** An error holds the game; a warning only tells. */
  level: 'error' | 'warning';
  text: string;
  /** The hexes it is about, as [row, column]. */
  at?: Array<[number, number]>;
}

/** What it costs to walk onto a hex; land left to chance is counted as a bit more than easy. */
const STEP: Record<string, number> = { '.': 1.3, ';': 2 };

/** The sides by the colour of their base. */
export const SIDE_LABELS: Record<TeamId, string> = { dawn: 'Pierwsza strona (niebieska)', horde: 'Druga strona (czerwona)', third: 'Trzecia strona (zielona)', fourth: 'Czwarta strona (fioletowa)' };
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** Checks a map as it is drawn, without starting a game: cheap enough to run after every stroke of the brush. */
export function mapProblems(map: CustomMap): MapProblem[] {
  const out: MapProblem[] = [];
  const error = (text: string, at?: MapProblem['at']) => out.push({ level: 'error', text, ...(at ? { at } : {}) });
  const warn = (text: string, at?: MapProblem['at']) => out.push({ level: 'warning', text, ...(at ? { at } : {}) });
  const cells = new Map<HexKey, { ch: string; at: [number, number] }>();
  const marks: Record<string, HexKey[]> = { T: [], D: [], H: [], 3: [], 4: [] };
  map.rows.forEach((line, row) => [...line].forEach((ch, col) => {
    if (ch === ' ') return;
    const k = cellKey(row, col);
    cells.set(k, { ch, at: [row, col] });
    marks[ch]?.push(k);
  }));
  if (marks.D.length !== 1) error('Mapa musi mieć dokładnie jedną bazę pierwszej strony (niebieską).');
  if (marks.H.length !== 1) error('Mapa musi mieć dokładnie jedną bazę drugiej strony (czerwoną).');
  if (marks[3].length > 1) error('Mapa może mieć tylko jedną trzecią bazę (zieloną).');
  if (marks[4].length > 1) error('Mapa może mieć tylko jedną czwartą bazę (fioletową).');
  if (marks[4].length && !marks[3].length) error('Czwarta baza potrzebuje trzeciej.');
  if (marks.T.length !== 1) error('Mapa musi mieć dokładnie jedno Drzewo.');
  const land = [...cells.values()].filter((c) => !WALLS.includes(c.ch)).length;
  if (land < MAP_LIMITS.minLand) error(`Za mało miejsca: potrzeba co najmniej ${MAP_LIMITS.minLand} pól, po których można chodzić (jest ${land}).`);

  const things = thingsOf(map).map((t) => ({ ...t, k: cellKey(t.row, t.col) }));
  const where = (list: typeof things): Array<[number, number]> => list.map((t) => [t.row, t.col]);
  const of = (...kinds: MapThing[]) => things.filter((t) => kinds.includes(t.kind));
  const misplaced = things.filter((t) => !cells.has(t.k) || '#~=TDH34'.includes(cells.get(t.k)!.ch));
  if (misplaced.length) error('Obiekty mogą stać tylko na zwykłym lądzie.', where(misplaced));
  if (things.length > MAP_LIMITS.things) error(`Za dużo obiektów: najwyżej ${MAP_LIMITS.things} (jest ${things.length}).`);
  if (of('centre').length > 1) error('Środek może być tylko jeden.', where(of('centre')));
  const sides = basesOf(map);
  if (of('point').length && (of('point').length !== sides.length || !of('centre').length)) error(sides.length > 2 ? `Punkty kontrolne to jeden środek i tyle punktów bocznych, ile jest baz (${sides.length}).` : 'Punkty kontrolne to jeden środek i dokładnie dwa punkty boczne.', where(of('point')));
  if (out.length) return out;

  const tree = marks.T[0];
  const bases = sides.map((t) => marks[BASE_MARKS[t]][0]);
  const dawn = bases[0];
  const crowded = bases.filter((a) => bases.some((b) => a !== b && distance(parseKey(a), parseKey(b)) < MAP_LIMITS.minBases));
  if (crowded.length) error(`Bazy są za blisko siebie: potrzeba co najmniej ${MAP_LIMITS.minBases} pól.`, crowded.map((b) => cells.get(b)!.at));
  if (bases.some((b) => distance(parseKey(b), parseKey(tree)) < 2)) error('Drzewo nie może stać obok bazy.', [cells.get(tree)!.at]);

  const walk = (from: HexKey, closed: Set<HexKey>): Map<HexKey, number> => {
    // The maps are small: a plain relaxation is quick enough and needs no heap.
    const cost = new Map<HexKey, number>([[from, 0]]);
    const queue = [from];
    for (let i = 0; i < queue.length; i++) {
      const here = cost.get(queue[i])!;
      for (const n of neighborKeys(queue[i])) {
        const c = cells.get(n);
        if (!c || WALLS.includes(c.ch) || closed.has(n)) continue;
        const next = here + (STEP[c.ch] ?? 1);
        if (next >= (cost.get(n) ?? Infinity) - 1e-9) continue;
        cost.set(n, next);
        queue.push(n);
      }
    }
    return cost;
  };
  const free = walk(dawn, new Set());
  const apart = [...bases, tree].filter((k) => !free.has(k));
  if (apart.length) {
    error('Nie ma drogi między bazami i Drzewem.', apart.map((k) => cells.get(k)!.at));
    return out;
  }
  const lost = things.filter((t) => !free.has(t.k));
  if (lost.length) error('Do tych obiektów nie da się dojść.', where(lost));
  const guarded = new Set(of('guard1', 'guard2', 'guard3', 'settlement', 'crystal').map((t) => t.k));
  const open = walk(dawn, guarded);
  if ([...bases, tree].some((k) => !open.has(k))) error('Strażnicy zamykają jedyną drogę między bazami i Drzewem. Zostaw przejście obok nich.', where(things.filter((t) => guarded.has(t.k))));
  else {
    const shut = things.filter((t) => free.has(t.k) && !open.has(t.k) && !neighborKeys(t.k).some((n) => open.has(n)));
    if (shut.length) error('Do tych obiektów da się dojść tylko przez strażników. Zostaw przejście obok nich.', where(shut));
  }

  const ways = bases.map((b) => walk(b, new Set()));
  const toTree = ways.map((w) => w.get(tree)!);
  const nearest = toTree.indexOf(Math.min(...toTree));
  if (Math.max(...toTree) > toTree[nearest] * 1.25 + 1) warn(`${SIDE_LABELS[sides[nearest]]} ma wyraźnie bliżej do Drzewa.`);
  const uneven = (kinds: MapThing[], name: string) => {
    const list = of(...kinds);
    // How many each base has nearer than every other base does.
    const near = bases.map((_, i) => list.filter((t) => ways.every((w, j) => j === i || ways[i].get(t.k)! < w.get(t.k)!)).length);
    if (Math.max(...near) - Math.min(...near) >= 2) warn(`${name}: ${lower(SIDE_LABELS[sides[near.indexOf(Math.max(...near))]])} ma ich bliżej wyraźnie więcej.`, where(list));
  };
  uneven(['settlement'], 'Osady');
  uneven(['gold', 'wood', 'ore', 'dust'], 'Kopalnie');
  uneven(['treasure', 'chest'], 'Skarby i skrzynie');
  const notes = notesOf(map);
  if (notes.some((n) => n.when.on === 'enter' && !n.when.at?.length)) warn('Komunikat o wejściu na pole nie ma wskazanego pola, więc się nie pokaże.');
  if (notes.some((n) => n.when.faction && !sides.includes(n.when.faction))) warn('Komunikat dotyczy strony, której baza zniknęła z mapy.');
  return out;
}

/** The set-up with the player's map in it. */
export function withPlayerMap(setup: SetupOptions, map: CustomMap): SetupOptions {
  return { ...setup, mapShape: 'custom', customMapId: PLAYER_MAP_ID, customMap: map, mapSize: sizeOfMap(map) };
}

/** The factions of the trial games; the first two are the oldest and best balanced pair. */
export const TRIAL_RACES: FactionId[] = ['dawn', 'horde', 'herds', 'clans'];
/** How many sides play the trial games of a map: one from every base, but the goals with two roles always have two. */
export const trialSides = (map: Pick<CustomMap, 'rows'>, plan: MapPlan): TeamId[] => (ROLE_GOALS.includes(plan.objective) ? ALL_TEAM_IDS.slice(0, 2) : basesOf(map));

/**
 * A game of Normal bots on the map, one from every base, at a level and with a goal: for the trial games of the editor, and to see whether such a game
 * can start at all. `turn` moves the factions round the bases, so that a faction's own strength does not look like the map's.
 */
export function trialSetup(map: CustomMap, plan: MapPlan, seed: number, turn = 0): SetupOptions {
  const { battleMode, rules } = levelSettings('normal', 'pvp');
  const sw = resolveTier(plan.tier, { objective: plan.objective, shape: 'custom', customMapId: PLAYER_MAP_ID, growth: true });
  const sides = trialSides(map, plan);
  const heroes: Partial<Record<FactionId, string>> = { dawn: 'goldDragon', horde: 'werewolfLord' };
  const seats = sides.map((faction, i) => {
    const race = TRIAL_RACES[(i + turn) % sides.length];
    return { name: `Bot ${i + 1}`, faction, race, controller: 'bot' as const, heroId: heroes[race] ?? FACTION_HEROES[race][0], botLevel: 'normal' as const };
  });
  const base: SetupOptions = { mode: 'pvp', mapSize: sizeOfMap(map), battleMode, seed, seats, rules, seatLevels: true };
  return withPlayerMap(withRuleset(base, true, sw.objective, 'custom', PLAYER_MAP_ID, sw.growth, sw.kingdom, sw.economy, sw.realm, sw.empire), map);
}

/** Why a game on this map cannot start: the first error of the map, or what the game itself says when a few of them are dealt. Null when it can. */
export function whyNoGame(map: CustomMap, plan: MapPlan): string | null {
  const bad = mapProblems(map).find((p) => p.level === 'error');
  if (bad) return bad.text;
  try {
    for (const seed of [1, 2, 3]) createGame(trialSetup(map, plan, seed));
    return null;
  } catch {
    return 'Na tej mapie nie da się ułożyć gry: za mało wolnego miejsca albo za ciasne przejścia.';
  }
}

/** A map sent by somebody else, ready to play at this level: checked and cleaned, or a Polish reason. */
export function acceptPlayerMap(input: unknown, plan: MapPlan): PlayerMap | string {
  const map = parsePlayerMap(input);
  return typeof map === 'string' ? map : (whyNoGame(map, plan) ?? map);
}
