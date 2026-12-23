// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { distance, key, parseKey } from '../src/engine/hex';
import { blowParts } from '../src/ui/blowParts';
import { fileName } from '../src/ui/download';
import { arrowStep } from '../src/ui/keyCursor';
import { readLastTable, saveLastTable, type LastTable } from '../src/ui/lastTable';

describe('the cursor of the keyboard', () => {
  const all = () => true;
  it('left and right stay in the row, up and down come back to the same hex', () => {
    expect(arrowStep('0,0', 'ArrowRight', all, 0)).toBe('1,0');
    expect(arrowStep('0,0', 'ArrowLeft', all, 0)).toBe('-1,0');
    const down = arrowStep('0,0', 'ArrowDown', all, 0)!;
    expect(arrowStep(down, 'ArrowUp', all, 0)).toBe('0,0');
  });
  it('a long walk down stays in its column', () => {
    let at = '3,0';
    for (let i = 0; i < 8; i++) at = arrowStep(at, 'ArrowDown', all, 3)!;
    const { q, r } = parseKey(at);
    expect(r).toBe(8);
    expect(Math.abs(q + r / 2 - 3)).toBeLessThanOrEqual(0.5);
  });
  it('takes the other neighbour at a ragged edge, and stops where there is none', () => {
    const only = new Set(['0,0', '-1,1']);
    expect(arrowStep('0,0', 'ArrowDown', (k) => only.has(k), 0.4)).toBe('-1,1');
    expect(arrowStep('0,0', 'ArrowUp', (k) => only.has(k), 0)).toBeNull();
    expect(distance(parseKey('0,0'), parseKey(key({ q: -1, r: 1 })))).toBe(1);
  });
});

describe('where the number of a blow comes from', () => {
  it('says nothing about a plain blow', () => expect(blowParts(3, 3, 3)).toBeUndefined());
  it('lists what was added and what was stopped', () => {
    expect(blowParts(3, 5, 4)).toBe('atak 3 · premie +2 · osłona −1');
    expect(blowParts(3, 2, 2)).toBe('atak 3 · kary −1');
  });
});

describe('the last table', () => {
  beforeEach(() => localStorage.clear());
  const last = { table: { mode: 'pvp', mapSize: 'medium', level: 'normal', digital: true, tier: 'kingdom', objective: 'control', shape: 'rectangle', seats: [] }, seats: [{ name: 'Ala', faction: 'dawn', controller: 'human', heroId: 'goldDragon' }] } as unknown as LastTable;
  it('comes back as it was', () => {
    saveLastTable(last);
    expect(readLastTable()).toEqual(last);
  });
  it('is left out when it no longer fits the game', () => {
    expect(readLastTable()).toBeNull();
    saveLastTable({ ...last, seats: [{ ...last.seats[0], heroId: 'nobody' }] });
    expect(readLastTable()).toBeNull();
    localStorage.setItem('skd-last-table', '{broken');
    expect(readLastTable()).toBeNull();
  });
});

it('a save gets a plain file name', () => {
  expect(fileName('Żółw: gra 2')).toBe('gleamroot-zolw-gra-2');
  expect(fileName('…')).toBe('gleamroot-zapis');
});
