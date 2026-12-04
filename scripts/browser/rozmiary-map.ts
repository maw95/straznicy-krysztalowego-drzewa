// The map size buttons of the wizard (backlog 113): the digital edition offers XS…XXL, the board edition its own S…XL. -> .tmp/rozmiary-<view>-*.png
// Usage: npx tsx scripts/browser/rozmiary-map.ts
import type { Page } from 'playwright';
import { openGame, type View } from './game';

const sizes = async (p: Page) => (await p.locator('.map-size-btn').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));

/** Clicks the first card of each wizard page until the size buttons show (or a few pages pass). */
async function untilSizes(p: Page) {
  for (let i = 0; i < 6 && !(await p.locator('.map-size-btn').count()); i++) {
    await p.waitForTimeout(300);
    const card = p.locator('[data-wizard-page] .opt-card').first();
    if (await card.count()) await card.click();
  }
}

for (const view of ['desktop', 'telefon'] as View[]) {
  for (const edition of ['cyfrowa', 'planszowa'] as const) {
    const game = await openGame('', { view, scale: view === 'desktop' ? 0.6 : 1 });
    const p = game.page;
    try {
      if (edition === 'cyfrowa') {
        await p.locator('[data-new-game]').click();
        await p.locator('[data-mode="pvp"]').click();
        await p.locator('[data-wizard-page="where"] .opt-card').first().click();
        await p.locator('[data-wizard-page="tier"] .opt-card', { hasText: 'Wyprawa' }).click();
      } else {
        await p.locator('[data-board-open]').click();
      }
      await untilSizes(p);
      console.log(view, edition, 'sizes:', await sizes(p), 'lit:', await p.locator('.map-size-btn[aria-pressed="true"]').getAttribute('data-size'));
      const last = p.locator('.map-size-btn').last();
      await last.scrollIntoViewIfNeeded();
      await last.click({ button: 'right' });
      await p.waitForTimeout(400);
      console.log(view, edition, 'largest hint:', (await p.locator('[data-hint-window]').innerText().catch(() => '(none)')).slice(0, 120));
      await p.screenshot({ path: `.tmp/rozmiary-${view}-${edition}.png` });
      console.log(view, edition, 'errors', game.errors);
    } catch (e) {
      console.log(view, edition, 'FAIL', String(e).slice(0, 300));
      await p.screenshot({ path: `.tmp/rozmiary-${view}-${edition}-stan.png` });
    } finally {
      await game.close();
    }
  }
}
