import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNITS } from '../src/engine/data';
import '../src/engine/game';
import { ALL_SPELL_IDS, SPELLS, spellFx } from '../src/engine/magic';
import { spellSound } from '../src/ui/magicSound';
import { shotPictures } from '../src/ui/projectiles';

describe('pictures of magic and shots', () => {
  it('every battle spell has its sheet and its sound', () => {
    for (const id of ALL_SPELL_IDS) {
      if (SPELLS[id].where !== 'battle') continue;
      expect(existsSync(`public/assets/efekty/${spellFx(id)}.webp`), id).toBe(true);
      expect(spellSound(spellFx(id)), id).not.toBeNull();
    }
  });
  it('every shooter has the sheets of its shot', () => {
    for (const file of shotPictures(Object.values(UNITS).filter((u) => u.attackType === 'ranged').map((u) => u.id))) expect(existsSync(`public/assets/efekty/${file}.webp`), file).toBe(true);
  });
});
