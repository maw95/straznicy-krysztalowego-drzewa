// The map editor's window of a hex: exact guards, the chest, a settlement's buildings, a side's start; then a game on that map.
// `npx tsx scripts/browser/kreator-pola.ts [desktop|telefon|poziomo] [pl|en]`; pictures in .tmp/pola-<view>-*.jpg

import { openGame, type View } from './game';

const view = (process.argv[2] ?? 'desktop') as View;
const { page, errors, close } = await openGame(`lang=${process.argv[3] ?? 'pl'}`, { view, scale: 1 });
const fails: string[] = [];
const check = (ok: boolean, what: string) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) fails.push(what); };
const shot = (name: string) => page.screenshot({ path: `.tmp/pola-${view}-${name}.jpg`, type: 'jpeg', quality: 70, timeout: 60000 }).catch(() => undefined);
const click = (sel: string) => page.locator(sel).first().click({ timeout: 10000 });
const press = async (cell: string) => { const b = (await page.locator(`[data-cell="${cell}"] polygon`).first().boundingBox())!; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const about = async () => { if (await page.locator('[data-page-about]').isVisible()) await click('[data-page-about]'); };
const draw = async () => { if (await page.locator('[data-page-draw]').isVisible()) await click('[data-page-draw]'); };
/** Opens the window of a hex, does something in it, takes a picture and closes it. */
const inWindow = async (cell: string, name: string, act: () => Promise<void>) => {
  await click('[data-tool="props"]');
  await press(cell);
  await page.waitForSelector('[data-cell-dialog]');
  await page.waitForTimeout(400);
  await act();
  await shot(name);
  const wide = await page.locator('[data-cell-dialog]').evaluate((e) => { const box = e.parentElement!; return box.scrollWidth - box.clientWidth; });
  check(wide <= 1, `${name}: nothing sticks out sideways (${wide})`);
  await click('[data-cell-done]');
  await page.waitForSelector('[data-cell-dialog]', { state: 'detached' });
};

await click('[data-new-game]');
await click('[data-maps-open]');
await click('[data-map-new]');
await click('[data-new-size="13x9"]');
await page.waitForSelector('[data-map-canvas]');
await page.waitForTimeout(600);
await about();
await page.selectOption('[data-map-tier]', 'realm');
await page.selectOption('[data-map-goal]', 'conquest');
await draw();
await click('[data-mirror="sides"]');
for (const [tool, cell] of [['guard2', '1,4'], ['settlement', '3,3'], ['chest', '6,3'], ['treasure', '7,5']]) { await click(`[data-tool="${tool}"]`); await press(cell); }
await inWindow('1,4', 'straz', async () => { for (let i = 0; i < 3; i++) await page.locator('[data-guards-pool] .cell-pick').nth(i).click(); });
await inWindow('3,3', 'osada', async () => { await page.locator('[data-building="magic"] button').nth(2).click(); });
await inWindow('6,3', 'skrzynia', async () => { await page.locator('[data-artifact]').nth(4).click(); });
await inWindow('7,5', 'skarb', async () => { await click('[data-cell-dialog] [data-item="lightning"]'); });
await about();
await click('[data-start-of="dawn"]');
await page.waitForSelector('[data-cell-dialog]');
await page.fill('[data-start="gold"]', '15');
await click('[data-items-own]');
for (const k of ['resurrection', 'random']) await click(`[data-items-pool] [data-item="${k}"]`);
await page.waitForTimeout(300);
await shot('start');
await click('[data-cell-done]');
await page.waitForTimeout(700);
const map = await page.evaluate(() => (JSON.parse(localStorage.getItem('skd-player-maps')!) as Array<{ map: { cells: unknown[]; start: Record<string, { gold: number; items: string[] }> } }>)[0].map);
check(map.cells.length === 8, `eight settled hexes in the mirror (${map.cells.length})`);
check(JSON.stringify(map.start) === '{"dawn":{"gold":15,"items":["resurrection","random"]},"horde":{"gold":15,"items":["resurrection","random"]}}', `starts ${JSON.stringify(map.start)}`);
console.log('problems:', (await page.locator('[data-map-problems]').innerText()).replace(/\n/g, ' | '));
await shot('opis');
await draw();
await shot('edytor');
await click('[data-editor-back]');
await click('[data-map-play]');
await page.waitForSelector('[data-step="table"]');
await page.waitForTimeout(500);
await page.getByText(process.argv[3] === 'en' ? 'Start the game' : 'Rozpocznij grę').click();
await page.waitForFunction(() => !document.querySelector('.setup-screen'), null, { timeout: 30000 });
await page.waitForTimeout(2000);
await shot('gra');
check(errors.length === 0, `no errors on the page ${errors.slice(0, 3).join(' / ')}`);
await close();
console.log(fails.length ? `${fails.length} failed` : 'all fine');
process.exit(fails.length ? 1 : 0);
