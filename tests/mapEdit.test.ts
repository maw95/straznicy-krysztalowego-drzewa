// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { blankMap, mapProblems, notesOf, openingOf, type PlayerMap } from '../src/engine/playerMaps';
import { emptyTrial, trialVerdict } from '../src/ui/mapTrial';
import { addNote, canResize, groundAt, keepTexts, mirrorCell, mirrorCells, propsOf, resize, sameForAll, setNote, setOpening, setProps, setStart, stroke, thingAt, toggleNoteHex } from '../src/ui/mapEdit';
import { deleteMap, listMaps, mapCode, mapFile, MAX_MAPS, readMap, saveMap } from '../src/ui/playerMapStore';

const blank = () => blankMap(13, 9);
const count = (m: PlayerMap, ch: string) => m.rows.join('').split(ch).length - 1;

describe('map editor strokes', () => {
  it('paints with a wide brush, but never over the bases and the Tree', () => {
    const m = stroke(blank(), { ground: '~' }, [4, 6], { wide: true });
    expect(count(m, '~')).toBe(6);
    expect(groundAt(m, [4, 6])).toBe('T');
    expect(stroke(blank(), { ground: '#' }, [99, 0])).toEqual(blank());
  });

  it('mirrors a stroke to the other half', () => {
    const m = blank();
    expect(mirrorCell(m, 'sides', [0, 0])).toEqual([0, 12]);
    expect(mirrorCell(m, 'sides', [1, 0])).toEqual([1, 11]);
    expect(mirrorCell(m, 'sides', [1, 12])).toBeNull();
    expect(mirrorCell(m, 'turn', [0, 0])).toEqual([8, 12]);
    const w = stroke(m, { ground: '#' }, [1, 2], { mirror: 'turn' });
    expect([groundAt(w, [1, 2]), groundAt(w, [7, 9])]).toEqual(['#', '#']);
    const s = stroke(m, { thing: 'settlement' }, [2, 3], { mirror: 'sides' });
    expect([thingAt(s, [2, 3]), thingAt(s, [2, 9])]).toEqual(['settlement', 'settlement']);
    const b = stroke(m, { mark: 'H' }, [0, 0], { mirror: 'turn' });
    expect([groundAt(b, [0, 0]), groundAt(b, [8, 12]), count(b, 'D'), count(b, 'H')]).toEqual(['H', 'D', 1, 1]);
    // A map drawn with the mirror is even: nothing to warn about.
    expect(mapProblems(s)).toEqual([]);
  });

  it('draws the four quarters and the four bases together', () => {
    const m = blankMap(15, 11);
    expect(mirrorCells(m, 'quarters', [0, 0]).map((x) => x.cell)).toEqual([[0, 14], [10, 0], [10, 14]]);
    expect(mirrorCells(m, 'quarters', [5, 1]).map((x) => x.cell)).toEqual([[5, 12]]);
    const b = stroke(m, { mark: 'D' }, [0, 0], { mirror: 'quarters' });
    expect(([[0, 0], [0, 14], [10, 0], [10, 14]] as const).map((c) => groundAt(b, c))).toEqual(['D', 'H', '3', '4']);
    expect(mapProblems(b)).toEqual([]);
    // The third and the fourth can be rubbed out; the fourth alone becomes the third, the first two stay.
    const c = stroke(b, 'erase', [10, 0]);
    expect([groundAt(c, [10, 0]), groundAt(c, [10, 14])]).toEqual(['.', '3']);
    expect(groundAt(stroke(b, 'erase', [0, 0]), [0, 0])).toBe('D');
    expect(groundAt(stroke(m, { mark: '4' }, [0, 0]), [0, 0])).toBe('3');
    const p = stroke(stroke(b, { thing: 'point' }, [2, 3], { mirror: 'quarters' }), { thing: 'point' }, [1, 6]);
    expect(p.things!.join('').split('P').length - 1).toBe(4);
  });

  it('judges a trial of two to four bases', () => {
    const say = (wins: number[], draws = 0) => trialVerdict({ ...emptyTrial(wins.length), games: wins.reduce((a, b) => a + b, draws), wins, draws });
    expect(say([11, 9])).toMatch(/Nie widać/);
    expect(say([15, 5])).toMatch(/niebieska baza\) ma/);
    expect(say([6, 5, 4, 5])).toMatch(/Nie widać/);
    expect(say([4, 4, 11, 1])).toMatch(/zielona baza\) ma/);
    expect(say([7, 6, 7, 0])).toMatch(/fioletowa baza\) jest/);
    expect(say([2, 2, 2], 15)).toMatch(/bez zwycięzcy/);
  });

  it('keeps one Tree, one middle and two side points', () => {
    let m = stroke(blank(), { mark: 'T' }, [2, 6]);
    expect([count(m, 'T'), groundAt(m, [4, 6])]).toEqual([1, '.']);
    for (const c of [1, 2, 3, 4]) m = stroke(stroke(m, { thing: 'point' }, [0, c]), { thing: 'centre' }, [6, c]);
    expect([1, 2, 3, 4].map((c) => thingAt(m, [0, c]))).toEqual([undefined, undefined, 'point', 'point']);
    expect(m.things!.join('').split('C').length).toBe(2);
  });

  it('a thing on a wall clears the wall, a wall on a thing clears the thing', () => {
    let m = stroke(stroke(blank(), { ground: '#' }, [2, 2]), { thing: 'chest' }, [2, 2]);
    expect([groundAt(m, [2, 2]), thingAt(m, [2, 2])]).toEqual(['.', 'chest']);
    m = stroke(m, { ground: ';' }, [2, 2]);
    expect(thingAt(m, [2, 2])).toBe('chest');
    expect(thingAt(stroke(m, { ground: '~' }, [2, 2]), [2, 2])).toBeUndefined();
    expect(thingAt(stroke(m, 'erase', [2, 2]), [2, 2])).toBeUndefined();
  });

  it('grows and shrinks round the middle, and back to the same map', () => {
    const m = stroke(blank(), { thing: 'shrine' }, [3, 4]);
    const wide = resize(m, 'width', 1);
    expect(wide.rows[4]).toHaveLength(15);
    expect(thingAt(wide, [3, 5])).toBe('shrine');
    expect(mapProblems(wide)).toEqual([]);
    expect(resize(wide, 'width', -1)).toEqual(m);
    const high = resize(m, 'height', 1);
    expect(high.rows).toHaveLength(11);
    expect(resize(high, 'height', -1)).toEqual(m);
    // Two steps leave the middle row in the middle.
    expect(resize(high, 'height', 1).rows[6]).toBe(m.rows[4]);
    for (const x of [wide, high]) expect(x.rows.every((r, i) => r.length === x.rows[0].length && x.things![i].length === r.length)).toBe(true);
    expect(canResize(blankMap(25, 15), 'width', 1)).toBe(false);
    expect(resize(blankMap(5, 5), 'height', -1)).toEqual(blankMap(5, 5));
  });
});

describe('hex settings in the editor', () => {
  const guarded = () => setProps(stroke(blank(), { thing: 'guard1' }, [2, 3], { mirror: 'sides' }), [2, 3], { guards: ['harpy'] }, 'sides');

  it('go to the partner in the mirror and follow the map when it grows', () => {
    const m = guarded();
    expect([propsOf(m, [2, 3]), propsOf(m, [2, 9])]).toEqual([{ guards: ['harpy'] }, { guards: ['harpy'] }]);
    let big = m;
    for (const [side, by] of [['width', 1], ['height', 1], ['height', 1], ['width', -1], ['height', -1]] as const) {
      big = resize(big, side, by);
      expect(big.cells).toHaveLength(2);
      for (const c of big.cells!) expect(thingAt(big, c.at)).toBe('guard1');
    }
  });

  it('go away with the thing, stay when it is only painted next to', () => {
    const m = guarded();
    expect(stroke(m, { ground: '#' }, [5, 5]).cells).toEqual(m.cells);
    expect(stroke(m, { thing: 'chest' }, [2, 3]).cells).toHaveLength(1);
    expect(setProps(m, [2, 3], {}, 'sides').cells).toBeUndefined();
  });

  it('a base takes its settings along; the last base can be renumbered', () => {
    let m = stroke(stroke(blank(), { mark: '3' }, [0, 0]), { mark: '4' }, [8, 12]);
    m = setStart(m, 'fourth', { gold: 7 });
    m = setProps(m, [8, 12], { buildings: { market: 1 } });
    m = stroke(m, { mark: '4' }, [8, 6]);
    expect(propsOf(m, [8, 6])).toEqual({ buildings: { market: 1 } });
    m = stroke(m, 'erase', [0, 0]);
    expect(m.start).toEqual({ third: { gold: 7 } });
    m = sameForAll(m, 'third');
    expect(m.start).toEqual({ dawn: { gold: 7 }, horde: { gold: 7 }, third: { gold: 7 } });
    expect(m.cells).toHaveLength(3);
  });
});

describe('notes in the editor', () => {
  const noted = () => { const { map, id } = addNote(setOpening(blank(), 'Dawno temu')); return setNote(map, { id, when: { on: 'enter', at: [] }, lines: [{ text: 'Hej' }] }); };
  const at = (m: PlayerMap) => notesOf(m)[0].when.at;

  it('point out hexes with the mirror, and move with the map', () => {
    let m = toggleNoteHex(noted(), 'n1', [2, 3], 'sides');
    expect(at(m)).toEqual([[2, 3], [2, 9]]);
    expect(at(toggleNoteHex(m, 'n1', [2, 9], 'sides'))).toEqual([]);
    const before = groundAt(m, [4, 6]);
    m = toggleNoteHex(m, 'n1', [4, 6]);
    for (const [side, by] of [['height', 1], ['height', 1], ['width', 1], ['width', 1]] as const) m = resize(m, side, by);
    expect(groundAt(m, at(m)![2])).toBe(before);
    expect(openingOf(m)?.text).toBe('Dawno temu');
    // A hex cut off the map no longer sets anything off.
    expect(at(stroke(m, { ground: ' ' }, at(m)![0]))).toHaveLength(2);
  });

  it('undo brings back the hexes and keeps the words', () => {
    const old = noted();
    const now = setOpening(setNote(toggleNoteHex(old, 'n1', [2, 3]), { ...notesOf(old)[0], when: { on: 'enter', at: [[2, 3]] }, lines: [{ text: 'Nowe' }] }), 'Inny początek');
    const back = keepTexts(old, { ...now, name: 'Nowa nazwa' });
    expect([at(back), notesOf(back)[0].lines, openingOf(back)?.text, back.name]).toEqual([[], [{ text: 'Nowe' }], 'Inny początek', 'Nowa nazwa']);
    expect(notesOf(keepTexts(blank(), now))).toEqual([]);
    expect(notesOf(addNote(addNote(old).map).map).map((n) => n.id)).toEqual(['n1', 'n2', 'n3']);
  });
});

describe('player maps in the browser', () => {
  beforeEach(() => localStorage.clear());

  it('keeps, changes and deletes maps', () => {
    const a = saveMap(blank())!;
    saveMap({ ...blank(), name: 'Druga' });
    expect(saveMap({ ...blank(), name: 'Zmieniona' }, a.key)).not.toBeNull();
    expect(listMaps().map((s) => s.map.name).sort()).toEqual(['Druga', 'Zmieniona']);
    deleteMap(a.key);
    expect(listMaps().map((s) => s.map.name)).toEqual(['Druga']);
    for (let i = 0; i < MAX_MAPS + 3; i++) saveMap(blank());
    expect(listMaps()).toHaveLength(MAX_MAPS);
    localStorage.setItem('skd-player-maps', '[{"key":"x","map":{"rows":5}},null]');
    expect(listMaps()).toEqual([]);
  });

  it('travels as a file and as a code', async () => {
    const m = { ...stroke(blank(), { thing: 'gold' }, [2, 2]), name: 'Żółw & <b>' };
    expect(await readMap(mapFile(m))).toEqual(m);
    const code = await mapCode(m);
    expect(code).toMatch(/^GM[01]-[\w-]+$/);
    expect(await readMap(`  ${code.slice(0, 40)}\n${code.slice(40)} `)).toEqual(m);
    for (const bad of ['', 'abc', 'GM1-', 'GM1-!!!', code.slice(0, -9), '{"map":', '{"map":{}}']) expect(typeof (await readMap(bad))).toBe('string');
  });
});
