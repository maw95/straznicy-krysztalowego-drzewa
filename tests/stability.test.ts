// @vitest-environment jsdom
// What keeps a game alive when something goes wrong: a full storage, a bot's fault, a dead connection.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chooseAction } from '../src/engine/ai';
import { machineMove } from '../src/engine/ai/safe';
import { applyAction, createGame, currentActor } from '../src/engine/game';
import { DEFAULT_RULES, type SetupOptions } from '../src/engine/types';
import { OnlineSession } from '../src/online/api';
import { listNamedSaves, PREVIOUS_GAME, readAutosave, saveNamed, writeAutosave } from '../src/ui/saves';
import { JOURNAL_KEY, store, trimJournal } from '../src/ui/storage';

const setup = (seed: number): SetupOptions => ({ mode: 'coop', mapSize: 'short', battleMode: 'arena', seed, seats: [{ name: 'Ala', faction: 'dawn', controller: 'bot', heroId: 'goldDragon' }], rules: { ...DEFAULT_RULES } });
const moves = (n: number) => Array.from({ length: n }, () => ({ type: 'endTurn' as const }));

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('storage', () => {
  it('the journal drops the oldest move lists and keeps the newest game', () => {
    const j = trimJournal({ games: [1, 2, 3].map((id) => ({ id, save: { actions: moves(50) } })) }, 2500);
    expect(j.games.map((g) => g.save.actions.length)).toEqual([0, 50, 50]);
    expect(trimJournal(j, 0).games.map((g) => g.save.actions.length)).toEqual([0, 0, 50]);
  });

  it('a full storage makes room for the save out of the journal', () => {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify({ testerId: 'x', games: [{ save: { actions: moves(500) } }, { save: { actions: moves(5) } }] }));
    const real = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      const others = Object.keys(localStorage).filter((x) => x !== k).reduce((n, x) => n + localStorage.getItem(x)!.length, 0);
      if (others + v.length > 6000) throw new DOMException('full', 'QuotaExceededError');
      real.call(this, k, v);
    });
    expect(store('save', 'x'.repeat(4000))).toBe(true);
    expect(localStorage.getItem('save')).toHaveLength(4000);
    expect(store('more', 'x'.repeat(9000))).toBe(false);
    expect(saveNamed('too big', { setup: setup(1), actions: moves(900) })).toBeNull();
  });

  it('another game taking the autosave over keeps the unfinished one', () => {
    writeAutosave({ setup: setup(101), actions: moves(30) });
    writeAutosave({ setup: setup(102), actions: [] });
    expect(readAutosave()?.setup.seed).toBe(102);
    expect(listNamedSaves().map((n) => [n.name, n.save.setup.seed])).toEqual([[PREVIOUS_GAME, 101]]);
    // A game barely begun is not kept, nor one that ended (its autosave was cleared).
    writeAutosave({ setup: setup(103), actions: moves(30) });
    writeAutosave(null);
    writeAutosave({ setup: setup(104), actions: [] });
    expect(listNamedSaves()).toHaveLength(1);
  });
});

describe('the computer\'s move', () => {
  it('is the bot\'s own choice in a sound game', () => {
    let g = createGame(setup(5));
    for (let i = 0; i < 150 && g.phase !== 'over'; i++) {
      const m = machineMove(g)!;
      expect(m.fault).toBeUndefined();
      expect(m.action).toEqual(chooseAction(g));
      g = m.next;
    }
  });

  it('passes the turn when the bot throws, has no move, or chooses an illegal one', () => {
    let g = createGame(setup(5));
    for (let i = 0; i < 400 && g.phase !== 'battle'; i++) g = applyAction(g, chooseAction(g)!);
    for (const state of [createGame(setup(5)), g]) {
      if (currentActor(state).kind === 'none') continue;
      for (const bad of [() => { throw new Error('bug'); }, () => null, () => ({ type: 'moveHero', to: 'nowhere' }) as never]) {
        const m = machineMove(state, bad);
        expect(m?.fault ?? 'nothing helps').toBeTruthy();
      }
    }
    expect(machineMove(createGame(setup(5)), () => null)?.action).toEqual({ type: 'endTurn' });
  });
});

class FakeSocket {
  static OPEN = 1;
  static all: FakeSocket[] = [];
  readyState = 1;
  sent: string[] = [];
  onopen?: () => void;
  onmessage?: (e: { data: string }) => void;
  onclose?: (e: { code: number }) => void;
  constructor() { FakeSocket.all.push(this); }
  send(m: string) { this.sent.push(m); }
  close() { this.readyState = 3; }
  get(m: object) { this.onmessage!({ data: JSON.stringify(m) }); }
}

describe('the online connection', () => {
  const user = { id: 1, nick: 'Ala' } as never;
  const open = () => {
    FakeSocket.all = [];
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', FakeSocket);
    const s = new OnlineSession(user);
    FakeSocket.all[0].onopen!();
    return s;
  };

  it('a silent connection is dropped and opened again', () => {
    const s = open();
    const [first] = FakeSocket.all;
    first.get({ type: 'room', room: { status: 'playing' } });
    vi.advanceTimersByTime(25_000);
    expect(first.sent).toEqual(['{"type":"ping"}']);
    first.get({ type: 'pong' });
    vi.advanceTimersByTime(20_000);
    expect(s.state.connected).toBe(true);
    vi.advanceTimersByTime(5_000 + 10_000);
    expect(s.state).toMatchObject({ connected: false, reconnecting: true });
    vi.advanceTimersByTime(600);
    expect(FakeSocket.all).toHaveLength(2);
    s.close();
  });

  it('a room closed meanwhile does not stay on the screen, and one still open does', () => {
    const s = open();
    const [socket] = FakeSocket.all;
    socket.get({ type: 'room', room: { status: 'lobby' } });
    socket.get({ type: 'players', players: [] });
    expect(s.state.room).not.toBeNull();
    socket.get({ type: 'hello', user, version: '1' });
    socket.get({ type: 'room', room: { status: 'lobby' } });
    socket.get({ type: 'players', players: [] });
    expect(s.state.room).not.toBeNull();
    socket.get({ type: 'hello', user, version: '1' });
    socket.get({ type: 'players', players: [] });
    expect(s.state.room).toBeNull();
    s.close();
  });

  it('a game taken over by another tab can be taken back', () => {
    const s = open();
    FakeSocket.all[0].onclose!({ code: 4000 });
    expect(s.state).toMatchObject({ replaced: true, reconnecting: false });
    s.reconnect();
    expect(s.state.replaced).toBe(false);
    expect(FakeSocket.all).toHaveLength(2);
    s.close();
  });
});

describe('the service worker after a new release', () => {
  // The worker's own code, run on a small stand-in for the browser's caches.
  const run = async (before: object | null, now: object | null) => {
    const { readFileSync } = await import('node:fs');
    const root = 'https://gra.test/';
    const stores = new Map<string, Map<string, unknown>>();
    const open = async (name: string) => {
      const m = stores.get(name) ?? stores.set(name, new Map()).get(name)!;
      return {
        match: async (k: string) => m.get(k),
        put: async (k: string, v: unknown) => void m.set(k, v),
        keys: async () => [...m.keys()].map((url) => ({ url })),
        delete: async (r: { url: string }) => m.delete(r.url),
      };
    };
    const json = (v: object) => ({ ok: true, json: async () => v, clone: () => json(v) });
    const assets = await open('skd-assets');
    for (const f of ['assets/a.webp', 'assets/b.webp', 'assets/gone.webp']) await assets.put(root + f, 'file');
    if (before) await assets.put(`${root}asset-hashes.json`, json(before));
    await open('skd-1.0.0');
    const on: Record<string, (e: object) => void> = {};
    const self = { location: { href: `${root}sw.js?v=2.0.0`, origin: root }, addEventListener: (t: string, f: (e: object) => void) => (on[t] = f), skipWaiting() {}, clients: { claim: async () => undefined } };
    const caches = { open, keys: async () => [...stores.keys()], delete: async (n: string) => stores.delete(n) };
    new Function('self', 'caches', 'fetch', readFileSync('public/sw.js', 'utf8'))(self, caches, async () => (now ? json(now) : { ok: false, status: 404 }));
    let done: Promise<unknown> = Promise.resolve();
    on.activate({ waitUntil: (p: Promise<unknown>) => (done = p) });
    await done;
    expect(stores.has('skd-1.0.0')).toBe(false);
    return [...(stores.get('skd-assets')?.keys() ?? [])].map((k) => k.slice(root.length)).filter((k) => k !== 'asset-hashes.json');
  };

  it('keeps the unchanged files and forgets the changed and the removed ones', async () => {
    expect(await run({ 'assets/a.webp': '1', 'assets/b.webp': '1', 'assets/gone.webp': '1' }, { 'assets/a.webp': '1', 'assets/b.webp': '2' })).toEqual(['assets/a.webp']);
  });

  it('forgets everything when it cannot tell what changed', async () => {
    expect(await run(null, { 'assets/a.webp': '1' })).toEqual([]);
    expect(await run({ 'assets/a.webp': '1' }, null)).toEqual([]);
  });
});
