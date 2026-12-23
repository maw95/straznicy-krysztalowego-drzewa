// The novel in the menu: the title page, a chapter with a picture, the place remembered, the PDF served; on a desktop and on phones. npx tsx scripts/browser/powiesc.ts
import { openGame } from './game';

for (const view of ['desktop', 'telefon', 'poziomo'] as const) {
  const game = await openGame('', { view });
  const p = game.page;
  try {
    if (view === 'telefon') await p.locator('button', { hasText: 'Graj w pionie' }).click({ timeout: 4000 }).catch(() => undefined);
    await p.locator('[data-novel-open]').click();
    await p.locator('[data-novel="title"]').waitFor();
    await p.screenshot({ path: `.tmp/powiesc-${view}-1.png` });
    await p.locator('[data-novel-chapter="6"]').click();
    await p.waitForTimeout(600);
    await p.screenshot({ path: `.tmp/powiesc-${view}-2.png` });
    await p.locator('[data-novel-next]').click();
    await p.locator('[data-novel-contents]').click();
    const marked = await p.locator('.novel-toc button.on').textContent();
    const pdf = await p.evaluate(async () => { const r = await fetch((document.querySelector('[data-novel-pdf]') as HTMLAnchorElement).href); return `${r.status} ${r.headers.get('content-type')}`; });
    const wide = await p.locator('.novel-page').evaluate((e) => e.scrollWidth > e.clientWidth);
    console.log(view, 'place:', marked, '| pdf:', pdf, '| scrolls sideways:', wide, '| errors:', game.errors.length);
  } finally {
    await game.close();
  }
}
