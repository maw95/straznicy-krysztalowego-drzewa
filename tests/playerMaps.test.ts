import { describe, expect, it } from 'vitest';
import { cellKey, MAP_THINGS, planned, type MapThing } from '../src/engine/customMaps';
import { applyAction, createGame } from '../src/engine/game';
import { chooseAction } from '../src/engine/ai';
import { tileCost } from '../src/engine/map';
import { acceptPlayerMap, blankMap, goalsOf, mapProblems, parsePlayerMap, sizeOfMap, thingUsed, trialSetup, whyNoGame, type MapPlan, type PlayerMap } from '../src/engine/playerMaps';
import { SCENARIOS } from '../src/engine/scenarios';
import { CUSTOM_MAPS } from '../src/engine/customMaps';

const TIERS: MapPlan['tier'][] = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];
/** A map with `things` as [row, col, kind], over blank land or the rows given. */
function withThings(list: Array<[number, number, MapThing]>, base: PlayerMap = blankMap(13, 9)): PlayerMap {
  const things = base.rows.map((r) => [...'.'.repeat(r.length)]);
  for (const [r, c, kind] of list) things[r][c] = MAP_THINGS[kind];
  return { ...base, things: things.map((r) => r.join('')) };
}
const paint = (map: PlayerMap, cells: Array<[number, number, string]>): PlayerMap => {
  const rows = map.rows.map((r) => [...r]);
  for (const [r, c, ch] of cells) rows[r][c] = ch;
  return { ...map, rows: rows.map((r) => r.join('')) };
};
const errors = (m: PlayerMap) => mapProblems(m).filter((p) => p.level === 'error').map((p) => p.text);

const FULL = withThings([
  [2, 3, 'settlement'], [2, 9, 'settlement'], [6, 2, 'gold'], [6, 10, 'gold'], [1, 2, 'wood'], [1, 10, 'wood'], [7, 3, 'ore'], [7, 9, 'ore'], [0, 6, 'dust'],
  [8, 5, 'hut'], [8, 7, 'mill'], [0, 4, 'well'], [0, 8, 'store'], [3, 5, 'chest'], [3, 7, 'shrine'], [5, 5, 'camp'], [5, 7, 'treasure'], [6, 5, 'treasure'], [1, 6, 'guard1'], [7, 6, 'guard3'],
  [2, 6, 'centre'], [6, 6, 'point'], [4, 4, 'point'], [4, 9, 'crystal'], [6, 8, 'crystal'], [8, 2, 'fire'], [8, 10, 'wagon'], [0, 2, 'shard'], [0, 10, 'shard'], [8, 6, 'shard'],
]);

describe('player maps', () => {
  it('a blank map can be played at every level and goal', () => {
    for (const tier of TIERS) for (const objective of goalsOf(tier)) expect(whyNoGame(blankMap(13, 9), { tier, objective }), `${tier} ${objective}`).toBeNull();
    expect(whyNoGame(blankMap(5, 5), { tier: 'adventure', objective: 'crystals' })).toBeNull();
    expect(whyNoGame(blankMap(25, 15), { tier: 'empire', objective: 'relic' })).toBeNull();
  });

  it('puts everything where the map says, and only the kinds the map leaves out are drawn', () => {
    expect(errors(FULL)).toEqual([]);
    for (const seed of [1, 2, 3, 4]) {
      const s = createGame(trialSetup(FULL, { tier: 'empire', objective: 'conquest' }, seed));
      const k = s.kingdom!;
      const at = (...kinds: MapThing[]) => planned(s.setup, ...kinds).sort();
      expect(Object.values(k.settlements).filter((x) => !x.id.startsWith('start')).map((x) => x.at).sort()).toEqual(at('settlement'));
      const mines = (res?: string) => Object.entries(k.mines).filter(([, m]) => m.res === res).map(([key]) => key).sort();
      expect(mines()).toEqual(at('gold'));
      for (const res of ['wood', 'ore', 'dust'] as const) expect(mines(res)).toEqual(at(res));
      expect(Object.keys(k.huts!).sort()).toEqual(at('hut'));
      expect(Object.keys(k.objects!).sort()).toEqual(at('mill', 'well', 'store'));
      expect(Object.keys(k.shards!).sort()).toEqual(at('shard'));
      const tiles = Object.values(s.tiles);
      expect(tiles.filter((t) => t.treasureId).map((t) => t.key).sort()).toEqual(at('treasure'));
      expect(tiles.filter((t) => t.site).map((t) => t.key).sort()).toEqual(at('chest', 'shrine', 'camp'));
      const groups = Object.values(s.crystals).filter((c) => c.id.startsWith('enc'));
      expect(groups.map((c) => c.at).sort()).toEqual(at('guard1', 'guard3'));
      expect(groups.find((c) => c.at === cellKey(7, 6))!.tier).toBe(2);
      expect(Object.values(s.crystals).filter((c) => /^c\d/.test(c.id)).map((c) => c.at).sort()).toEqual(at('crystal'));
    }
  });

  it('tells which things a level and a goal have', () => {
    for (const tier of TIERS) for (const objective of goalsOf(tier)) {
      const s = createGame(trialSetup(FULL, { tier, objective }, 3));
      const k = s.kingdom;
      const spots = new Set<string>([
        ...Object.values(s.crystals).filter((c) => c.at && c.id !== 'artifact' && !c.id.startsWith('find')).map((c) => c.at!), ...Object.values(s.tiles).filter((t) => t.treasureId || t.site).map((t) => t.key),
        ...(k ? [...Object.values(k.settlements).map((x) => x.at), ...Object.keys(k.mines), ...Object.keys(k.huts ?? {}), ...Object.keys(k.objects ?? {}), ...Object.keys(k.shards ?? {})] : []),
        ...(s.control?.points ?? []), ...(s.boss ? [s.boss.at] : []), ...(s.artifact ? [s.artifact.start] : []),
      ]);
      for (const kind of Object.keys(MAP_THINGS) as MapThing[]) {
        const at = planned(s.setup, kind);
        if (at.length) expect(at.every((x) => spots.has(x)), `${tier} ${objective} ${kind}`).toBe(thingUsed(kind, { tier, objective }));
      }
    }
  });

  it('uses the placed middle and side points', () => {
    const points = createGame(trialSetup(FULL, { tier: 'expedition', objective: 'control' }, 5)).control!.points;
    expect(points[0]).toBe(cellKey(2, 6));
    expect([...points.slice(1)].sort()).toEqual([cellKey(6, 6), cellKey(4, 4)].sort());
    expect(createGame(trialSetup(FULL, { tier: 'expedition', objective: 'boss' }, 5)).boss!.at).toBe(cellKey(2, 6));
    expect(createGame(trialSetup(FULL, { tier: 'expedition', objective: 'artifact' }, 5)).artifact!.start).toBe(cellKey(2, 6));
    // Wyprawa has campfires and wagons, no mines.
    const s = createGame(trialSetup(FULL, { tier: 'expedition', objective: 'crystals' }, 5));
    expect(s.tiles[cellKey(8, 2)].site?.kind).toBe('fire');
    expect(s.tiles[cellKey(8, 10)].site?.kind).toBe('wagon');
    expect(s.kingdom).toBeUndefined();
  });

  it('paints the ground', () => {
    const m = paint(withThings([[8, 1, 'crystal'], [0, 11, 'crystal'], [8, 11, 'crystal'], [0, 1, 'crystal'], [8, 5, 'treasure']]), [[1, 5, ','], [1, 6, ';'], [2, 5, '~'], [2, 7, '#'], [7, 6, '=']]);
    for (const seed of [1, 2, 3]) {
      const s = createGame(trialSetup(m, { tier: 'expedition', objective: 'crystals' }, seed));
      const cost = (r: number, c: number) => s.tiles[cellKey(r, c)].terrain;
      expect(cost(2, 5)).toBe('water');
      expect(cost(7, 6)).toBe('bridge');
      expect(['meadow', 'forest', 'scorched', 'barren']).toContain(cost(1, 5));
      expect(['river', 'hill', 'swamp', 'darkCave', 'ruins']).toContain(cost(1, 6));
    }
  });

  it('a map without mirrored sides still gets its points', () => {
    let m = blankMap(12, 8);
    m = paint(m, [[4, 0, '.'], [0, 1, 'D'], [4, 11, '.'], [7, 9, 'H'], [0, 11, ' '], [1, 11, ' '], [2, 11, ' '], [7, 0, ' ']]);
    for (const objective of ['control', 'boss', 'artifact'] as const) expect(whyNoGame(m, { tier: 'expedition', objective })).toBeNull();
  });

  it('three and four bases: a side from each, fewer sides leave the spare ones as land', () => {
    const four = paint(blankMap(15, 11), [[5, 0, '.'], [5, 14, '.'], [0, 0, 'D'], [0, 14, 'H'], [10, 0, '3'], [10, 14, '4']]);
    const three = paint(four, [[10, 14, '.']]);
    expect(mapProblems(four)).toEqual([]);
    for (const [map, n] of [[three, 3], [four, 4]] as const) {
      for (const tier of TIERS) for (const objective of goalsOf(tier)) expect(whyNoGame(map, { tier, objective }), `${n} ${tier} ${objective}`).toBeNull();
      const s = createGame(trialSetup(map, { tier: 'empire', objective: 'conquest' }, 4));
      expect([s.homes!.dawn, s.homes!.horde, s.homes!.third]).toEqual([cellKey(0, 0), cellKey(0, 14), cellKey(10, 0)]);
      expect(Object.keys(s.kingdom!.settlements).filter((id) => id.startsWith('start-'))).toHaveLength(n);
      expect(Object.values(s.tiles).filter((t) => t.home)).toHaveLength(n);
    }
    const two = createGame(trialSetup(four, { tier: 'kingdom', objective: 'crystals' }, 4));
    expect(Object.values(two.tiles).filter((t) => t.home)).toHaveLength(2);
    expect(tileCost(two.tiles[cellKey(10, 14)])).not.toBeNull();
    // Too many sides for the bases.
    expect(() => createGame({ ...trialSetup(four, { tier: 'expedition', objective: 'control' }, 4), customMap: three })).toThrow(/nie ma baz/);
  });

  it('a side point for every base', () => {
    const four = paint(blankMap(15, 11), [[5, 0, '.'], [5, 14, '.'], [0, 0, 'D'], [0, 14, 'H'], [10, 0, '3'], [10, 14, '4']]);
    const points: Array<[number, number, MapThing]> = [[4, 7, 'centre'], [2, 4, 'point'], [2, 10, 'point'], [8, 4, 'point'], [8, 10, 'point']];
    expect(errors(withThings(points, four))).toEqual([]);
    expect(createGame(trialSetup(withThings(points, four), { tier: 'expedition', objective: 'control' }, 2)).control!.points).toHaveLength(5);
    expect(errors(withThings(points.slice(0, 3), four))[0]).toMatch(/ile jest baz \(4\)/);
  });

  it('says what is wrong with the extra bases', () => {
    const b = blankMap(15, 11);
    expect(errors(paint(b, [[0, 0, '4']]))).toEqual(['Czwarta baza potrzebuje trzeciej.']);
    expect(errors(paint(b, [[0, 0, '3'], [10, 0, '3']]))[0]).toMatch(/trzecią bazę/);
    expect(errors(paint(b, [[4, 1, '3']]))).toEqual(['Bazy są za blisko siebie: potrzeba co najmniej 4 pól.']);
    expect(mapProblems(paint(b, [[3, 7, '3']])).map((p) => p.text)).toContain('Trzecia strona (zielona) ma wyraźnie bliżej do Drzewa.');
    expect(errors(paint(b, [[0, 0, '3'], [0, 1, '#'], [1, 0, '#']]))).toEqual(['Nie ma drogi między bazami i Drzewem.']);
  });

  it('says what is wrong', () => {
    const b = blankMap(13, 9);
    expect(errors(paint(b, [[4, 6, '.']]))).toEqual(['Mapa musi mieć dokładnie jedno Drzewo.']);
    expect(errors(paint(b, [[0, 0, 'D']]))[0]).toMatch(/jedną bazę pierwszej strony/);
    expect(errors(paint(b, b.rows.map((_, r) => [r, 3, '#'] as [number, number, string])))).toEqual(['Nie ma drogi między bazami i Drzewem.']);
    // A wall with one gap, and a guard in the gap.
    const gap = paint(b, b.rows.flatMap((_, r) => (r === 4 ? [] : [[r, 3, '#'] as [number, number, string]])));
    expect(errors(gap)).toEqual([]);
    expect(errors(withThings([[4, 3, 'guard1']], gap))[0]).toMatch(/Strażnicy zamykają/);
    expect(errors(withThings([[4, 3, 'chest']], gap))).toEqual([]);
    expect(errors(withThings([[0, 3, 'chest']], gap))).toEqual(['Obiekty mogą stać tylko na zwykłym lądzie.']);
    expect(errors(withThings([[1, 1, 'point']]))[0]).toMatch(/Punkty kontrolne/);
    expect(mapProblems(withThings([[2, 2, 'settlement'], [6, 2, 'settlement']])).map((p) => p.level)).toEqual(['warning']);
    expect(mapProblems(paint(b, [[4, 6, '.'], [4, 3, 'T']])).map((p) => p.level)).toEqual(['warning']);
  });

  it('takes nothing on trust', () => {
    for (const bad of [null, 5, 'x', {}, { rows: [] }, { rows: ['.....'] }, { rows: Array(9).fill('.'.repeat(40)) }, { rows: Array(9).fill('....<') }, { rows: Array(9).fill(5) }, { ...blankMap(9, 7), things: ['zzz'] }, { ...blankMap(9, 7), things: 5 }]) expect(typeof parsePlayerMap(bad)).toBe('string');
    const m = parsePlayerMap({ ...blankMap(9, 7), name: `  ${'a'.repeat(99)}`, id: '__proto__', campaign: true, extra: 1, play: { tier: 'root', objective: 'relic' }, story: [{ id: 'x', text: 'Hej\u0007', when: { round: 9 } }, { id: 'y' }] }) as PlayerMap;
    expect(m).toMatchObject({ id: 'moja-mapa', play: { tier: 'expedition', objective: 'crystals' }, story: [{ id: 'start', text: 'Hej', when: { round: 1 } }] });
    expect(m.name).toHaveLength(40);
    expect(m).not.toHaveProperty('extra');
    expect(m).not.toHaveProperty('campaign');
    expect(acceptPlayerMap(FULL, { tier: 'realm', objective: 'conquest' })).toMatchObject({ name: 'Moja mapa' });
    expect(parsePlayerMap(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });

  it('counts the size like the ready maps', () => {
    const same = SCENARIOS.filter((s) => sizeOfMap(CUSTOM_MAPS[s.mapId]) === s.mapSize).length;
    expect(same / SCENARIOS.length).toBeGreaterThan(0.75);
  });

  it('bots play a full game from four bases', () => {
    const four = paint(blankMap(15, 11), [[5, 0, '.'], [5, 14, '.'], [0, 0, 'D'], [0, 14, 'H'], [10, 0, '3'], [10, 14, '4']]);
    let s = createGame(trialSetup(four, { tier: 'kingdom', objective: 'control' }, 11, 3));
    for (let i = 0; i < 20000 && s.phase !== 'over'; i++) s = applyAction(s, chooseAction(s)!);
    expect(s.phase).toBe('over');
  });

  it('bots play a full game on a map full of things', () => {
    for (const plan of [{ tier: 'expedition', objective: 'crystals' }, { tier: 'economy', objective: 'conquest' }] as MapPlan[]) {
      let s = createGame(trialSetup(FULL, plan, 11, 1));
      for (let i = 0; i < 20000 && s.phase !== 'over'; i++) s = applyAction(s, chooseAction(s)!);
      expect(s.phase).toBe('over');
    }
  });
});
