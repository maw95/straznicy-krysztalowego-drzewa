// The level of a bot at the seats (author 1.12): four animals with names above the faction picker, the wolf picked by default; a click picks
// another and it glows. Potyczka → Wyprawa → Punkty kontrolne → the seats. -> .tmp/poziom-bota-<view>.png
// Usage: npx tsx scripts/browser/poziom-bota.ts [desktop|telefon]
import { openGame } from './game';

const view = (process.argv[2] ?? 'desktop') as 'desktop' | 'telefon';
const game = await openGame('', { view, scale: 1 });
const p = game.page;
try {
  // Under a load (simulations in the background) the first page build can take a while.
  await p.locator('[data-new-game]').waitFor({ timeout: 120000 });
  await p.locator('[data-new-game]').click();
  await p.locator('[data-mode="pvp"]').click();
  await p.locator('[data-wizard-page="where"] .opt-card').first().click();
  await p.locator('[data-wizard-page="tier"] .opt-card', { hasText: 'Wyprawa' }).click();
  // The map page (Dalej) and the goal page (a card) come in either order; the pages change under the clicks, so each try may miss.
  for (let i = 0; i < 12 && !(await p.locator('select[aria-label="Kto gra"]').count()); i++) {
    await p.waitForTimeout(700);
    if (await p.getByText('Jaki cel gry?').count()) await p.locator('.opt-card-title', { hasText: /^Punkty kontrolne$/ }).click({ timeout: 5000 }).catch(() => {});
    else await p.getByRole('button', { name: 'Dalej →' }).click({ timeout: 5000 }).catch(() => {});
  }
  const picked = () => p.locator('[aria-label="Poziom bota"] [aria-checked="true"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-level')));
  console.log('default:', await picked(), 'names:', await p.locator('[aria-label="Poziom bota"]').first().locator('.bot-level-name').allInnerTexts());
  await p.locator('[aria-label="Poziom bota"]').first().locator('[data-level="hard"]').click();
  console.log('after a click on the bear:', await picked());
  const above = await p.evaluate(() => {
    const lv = document.querySelector('[aria-label="Poziom bota"]')!.getBoundingClientRect();
    const fx = document.querySelector('[aria-label="Poziom bota"]')!.closest('.seat-row')!.querySelector('[data-seat-factions]')?.getBoundingClientRect();
    return fx ? lv.bottom <= fx.top + 1 : 'no faction picker';
  });
  console.log('levels above the factions:', above);
  await p.waitForTimeout(400);
  await p.locator('.seat-row').nth(1).screenshot({ path: `.tmp/poziom-bota-${view}.png` });
  console.log('errors', game.errors);
} catch (e) {
  console.log('FAIL', String(e).slice(0, 400), game.errors.slice(0, 3));
  await p.screenshot({ path: `.tmp/poziom-bota-${view}-fail.png` });
} finally {
  await game.close();
}
