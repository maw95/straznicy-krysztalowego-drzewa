// The map locations of the rules window: every picture loads and nothing sticks out sideways. The phone is held sideways (upright the game asks to turn it). One browser per view and language, all at once.
// -> .tmp/lokacje-<view>[-en]-<1-3>.png (top, middle, end of the list)    Usage: npx tsx scripts/browser/zasady-lokacje.ts
import { openGame, startServer, type View } from './game';

const stop = await startServer();
const run = async (view: View, en: boolean) => {
  const { page: p, errors, close } = await openGame(`steps=0&seed=3&players=1${en ? '&lang=en' : ''}`, { view, scale: view === 'desktop' ? 0.7 : 1 });
  p.setDefaultTimeout(20000);
  try {
    // The shortcut works once the map stands: pressed again until the window opens.
    for (let i = 0; i < 20 && !(await p.locator('.rules-tabs').isVisible()); i++) {
      await p.keyboard.press('r');
      await p.waitForTimeout(1000);
    }
    await p.locator('.rules-tabs .btn').nth(6).click();
    const list = p.locator('[data-rules-places]');
    await list.waitFor();
    await p.waitForLoadState('networkidle').catch(() => undefined);
    const r = await list.evaluate((el) => ({
      rows: el.children.length,
      broken: [...el.querySelectorAll('img')].filter((i) => !i.naturalWidth).map((i) => i.src),
      tab: document.querySelector('.rules-tabs .btn.on')?.textContent,
      sideways: el.parentElement!.scrollWidth - el.parentElement!.clientWidth,
    }));
    for (const [n, at] of [[1, 0], [2, 0.5], [3, 1]] as const) {
      await list.evaluate((el, f) => { const box = el.parentElement!; box.scrollTop = f * (box.scrollHeight - box.clientHeight); }, at);
      await p.waitForTimeout(200);
      await p.screenshot({ path: `.tmp/lokacje-${view}${en ? '-en' : ''}-${n}.png` });
    }
    console.log(view, en ? 'en' : 'pl', JSON.stringify(r), 'errors', errors.length, errors.slice(0, 2));
  } catch (e) {
    console.log(view, en ? 'en' : 'pl', 'FAIL', String(e).slice(0, 900));
    await p.screenshot({ path: `.tmp/lokacje-${view}-fail.png` }).catch(() => undefined);
  } finally {
    await close();
  }
};
await Promise.all([run('desktop', false), run('poziomo', false), run('desktop', true)]);
await stop();
