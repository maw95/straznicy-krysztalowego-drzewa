import { describe, expect, it } from 'vitest';
import { scaleText, ITEMS, UNITS } from '../src/engine/data';

describe('scaleText', () => {
  it('multiplies Życie and Atak numbers only', () => {
    expect(scaleText('+2 A do ataku wykonanego po ruchu o co najmniej 4 pola.', 3)).toBe('+6 A do ataku wykonanego po ruchu o co najmniej 4 pola.');
    expect(scaleText('Raz na bitwę: przyjmuje cios i ignoruje 3 obrażenia.', 3)).toBe('Raz na bitwę: przyjmuje cios i ignoruje 9 obrażeń.');
    expect(scaleText('Raz na bitwę: trafiony wróg ma −2 S w swojej następnej aktywacji.', 3)).toContain('−2 S');
    expect(scaleText('ma o 1 większe maksimum Ż i od razu odzyskuje 1 Ż', 3, 5)).toBe('ma o 5 większe maksimum Ż i od razu odzyskuje 5 Ż');
    expect(scaleText('+4 maks. Ż jednej jednostce do końca bitwy.', 3)).toBe('+12 maks. Ż jednej jednostce do końca bitwy.');
    expect(scaleText('−1 otrzymanych obrażeń z każdego ataku do końca bitwy.', 3)).toBe('−3 otrzymanych obrażeń z każdego ataku do końca bitwy.');
    expect(scaleText('Każdy cios w Cyklopa zadaje o 1 mniej obrażeń.', 3)).toBe('Każdy cios w Cyklopa zadaje o 3 mniej obrażeń.');
    expect(scaleText('Po śmierci rozpryskuje się i rani o 1 wszystkie sąsiednie jednostki.', 3)).toContain('rani o 3 wszystkie');
    expect(scaleText('Kamienna Skóra: każdy cios zadaje o 2 mniej obrażeń.', 3)).toContain('o 6 mniej');
    expect(scaleText('Kto uderzy go z bliska, dostaje 1 obrażenie.', 3)).toContain('dostaje 3');
    expect(scaleText('Odkryj 3 wybrane zakryte pola.', 3)).toBe('Odkryj 3 wybrane zakryte pola.');
    expect(scaleText('Po ataku odskok do 3 pól.', 3)).toBe('Po ataku odskok do 3 pól.');
  });
  it('leaves the text alone at scale 1', () => {
    for (const t of [...Object.values(ITEMS).map((i) => i.text), ...Object.values(UNITS).map((u) => u.abilityText)]) expect(scaleText(t, 1)).toBe(t);
  });
  it('scales spell damage by the Atak scale and puts the noun in the right form', () => {
    expect(scaleText('Wybrany wróg dostaje 3 punktów obrażeń.', 3, 5)).toBe('Wybrany wróg dostaje 9 punktów obrażeń.');
    expect(scaleText('Wróg dostaje 1 punkt obrażeń, a obok po 1 punkcie obrażeń.', 3, 5)).toBe('Wróg dostaje 3 punkty obrażeń, a obok po 3 punkty obrażeń.');
    expect(scaleText('Wróg dostaje 1 punkt obrażeń.', 1, 1)).toBe('Wróg dostaje 1 punkt obrażeń.');
    expect(scaleText('ignoruje do 1 obrażeń', 3)).toBe('ignoruje do 3 obrażeń');
  });
});
