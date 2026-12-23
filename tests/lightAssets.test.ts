// The game shows WebP copies of the heavy PNG pictures: every one has its copy, made from the PNG as it is now.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import made from '../scripts/assets/lekkie_webp.json';
import { asset, LIGHT } from '../src/ui/common';

const ROOT = 'public/assets/';
const files = ['cards/abilities', 'cards/crests', 'cards/frames', 'ui'].flatMap((d) => readdirSync(ROOT + d).map((f) => `${d}/${f}`)).filter((f) => LIGHT.test(f));

describe('light copies of the pictures', () => {
  it('are up to date (run scripts/assets/lekkie_webp.py after changing a PNG)', () => {
    expect(files.length).toBeGreaterThan(300);
    const stale = files.filter((f) => (made as Record<string, string>)[f] !== createHash('sha1').update(readFileSync(ROOT + f)).digest('hex').slice(0, 12) || !existsSync(ROOT + f.replace('.png', '.webp')));
    expect(stale).toEqual([]);
  });

  it('are what the game asks for', () => {
    expect(asset('cards/crests/dawn.png')).toMatch(/cards\/crests\/dawn\.webp$/);
    expect(asset('ui/round_crystal.png')).toMatch(/round_crystal\.png$/);
  });
});
