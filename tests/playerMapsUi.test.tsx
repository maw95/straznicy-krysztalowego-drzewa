// @vitest-environment jsdom
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { blankMap } from '../src/engine/playerMaps';
import { App } from '../src/ui/App';
import { listMaps, mapCode, saveMap } from '../src/ui/playerMapStore';
import { button, pick, setupUiTests } from './helpers/ui';

setupUiTests();

const press = (el: Element | null | undefined) => act(async () => { if (!el) throw new Error('no such button'); fireEvent.click(el); });
const wait = (ms = 450) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

async function openMaps() {
  const { container: c } = render(<App />);
  await press(c.querySelector('[data-new-game]'));
  await press(c.querySelector('[data-maps-open]'));
  return c;
}

describe('"Moje mapy"', () => {
  it('makes a map, keeps its texts and starts a game on it', async () => {
    const c = await openMaps();
    await press(c.querySelector('[data-map-new]'));
    await press(c.querySelector('[data-new-size="9x7"]'));
    expect(c.querySelector('[data-step="mapEditor"]')).toBeTruthy();
    expect(c.querySelector('[data-map-problems]')!.textContent).toBe('Mapa jest gotowa do gry.');
    await act(async () => { fireEvent.change(c.querySelector('[data-map-name]')!, { target: { value: 'Dolina' } }); });
    await act(async () => { fireEvent.change(c.querySelector('[data-map-story]')!, { target: { value: 'Był sobie las.' } }); });
    await act(async () => { fireEvent.change(c.querySelector('[data-map-tier]')!, { target: { value: 'economy' } }); });
    await act(async () => { fireEvent.change(c.querySelector('[data-map-goal]')!, { target: { value: 'conquest' } }); });
    // A level without the goal falls back to the crystals; undo brings the plan back and leaves the texts.
    await act(async () => { fireEvent.change(c.querySelector('[data-map-tier]')!, { target: { value: 'kingdom' } }); });
    expect((c.querySelector('[data-map-goal]') as HTMLSelectElement).value).toBe('crystals');
    await press(c.querySelector('[data-undo]'));
    expect((c.querySelector('[data-map-goal]') as HTMLSelectElement).value).toBe('conquest');
    expect((c.querySelector('[data-map-name]') as HTMLInputElement).value).toBe('Dolina');
    await press(c.querySelector('[data-resize="width+"]'));
    // Leaving at once still keeps the last change.
    await press(c.querySelector('[data-editor-back]'));
    expect(listMaps().map((s) => [s.map.name, s.map.rows[0].length, s.map.play.objective])).toEqual([['Dolina', 11, 'conquest']]);
    await press(c.querySelector('[data-map-play]'));
    expect(c.querySelector('[data-step="table"]')).toBeTruthy();
    await press(button(c, 'Rozpocznij grę'));
    await waitFor(() => expect(document.body.textContent).toContain('ył sobie las.'), { timeout: 4000 });
  });

  it('takes a map from a code, says what is wrong with a bad one, copies and deletes', async () => {
    const c = await openMaps();
    await press(c.querySelector('[data-map-import]'));
    const box = () => document.querySelector('[data-import-code]')!;
    await act(async () => { fireEvent.change(box(), { target: { value: 'GM1-zepsuty' } }); });
    await press(document.querySelector('[data-import-go]'));
    await wait(50);
    expect(document.querySelector('.overlay [role="alert"]')!.textContent).toMatch(/uszkodzony/);
    const code = await mapCode({ ...blankMap(9, 7), name: 'Od kolegi' });
    await act(async () => { fireEvent.change(box(), { target: { value: code } }); });
    await press(document.querySelector('[data-import-go]'));
    await wait();
    expect(listMaps().map((s) => s.map.name)).toEqual(['Od kolegi']);
    await press(c.querySelector('[data-map-copy]'));
    expect(listMaps()).toHaveLength(2);
    await press(c.querySelector('[data-map-delete]'));
    expect(listMaps()).toHaveLength(2);
    await press([...document.querySelectorAll('.overlay button.prim')].find((b) => b.textContent?.includes('Usuń')));
    expect(listMaps()).toHaveLength(1);
  });

  it('a broken map cannot be played, and the wizard offers the good ones', async () => {
    const bad = blankMap(9, 7);
    saveMap({ ...bad, name: 'Bez drzewa', rows: bad.rows.map((r) => r.replace('T', '.')) });
    saveMap({ ...blankMap(11, 7), name: 'Dobra' });
    const c = await openMaps();
    expect([...c.querySelectorAll('[data-map-play]')].filter((b) => (b as HTMLButtonElement).disabled)).toHaveLength(1);
    await press(c.querySelector('[data-maps-back]'));
    await press(c.querySelector('[data-mode="pvp"]'));
    await press(pick(c, 'Ten komputer'));
    await press(pick(c, 'Osada'));
    await press(pick(c, 'Moja mapa'));
    const next = () => c.querySelector('[data-wizard-next]') as HTMLButtonElement;
    const row = (name: string) => [...c.querySelectorAll('tr[data-my-map]')].find((r) => r.textContent?.includes(name));
    await press(row('Bez drzewa'));
    expect(next().disabled).toBe(true);
    await press(row('Dobra'));
    expect(next().disabled).toBe(false);
    await press(next());
    await press(pick(c, 'Punkty kontrolne'));
    expect(c.querySelector('[data-step="table"]')).toBeTruthy();
    await press(button(c, 'Rozpocznij grę'));
    await wait();
    expect(c.querySelector('.setup-screen')).toBeNull();
  });

  it('syncs with the account: the newer copy stays on both sides, a deleted map goes from the account too', async () => {
    const at = (name: string, when: number) => ({ at: when, map: { ...blankMap(9, 7), name } });
    localStorage.setItem('skd-player-maps', JSON.stringify([{ key: 'a', ...at('A nowa', 200) }, { key: 'b', ...at('B stara', 100) }, { key: 'c', ...at('C tylko tu', 50) }]));
    const account = new Map<string, { at: number; map: unknown }>([['a', at('A stara', 100)], ['b', at('B nowa', 300)], ['d', at('D z konta', 10)]]);
    localStorage.setItem('skd-online-token', 't');
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const key = String(url).match(/\/maps\/(\w+)$/)?.[1];
      if (key && init.method === 'PUT') account.set(key, JSON.parse(String(init.body)));
      else if (key && init.method === 'DELETE') account.delete(key);
      else if (String(url).endsWith('/maps')) return new Response(JSON.stringify({ maps: [...account].map(([k, m]) => ({ key: k, ...m })) }));
      else return new Response('{}', { status: 404 });
      return new Response(null, { status: 204 });
    });
    try {
      const c = await openMaps();
      await press(c.querySelector('[data-map-sync]'));
      await waitFor(() => expect(c.querySelector('[data-sync-note]')!.textContent).toBe('Wysłane na konto: 2. Pobrane z konta: 2.'));
      const names = (list: Array<{ map: unknown }>) => list.map((m) => (m.map as { name: string }).name).sort();
      expect(names(listMaps())).toEqual(['A nowa', 'B nowa', 'C tylko tu', 'D z konta']);
      expect(names([...account.values()])).toEqual(['A nowa', 'B nowa', 'C tylko tu', 'D z konta']);
      await press([...c.querySelectorAll('[data-my-map]')].find((r) => r.textContent?.includes('B nowa'))!.querySelector('[data-map-delete]'));
      await press([...document.querySelectorAll('.overlay button.prim')].find((b) => b.textContent?.includes('Usuń')));
      await waitFor(() => expect(account.has('b')).toBe(false));
      expect(listMaps()).toHaveLength(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
