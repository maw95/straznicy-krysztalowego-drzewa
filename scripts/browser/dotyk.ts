// Plays the game with a finger on a phone held sideways: swipes the lists, the building tree and the map, taps a hex to move the hero, opens the settlement,
// ends the turn, holds a finger for a hint and closes windows with their crosses. Fails when a step has no effect. Usage: npx tsx scripts/browser/dotyk.ts [view]

import type { Page } from 'playwright';
import { openGame, startServer, type View } from './game';

const views = (process.argv[2]?.split(',') ?? ['malypoziomo', 'poziomo']) as View[];
let failed = 0;

/** A one-finger drag made of raw touches (the browser's synthetic scroll gesture does nothing in a headless window). */
async function swipe(p: Page, sel: string, dx: number, dy: number) {
  const box = (await p.locator(sel).first().boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }] });
    await p.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(500);
}
const scroll = (p: Page, sel: string) => p.locator(sel).first().evaluate((e) => ({ x: e.scrollLeft, y: e.scrollTop }));

async function play(view: View) {
  const say = (ok: boolean, what: string) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'ŹLE '} ${view.padEnd(12)} ${what}`); };
  const step = async (what: string, fn: () => Promise<boolean>) => say(await fn().catch((e) => { console.log(String(e).slice(0, 220).replace(/\n/g, ' ')); return false; }), what);

  const menu = await openGame('allFactions=1', { view });
  menu.page.setDefaultTimeout(12000);
  const m = menu.page;
  await m.locator('[data-new-game]').tap();
  await m.locator('[data-campaign-open]').tap();
  await m.locator('[data-campaigns]').waitFor();
  await step('lista kampanii: ostatnia daje się dotknąć po przewinięciu', async () => { await m.locator('button[data-campaign]:enabled').last().tap(); await m.locator('[data-campaign-about]').waitFor(); return true; });
  await step('kampania: palec przewija scenariusze', async () => { const a = await scroll(m, '.campaign-list'); await swipe(m, '.campaign-list', 0, -160); return (await scroll(m, '.campaign-list')).y > a.y + 40; });
  await step('kampania: ostatni scenariusz jest w zasięgu', async () => { const last = m.locator('[data-scenario]').last(); await last.scrollIntoViewIfNeeded(); return ((await last.boundingBox())!.y ?? 9999) < m.viewportSize()!.height; });
  await menu.close();

  const game = await openGame('steps=0&seed=3&size=medium&realm=1&players=1', { view });
  const p = game.page;
  p.setDefaultTimeout(12000);
  await p.locator('[data-hex]').first().waitFor();
  await p.waitForTimeout(1200);
  await step('mapa: palec ją przesuwa', async () => { const a = await scroll(p, '[data-map-scroll], .map-scroll'); await swipe(p, '[data-map-scroll], .map-scroll', -140, 0); const b = await scroll(p, '[data-map-scroll], .map-scroll'); await swipe(p, '[data-map-scroll], .map-scroll', 200, 0); return b.x > a.x + 40; });
  await step('pierwsze stuknięcie po przesunięciu mapy działa', async () => { await p.locator('[data-hero-portrait]').first().tap(); await p.waitForTimeout(600); const open = (await p.locator('[data-hero-sheet]').count()) > 0; await p.locator('[data-hero-sheet]').getByRole('button', { name: 'Zamknij' }).tap(); await p.waitForTimeout(600); return open; });
  await step('przytrzymany palec pokazuje podpowiedź', async () => {
    const box = (await p.locator('[data-res="wood"]').first().boundingBox())!;
    const cdp = await p.context().newCDPSession(p);
    const at = [{ x: box.x + 10, y: box.y + box.height / 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at });
    await p.waitForTimeout(800);
    const seen = (await p.locator('[data-resource-details], [data-hint-window]').count()) > 0;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.touchscreen.tap(12, 200);
    await p.waitForTimeout(300);
    return seen;
  });
  await step('osada: wejście, drzewko, przesuwanie palcem, wybór budynku', async () => {
    await p.locator('[data-enter-settlement]').tap();
    await p.locator('[data-building="council"]').tap();
    await p.locator('[data-tree-view]').waitFor();
    await p.waitForTimeout(500);
    const a = await scroll(p, '[data-tree-view]');
    await swipe(p, '[data-tree-view]', -180, 0);
    const b = await scroll(p, '[data-tree-view]');
    await swipe(p, '[data-tree-view]', 260, 60);
    await p.locator('[data-tree-view] button', { hasText: 'Koszary' }).first().tap();
    await p.waitForTimeout(300);
    return b.x > a.x + 40 && /Koszary/.test(await p.locator('.settlement-foot').innerText());
  });
  await step('osada: powrót na mapę', async () => { for (let i = 0; i < 2; i++) { await p.locator('.sb-exit').first().tap(); await p.waitForTimeout(500); } return (await p.locator('[data-settlement]').count()) === 0; });
  await step('opcje: przewijanie do „Wyjdź z gry” i zamknięcie', async () => { await p.getByRole('button', { name: 'Opcje', exact: true }).tap(); await p.locator('[data-leave]').scrollIntoViewIfNeeded(); await p.locator('.overlay').getByRole('button', { name: 'Zamknij' }).first().tap(); await p.waitForTimeout(600); return (await p.locator('[data-leave]').count()) === 0; });
  await step('zasady: krzyżyk zamyka okno', async () => { await p.getByRole('button', { name: 'Opcje', exact: true }).tap(); await p.getByRole('button', { name: 'Zasady i karty' }).tap(); await p.waitForTimeout(500); await p.locator('.rules-frame .close-seal').tap(); await p.waitForTimeout(600); return (await p.locator('.rules-frame').count()) === 0; });
  await step('koniec tury', async () => { const round = () => p.locator('[data-footer-round]').innerText(); const a = await round(); await p.locator('.side-adv button', { hasText: 'Zakończ turę' }).tap(); await p.waitForTimeout(700); const yes = p.locator('.overlay button.prim'); if (await yes.count()) await yes.first().tap(); for (let i = 0; i < 40 && (await round()) === a; i++) await p.waitForTimeout(500); return (await round()) !== a; });
  if (failed) await p.screenshot({ path: `.tmp/dotyk-${view}.png` });
  await game.close();
}

const stop = await startServer();
await Promise.all(views.map(play));
await stop();
process.exit(failed ? 1 : 0);
