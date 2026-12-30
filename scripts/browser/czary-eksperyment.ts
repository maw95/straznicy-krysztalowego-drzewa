// Click check of the experimental magic (backlog 96, docs/zasady/MAGIA_ZYWIOLOW.md) through the test panel: the scene "Nowe czary żywiołów w bitwie", the spell
// book with the new spells, Nawałnica cast on the hero itself (a spell with no target of its own), then a trade spell on an enemy in the next activation;
// at the end the mage tower with its two schools. Screenshots -> .tmp/eksp-*.png. Usage: npx tsx scripts/browser/czary-eksperyment.ts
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
  const toHero = async () => {
    for (let i = 0; i < 40 && !(await p.locator('[data-spell-btn]').count()); i++) {
      if (await ready.count()) await ready.first().click().catch(() => undefined);
      if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
      await p.waitForTimeout(800);
    }
  };
  await toHero();
  await p.locator('[data-spell-btn]').click();
  await p.locator('[data-spell-list]').waitFor();
  console.log('pages:', await p.locator('[data-pager-now]').innerText());
  await p.waitForTimeout(800);
  await p.screenshot({ path: '.tmp/eksp-ksiega.png' });
  /** Turns the pages until the spell shows. */
  const find = async (id: string) => {
    for (let i = 0; i < 6 && !(await p.locator(`[data-spell="${id}"]`).count()); i++) await p.getByRole('button', { name: 'Następna strona' }).click();
    for (let i = 0; i < 6 && !(await p.locator(`[data-spell="${id}"]`).count()); i++) await p.getByRole('button', { name: 'Poprzednia strona' }).click();
  };
  await find('tempest');
  await p.screenshot({ path: '.tmp/eksp-ksiega2.png' });
  // Nawałnica: aimed at the hero itself.
  await p.locator('[data-spell="tempest"]').click();
  await p.locator('[data-spell-list]').waitFor({ state: 'detached' });
  const aims = await p.locator('[data-spell-aim]').count();
  console.log('Nawałnica: targets offered', aims);
  // Click the middle of the highlighted cell (the hero's figure stands there).
  const box = (await p.locator('[data-spell-aim]').first().boundingBox())!;
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const foes = async () => p.locator('[data-unit]').evaluateAll((els) => els.map((e) => e.textContent?.trim()).filter(Boolean).join(' · ').slice(0, 200));
  const foes0 = await foes();
  const mana0 = await p.locator('[data-spell-btn]').getAttribute('title');
  await p.mouse.click(cx, cy);
  await p.waitForTimeout(600);
  console.log('mana title before/after:', mana0, '->', (await p.locator('[data-spell-btn]').count()) ? await p.locator('[data-spell-btn]').getAttribute('title') : 'strip gone (one spell an activation)');
  console.log('units before:', foes0);
  console.log('units after: ', await foes());
  await p.locator('.arena-frame').screenshot({ path: '.tmp/eksp-nawalnica.png' });
  // Next activation of the hero: a trade spell (Żar Gniewu) on an enemy.
  if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
  await toHero();
  if (await p.locator('[data-spell-btn]').count()) {
    await p.locator('[data-spell-btn]').click();
    await find('wrathEmber');
    await p.locator('[data-spell="wrathEmber"]').click();
    await p.locator('[data-spell-list]').waitFor({ state: 'detached' });
    console.log('Żar Gniewu: targets offered (allies and enemies)', await p.locator('[data-spell-aim]').count());
    await p.locator('.arena-frame').screenshot({ path: '.tmp/eksp-wymiana.png' });
  } else console.log('battle over before the second spell');
  console.log('errors', game.errors);
} catch (e) {
  console.log('FAIL', String(e).slice(0, 400));
  await game.page.screenshot({ path: '.tmp/eksp-stan.png' });
} finally {
  await game.close();
}

// The mage tower of an experimental game: its two schools and circle IV on the fourth level (Kryształowa Iglica).
const game2 = await openGame('steps=0&seed=3&size=medium&realm=1&players=1&dev=1&gold=90&res=30', { scale: 1 });
try {
  const p = game2.page;
  await p.locator('[data-dev-panel]').waitFor({ timeout: 10000 });
  await p.locator('[data-dev="experimental"]').click();
  await p.locator('[data-dev="build"]').click();
  await p.locator('[data-dev="resources"]').click();
  await p.getByRole('button', { name: 'Zwiń' }).click();
  await p.locator('[data-enter-settlement]').click();
  await p.locator('[data-building="magic"]').click();
  console.log('tower:', (await p.locator('[data-panel="magic"]').innerText()).replace(/\n/g, ' / ').slice(0, 300));
  await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => (i.onload = i.onerror = ok))))));
  await p.locator('[data-settlement]').screenshot({ path: '.tmp/eksp-wieza.png' });
  console.log('errors', game2.errors);
} catch (e) {
  console.log('FAIL', String(e).slice(0, 400));
  await game2.page.screenshot({ path: '.tmp/eksp-stan.png' });
} finally {
  await game2.close();
}
