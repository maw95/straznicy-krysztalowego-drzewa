// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { abilityTextFor, UNITS } from '../src/engine/data';
import { DetailsLayer } from '../src/ui/details';
import { KEYWORDS, keywordsIn } from '../src/ui/keywords';
import { StatText } from '../src/ui/markers';

afterEach(cleanup);

describe('keywords of the rules', () => {
  it('finds the first place of each word, in its Polish and English forms, and none inside another word', () => {
    expect(keywordsIn('Trafiony i jego sąsiedzi są zatruci; trucizna działa 2 aktywacje.').map((k) => k.keyword.id)).toEqual(['poison']);
    expect(keywordsIn('The unit hit is poisoned and stunned.').map((k) => k.keyword.id)).toEqual(['poison', 'stunned']);
    expect(keywordsIn('Opancerzony wóz jedzie.')).toEqual([]);
  });

  it('every keyword stands in some ability of the game, a treasure or a spell', () => {
    const texts = Object.keys(UNITS).map((id) => abilityTextFor(id, true)).join(' ');
    const missing = KEYWORDS.filter((k) => !k.forms.test(texts)).map((k) => k.id);
    // Burning comes from spells and the Fire Vial.
    expect(missing.filter((id) => id !== 'burning')).toEqual([]);
  });

  it('opens its explanation while the mouse is on it', () => {
    const { container } = render(<><StatText words text="Cios zatruwa cel (−1 Ż)." /><DetailsLayer /></>);
    const word = container.querySelector('[data-keyword]')!;
    expect(word.textContent).toBe('zatruwa');
    fireEvent.pointerEnter(word, { pointerType: 'mouse' });
    expect(container.querySelector('[data-hint-window]')?.textContent).toContain('Trucizna');
    fireEvent.pointerLeave(word, { pointerType: 'mouse' });
    expect(container.querySelector('[data-hint-window]')).toBeNull();
  });
});
