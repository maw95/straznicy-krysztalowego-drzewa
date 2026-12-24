// The map editor from the menu to a game on the map: strokes by mouse (or finger), the mirror, undo, a reload, sharing by code, the bots' trial, the start.
// `npx tsx scripts/browser/kreator-map.ts [desktop|poziomo|niskipoziomo|telefon] [en]`; pictures in .tmp/kreator-<view>-*.jpg

import { openGame, type View } from './game';

const view = (process.argv[2] ?? 'desktop') as View;
const lang = process.argv[3] === 'en' ? 'en' : 'pl';
const { page, errors, close } = await openGame(`lang=${lang}`, { view, scale: 1 });
const fails: string[] = [];
const check = (ok: boolean, what: string) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) fails.push(what); };
const shot = (name: string) => page.screenshot({ path: `.tmp/kreator-${view}-${name}.jpg`, type: 'jpeg', quality: 70, timeout: 60000 }).catch((e) => console.log('no picture', name, String(e).slice(0, 60)));
const click = (sel: string) => page.locator(sel).first().click({ timeout: 10000 });
const ground = (cell: string) => page.evaluate(([c]) => document.querySelector(`[data-cell="${c}"] polygon`)?.getAttribute('fill'), [cell]);
const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('skd-player-maps') ?? '[]') as Array<{ map: { name: string; rows: string[]; things: string[] } }>);
/** Presses in the middle of the hexes, in one stroke. */
const press = async (...cells: string[]) => {
  const at = [];
  for (const c of cells) { const b = (await page.locator(`[data-cell="${c}"] polygon`).first().boundingBox())!; at.push([b.x + b.width / 2, b.y + b.height / 2]); }
  await page.mouse.move(at[0][0], at[0][1]);
  await page.mouse.down();
  for (const [x, y] of at.slice(1)) await page.mouse.move(x, y, { steps: 4 });
  await page.mouse.up();
};

await click('[data-new-game]');
await click('[data-maps-open]');
await shot('lista-pusta');
await click('[data-map-new]');
await click('[data-new-size="13x9"]');
await page.waitForSelector('[data-map-canvas]');
await page.waitForTimeout(600);
const under = await page.evaluate(() => [...document.querySelectorAll('.map-bar button, .map-options button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) && !b.closest('.map-options'); }).map((b) => b.textContent));
check(under.length === 0, `the bar fits (${under})`);
const box = (await page.locator('[data-map-canvas]').boundingBox())!;
check(box.width > 200 && box.height > 120, `the map is ${Math.round(box.width)}x${Math.round(box.height)}`);

await press('2,1', '2,4');
check((await ground('2,3')) === 'url(#ground-35)' && (await ground('2,2')) === 'url(#ground-35)', 'a dragged stroke paints a line');
await click('[data-undo]');
check((await ground('2,3')) !== 'url(#ground-35)', 'undo takes the whole stroke');
await click('[data-redo]');
check((await ground('2,3')) === 'url(#ground-35)', 'redo');
await click('[data-undo]');
await click('[data-mirror="turn"]');
await click('[data-tool="~"]');
await press('0,5', '1,5', '2,5');
check((await ground('8,7')) === 'url(#ground-126)', 'the mirror paints the other half');
await click('[data-tool="settlement"]');
await press('2,3');
await click('[data-tool="gold"]');
await press('6,2');
await click('[data-tool="guard2"]');
await press('1,2');
await click('[data-tool="chest"]');
await press('7,4');
await click('[data-tool=";"]');
await press('3,2', '3,3');
if (view !== 'desktop') {
  await click('[data-tool="#"]');
  const b = (await page.locator('[data-cell="8,1"] polygon').first().boundingBox())!;
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  check((await ground('8,1')) === 'url(#ground-35)', 'a finger paints');
}
await shot('edytor');
if (await page.locator('[data-page-about]').isVisible()) await click('[data-page-about]');
await page.fill('[data-map-name]', 'Próbna dolina');
await page.fill('[data-map-story]', 'Dawno temu w tej dolinie zgubił się Bajdurka.');
await page.selectOption('[data-map-tier]', 'kingdom');
await page.selectOption('[data-map-goal]', 'control');
await click('[data-trial-start]');
await page.waitForFunction(() => document.querySelector('[data-trial-result]')?.getAttribute('data-games') === '20', null, { timeout: 120000 });
console.log((await page.locator('[data-trial-result]').innerText()).replace(/\n/g, ' | '));
console.log('problems:', (await page.locator('[data-map-problems]').innerText()).replace(/\n/g, ' | '));
await shot('opis');
await page.waitForTimeout(600);
const [first] = await stored();
check(first?.map.name === 'Próbna dolina' && first.map.things.join('').includes('S'), 'the map is kept by itself');

await click('[data-editor-back]');
await page.waitForSelector('[data-map-share]');
await page.waitForTimeout(500);
await shot('lista');
await click('[data-map-share]');
await page.waitForFunction(() => (document.querySelector('[data-map-code]') as HTMLTextAreaElement | null)?.value.startsWith('GM1-'));
const code = await page.locator('[data-map-code]').inputValue();
console.log('code length', code.length);
await page.locator('.overlay button', { hasText: lang === 'en' ? 'Close' : 'Zamknij' }).first().click();
await page.waitForTimeout(500);
await click('[data-map-import]');
await page.fill('[data-import-code]', code);
await click('[data-import-go]');
await page.waitForTimeout(700);
check((await stored()).length === 2, 'a map comes in from a code');

await click('[data-map-play]');
await page.waitForSelector('[data-step="table"]');
await page.waitForTimeout(600);
await page.getByText(lang === 'en' ? 'Start the game' : 'Rozpocznij grę').click();
await page.waitForFunction(() => !document.querySelector('.setup-screen'), null, { timeout: 30000 });
await page.waitForTimeout(2500);
await shot('gra');
const text = await page.evaluate(() => document.body.innerText);
check(text.includes('zgubił się Bajdurka'), "the author's story opens the game");
check(errors.length === 0, `no errors on the page ${errors.slice(0, 3).join(' / ')}`);
await close();
console.log(fails.length ? `${fails.length} failed` : 'all fine');
process.exit(fails.length ? 1 : 0);
