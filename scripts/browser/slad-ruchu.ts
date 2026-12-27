// The footprints of the way walked this round (heroTrails.ts), on a desktop and a phone: it grows with the walk, an undone move is taken off.
// It is kept by App and not by the map view, so it outlives a battle.
// Usage: npx tsx scripts/browser/slad-ruchu.ts  -> .tmp/slad-*.png
import { openGame, startServer, type View } from './game';

let failed = false;
const stop = await startServer();
await Promise.all((['desktop', 'poziomo'] as View[]).map(async (view) => {
  const g = await openGame('mode=pvp&foebot=1&steps=0&size=short&growth=1&seed=3', { view, scale: 1 });
  const p = g.page;
  const ok = (what: string, good: boolean) => { console.log(good ? 'ok  ' : 'BŁĄD', view, what); failed ||= !good; };
  const line = () => p.evaluate(`document.querySelector('[data-trail]')?.getAttribute('data-trail') ?? ''`) as Promise<string>;
  const step = async (k: string) => {
    // A finger picks the hex first and goes with the second tap.
    for (let i = 0; i < 2; i++) {
      const before = await line();
      await p.locator(`[data-hex="${k}"]`).click({ force: true });
      await p.waitForTimeout(900);
      if ((await line()) !== before) break;
    }
  };
  await p.waitForTimeout(2500);
  ok('bez ruchu nie ma linii', (await line()) === '');
  await step('-4,4');
  const one = await line();
  ok('pierwszy krok', one.startsWith('M'));
  // Back to the base: a step that uncovers nothing, so it can be undone (an own settlement waits for a double click first).
  await step('-5,5');
  await p.waitForTimeout(600);
  const two = await line();
  ok('drugi krok wydłuża linię', two.length > one.length);
  await p.screenshot({ path: `.tmp/slad-${view}.png` });
  await p.keyboard.press('u');
  await p.waitForTimeout(700);
  ok('cofnięty ruch znika z linii', (await line()) === one);
  await step('-3,4');
  ok('kolejny krok', (await line()).length > one.length);
  await p.screenshot({ path: `.tmp/slad-${view}-2.png` });
  ok('bez błędów na stronie', g.errors.length === 0);
  await g.close();
}));
await stop();
process.exit(failed ? 1 : 0);
