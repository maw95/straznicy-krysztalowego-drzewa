// The panel of each quest of a hut: screenshot -> .tmp/chatka-<kind>.png, then its button. Usage: npx tsx scripts/browser/chatka-zadania.ts (VIEW=poziomo)
import { openGame, startServer, type View } from './game';

const view = (process.env.VIEW ?? 'desktop') as View;
const stop = await startServer();
for (const kind of ['trade', 'hunt', 'courier', 'trial', 'levy']) {
  const game = await openGame(`steps=0&seed=4&size=long&economy=1&gold=40&res=9&players=1&quest=${kind}`, { view, scale: 1 });
  try {
    const p = game.page;
    const panel = p.locator('[data-hut]');
    await panel.waitFor({ timeout: 5000 });
    await panel.scrollIntoViewIfNeeded();
    await p.screenshot({ path: `.tmp/chatka-${kind}.png` });
    console.log(kind, (await panel.innerText()).replace(/\n/g, ' / '), '| ringed:', await p.locator('[data-quest-target]').count());
    const button = panel.locator('[data-hut-deliver]:not([disabled]), [data-hut-levy]').first();
    if (await button.count()) {
      await button.click();
      await p.waitForTimeout(500);
      console.log('  after: panel', await panel.count(), 'parcel', await p.locator('[data-parcel]').count(), 'ringed', await p.locator('[data-quest-target]').count());
    }
    if (game.errors.length) console.log(game.errors.join('\n'));
  } finally {
    await game.close();
  }
}
await stop();
