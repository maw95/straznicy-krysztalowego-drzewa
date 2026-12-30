// Opens the game in a headless browser for checks and screenshots: starts its own Vite server
// (port 5180, or SKD_BROWSER_PORT for a second checkout such as a worktree; never the developer's 5173), skips the intro, title, tutorial and "what's new",
// and plays offline unless a server URL is given. Used by zrzut.ts; import it in one-off checks.

import { chromium, type Browser, type Page } from 'playwright';
import { createServer, type ViteDevServer } from 'vite';

export const PORT = Number(process.env.SKD_BROWSER_PORT ?? 5180);

/** Window sizes: a desktop, a big 1440p screen, an upright phone and a phone held sideways. */
export const VIEWS = {
  desktop: { width: 1600, height: 900, mobile: false },
  wielki: { width: 2560, height: 1440, mobile: false },
  ultraszeroki: { width: 3440, height: 1440, mobile: false },
  telefon: { width: 390, height: 844, mobile: true },
  poziomo: { width: 844, height: 390, mobile: true },
  /** The smallest phones held sideways (iPhone SE class) and a big one (Pro Max class). */
  malypoziomo: { width: 667, height: 375, mobile: true },
  duzypoziomo: { width: 932, height: 430, mobile: true },
  /** The same phones with the browser's address bar still on the screen: the lowest windows the game meets. */
  niskipoziomo: { width: 740, height: 320, mobile: true },
  /** A small laptop with the browser's bars. */
  laptop: { width: 1366, height: 640, mobile: false },
} as const;
export type View = keyof typeof VIEWS;

export interface Game {
  page: Page;
  /** Page errors and console errors collected so far. */
  errors: string[];
  close: () => Promise<void>;
}

/** Starts the test server once, for scripts that open many games at the same time; gives back the function that stops it. */
export async function startServer(): Promise<() => Promise<void>> {
  if (await fetch(`http://localhost:${PORT}/`).then((r) => r.ok, () => false)) return async () => undefined;
  const vite = await createServer({ server: { port: PORT, strictPort: true, watch: { ignored: ['**/src/engine/tuningRolesData.ts', '**/.tmp/**'] } }, logLevel: 'error' });
  await vite.listen();
  return () => vite.close();
}

/**
 * The game at `query` (e.g. `steps=400&until=battle&mode=pvp&seed=3`, see the test hook in App.tsx).
 * `scale` below 1 makes screenshots smaller (fewer pixels to look at): 0.5 on the desktop, 1 on phones by default.
 */
export async function openGame(query = '', opts: { view?: View; scale?: number; serverUrl?: string; token?: string } = {}): Promise<Game> {
  const view = VIEWS[opts.view ?? 'desktop'];
  let vite: ViteDevServer | null = null;
  if (!(await fetch(`http://localhost:${PORT}/`).then((r) => r.ok, () => false))) {
    if (opts.serverUrl) process.env.VITE_SERVER_URL = opts.serverUrl;
    // The role tuner rewrites its data file after every table: a page under test must not reload because of it.
    vite = await createServer({ server: { port: PORT, strictPort: true, watch: { ignored: ['**/src/engine/tuningRolesData.ts', '**/.tmp/**'] } }, logLevel: 'error' });
    await vite.listen();
  }
  const browser: Browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({
    viewport: { width: view.width, height: view.height },
    deviceScaleFactor: opts.scale ?? (view.mobile ? 1 : 0.5),
    isMobile: view.mobile,
    hasTouch: view.mobile,
  });
  await context.addInitScript(
    ({ token }) => {
      if (!localStorage.getItem('__init')) {
        localStorage.setItem('__init', '1');
        localStorage.setItem('skd-tutorial', JSON.stringify({ enabled: false, seen: [] }));
        localStorage.setItem('skd-intro', 'seen');
        localStorage.setItem('skd-welcome', 'seen');
        localStorage.setItem('skd-last-version', '999.0.0');
        if (token) localStorage.setItem('skd-online-token', token);
        else localStorage.setItem('skd-play-offline', '1');
      }
      sessionStorage.setItem('skd-title-done', 'done');
    },
    { token: opts.token ?? null },
  );
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${PORT}/${query ? `?${query}` : ''}`);
  return {
    page,
    errors,
    close: async () => {
      await browser.close();
      await vite?.close();
    },
  };
}

/** Clicks through the dialogs a bot game stops at ("Dalej", "Do walki", hand-over to the next player). */
export async function clearDialogs(page: Page) {
  for (const b of await page.locator('.overlay button.prim').all()) {
    if (/Dalej|Do walki|Gotowe|Jestem/.test((await b.textContent()) ?? '')) await b.click().catch(() => undefined);
  }
}
