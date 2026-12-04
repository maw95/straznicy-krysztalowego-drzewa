// Click check of Zew Wiatru (experimental magic): after the ally is picked the landing hexes are lit and a click on one lands the ally there.
// Through the test panel scene "Nowe czary żywiołów w bitwie". Screenshots -> .tmp/zew-wiatru*.png. Usage: npx tsx scripts/browser/zew-wiatru.ts
import { openGame } from './game';

const game = await openGame('steps=0&seed=3&size=medium&realm=1&players=1&dev=1', { scale: 1 });
try {
  const p = game.page;
  await p.locator('[data-dev-panel]').waitFor({ timeout: 10000 });
  await p.locator('[data-dev-scene="elementalBook"]').click();
  const go = p.getByRole('button', { name: 'Do bitwy!' });
  if (await go.count()) {
    const cards = go.locator('xpath=preceding-sibling::div[1]/button');
    await cards.nth(0).click();
    await cards.nth(1).click();
    await go.click();
  }
  const ready = p.getByRole('button', { name: /Gotowe/ });
  const end = p.getByRole('button', { name: 'Koniec', exact: true });
  for (let i = 0; i < 40 && !(await p.locator('[data-spell-btn]').count()); i++) {
    if (await ready.count()) await ready.first().click().catch(() => undefined);
    if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
    await p.waitForTimeout(800);
  }
  await p.locator('[data-spell-btn]').click();
  await p.locator('[data-spell-list]').waitFor();
  for (let i = 0; i < 8 && !(await p.locator('[data-spell="windCall"]').count()); i++) await p.getByRole('button', { name: 'Następna strona' }).click();
  for (let i = 0; i < 8 && !(await p.locator('[data-spell="windCall"]').count()); i++) await p.getByRole('button', { name: 'Poprzednia strona' }).click();
  await p.locator('[data-spell="windCall"]').click();
  await p.locator('[data-spell-list]').waitFor({ state: 'detached' });
  const lit = () => p.locator('polygon[data-cell][fill^="rgba(200,100,40"]');
  console.log('allies offered:', await p.locator('[data-spell-aim]').count(), '| lit hexes before the ally is picked:', await lit().count());
  const ally = p.locator('[data-spell-aim]').first();
  const ab = (await ally.boundingBox())!;
  await p.mouse.click(ab.x + ab.width / 2, ab.y + ab.height / 2);
  await p.waitForTimeout(400);
  console.log('lit landing hexes after picking the ally:', await lit().count());
  await p.locator('.arena-frame').screenshot({ path: '.tmp/zew-wiatru.png' });
  // Esc steps back to the ally pick; pick again, then land on the last lit hex (the engine would have taken the best one).
  await p.keyboard.press('Escape');
  await p.waitForTimeout(200);
  console.log('after Esc: lit hexes', await lit().count(), '(0 = back to picking an ally)');
  await p.mouse.click(ab.x + ab.width / 2, ab.y + ab.height / 2);
  await p.waitForTimeout(300);
  const cell = lit().last();
  const key = await cell.getAttribute('data-cell');
  const cb = (await cell.boundingBox())!;
  await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  await p.waitForTimeout(1500);
  console.log('clicked hex', key, '| spell button after the cast:', (await p.locator('[data-spell-btn]').count()) ? 'still there' : 'gone (one spell an activation)', '| lit hexes now', await lit().count());
  await p.locator('.arena-frame').screenshot({ path: '.tmp/zew-wiatru-po.png' });
  console.log('errors', game.errors);
} catch (e) {
  console.log('FAIL', String(e).slice(0, 500));
  await game.page.screenshot({ path: '.tmp/zew-wiatru-stan.png' });
} finally {
  await game.close();
}
