// A bug report's game at one of its actions, loaded as the autosave (local, both people at this screen), on the report's screen size.
// Bug reports from the server are played on the engine of their version (gameVersion): run it from a worktree of that tag
// (git worktree add .tmp/wt-X.Y.Z X.Y.Z; ln -s node_modules). Usage (from a worktree of the released version): npx tsx scripts/browser/zgloszenie-stan.ts <report.json> <actions> <width>x<height> <out.png>
import { readFileSync } from 'node:fs';
import { openGame } from './game';

const [file, upto, size, out] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file, 'utf8'));
const [width, height] = size.split('x').map(Number);
const g = await openGame('', { scale: 0.5 });
const p = g.page;
try {
  await p.setViewportSize({ width, height });
  await p.evaluate((save) => localStorage.setItem('skd-autosave', JSON.stringify(save)), { setup: d.setup, actions: d.actions.slice(0, Number(upto)) });
  await p.reload();
  await p.getByText('Wczytaj grę', { exact: true }).click({ timeout: 120000 });
  await p.locator('.opt-card').first().click();
  await p.getByRole('button', { name: 'Wczytaj', exact: true }).first().click();
  await p.waitForTimeout(3000);
  // A pass-the-device screen (two people at one screen): let the right player in.
  for (const label of ['Jestem gotów', 'Gotowe', 'Dalej', 'OK']) { const b = p.getByRole('button', { name: label }); if (await b.count()) await b.first().click().catch(() => {}); }
  await p.waitForTimeout(1500);
  await p.screenshot({ path: out });
  const info = await p.evaluate(() => {
    const side = document.querySelector('.side-adv') as HTMLElement | null;
    const inner = side?.querySelector(':scope > div') as HTMLElement | null;
    const end = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Zakończ turę')) as HTMLElement | undefined;
    const r = end?.getBoundingClientRect();
    return { panelH: side?.clientHeight, innerScroll: inner ? [inner.scrollHeight, inner.clientHeight, getComputedStyle(inner).overflowY] : null, endTurn: r ? [Math.round(r.top), Math.round(r.bottom)] : null, winH: innerHeight, enter: Boolean(document.querySelector('[data-enter-settlement]')), settlements: document.querySelectorAll('[data-settlement-link]').length };
  });
  console.log(info, g.errors.slice(0, 3));
} finally { await g.close(); }
