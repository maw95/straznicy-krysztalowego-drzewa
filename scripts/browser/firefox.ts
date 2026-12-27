// Opens the game in the system's Firefox, headless and with a throwaway profile (never the author's own window), through WebDriver BiDi.
// Playwright's Chromium cannot show what Firefox does differently, e.g. scrollbars. Import it in checks, as `openGame` from game.ts.

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PORT, startServer } from './game';

export interface FirefoxGame {
  /** Runs an expression in the page (awaited) and gives its value back as JSON. */
  evaluate: <T = unknown>(expression: string) => Promise<T>;
  /** Mouse steps in page pixels, e.g. `[['move', 10, 20], ['down'], ['move', 10, 90], ['up']]`. */
  mouse: (steps: (['move', number, number] | ['down'] | ['up'])[]) => Promise<void>;
  wheel: (x: number, y: number, deltaY: number) => Promise<void>;
  screenshot: (path: string) => Promise<void>;
  close: () => Promise<void>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function openFirefox(query = '', size = { width: 1600, height: 900 }): Promise<FirefoxGame> {
  const stopServer = await startServer();
  const profile = mkdtempSync(join(tmpdir(), 'skd-firefox-'));
  const port = 9300 + Math.floor(Math.random() * 500);
  const firefox = spawn('firefox', ['--headless', '--no-remote', '--profile', profile, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
  let socket: WebSocket | null = null;
  for (let i = 0; i < 60 && !socket; i++) {
    await wait(500);
    socket = await new Promise<WebSocket | null>((done) => {
      const s = new WebSocket(`ws://127.0.0.1:${port}/session`);
      s.onopen = () => done(s);
      s.onerror = () => done(null);
    });
  }
  if (!socket) throw new Error('Firefox did not start');
  const ws = socket;
  let last = 0;
  const waiting = new Map<number, { ok: (v: any) => void; bad: (e: Error) => void }>();
  ws.onmessage = (m) => {
    const data = JSON.parse(String(m.data));
    const call = waiting.get(data.id);
    if (!call) return;
    waiting.delete(data.id);
    if (data.type === 'error') call.bad(new Error(data.message));
    else call.ok(data.result);
  };
  const send = (method: string, params: object) => new Promise<any>((ok, bad) => {
    waiting.set(++last, { ok, bad });
    ws.send(JSON.stringify({ id: last, method, params }));
  });
  await send('session.new', { capabilities: {} });
  const context = (await send('browsingContext.getTree', {})).contexts[0].context as string;
  await send('browsingContext.setViewport', { context, viewport: size });
  const go = () => send('browsingContext.navigate', { context, url: `http://localhost:${PORT}/?${query}`, wait: 'complete' });
  const evaluate = async <T,>(expression: string): Promise<T> => {
    const r = await send('script.evaluate', { expression: `(async () => JSON.stringify(await (${expression})) ?? 'null')()`, target: { context }, awaitPromise: true });
    if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
    return JSON.parse(r.result.value) as T;
  };
  await go();
  await evaluate(`(() => {
    localStorage.setItem('skd-tutorial', JSON.stringify({ enabled: false, seen: [] }));
    for (const k of ['skd-intro', 'skd-welcome']) localStorage.setItem(k, 'seen');
    localStorage.setItem('skd-last-version', '999.0.0');
    localStorage.setItem('skd-play-offline', '1');
    localStorage.setItem('skd-lang', 'pl');
    sessionStorage.setItem('skd-title-done', 'done');
  })()`);
  await go();
  await wait(2500);
  return {
    evaluate,
    mouse: async (steps) => {
      const actions = steps.map((s) => (s[0] === 'move' ? { type: 'pointerMove', x: Math.round(s[1]), y: Math.round(s[2]), duration: 60 } : { type: s[0] === 'down' ? 'pointerDown' : 'pointerUp', button: 0 }));
      await send('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', actions }] });
    },
    wheel: async (x, y, deltaY) => {
      await send('input.performActions', { context, actions: [{ type: 'wheel', id: 'wheel', actions: [{ type: 'scroll', x: Math.round(x), y: Math.round(y), deltaX: 0, deltaY }] }] });
    },
    screenshot: async (path) => {
      writeFileSync(path, Buffer.from((await send('browsingContext.captureScreenshot', { context })).data, 'base64'));
    },
    close: async () => {
      await send('browser.close', {}).catch(() => undefined);
      ws.close();
      const gone = new Promise((r) => firefox.once('exit', r));
      await Promise.race([gone, wait(5000)]);
      firefox.kill();
      rmSync(profile, { recursive: true, force: true });
      await stopServer();
    },
  };
}
