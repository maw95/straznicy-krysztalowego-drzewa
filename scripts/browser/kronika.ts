// The Chronicle and the words before a battle: closed and open entries, the "new" marks, the bubbles of two heroes that let clicks through. Pictures in .tmp/.
// npx tsx scripts/browser/kronika.ts [en]
import { openGame, startServer, type View } from './game';

const OPEN = ['people:dawn', 'people:horde', 'secrets', 'unit:goldDragon', 'unit:blackDragon', 'unit:braveDuck', 'unit:hedgehog', 'place:crown', 'place:source', 'place:circle', 'place:glacier', 'place:tavern'];
const LANG = process.argv[2] === 'en' ? 'en' : 'pl';
const stop = await startServer();

async function chronicle(view: View) {
  const game = await openGame(`lang=${LANG}`, { view });
  const p = game.page;
  if (view === 'telefon') await p.locator('button', { hasText: 'Graj w pionie' }).click({ timeout: 4000 }).catch(() => undefined);
  await p.evaluate((ids) => localStorage.setItem('skd-chronicle', JSON.stringify(ids)), OPEN);
  await p.reload();
  await p.waitForTimeout(800);
  if (view === 'telefon') await p.locator('button', { hasText: 'Graj w pionie' }).click({ timeout: 2500 }).catch(() => undefined);
  const badge = await p.locator('.chron-count').textContent();
  await p.screenshot({ path: `.tmp/kronika-${view}-menu.png` });
  await p.locator('[data-chronicle-open]').click();
  await p.locator('.chron-map img').waitFor();
  await p.waitForTimeout(700);
  await p.screenshot({ path: `.tmp/kronika-${view}-mapa.png` });
  await p.locator('[data-chron-entry="place:crown"]').click();
  await p.waitForTimeout(200);
  const title = await p.locator('.chron-page h2').textContent();
  if (view !== 'desktop') await p.screenshot({ path: `.tmp/kronika-${view}-miejsce.png` });
  await p.locator('[data-chron-back]').click({ timeout: 1000 }).catch(() => undefined);
  await p.locator('[data-chron-entry="place:pearl"]').click();
  const closed = await p.locator('.chron-page').innerText();
  await p.locator('[data-chron-tab="peoples"]').click();
  await p.locator('[data-chron-entry="people:horde"]').click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: `.tmp/kronika-${view}-lud.png` });
  await p.locator('[data-chron-tab="heroes"]').click();
  await p.locator('[data-chron-entry="unit:goldDragon"]').click();
  await p.waitForTimeout(400);
  await p.screenshot({ path: `.tmp/kronika-${view}-postac.png` });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  const after = await p.locator('.chron-count').textContent();
  console.log(view, '| new:', badge, '->', after, '| crown:', title, '| closed:', closed.replace(/\s+/g, ' ').slice(0, 90), '| errors:', game.errors.length, game.errors.slice(0, 2));
  await game.close();
}

async function banter(view: View) {
  const game = await openGame(`steps=400&until=battle&seed=3&mode=arena&lang=${LANG}`, { view });
  const p = game.page;
  await p.waitForTimeout(2300);
  const said = await p.locator('[data-banter]').allInnerTexts();
  await p.screenshot({ path: `.tmp/dymki-${view}.png` });
  await p.waitForTimeout(7000);
  console.log(view, 'banter:', said.map((s) => s.replace(/\s+/g, ' ')), '| left after 9 s:', await p.locator('[data-banter]').count(), '| errors:', game.errors.length);
  await game.close();
}

try {
  await Promise.all([...(['desktop', 'telefon', 'poziomo'] as const).map(chronicle), ...(['desktop', 'poziomo'] as const).map(banter)]);
} finally {
  await stop();
}
