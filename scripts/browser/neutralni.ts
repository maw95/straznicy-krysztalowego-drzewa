// A battle against chosen neutral units, the hero only passing its turns, for looking at new monsters in the real arena.
//   npx tsx scripts/browser/neutralni.ts <lead,unit,...> [seconds]   -> .tmp/neutralni-gra/<lead>_<n>.jpg, about one a second
// The fight button of the test panel takes the group from the map; here its code gets the wanted group on the way to the browser (nothing in the game changes).
import { mkdirSync } from 'node:fs';
import { openGame } from './game';

const ids = process.argv[2].split(',');
const seconds = Number(process.argv[3] ?? 25);
mkdirSync('.tmp/neutralni-gra', { recursive: true });
const g = await openGame('steps=0&seed=3&size=medium&realm=1&players=1&dev=1', { scale: 1 });
const p = g.page;
try {
  await p.route(/\/src\/engine\/dev\.ts/, async (route) => {
    const r = await route.fetch();
    const body = (await r.text()).replace(/const next = neighborKeys\(enc\.at\)/, `enc.encounter = ${JSON.stringify(ids)}; enc.guardian = '${ids[0]}'; $&`);
    await route.fulfill({ response: r, body });
  });
  await p.reload();
  await p.locator('[data-dev-panel]').waitFor({ timeout: 15000 });
  await p.locator('[data-dev-fight="0"]').click();
  const go = p.getByRole('button', { name: 'Do bitwy!' });
  await go.waitFor({ timeout: 5000 }).catch(() => undefined);
  if (await go.count()) {
    const cards = go.locator('xpath=preceding-sibling::div[1]/button');
    await cards.nth(0).click();
    await cards.nth(1).click();
    await go.click();
  }
  await p.locator('.arena-frame').waitFor({ timeout: 15000 });
  const ready = p.getByRole('button', { name: /Gotowe/ });
  if (await ready.count()) await ready.first().click();
  await p.locator('.arena-frame').screenshot({ path: `.tmp/neutralni-gra/${ids[0]}_start.jpg`, type: 'jpeg', quality: 80 });
  const end = p.getByRole('button', { name: 'Koniec', exact: true });
  for (let i = 0; i < seconds; i++) {
    if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
    await p.waitForTimeout(700);
    if (!(await p.locator('.arena-frame').count())) break;
    await p.locator('.arena-frame').screenshot({ path: `.tmp/neutralni-gra/${ids[0]}_${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 });
  }
  console.log('fields:', await p.locator('[data-field]').evaluateAll((e) => e.map((x) => x.getAttribute('data-field'))), 'errors:', g.errors.slice(0, 3));
} finally {
  await g.close();
}
