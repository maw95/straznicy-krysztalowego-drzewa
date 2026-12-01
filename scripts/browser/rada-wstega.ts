// Rada Osady (author 1.12): no caption under the settlement's ribbon nor under the tree legend; the ribbon lies over the tree, so the unzoomed
// tree starts under it and a zoomed one may pass under it. -> .tmp/rada-{osada,drzewko,zoom}.png
// Usage: npx tsx scripts/browser/rada-wstega.ts [desktop|telefon|poziomo]
import { openGame } from './game';

const view = (process.argv[2] ?? 'desktop') as 'desktop' | 'telefon' | 'poziomo';
const game = await openGame('steps=0&seed=3&size=long&kingdom=1&economy=1&realm=1&empire=1&gold=12&players=1', { view, scale: view === 'desktop' ? 0.6 : 1 });
try {
  const p = game.page;
  await p.locator('[data-enter-settlement]').click({ timeout: 120000 });
  await p.locator('[data-settlement]').waitFor();
  await p.waitForTimeout(600);
  console.log('caption under the ribbon:', await p.locator('.settlement-info').count());
  await p.screenshot({ path: `.tmp/rada-osada-${view}.png` });
  await p.locator('[data-building="council"]').click();
  await p.locator('[data-building-tree]').waitFor();
  await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => (i.onload = i.onerror = ok))))));
  await p.waitForTimeout(500);
  const pos = await p.evaluate(() => {
    const rib = document.querySelector('.settlement-page .settlement-top')?.getBoundingClientRect();
    const nodes = [...document.querySelectorAll('[data-tree-node]')].map((n) => n.getBoundingClientRect().top);
    const tv = document.querySelector('[data-tree-view]')!.getBoundingClientRect();
    return { ribbonBottom: Math.round(rib?.bottom ?? 0), firstNodeTop: Math.round(Math.min(...nodes)), treeViewTop: Math.round(tv.top) };
  });
  console.log('unzoomed:', pos, 'hint under legend:', await p.getByText('z którego prowadzi do niego linia').count());
  await p.screenshot({ path: `.tmp/rada-drzewko-${view}.png` });
  await p.getByLabel('Przybliż drzewko').click();
  await p.getByLabel('Przybliż drzewko').click();
  await p.waitForTimeout(300);
  await p.locator('[data-tree-view]').evaluate((el) => el.scrollBy(0, 140));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `.tmp/rada-zoom-${view}.png` });
  console.log('errors', game.errors.slice(0, 3));
} finally { await game.close(); }
