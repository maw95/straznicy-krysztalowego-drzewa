// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/ui/App';
import { getLang, setLang } from '../src/i18n/lang';
import { createGame } from '../src/engine/game';
import { DEFAULT_RULES } from '../src/engine/types';
import { journalBreakdown, journalStats, recordGame } from '../src/ui/journal';
import { difficultyRating, pointsFor } from '../src/engine/scoring';
import { levelSettings } from '../src/engine/types';
import { ALL_SPELL_IDS, schoolOf, SPELLS, type SpellId } from '../src/engine/magic';
import { ALL_ARTIFACTS, ALL_SETS } from '../src/engine/sites';
import { MINE_NAMES, OBJECT_NAMES } from '../src/engine/economy';
import { LEGENDS } from '../src/engine/kingdom';
import { UNITS } from '../src/engine/data';
import { button, byText, clearDialogs, click, newGame, pick, setupUiTests } from './helpers/ui';

/** A button of the wizard by its label. */
const wizardLevel = (c: ParentNode, label: string) => [...c.querySelectorAll('button')].find((b) => (b.querySelector('.opt-card-title')?.textContent === label || b.textContent?.trim() === label));

setupUiTests();

function startSolo(seed: number) {
  window.history.replaceState(null, '', `/?steps=0&seed=${seed}&players=1`);
  vi.useFakeTimers();
  return render(<StrictMode><App /></StrictMode>);
}

const endTurnButton = (c: HTMLElement) => byText(c, 'Zakończ turę');
/** Hex buttons showing a movement cost plate = hexes the hero can walk to. */
const reachableHexes = (c: HTMLElement) => [...c.querySelectorAll('button.hexbtn')].filter((b) => b.querySelector('[data-cost]'));

describe('solo coop through the UI', () => {
  it.each([1, 2, 3, 4, 5, 6])('the human can move in later rounds (seed %i)', async (seed) => {
    const { container } = startSolo(seed);
    const log: string[] = [];
    const seen = new Set<string>();
    for (let step = 0; step < 400; step++) {
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      await clearDialogs(container);
      if (container.textContent?.includes('Wygrywa')) break;
      const endBtn = endTurnButton(container);
      if (!endBtn || endBtn.disabled) continue;
      const round = container.querySelector('[data-round-count]')?.textContent?.split('/')[0] ?? '?';
      const reach = reachableHexes(container);
      if (!seen.has(round)) {
        // Fresh human turn: full movement points, so some hex must be reachable.
        seen.add(round);
        log.push(`round ${round}: reachable ${reach.length}`);
        expect(reach.length, log.join('\n')).toBeGreaterThan(0);
        if (seen.size >= 4) break;
        await act(async () => {
          fireEvent.click(reach[0]);
          vi.advanceTimersByTime(2000);
        });
        continue;
      }
      await act(async () => fireEvent.click(endBtn));
    }
    expect(log.length).toBeGreaterThan(1);
  });
});

describe('setup screen simplifications', () => {
  it('starts the full game by default and applies clicked simplifications', async () => {
    window.history.replaceState(null, '', '/');
    const { container } = render(<StrictMode><App /></StrictMode>);
    const btn = (t: string) => pick(container, t)!;
    // Single switches are tucked away under the "Własne ustawienia" level: their page comes right after the card.
    await newGame(container, 'Potyczka', 'Własne ustawienia');
    const tip = (t: string) => btn(t).parentElement!.getAttribute('title') ?? '';
    for (const t of ['Bez zdolności', 'Same Eliksiry Odrodzenia', 'Rezerwowy bohater po śmierci', 'Rzut kością']) expect(btn(t).getAttribute('aria-pressed')).toBe('false');
    for (const t of ['Osobna arena (3 na 3)', 'Na planszy głównej (pojedynek 1 na 1)', 'Bez zdolności', 'Same Eliksiry Odrodzenia', 'Rezerwowy bohater po śmierci', 'Rzut kością', 'Osady i złoto', 'Ruch 4', '60']) expect(tip(t).length).toBeGreaterThan(20);
    // The extra Horde hero belongs to the coop of the board edition: the digital game does not offer it.
    expect(btn('Dodatkowy bohater Hordy')).toBeUndefined();
    await click(container, 'Same Eliksiry Odrodzenia', 'Rzut kością');
    expect(btn('Same Eliksiry Odrodzenia').getAttribute('aria-pressed')).toBe('true');
    await click(container, 'Dalej →', 'Trójkąt');
    // Every option explains itself under the right button (the map sizes on the map page, the levels on the players page).
    for (const t of ['Bardzo mała', 'Gigantyczna']) expect(tip(t).length).toBeGreaterThan(40);
    // The digital sizes are XS…XXL (backlog 113): the board game's smallest map is not offered.
    expect(tip('Bardzo mała')).toContain('limit 12 rund');
    expect(tip('Gigantyczna')).toContain('24 rzędów');
    expect(btn('Najmniejsza')).toBeUndefined();
    expect(btn('Dodatkowy bohater Hordy')).toBeUndefined();
    // The goal page leads to the seats (the difficulty was on the map page).
    await click(container, 'Dalej →');
    await click(container, 'Kryształy do Drzewa', 'Rozpocznij grę');
    const game = (window as any).__game;
    expect(game.rules).toMatchObject({ abilities: true, treasures: false, useDice: true, heroReplacement: false });
    // The smallest digital map (XS) holds 2 Eliksiry Odrodzenia in the "only Eliksiry" option.
    expect(Object.values(game.items).map((i: any) => i.kind)).toEqual(['resurrection', 'resurrection']);
  });

  it('sets up the levels: one player plays against the Horde bot, Spacer plays duels without abilities, Sielanka is the full game', async () => {
    window.history.replaceState(null, '', '/');
    const { container } = render(<StrictMode><App /></StrictMode>);
    // One difficulty for all the bots, on the map page; Równy bój by default.
    const level = async (doc: HTMLElement, value: string) => {
      const box = doc.querySelector('[data-difficulty]') as HTMLElement;
      expect(box.getAttribute('data-difficulty')).toBe('normal');
      await act(async () => fireEvent.click(box.querySelector(`[data-level="${value}"]`)!));
    };
    await newGame(container, 'Potyczka', 'Przygoda');
    expect(['Sielanka', 'Równy bój', 'Wyzwanie', 'Udręka', 'Piekło'].filter((l) => !wizardLevel(container, l))).toEqual([]);
    expect(wizardLevel(container, 'Trudny')).toBeUndefined();
    await level(container, 'hard');
    await click(container, 'Dalej →');
    // The seats only show it: no choice at each bot.
    expect(container.querySelector('.difficulty-line')?.textContent).toContain('Wyzwanie');
    expect(container.querySelector('[data-level]')).toBeNull();
    await click(container, 'Rozpocznij grę');
    let game = (window as any).__game;
    expect(game.setup.mode).toBe('pvp');
    expect(game.setup.seatLevels).toBe(true);
    expect(game.setup.seats.map((x: any) => [x.faction, x.controller, x.botLevel])).toEqual([['dawn', 'human', undefined], ['horde', 'bot', 'hard']]);
    expect(game.rules.computerGold).toBeUndefined();
    cleanup();
    const vh = render(<StrictMode><App /></StrictMode>).container;
    await newGame(vh, 'Potyczka', 'Przygoda');
    await level(vh, 'hell');
    await click(vh, 'Dalej →');
    await click(vh, 'Rozpocznij grę');
    game = (window as any).__game;
    expect(game.rules.computerGold).toBeGreaterThan(1);
    expect(game.players[1].botLevel).toBe('hell');
    cleanup();
    const second = render(<StrictMode><App /></StrictMode>).container;
    await newGame(second, 'Potyczka', 'Przygoda');
    await level(second, 'kids');
    await click(second, 'Dalej →');
    await click(second, 'Rozpocznij grę');
    game = (window as any).__game;
    expect(game.setup.battleMode).toBe('arena');
    expect(game.setup.rules).toMatchObject({ abilities: true });
    expect(game.setup.rules.easy).toBeUndefined();
    expect(game.players[1].botLevel).toBe('kids');
    cleanup();
    const third = render(<StrictMode><App /></StrictMode>).container;
    await newGame(third, 'Potyczka', 'Spacer', 'Dalej →');
    expect(wizardLevel(third, 'Sielanka')).toBeUndefined();
    await click(third, 'Rozpocznij grę');
    game = (window as any).__game;
    expect(game.setup.battleMode).toBe('board');
    expect(game.setup.rules).toMatchObject({ abilities: false, useDice: false, extraEvilHero: false, heroReplacement: true, ritual: false });
  });
});

describe('bug reports', () => {
  it('stores a described report with the game and sends it to the dev server', async () => {
    const posted: any[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      posted.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ file: 'bug-reports/test.json' }), { status: 200 });
    }));
    const { container } = startSolo(3);
    await act(async () => vi.advanceTimersByTime(100));
    const btn = (t: string) => button(container, t)!;
    await act(async () => fireEvent.click(btn('Zgłoś błąd')));
    const area = container.ownerDocument.querySelector('textarea[aria-label="Opis błędu"]') as HTMLTextAreaElement;
    expect(area).toBeTruthy();
    expect(btn('Zapisz zgłoszenie').disabled).toBe(true);
    await act(async () => fireEvent.change(area, { target: { value: 'Smok nie może wejść na most' } }));
    await act(async () => fireEvent.click(btn('Zapisz zgłoszenie')));
    expect(container.ownerDocument.body.textContent).toContain('Zapisano w projekcie: bug-reports/test.json');
    expect(posted).toHaveLength(1);
    expect(posted[0].reports[0]).toMatchObject({ text: 'Smok nie może wejść na most', actionIndex: posted[0].actions.length, round: 1, screen: 'adventure' });
    const auto = JSON.parse(localStorage.getItem('skd-autosave')!);
    expect(auto.reports).toHaveLength(1);
    vi.unstubAllGlobals();
  });
});

describe('tester journal', () => {
  it('keeps games in the browser and exports them with feedback from "Dla testerów"', async () => {
    // A finished skirmish and one still running, as the game itself records them.
    const setup = (seed: number) => ({ mode: 'pvp' as const, mapSize: 'short' as const, battleMode: 'arena' as const, seed, seats: [{ name: 'Ala', faction: 'dawn' as const, controller: 'human' as const, heroId: 'goldDragon' }], rules: { ...DEFAULT_RULES } });
    const won = { ...createGame(setup(1)), phase: 'over' as const, winner: 'dawn' as const, endReason: 'test' };
    window.history.replaceState(null, '', '/');
    recordGame({ setup: setup(1), actions: [], reports: [{ createdAt: 'x', actionIndex: 0, round: 1, screen: 'adventure', text: 'błąd', recentLog: [], viewport: '', userAgent: '' }] }, won);
    recordGame({ setup: setup(2), actions: [] }, createGame(setup(2)));
    const blobs: Blob[] = [];
    const createUrl = vi.fn((b: Blob) => (blobs.push(b), 'blob:x'));
    Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const box = doc.querySelector('[aria-label="Twoje partie"]')!.textContent;
    // The unfinished game is not part of the record.
    expect(box).toContain('Rozegrane1');
    expect(box).toContain('1 wygr. · 0 przegr.');
    expect(box).toContain('Procent wygranych100%');
    expect(box).toContain('Punkty9');
    const btn = (t: string) => button(doc, t)!;
    await act(async () => fireEvent.click(btn('Dla testerów')));
    expect(doc.body.textContent).toContain('Zgłoszone błędy: 1');
    await act(async () => fireEvent.change(doc.querySelector('input[aria-label="Twoje imię"]')!, { target: { value: 'Ola' } }));
    await act(async () => fireEvent.change(doc.querySelector('textarea[aria-label="Twoje uwagi"]')!, { target: { value: 'Fajne smoki' } }));
    await act(async () => fireEvent.click(btn('Pobierz plik')));
    expect(blobs).toHaveLength(1);
    const text = await new Promise<string>((done) => {
      const reader = new FileReader();
      reader.onload = () => done(String(reader.result));
      reader.readAsText(blobs[0]);
    });
    const data = JSON.parse(text);
    expect(data).toMatchObject({ kind: 'skd-tester-export', name: 'Ola', feedback: 'Fajne smoki', stats: { played: 2, finished: 1, reports: 1 } });
    expect(data.games).toHaveLength(2);
    expect(data.games[0].result).toMatchObject({ winner: 'dawn' });
    // The draft stays for the next visit.
    expect(JSON.parse(localStorage.getItem('skd-feedback-draft')!)).toEqual({ name: 'Ola', feedback: 'Fajne smoki' });
  });
});

describe('win rate and points', () => {
  const seat = (faction: 'dawn' | 'horde', controller: 'human' | 'bot', heroId: string) => ({ name: heroId, faction, controller, heroId });
  const coop = (seed: number, mapSize: 'short' | 'long' | 'veryLong', level: 'zero' | 'kids' | 'normal' | 'hard') => ({ mode: 'coop' as const, mapSize, seed, seats: [seat('dawn', 'human', 'goldDragon')], ...levelSettings(level, 'coop') });
  const finish = (setup: ReturnType<typeof coop>, winner: 'dawn' | 'horde') => recordGame({ setup, actions: [] }, { ...createGame(setup), phase: 'over', winner, endReason: 'test' });

  it('scores a win by map length × measured difficulty, 30 at most', () => {
    expect(['zero', 'normal', 'hard'].map((l) => pointsFor(coop(1, 'veryLong', l as never), l as never, 'dawn'))).toEqual([13, 17, 30]);
    expect(pointsFor(coop(1, 'short', 'zero'), 'zero', 'dawn')).toBe(3);
    // Udręka: 1.5 times the hard level's points on every map, Piekło twice (capped at MAX_POINTS).
    for (const size of ['short', 'long', 'veryLong'] as const) {
      const hard = pointsFor(coop(1, size, 'hard'), 'hard', 'dawn');
      expect(pointsFor(coop(1, size, 'hard'), 'veryHard', 'dawn')).toBe(Math.min(40, Math.round(hard * 1.5)));
      expect(pointsFor(coop(1, size, 'hard'), 'hell', 'dawn')).toBe(Math.min(40, hard * 2));
    }
    // PvP: the Horde's difficulty is 11 minus Przymierze's.
    const pvp = { ...coop(1, 'short', 'normal'), mode: 'pvp' as const, seats: [seat('dawn', 'human', 'goldDragon'), seat('horde', 'bot', 'blackDragon')] };
    expect([difficultyRating(pvp, 'normal', 'dawn'), difficultyRating(pvp, 'normal', 'horde')]).toEqual([5, 6]);
    // Custom: the full game plus what each option changes on its own (no abilities +2, the die ±0).
    const custom = { ...coop(1, 'short', 'normal') };
    custom.rules = { ...custom.rules, abilities: false, useDice: true };
    expect(difficultyRating(custom, 'custom', 'dawn')).toBe(7);
  });

  it('counts only games the humans played against the machine', () => {
    window.history.replaceState(null, '', '/');
    finish(coop(1, 'short', 'normal'), 'dawn');
    finish(coop(2, 'short', 'normal'), 'horde');
    finish(coop(3, 'veryLong', 'hard'), 'dawn');
    // Humans on both sides: played, but nobody's win.
    const pvp = { mode: 'pvp' as const, mapSize: 'short' as const, battleMode: 'arena' as const, seed: 4, seats: [seat('dawn', 'human', 'goldDragon'), seat('horde', 'human', 'blackDragon')], rules: { ...DEFAULT_RULES } };
    recordGame({ setup: pvp, actions: [] }, { ...createGame(pvp), phase: 'over', winner: 'horde', endReason: 'test' });
    // A human Horde against a bot Przymierze.
    const vsBot = { ...pvp, seed: 5, seats: [seat('dawn', 'bot', 'goldDragon'), seat('horde', 'human', 'blackDragon')] };
    recordGame({ setup: vsBot, actions: [] }, { ...createGame(vsBot), phase: 'over', winner: 'horde', endReason: 'test' });
    const s = journalStats();
    // Coop short normal 9 + coop very long hard 30 + Horde short normal 10 (difficulty 6).
    expect(s).toMatchObject({ finished: 5, won: 3, lost: 1, winRate: 75, points: 9 + 30 + 10 });
    expect(journalBreakdown().map((r) => [r.mode, r.mapSize, r.level, r.played, r.won, r.lost, r.winRate])).toEqual([
      ['coop', 'short', 'normal', 2, 1, 1, 50],
      ['coop', 'veryLong', 'hard', 1, 1, 0, 100],
      ['pvp', 'short', 'normal', 2, 1, 0, 100],
    ]);
  });

  it('opens the detailed table from the menu', async () => {
    window.history.replaceState(null, '', '/');
    const pvp = (seed: number, level: 'zero' | 'normal') => ({ ...coop(seed, 'short', level), mode: 'pvp' as const });
    finish(pvp(1, 'normal') as never, 'dawn');
    finish(pvp(2, 'zero') as never, 'horde');
    // Neither a cooperation nor a campaign belongs to the record; a tournament counts by its runs.
    finish(coop(4, 'short', 'normal'), 'dawn');
    finish({ ...pvp(5, 'normal'), campaign: { id: 'dawn', scenario: 'x' } } as never, 'dawn');
    localStorage.setItem('skd-expedition-profile', JSON.stringify({ runs: 3, finished: 1, bestCleared: 8, daily: {} }));
    recordGame({ setup: coop(3, 'long', 'hard'), actions: [] }, createGame(coop(3, 'long', 'hard')));
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const more = [...doc.querySelectorAll('button')].find((b) => b.textContent === 'Dokładne dane')!;
    await act(async () => fireEvent.click(more));
    const rows = [...doc.querySelectorAll('table[aria-label="Dokładne dane"] tr')].map((tr) => [...tr.children].map((c) => c.textContent));
    expect(rows).toEqual([
      ['Tryb', 'Mapa', 'Poziom', 'Rozegrane', 'Wygrane', 'Przegrane', '% zwycięstw', 'Punkty'],
      ['Potyczka', 'Najmniejsza', 'Poziom I', '1', '0', '1', '0%', '0'],
      ['', 'Najmniejsza', 'Równy bój', '1', '1', '0', '100%', '9'],
      ['Turniej', 'najdalej: etap 8 z 8', '3', '1', '2', '33%', '0'],
      ['Razem', '5', '2', '3', '40%', '9'],
    ]);
  });
});

describe('setup options', () => {
  it('offers the initiative tie rule only in the custom level, and a custom tie makes the level custom', async () => {
    window.history.replaceState(null, '', '/');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const btn = (t: string) => pick(doc, t);
    await newGame(doc, 'Potyczka', 'Przygoda', 'Dalej →');
    expect(btn('Na zmianę')).toBeUndefined();
    expect(doc.body.textContent).not.toContain('Remis inicjatywy');
    cleanup();
    const second = render(<App />).container.ownerDocument;
    await newGame(second, 'Potyczka', 'Własne ustawienia');
    expect(pick(second, 'Remis: Obrońca pierwszy')!.getAttribute('aria-pressed')).toBe('true');
    await click(second, 'Remis: Na zmianę');
    expect(pick(second, 'Remis: Na zmianę')!.getAttribute('aria-pressed')).toBe('true');
    // The custom switches survive going on to the other pages and coming back.
    await click(second, 'Dalej →', '← Wstecz');
    expect(pick(second, 'Remis: Na zmianę')!.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('intro', () => {
  it('plays on the first launch only, slide by slide', async () => {
    localStorage.removeItem('skd-intro');
    window.history.replaceState(null, '', '/');
    const { container, unmount } = render(<App />);
    const doc = container.ownerDocument;
    const intro = () => doc.querySelector('[aria-label="Wprowadzenie"]');
    const title = () => intro()?.querySelector('h2')?.textContent;
    const next = () => [...intro()!.querySelectorAll('button')].find((b) => b.textContent === 'Dalej')!;
    expect(title()).toBe('Karczma Pod Sową');
    await act(async () => fireEvent.click(next()));
    expect(title()).toBe('Iskra');
    for (let i = 0; i < 20 && intro(); i++) await act(async () => fireEvent.click(next()));
    expect(intro()).toBeNull();
    unmount();
    render(<App />);
    expect(intro()).toBeNull();
    // The menu button plays it again.
    const again = [...doc.querySelectorAll('button')].find((b) => b.textContent === 'Wprowadzenie')!;
    await act(async () => fireEvent.click(again));
    expect(title()).toBe('Karczma Pod Sową');
  });
});

describe('details under the right mouse button', () => {
  const details = (doc: Document) => doc.querySelector('[aria-label="Szczegóły"]');

  it('shows a hex only while the button is held, even after a short click', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    const hex = container.querySelector('button.hexbtn span.hex-clip:last-child') as HTMLElement;

    await act(async () => fireEvent.pointerDown(hex, { button: 2, pointerType: 'mouse' }));
    expect(details(doc)?.textContent).toMatch(/Koszt ruchu|Nieodkryte pole|Nieprzechodnie/);
    await act(async () => {
      vi.advanceTimersByTime(500);
      fireEvent.pointerUp(window, { button: 2, pointerType: 'mouse' });
    });
    expect(details(doc)).toBeNull();

    await act(async () => fireEvent.pointerDown(hex, { button: 2, pointerType: 'mouse' }));
    await act(async () => fireEvent.pointerUp(window, { button: 2, pointerType: 'mouse' }));
    expect(details(doc)).toBeNull();
  });

  it('shows the unit card for a portrait, and keeps the browser menu away from it', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    const portrait = container.querySelector('.side-adv .hero-square') as HTMLElement;
    await act(async () => fireEvent.pointerDown(portrait, { button: 2, pointerType: 'mouse' }));
    expect(details(doc)?.textContent).toContain('Złoty Smok');
    expect(fireEvent.contextMenu(portrait)).toBe(false);
  });
});

describe('Enter in dialogs', () => {
  it('presses the dialog\'s confirm button, or closes it', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.keyDown(window, { key: 'r' }));
    expect(doc.querySelector('.overlay')).not.toBeNull();
    (doc.activeElement as HTMLElement | null)?.blur();
    await act(async () => {
      fireEvent.keyDown(window, { key: 'Enter' });
      vi.advanceTimersByTime(400);
    });
    expect(doc.querySelector('.overlay:not(.leaving)')).toBeNull();
  });
});

describe('start screen', () => {
  it('without an account asks to log in or play without one, and remembers "Graj bez konta"', async () => {
    localStorage.removeItem('skd-play-offline');
    window.history.replaceState(null, '', '/');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    expect(doc.body.textContent).toContain('Witaj, Strażniku!');
    expect(button(doc, 'Zaloguj')).toBeTruthy();
    expect(doc.body.textContent).toContain('Bez gry online i bez rankingu');

    await act(async () => fireEvent.click(button(doc, 'Graj bez konta')!));
    expect(pick(doc, 'Nowa gra')).toBeTruthy();
    expect(pick(doc, 'Wczytaj grę')).toBeTruthy();
    expect(button(doc, 'Dla testerów')).toBeTruthy();
    expect(localStorage.getItem('skd-play-offline')).toBe('1');
    await click(doc, 'Nowa gra');
    for (const m of ['Potyczka', 'Arena', 'Kampania', 'Turniej']) expect(pick(doc, m)).toBeTruthy();
    await click(doc, 'Potyczka');
    expect(pick(doc, 'Ten komputer')).toBeTruthy();
    expect(pick(doc, 'Przez internet')).toBeTruthy();
    await click(doc, 'Ten komputer');
    expect(doc.querySelector('[data-wizard-page="tier"]')).toBeTruthy();
    await click(doc, '← Wstecz', '← Wstecz', '← Wstecz');
    expect(pick(doc, 'Nowa gra')).toBeTruthy();
    expect(pick(doc, 'Wersja planszowa')).toBeTruthy();

    await click(doc, 'Nowa gra', 'Potyczka', 'Przez internet');
    expect(doc.body.textContent).toContain('Witaj, Strażniku!');
    expect(localStorage.getItem('skd-play-offline')).toBeNull();
  });
});

describe('what is new after a release', () => {
  const text = [
    '# Historia', '', '## W przygotowaniu', '', '- Jeszcze nie wydane.', '',
    '## 2.0.1 — 2026-10-24', '', '- Zgłoszenia idą do twórcy (`abc1234`).', '- Narzędzia: make zgloszenia (`def5678`).', '',
    '## 2.0.0 — 2026-10-23', '', '- Gra online (`aaa1111`, `bbb2222`).', '- Dokumentacja: opis serwera.', '',
    '## 1.4.0 — 2026-10-22', '', '- Arena.', '',
    '## 1.3.0 — 2026-10-21', '', '- Stare.',
  ].join('\n');

  it('lists the releases since the one the player last saw, without the developers\' entries', async () => {
    const { newsSince } = await import('../src/ui/ChangelogDialog');
    expect(newsSince(text, '1.3.0', '2.0.1')).toEqual([
      { version: '2.0.1', date: '2026-10-24', changes: ['Zgłoszenia idą do twórcy.'] },
      { version: '2.0.0', date: '2026-10-23', changes: ['Gra online.'] },
      { version: '1.4.0', date: '2026-10-22', changes: ['Arena.'] },
    ]);
    expect(newsSince(text, '2.0.0', '2.0.1').map((r) => r.version)).toEqual(['2.0.1']);
    expect(newsSince(text, null, '2.0.1').map((r) => r.version)).toEqual(['2.0.1']);
    expect(newsSince(text, '2.0.1', '2.0.1')).toEqual([]);
  });

  it('shows the window once to a returning player, and never to a new one', async () => {
    const { pendingNews } = await import('../src/ui/WhatsNew');
    localStorage.removeItem('skd-last-version');
    localStorage.removeItem('skd-intro');
    expect(await pendingNews()).toBeNull();

    // A returning player: saw the intro, last saw version 1.3.0.
    localStorage.setItem('skd-intro', 'seen');
    localStorage.setItem('skd-last-version', '1.3.0');
    window.history.replaceState(null, '', '/');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    await waitFor(() => expect(doc.body.textContent).toContain('Nowa wersja — co nowego'));
    const close = doc.querySelector<HTMLButtonElement>('[data-modal-x]')!;
    await act(async () => fireEvent.click(close));
    expect(localStorage.getItem('skd-last-version')).toBe(__APP_VERSION__);
    expect(await pendingNews()).toBeNull();
  });
});

describe('changelog', () => {
  it('reads versions, dates and changes from CHANGELOG.md, without commit hashes', async () => {
    const { parseChangelog } = await import('../src/ui/ChangelogDialog');
    const r = parseChangelog('# Historia\n\nWstęp.\n\n## W przygotowaniu\n\n- Nowe okienko (`abc1234`).\n\n## 1.1.0 — 2026-10-22\n\n- Balans: **szybkości** (`51f6d15`).\n- Interfejs.\n\n## 1.0.0 — 2026-10-21\n');
    expect(r).toEqual([
      { version: null, date: null, changes: ['Nowe okienko.'] },
      { version: '1.1.0', date: '2026-10-22', changes: ['Balans: szybkości.', 'Interfejs.'] },
    ]);
  });

  it('opens from the version number in the menu', async () => {
    window.history.replaceState(null, '', '/');
    const before = getLang();
    setLang('pl');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const version = [...doc.querySelectorAll('button')].find((b) => b.textContent?.startsWith('Wersja '))!;
    await act(async () => fireEvent.click(version));
    const v110 = await waitFor(() => doc.querySelector('[aria-label="Wersja 1.1.0"]') ?? Promise.reject(new Error('not yet')));
    expect(v110.textContent).toContain('22 października 2026');
    expect(v110.textContent).not.toMatch(/51f6d15/);
    expect(doc.querySelector('[aria-label="Wersja 1.0.0"]')).not.toBeNull();
    setLang(before);
  });
});

describe('full screen', () => {
  function mockFullscreen() {
    const root = document.documentElement as any;
    const calls: string[] = [];
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
    let element: Element | null = null;
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element });
    root.requestFullscreen = vi.fn(async () => {
      calls.push('enter');
      element = root;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    (document as any).exitFullscreen = vi.fn(async () => {
      calls.push('exit');
      element = null;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    return {
      calls,
      restore: () => {
        delete root.requestFullscreen;
        delete (document as any).exitFullscreen;
        delete (document as any).fullscreenEnabled;
        delete (document as any).fullscreenElement;
      },
    };
  }

  it('goes full screen on the first click, and the corner button toggles it', async () => {
    const fs = mockFullscreen();
    window.history.replaceState(null, '', '/');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.pointerUp(doc.body));
    await act(async () => fireEvent.pointerUp(doc.body));
    expect(fs.calls).toEqual(['enter']);
    const btn = () => doc.querySelector('.fullscreen-btn') as HTMLButtonElement;
    expect(btn().getAttribute('aria-label')).toBe('Zamknij pełny ekran');
    await act(async () => fireEvent.click(btn()));
    expect(fs.calls).toEqual(['enter', 'exit']);
    expect(btn().getAttribute('aria-label')).toBe('Pełny ekran');
    fs.restore();
  });

  it('stays in the window when the player switched it off, and the switch itself does not trigger it', async () => {
    const fs = mockFullscreen();
    window.history.replaceState(null, '', '/');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    await newGame(doc, 'Potyczka', 'Przygoda', 'Dalej →');
    const box = [...doc.querySelectorAll('label')].find((l) => l.textContent?.includes('Pełny ekran przy uruchomieniu'))!.querySelector('input')!;
    await act(async () => {
      fireEvent.pointerUp(box);
      fireEvent.click(box);
    });
    expect(fs.calls).toEqual([]);
    expect(localStorage.getItem('skd-fullscreen-auto')).toBe('off');
    cleanup();
    render(<App />);
    await act(async () => fireEvent.pointerUp(document.body));
    expect(fs.calls).toEqual([]);
    fs.restore();
  });
});

describe('title screen', () => {
  it('opens each visit, START goes full screen and on to the intro the first time', async () => {
    sessionStorage.removeItem('skd-title-done');
    localStorage.removeItem('skd-intro');
    const root = document.documentElement as any;
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
    root.requestFullscreen = vi.fn(async () => {});
    // START also starts the music; jsdom cannot play audio.
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    window.history.replaceState(null, '', '/');
    const { container, unmount } = render(<App />);
    const doc = container.ownerDocument;
    const title = () => doc.querySelector('.title-screen');
    expect(title()).not.toBeNull();
    // The intro waits behind the title.
    expect(doc.querySelector('[aria-label="Wprowadzenie"]')).toBeNull();
    await act(async () => fireEvent.click([...title()!.querySelectorAll('button')].find((b) => b.textContent === 'Start')!));
    expect(root.requestFullscreen).toHaveBeenCalled();
    expect(title()).toBeNull();
    expect(doc.querySelector('[aria-label="Wprowadzenie"]')).not.toBeNull();
    // A reload in the same tab skips it.
    unmount();
    render(<App />);
    expect(doc.querySelector('.title-screen')).toBeNull();
    delete root.requestFullscreen;
    delete (document as any).fullscreenEnabled;
  });
});

describe('event log', () => {
  it('closes cleanly when scrollIntoView returns a Promise (newer Chromium)', async () => {
    const scroll = vi.fn(() => Promise.resolve());
    (Element.prototype as any).scrollIntoView = scroll;
    const errors: unknown[] = [];
    const onError = (e: ErrorEvent) => errors.push(e.error);
    window.addEventListener('error', onError);
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = startSolo(1);
    await act(async () => fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent === 'Opcje')!));
    await act(async () => fireEvent.click(container.ownerDocument.querySelector('[data-open-log]')!));
    expect(scroll).toHaveBeenCalled();
    let thrown: unknown = null;
    try {
      await act(async () => fireEvent.keyDown(window, { key: 'Escape' }));
      await act(async () => vi.advanceTimersByTime(400));
    } catch (e) {
      thrown = e;
    }
    window.removeEventListener('error', onError);
    spy.mockRestore();
    delete (Element.prototype as any).scrollIntoView;
    expect(thrown).toBeNull();
    expect(errors).toEqual([]);
    expect(container.ownerDocument.body.textContent).not.toContain('Dziennik zdarzeń');
  });
});

describe('arena through the UI', () => {
  async function startArena(bothHuman: boolean) {
    window.history.replaceState(null, '', '/');
    vi.useFakeTimers();
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const btn = (t: string) => button(doc, t);
    await newGame(doc, 'Arena', 'Dalej →');
    if (bothHuman) {
      const who = doc.querySelectorAll('select[aria-label="Kto gra"]')[1] as HTMLSelectElement;
      await act(async () => fireEvent.change(who, { target: { value: 'human' } }));
    }
    await act(async () => fireEvent.click(btn('Rozpocznij grę')!));
    return { doc, btn };
  }
  const overlayWith = (doc: Document, text: string) => [...doc.querySelectorAll('.overlay')].find((o) => o.textContent?.includes(text));

  it('"Nowa gra" starts the digital edition, the "Wersja planszowa" link the board edition, in the arena and in the adventure; the edition is not remembered for the next game', async () => {
    for (const [mode, board] of [['Arena', false], ['Arena', true], ['Potyczka', false], ['Kooperacja', true]] as const) {
      window.history.replaceState(null, '', '/');
      vi.useFakeTimers();
      const { container, unmount } = render(<App />);
      const doc = container.ownerDocument;
      await click(doc, board ? 'Wersja planszowa' : 'Nowa gra', mode, 'Ten komputer');
      if (mode !== 'Arena') {
        if (!board) await click(doc, 'Przygoda');
        await click(doc, 'Dalej →');
      }
      // A digital Potyczka has no players page (the levels are at the bots).
      if (mode !== 'Potyczka' || board) await click(doc, 'Dalej →');
      await click(doc, 'Rozpocznij grę');
      const g = (window as any).__game;
      expect(g.rules.ruleset === 'digital').toBe(!board);
      if (mode === 'Arena') expect(g.battle.layout === 'wide').toBe(!board);
      unmount();
      vi.useRealTimers();
    }
  });

  it('the goal page appears only for the digital edition outside the arena and from level III; control points start a game with points and a progress line', async () => {
    localStorage.removeItem('skd-edition');
    window.history.replaceState(null, '', '/');
    vi.useFakeTimers();
    const { container, unmount } = render(<App />);
    const doc = container.ownerDocument;
    // Level 1 fixes the goal; level 2 opens the choice.
    await newGame(doc, 'Potyczka');
    expect([...doc.querySelectorAll('[data-wizard-page="tier"] .opt-card')].some((b) => b.getAttribute('aria-pressed') === 'true')).toBe(false);
    await click(doc, 'Przygoda');
    expect(pick(doc, 'Punkty kontrolne')).toBeUndefined();
    // The map page explains its shapes and sizes while the right button is held, and no longer.
    const hint = () => doc.querySelector('[data-hint-window]');
    expect(hint()).toBeNull();
    await act(async () => fireEvent.pointerDown(pick(doc, 'Bardzo mała')!, { button: 2, pointerType: 'mouse' }));
    expect(hint()!.textContent).toContain('limit 12 rund');
    await act(async () => fireEvent.pointerUp(window, { button: 2, pointerType: 'mouse' }));
    expect(hint()).toBeNull();
    await click(doc, '← Wstecz', 'Wyprawa', 'Dalej →');
    expect(pick(doc, 'Punkty kontrolne')).toBeTruthy();
    // Nothing is lit on the goal page before a choice (there is no "Dalej" there).
    expect(pick(doc, 'Kryształy do Drzewa')!.getAttribute('aria-pressed')).toBe('false');
    // The board edition has no levels and no goal choice; the arena has neither.
    await click(doc, '← Wstecz', '← Wstecz', '← Wstecz', '← Wstecz', '← Wstecz', 'Wersja planszowa', 'Kooperacja', 'Ten komputer');
    expect(pick(doc, 'Punkty kontrolne')).toBeUndefined();
    await click(doc, '← Wstecz', '← Wstecz', '← Wstecz', 'Nowa gra', 'Arena', 'Ten komputer');
    expect(pick(doc, 'Punkty kontrolne')).toBeUndefined();
    await click(doc, '← Wstecz', '← Wstecz', 'Potyczka', 'Ten komputer', 'Wyprawa', 'Trójkąt', 'Dalej →', 'Punkty kontrolne', 'Rozpocznij grę');
    const g = (window as any).__game;
    expect(g.rules.objective).toBe('control');
    expect(g.rules.heroGrowth).toBe(true);
    expect(g.control.points).toHaveLength(3);
    expect(doc.body.textContent).toContain('Punkty kontrolne');
    expect(doc.querySelectorAll('.control-flag').length).toBe(3);
    unmount();
    vi.useRealTimers();
  });

  /** Answers the support and draft dialogs; records whether each draft dialog opened covered. */
  async function playPrep(doc: Document, btn: (t: string) => HTMLButtonElement | undefined) {
    const covers: boolean[] = [];
    for (let i = 0; i < 80; i++) {
      await act(async () => vi.advanceTimersByTime(800));
      const g = (window as any).__game;
      if (!g.battle || g.battle.stage === 'deploy' || g.battle.stage === 'fight') break;
      const sel = overlayWith(doc, 'Wybierz dwóch pomocników');
      if (sel) {
        for (const c of [...sel.querySelectorAll('button')].filter((b) => b.textContent !== 'Do bitwy!').slice(0, 2)) await act(async () => fireEvent.click(c));
        await act(async () => fireEvent.click(btn('Do bitwy!')!));
        continue;
      }
      const cover = overlayWith(doc, 'Pokaż skarby');
      if (cover) {
        covers.push(true);
        await act(async () => fireEvent.click(btn('Pokaż skarby')!));
      }
      const draft = overlayWith(doc, 'Wybierz skarb');
      if (draft) {
        if (!cover) covers.push(false);
        await act(async () => fireEvent.click(draft.querySelector('button[aria-pressed]')!));
        await act(async () => fireEvent.click(btn('Biorę ten skarb')!));
      }
    }
    return covers;
  }

  it('against the computer: two supports, two drafted treasures each, then the battle', async () => {
    const { doc, btn } = await startArena(false);
    expect(doc.querySelector('.arena-prep')).not.toBeNull();
    const covers = await playPrep(doc, btn);
    const g = (window as any).__game;
    expect(g.setup.mode).toBe('arena');
    expect(g.factions.dawn.inventory).toHaveLength(2);
    expect(g.factions.horde.inventory).toHaveLength(2);
    expect(['deploy', 'fight']).toContain(g.battle.stage);
    // Only the human's two picks needed the dialog, and nothing was covered.
    expect(covers).toEqual([false, false]);
  });

  it('two players at one screen: the cards are covered whenever the other side picks', async () => {
    const { doc, btn } = await startArena(true);
    const covers = await playPrep(doc, btn);
    // A, B, B, A: covered for A, for B, not again for B's second pick, covered for A.
    expect(covers).toEqual([true, true, false, true]);
  });
});

describe('tutorial follows the objective', () => {
  it('the welcome tip of a survival game does not send the player to the Tree', async () => {
    localStorage.removeItem('skd-tutorial');
    window.history.replaceState(null, '', '/?steps=1&objective=survival&mode=coop');
    const { container, unmount } = render(<App />);
    const dialog = container.ownerDocument.querySelector('[role="dialog"][aria-label="Witaj w Krainie Kryształowego Drzewa"]');
    expect(dialog?.textContent).toContain('przetrwać');
    expect(dialog?.textContent).not.toContain('zanieść do Drzewa');
    unmount();
    window.history.replaceState(null, '', '/');
  });
});

describe('saved games under a name', () => {
  it('saves from the options, lists in "Wczytaj grę", loads and deletes; leaving offers save and leave', async () => {
    window.history.replaceState(null, '', '/?steps=3&seed=2');
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.keyDown(window, { key: 'o' }));
    const name = doc.querySelector('input[aria-label="Nazwa zapisu"]') as HTMLInputElement;
    await act(async () => fireEvent.change(name, { target: { value: 'Moja partia' } }));
    await act(async () => fireEvent.click(doc.querySelector('[data-save-game]')!));
    expect(doc.body.textContent).toContain('Zapisano: Moja partia');
    const { listNamedSaves } = await import('../src/ui/saves');
    expect(listNamedSaves().map((x) => x.name)).toEqual(['Moja partia']);
    // Leaving: a window with three buttons; "Wyjdź bez zapisu" goes back to the menu.
    await act(async () => fireEvent.click(doc.querySelector('[data-leave]')!));
    expect(doc.querySelector('[data-leave-save]')).not.toBeNull();
    await act(async () => fireEvent.click(doc.querySelector('[data-leave-nosave]')!));
    await click(doc, 'Wczytaj grę', 'Ten komputer');
    expect(doc.body.textContent).toContain('Moja partia');
    await act(async () => fireEvent.click(button(doc, 'Wczytaj')!));
    expect((window as any).__game).toBeTruthy();
  });

  it('keeps one save per name and at most twenty', async () => {
    const { saveNamed, listNamedSaves, deleteNamedSave, MAX_NAMED_SAVES } = await import('../src/ui/saves');
    const save = { setup: { mode: 'coop', mapSize: 'short', battleMode: 'arena', seed: 1, seats: [], rules: {} }, actions: [] } as any;
    saveNamed('A', save);
    saveNamed('a', save);
    expect(listNamedSaves()).toHaveLength(1);
    for (let i = 0; i < MAX_NAMED_SAVES + 3; i++) saveNamed(`Zapis ${i}`, save);
    expect(listNamedSaves()).toHaveLength(MAX_NAMED_SAVES);
    deleteNamedSave(listNamedSaves()[0].id);
    expect(listNamedSaves()).toHaveLength(MAX_NAMED_SAVES - 1);
  });
});

describe('rules and cards window', () => {
  it('has the neutral units, the artifacts and the map places', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.keyDown(window, { key: 'r' }));
    await click(doc, 'Jednostki');
    for (const name of ['Kruszyniec', 'Harpia', 'Bagienny Pełzacz', 'Kamienny Golem', 'Król Burzy', 'Kraken']) expect(doc.body.textContent).toContain(name);
    await click(doc, 'Artefakty');
    expect(doc.querySelectorAll('[data-rules-artifacts] .gear-medal').length).toBe(ALL_ARTIFACTS.length);
    // Every set with a medal for each of its pieces.
    for (const set of Object.values(ALL_SETS)) expect(doc.querySelectorAll(`[data-rules-set="${set.id}"] .gear-medal`).length, set.id).toBe(set.pieces.length);
    expect(doc.body.textContent).toContain('Egida Drzewa');
    await click(doc, 'Lokacje na mapie');
    for (const name of ['Kapliczka', 'Obóz najemników', 'Skrzynia', 'Punkt kontrolny']) expect(doc.body.textContent).toContain(name);
    const places = doc.querySelector('[data-rules-places]')!.textContent!;
    for (const name of [...Object.values(MINE_NAMES), ...Object.values(OBJECT_NAMES), 'Osada', 'Chatka', 'Odłamek Pierwotnej Iskry']) expect(places).toContain(name);
    for (const line of ['Kapliczkaod poziomu III', 'Osadaod poziomu IV', 'Chatkaod poziomu V', 'Nieprzejezdny teren', 'Nieodkryte pole', 'Artefaktod poziomu III', 'Znaczniki na polach', 'Herb frakcjiod poziomu IV', 'Odłamek Pierwotnej Iskryod poziomu VII']) expect(places).toContain(line);
    await click(doc, 'Artefakty');
    expect(doc.querySelector('[data-rules-sets]')!.textContent).toContain('Zestawy');
    await click(doc, 'Jednostki');
    for (const id of [LEGENDS.dawn, LEGENDS.horde]) expect(doc.body.textContent).toContain(UNITS[id].name);
    await click(doc, 'Podstawowe zasady');
    expect(doc.body.textContent).toContain('Kamienie milowe');
  });
});

describe('rules and cards window: spells', () => {
  it('lists every spell with its school and filters by circle and school', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.keyDown(window, { key: 'r' }));
    await click(doc, 'Czary');
    const shown = () => [...doc.querySelectorAll('[data-rules-spell]')].map((e) => e.getAttribute('data-rules-spell') as SpellId).sort();
    const pick = (key: string) => act(async () => fireEvent.click(doc.querySelector(`[data-filter="${key}"]`)!));
    const all = (test: (id: SpellId) => boolean) => ALL_SPELL_IDS.filter(test).sort();
    expect(shown()).toEqual(all(() => true));
    expect(doc.querySelectorAll('[data-spell-school]').length).toBe(ALL_SPELL_IDS.length);
    await pick('school-fire');
    expect(shown()).toEqual(all((id) => schoolOf(id) === 'fire'));
    await pick('circle-4');
    expect(shown()).toEqual(all((id) => schoolOf(id) === 'fire' && SPELLS[id].circle === 4));
    await pick('school-general');
    expect(shown()).toEqual([]);
    expect(doc.querySelector('[data-rules-empty]')).not.toBeNull();
    await pick('circle-all');
    expect(shown()).toEqual(all((id) => !schoolOf(id)));
  });
});

describe('Życie is a heart in every description', () => {
  it('leaves no bare "Ż" in the artifacts, sets, spells and unit cards of the rules window', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.keyDown(window, { key: 'r' }));
    for (const tab of ['Artefakty', 'Czary', 'Jednostki', 'Skarby']) {
      await click(doc, tab);
      expect(doc.querySelector('.rules-frame .scroll')!.textContent, tab).not.toMatch(/(?<!\p{L})Ż(?!\p{L})/u);
    }
  });
});

describe('rules and cards window: artifacts', () => {
  it('filters by slot and rarity', async () => {
    const { container } = startSolo(5);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.keyDown(window, { key: 'r' }));
    await click(doc, 'Artefakty');
    const shown = () => [...doc.querySelectorAll('[data-rules-artifact]')].map((e) => e.getAttribute('data-rules-artifact')!).sort();
    const pick = (key: string) => act(async () => fireEvent.click(doc.querySelector(`[data-filter="${key}"]`)!));
    const all = (test: (a: (typeof ALL_ARTIFACTS)[number]) => boolean) => ALL_ARTIFACTS.filter(test).map((a) => a.id).sort();
    expect(shown()).toEqual(all(() => true));
    await pick('slot-weapon');
    expect(shown()).toEqual(all((a) => a.slot === 'weapon'));
    expect(doc.querySelector('[data-rules-sets]')).toBeNull();
    await pick('rarity-3');
    expect(shown()).toEqual(all((a) => a.slot === 'weapon' && a.rarity === 3));
    // Every slot has artifacts of every rarity, so no pair of filters comes up empty.
    for (const slot of ['helmet', 'weapon', 'armor', 'shield', 'boots']) for (const r of [1, 2, 3]) expect(all((a) => a.slot === slot && a.rarity === r).length).toBeGreaterThan(0);
    await pick('slot-all');
    await pick('rarity-all');
    expect(doc.querySelector('[data-rules-sets]')).not.toBeNull();
  });
});

describe('level IV: the settlement window', () => {
  it('shows the gold, opens the settlement the hero stands in, builds and recruits there', async () => {
    window.history.replaceState(null, '', '/?steps=0&seed=3&size=long&kingdom=1&gold=30&players=1');
    vi.useFakeTimers();
    const { container } = render(<StrictMode><App /></StrictMode>);
    const doc = container.ownerDocument;
    const gold = () => Number(doc.querySelector('[data-gold-box] [data-gold]')!.textContent);
    expect(gold()).toBe(30);
    await act(async () => fireEvent.click(doc.querySelector('[data-enter-settlement]')!));
    expect(doc.querySelector('[data-settlement]')).not.toBeNull();
    // Buildings are built from the Rada Osady only: nothing unbuilt stands in the landscape.
    expect(doc.querySelector('[data-building="barracks"]')).toBeNull();
    await act(async () => fireEvent.click(doc.querySelector('[data-building="council"]')!));
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-node="barracks"]')!));
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-action] [data-build="barracks"]')!));
    expect(gold()).toBe(27);
    // The tree closes by itself and the new building rises in the landscape.
    expect(doc.querySelector('[data-settlement]')!.getAttribute('data-view')).toBe('town');
    expect(doc.querySelector('[data-building="barracks"]')!.className).toContain('rising');
    // The barracks open a page of their own: the tier-1 supports are already in the team, the first one to hire is tier 2 (3 gold).
    await act(async () => fireEvent.click(doc.querySelector('[data-building="barracks"]')!));
    expect(doc.querySelector('[data-settlement]')!.getAttribute('data-view')).toBe('barracks');
    await act(async () => fireEvent.click(doc.querySelector('[data-recruit]:not([disabled])')!));
    expect(gold()).toBe(24);
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-back]')!));
    await act(async () => fireEvent.click(doc.querySelector('[data-building="council"]')!));
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-node="market"]')!));
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-action] [data-build="market"]')!));
    // Any other building opens a modal; the market sells artifacts there.
    await act(async () => fireEvent.click(doc.querySelector('[data-building="market"]')!));
    expect(doc.querySelectorAll('[data-buy]').length).toBe(3);
    await act(async () => fireEvent.click(doc.querySelector('[data-buy]')!));
    expect(gold()).toBeLessThan(24);
  });

  it('opens the tree of buildings from the Rada Osady: the hospital waits for the barracks, then it can be bought', async () => {
    window.history.replaceState(null, '', '/?steps=0&seed=3&size=long&kingdom=1&gold=30&players=1');
    vi.useFakeTimers();
    const { container } = render(<StrictMode><App /></StrictMode>);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.click(doc.querySelector('[data-enter-settlement]')!));
    expect(doc.querySelector('[data-settlement]')!.getAttribute('data-view')).toBe('town');
    await act(async () => fireEvent.click(doc.querySelector('[data-building="council"]')!));
    expect(doc.querySelector('[data-settlement]')!.getAttribute('data-view')).toBe('tree');
    expect(doc.querySelectorAll('[data-tree-node]').length).toBe(5);
    // One line per family: the children of the council hang on one bar, the children of the barracks on another.
    expect(doc.querySelectorAll('[data-tree-line]').length).toBe(2);
    const node = (b: string) => doc.querySelector(`[data-tree-node="${b}"]`) as HTMLElement;
    expect(node('hospital').getAttribute('data-node-state')).toBe('blocked');
    await act(async () => fireEvent.click(node('hospital')));
    expect(doc.querySelector('[data-tree-detail="hospital"]')!.textContent).toContain('Najpierw: Koszary.');
    expect((doc.querySelector('[data-tree-action] [data-build="hospital"]') as HTMLButtonElement).disabled).toBe(true);
    await act(async () => fireEvent.click(node('barracks')));
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-action] [data-build="barracks"]')!));
    expect(doc.querySelector('[data-settlement]')!.getAttribute('data-view')).toBe('town');
    await act(async () => fireEvent.click(doc.querySelector('[data-building="council"]')!));
    expect(node('barracks').getAttribute('data-node-state')).not.toBe('open');
    expect(node('hospital').getAttribute('data-node-state')).not.toBe('blocked');
  });
});

describe('level VII: the dwellings in the tree of buildings', () => {
  it('hang under the barracks (built from the start) one tier after another; the choice of one unit shuts the other out', async () => {
    window.history.replaceState(null, '', '/?steps=0&seed=3&size=long&empire=1&gold=80&res=9&players=1');
    vi.useFakeTimers();
    const { container } = render(<StrictMode><App /></StrictMode>);
    const doc = container.ownerDocument;
    await act(async () => fireEvent.click(doc.querySelector('[data-enter-settlement]')!));
    // The barracks stand from the start.
    expect(doc.querySelector('[data-building="barracks"]')!.getAttribute('data-level')).toBe('1');
    await act(async () => fireEvent.click(doc.querySelector('[data-building="council"]')!));
    const state = (id: string) => doc.querySelector(`[data-tree-node="${id}"]`)!.getAttribute('data-node-state');
    // Both units of a tier stand side by side in the tree (tier 6: the one), each with its own state.
    expect(['hedgehog', 'silverFox', 'centaur', 'dawnOwl', 'boar', 'treeGuardian', 'dawnPhoenix'].map((u) => state(`dwelling-${u}`))).toEqual(['open', 'open', 'blocked', 'blocked', 'blocked', 'blocked', 'blocked']);
    expect(doc.querySelectorAll('[data-tree-or]').length).toBeGreaterThanOrEqual(2);
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-node="dwelling-centaur"]')!));
    // The detail is of the one dwelling clicked: its name, what it does, the unit's card and one button.
    expect(doc.querySelector('[data-tree-detail="dwelling-centaur"]')!.textContent).toContain('Stajnie Centaurów');
    expect(doc.querySelector('[data-tree-detail="dwelling-centaur"]')!.textContent).toContain('Umożliwia wykupienie Centaura jako pomocnika.');
    expect(doc.querySelector('[data-tree-detail="dwelling-centaur"]')!.textContent).toContain('Najpierw zbuduj siedlisko poziomu 2');
    expect((doc.querySelector('[data-tree-action] [data-dwelling]') as HTMLButtonElement).disabled).toBe(true);
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-node="dwelling-hedgehog"]')!));
    const options = [...doc.querySelectorAll('[data-tree-action] [data-dwelling]')] as HTMLButtonElement[];
    expect(options).toHaveLength(1);
    await act(async () => fireEvent.click(options[0]));
    // Back to the landscape, and after the building has risen the new dwelling offers its unit.
    expect(doc.querySelector('[data-settlement]')!.getAttribute('data-view')).toBe('town');
    await act(async () => vi.advanceTimersByTime(2500));
    expect(doc.querySelector('[data-service] [data-recruit="hedgehog"]')).not.toBeNull();
    await act(async () => fireEvent.click(doc.querySelector('[data-service] [data-enter]')!));
    await act(async () => fireEvent.click(doc.querySelector('[data-building="council"]')!));
    expect(state('dwelling-hedgehog')).toBe('built');
    expect(state('dwelling-silverFox')).toBe('excluded');
    expect(state('dwelling-centaur')).toBe('open');
    await act(async () => fireEvent.click(doc.querySelector('[data-tree-node="dwelling-silverFox"]')!));
    expect(doc.querySelector('[data-tree-detail="dwelling-silverFox"] [data-excluded]')!.textContent).toContain('wybrano alternatywne siedlisko tego poziomu');
    // The Ołtarz Iskry is in the tree from the start (amber: no shards yet), as the only way to buy it.
    expect(state('spark')).toBe('poor');
  });
});

describe('ready scenarios on the map page', () => {
  it('are offered beside the random map, listed for the level only, and carry their own goal', async () => {
    window.history.replaceState(null, '', '/');
    vi.useFakeTimers();
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const page = () => doc.querySelector('[data-wizard-page]')!.getAttribute('data-wizard-page');
    await newGame(doc, 'Potyczka', 'Wyprawa');
    expect(page()).toBe('map');
    expect(pick(doc, 'Losowa')).toBeTruthy();
    await click(doc, 'Gotowy scenariusz');
    const ids = () => [...doc.querySelectorAll('[data-scenario]')].map((e) => e.getAttribute('data-scenario'));
    expect(ids()).toContain('ciesnina');
    expect(ids()).not.toContain('blizniacze-doliny');
    await act(async () => fireEvent.click(doc.querySelector('[data-scenario="ciesnina"]')!));
    // The scenario brings its goal: the next page is the seats.
    await click(doc, 'Dalej →');
    expect(doc.querySelector('select[aria-label="Kto gra"]')).not.toBeNull();
  });
});

describe('the new-game wizard goes on by itself', () => {
  it('after a goal and after a shape', async () => {
    window.history.replaceState(null, '', '/');
    vi.useFakeTimers();
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    const page = () => doc.querySelector('[data-wizard-page]')!.getAttribute('data-wizard-page');
    await newGame(doc, 'Potyczka', 'Wyprawa');
    expect(page()).toBe('map');
    // The map page also asks for the size, so it keeps its button: the shape does not move it on.
    expect(doc.querySelector('[data-wizard-next]')).not.toBeNull();
    await click(doc, 'Trójkąt');
    expect(page()).toBe('map');
    // Back and Next are the same size.
    const nav = [...doc.querySelectorAll('.wizard-nav')];
    expect(nav).toHaveLength(2);
    await click(doc, 'Dalej →');
    expect(page()).toBe('objective');
    expect(doc.querySelector('[data-wizard-next]')).toBeNull();
    // A Potyczka has no players page: the goal page leads to the seats.
    await click(doc, 'Punkty kontrolne');
    expect(doc.querySelector('select[aria-label="Kto gra"]')).not.toBeNull();
  });
});

describe('the story campaign in the menu', () => {
  it('offers a campaign for every faction; a campaign lists its scenarios (only the first is open), shows the orders and starts the game', async () => {
    localStorage.removeItem('skd-campaign');
    localStorage.removeItem('skd-campaign-heroes');
    window.history.replaceState(null, '', '/');
    vi.useFakeTimers();
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    await click(doc, 'Nowa gra', 'Kampania');
    // Ten campaigns of the factions, then the five of the finale: locked until the ten are won.
    expect(doc.querySelectorAll('.campaign-pick')).toHaveLength(15);
    const finale = [...doc.querySelectorAll<HTMLButtonElement>('[data-finale] .campaign-pick')];
    expect(finale.map((b) => b.disabled)).toEqual([true, true, true, true, true]);
    await act(async () => fireEvent.click(doc.querySelector('button[data-campaign="korzenie-switu"]')!));
    expect(doc.querySelector('[data-campaign-about]')!.textContent).toContain('Prastary Niedźwiedź');
    const state = (id: string) => doc.querySelector(`[data-scenario="${id}"]`)!.getAttribute('data-state');
    expect(state('zwiedly-lisc')).toBe('open');
    expect(state('serce-korzenia')).toBe('locked');
    expect((doc.querySelector('[data-scenario="serce-korzenia"]') as HTMLButtonElement).disabled).toBe(true);
    await act(async () => fireEvent.click(doc.querySelector('[data-scenario="zwiedly-lisc"]')!));
    expect(doc.querySelector('[data-scenario-intro]')!.textContent).toContain('Prastary Niedźwiedź');
    expect(doc.querySelector('[data-campaign-hero="ancientBear"]')!.textContent).toContain('poziom 1');
    await act(async () => fireEvent.click(doc.querySelector('[data-campaign-level="hard"]')!));
    // Unsigned, the campaign does not start: the player writes a name first.
    expect((doc.querySelector('[data-scenario-start]') as HTMLButtonElement).disabled).toBe(true);
    await act(async () => fireEvent.change(doc.querySelector('[data-campaign-name]')!, { target: { value: '  Ala  ' } }));
    await act(async () => fireEvent.click(doc.querySelector('[data-scenario-start]')!));
    // The first scenario is told by the campaign's opening slide; the game starts after it.
    expect(doc.querySelector('[data-slides] h2')!.textContent).toBe('Korzenie Świtu');
    await act(async () => fireEvent.click(doc.querySelector('[data-slides] .intro-next')!));
    expect(doc.querySelector('[data-slides]')).toBeNull();
    const g = (window as any).__game;
    expect(g.setup.seats.find((s: { controller: string }) => s.controller === 'human').name).toBe('Ala');
    expect(g.setup.campaign).toEqual({ id: 'korzenie-switu', scenario: 'zwiedly-lisc' });
    expect(g.setup.customMapId).toBe('kampania-korzenie-switu-1');
    expect(g.setup.seats.find((s: { controller: string }) => s.controller === 'bot').botLevel).toBe('hard');
  });

  it('opens the next scenario when one is won, shows what the hero brings, and can start the campaign over', async () => {
    const { markDone, saveCarry } = await import('../src/ui/campaignProgress');
    localStorage.removeItem('skd-campaign');
    markDone('korzenie-switu', 'zwiedly-lisc');
    saveCarry('korzenie-switu', 'zwiedly-lisc', { ancientBear: { xp: 4, skills: ['might'], gear: { weapon: 'blade1' } } });
    window.history.replaceState(null, '', '/');
    vi.useFakeTimers();
    const { container } = render(<App />);
    const doc = container.ownerDocument;
    await click(doc, 'Nowa gra', 'Kampania');
    expect(doc.querySelector('button[data-campaign="korzenie-switu"]')!.textContent).toContain('13%');
    await act(async () => fireEvent.click(doc.querySelector('button[data-campaign="korzenie-switu"]')!));
    expect(doc.querySelector('[data-scenario="zwiedly-lisc"]')!.getAttribute('data-state')).toBe('done');
    expect(doc.querySelector('[data-scenario="serce-korzenia"]')!.getAttribute('data-state')).toBe('open');
    expect(doc.querySelector('[data-scenario="plonaca-puszcza"]')!.getAttribute('data-state')).toBe('locked');
    await act(async () => fireEvent.click(doc.querySelector('[data-scenario="serce-korzenia"]')!));
    const hero = doc.querySelector('[data-campaign-hero="ancientBear"]')!.textContent!;
    expect(hero).toContain('poziom 2');
    expect(hero).toContain('Stalowy Miecz');
    await act(async () => fireEvent.click(doc.querySelector('[data-campaign-reset]')!));
    expect(doc.querySelector('[data-scenario="serce-korzenia"]')!.getAttribute('data-state')).toBe('locked');
    expect(localStorage.getItem('skd-campaign')).not.toContain('zwiedly-lisc');
    expect(localStorage.getItem('skd-campaign-heroes')).not.toContain('ancientBear');
  });

  it('a won scenario asks for a decision before the next one, keeps it and passes its price on; the last one ends with a slide', async () => {
    const { CampaignOver } = await import('../src/ui/CampaignScreen');
    const { readChoices } = await import('../src/ui/campaignProgress');
    const { CAMPAIGNS, scenarioSetup } = await import('../src/engine/campaign');
    localStorage.clear();
    const campaign = CAMPAIGNS[0];
    const won = (i: number) => Object.assign(createGame(scenarioSetup(campaign, campaign.scenarios[i], 3)), { phase: 'over', winner: 'dawn' });
    const starts: any[] = [];
    const first = render(<CampaignOver state={won(2)} onStart={(s) => starts.push(s)} onMenu={() => undefined} />);
    const next = () => first.container.querySelector('[data-campaign-next]') as HTMLButtonElement;
    expect(next().disabled).toBe(true);
    await act(async () => fireEvent.click(first.container.querySelector('[data-choice-option="0"]')!));
    expect(first.container.querySelector('[data-choice-after]')!.textContent).toContain('Kiełek');
    expect(readChoices(campaign.id)).toEqual({ 'plonaca-puszcza': 0 });
    await act(async () => fireEvent.click(next()));
    expect(starts[0].campaign).toEqual({ id: campaign.id, scenario: 'proba-rogow', burden: 1 });
    cleanup();
    const last = render(<CampaignOver state={won(7)} onStart={() => undefined} onMenu={() => undefined} />);
    await act(async () => fireEvent.click(last.container.querySelector('[data-campaign-closing]')!));
    expect(document.querySelector('[data-slides]')!.textContent).toContain('Łza wróciła do pnia');
    await act(async () => fireEvent.keyDown(window, { key: 'Enter' }));
    expect(document.querySelector('[data-slides]')).toBeNull();
    cleanup();
  });

  it('the last battle of the story: a decision, the ending and the epilogue told by the choices', async () => {
    const { CampaignOver } = await import('../src/ui/CampaignScreen');
    const { saveChoice } = await import('../src/ui/campaignProgress');
    const { campaignById, scenarioSetup } = await import('../src/engine/campaign');
    localStorage.clear();
    saveChoice('wielkie-scalenie', 'ostatni-wolny-relikt', 1);
    const campaign = campaignById('ostatni-zjazd')!;
    const s = Object.assign(createGame(scenarioSetup(campaign, campaign.scenarios[7], 3)), { phase: 'over', winner: 'dawn' });
    const { container } = render(<CampaignOver state={s} onStart={() => undefined} onMenu={() => undefined} />);
    const closing = () => container.querySelector('[data-campaign-closing]') as HTMLButtonElement;
    expect(closing().disabled).toBe(true);
    await act(async () => fireEvent.click(container.querySelector('[data-choice-option="1"]')!));
    await act(async () => fireEvent.click(closing()));
    const told: string[] = [];
    while (document.querySelector('[data-slides]')) {
      told.push(document.querySelector('[data-slides] .intro-text')!.textContent!);
      await act(async () => fireEvent.keyDown(window, { key: 'Enter' }));
    }
    expect(told).toHaveLength(11);
    expect(told[8]).toContain('jedno krzesło jest puste');
    expect(told[9]).toContain('pilnuje więźniów');
    expect(told[10]).toContain('To było nasiono');
    cleanup();
  });

  it('a won scenario shows its points and counts the best one in the hall of fame kept in this browser', async () => {
    const { CampaignOver } = await import('../src/ui/CampaignScreen');
    const { recordScore, hallOf, readScores, sign } = await import('../src/ui/campaignProgress');
    const { CAMPAIGNS, scenarioSetup } = await import('../src/engine/campaign');
    const { scenarioScore } = await import('../src/engine/campaignScore');
    localStorage.clear();
    const campaign = CAMPAIGNS[0];
    const s = createGame(scenarioSetup(campaign, campaign.scenarios[0], 3, {}, 'normal', 'Ala'));
    s.phase = 'over';
    s.winner = 'dawn';
    s.round = 2;
    const score = scenarioScore(s)!;
    sign(campaign.id, 'Ala');
    recordScore(campaign.id, campaign.scenarios[0].id, score.total);
    recordScore(campaign.id, campaign.scenarios[0].id, 10);
    expect(readScores(campaign.id)[campaign.scenarios[0].id]).toBe(score.total);
    expect(hallOf(campaign.id).map((e) => [e.name, e.points])).toEqual([['Ala', score.total]]);
    const { container } = render(<CampaignOver state={s} onStart={() => undefined} onMenu={() => undefined} />);
    expect(container.querySelector('[data-campaign-score]')!.textContent).toContain(`${score.total} pkt`);
    cleanup();
  });
});

describe('the developer panel', () => {
  it('opens with ?dev=1, plays a scene on a copy of the game and closes again', async () => {
    window.history.replaceState(null, '', '/?steps=0&seed=3&size=long&realm=1&players=1&dev=1');
    vi.useFakeTimers();
    const { container } = render(<StrictMode><App /></StrictMode>);
    const doc = container.ownerDocument;
    expect(doc.querySelector('[data-dev-panel]')).not.toBeNull();
    const gold = () => Number(doc.querySelector('[data-gold-box] [data-gold]')?.textContent);
    await act(async () => fireEvent.click(doc.querySelector('[data-dev="resources"]')!));
    expect(gold()).toBe(99);
    await act(async () => fireEvent.click(doc.querySelector('[data-dev-scene="spellbook"]')!));
    expect(doc.querySelector('[data-dev-note]')!.textContent).toBe('Księga czarów w bitwie');
    expect(doc.querySelector('[data-dev-scene="shards"]')).not.toBeNull();
    await act(async () => fireEvent.click(doc.querySelectorAll('[data-dev-panel] button')[1]));
    expect(doc.querySelector('[data-dev-panel]')).toBeNull();
  });

  it('is not there without the flag', async () => {
    window.history.replaceState(null, '', '/?steps=0&seed=3&size=long&realm=1&players=1');
    const { container } = render(<StrictMode><App /></StrictMode>);
    expect(container.ownerDocument.querySelector('[data-dev-panel]')).toBeNull();
  });
});

describe('level IV: shopping from afar', () => {
  it('opens a settlement from the list when the hero stands elsewhere (first click selects, second opens)', async () => {
    window.history.replaceState(null, '', '/?steps=0&seed=3&size=long&kingdom=1&gold=30&players=1');
    vi.useFakeTimers();
    const { container } = render(<StrictMode><App /></StrictMode>);
    const doc = container.ownerDocument;
    const link = doc.querySelector('[data-settlement-link]') as HTMLElement;
    expect(link).not.toBeNull();
    await act(async () => fireEvent.click(link));
    await act(async () => fireEvent.click(link));
    expect(doc.querySelector('[data-settlement]')).not.toBeNull();
  });
});
