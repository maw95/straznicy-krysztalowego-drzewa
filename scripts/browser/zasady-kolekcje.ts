// The artifacts and spells of the rules window: every picture loads, nothing sticks out sideways, the filters and the details of a set piece work.
// One browser per view, all at once. Screenshots: .tmp/zasady-<view>-*.png. Usage: [VIEWS=desktop] npx tsx scripts/browser/zasady-kolekcje.ts [en]
import { openGame, startServer, type View } from './game';

const en = process.argv[2] === 'en';
const stop = await startServer();
const check = async (view: View) => {
  const game = await openGame(`steps=0&seed=3&players=1${en ? '&lang=en' : ''}`, { view, scale: view === 'desktop' ? 0.7 : 1 });
  const p = game.page;
  p.setDefaultTimeout(15000);
  const report = async (what: string) => {
    await p.waitForLoadState('networkidle').catch(() => undefined);
    const r = await p.evaluate(() => {
      const box = document.querySelector('.rules-frame .scroll')!;
      return {
        broken: [...box.querySelectorAll('img')].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
        sideways: box.scrollWidth - box.clientWidth,
        cut: [...box.querySelectorAll('.rules-set-piece b, .rules-chip span, .rules-set-name')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => e.textContent),
      };
    });
    console.log(view, what, JSON.stringify(r));
    await p.screenshot({ path: `.tmp/zasady-${view}-${what}.png` });
  };
  try {
    await p.waitForTimeout(800);
    await p.keyboard.press('r');
    await p.waitForTimeout(600);
    await p.locator('.rules-tabs .btn').nth(4).click();
    await report('zestawy');
    await p.locator('[data-set-piece="tideRobe"]').scrollIntoViewIfNeeded();
    await report('zestawy2');
    await p.locator('[data-filter="slot-weapon"]').click();
    await p.locator('[data-filter="rarity-3"]').click();
    console.log(view, 'legendary weapons:', await p.locator('[data-rules-artifact]').evaluateAll((els) => els.map((e) => e.getAttribute('data-rules-artifact')).join(' ')));
    await report('filtr-artefakty');
    await p.locator('.rules-tabs .btn').nth(5).click();
    await report('czary');
    await p.locator('[data-filter="school-water"]').click();
    await p.locator('[data-filter="circle-3"]').click();
    console.log(view, 'water, circle III:', await p.locator('[data-rules-spell]').evaluateAll((els) => els.map((e) => e.getAttribute('data-rules-spell')).join(' ')));
    await report('filtr');
    if (view === 'desktop') {
      await p.locator('.rules-tabs .btn').nth(4).click();
      await p.locator('[data-set-piece="tideRobe"]').scrollIntoViewIfNeeded();
      const b = (await p.locator('[data-set-piece="tideRobe"]').boundingBox())!;
      await p.mouse.move(b.x + b.width / 2, b.y + 30);
      await p.mouse.down({ button: 'right' });
      await p.locator('[data-artifact-details="tideRobe"]').waitFor({ timeout: 3000 });
      await p.waitForTimeout(300);
      await p.screenshot({ path: '.tmp/zasady-desktop-szczegoly.png' });
      await p.mouse.up({ button: 'right' });
    }
    if (game.errors.length) console.log(view, 'ERRORS', game.errors);
  } finally {
    await game.close();
  }
};
await Promise.all(((process.env.VIEWS?.split(',') ?? ['desktop', 'malypoziomo', 'poziomo']) as View[]).map((v) => check(v).catch((e) => console.log(v, 'FAILED', String(e).slice(0, 1500)))));
await stop();
