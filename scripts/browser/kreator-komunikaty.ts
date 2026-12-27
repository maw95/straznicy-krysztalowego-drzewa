// The map editor's notes: a round, a conversation when a hero comes to a hex; then a game that tells them.
// `npx tsx scripts/browser/kreator-komunikaty.ts [desktop|telefon|poziomo] [pl|en]`; pictures in .tmp/komunikaty-<view>-*.jpg

import { openGame, type View } from './game';

const view = (process.argv[2] ?? 'desktop') as View;
const { page, errors, close } = await openGame(`lang=${process.argv[3] ?? 'pl'}`, { view, scale: 1 });
const fails: string[] = [];
const check = (ok: boolean, what: string) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) fails.push(what); };
const shot = (name: string) => page.screenshot({ path: `.tmp/komunikaty-${view}-${name}.jpg`, type: 'jpeg', quality: 70, timeout: 60000 }).catch(() => undefined);
const click = (sel: string) => page.locator(sel).first().click({ timeout: 10000 });
const press = async (cell: string) => { const b = (await page.locator(`[data-cell="${cell}"] polygon`).first().boundingBox())!; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const about = async () => { if (await page.locator('[data-page-about]').isVisible()) await click('[data-page-about]'); };

await click('[data-new-game]');
await click('[data-maps-open]');
await click('[data-map-new]');
await click('[data-new-size="13x9"]');
await page.waitForSelector('[data-map-canvas]');
await page.waitForTimeout(600);
await about();
await page.selectOption('[data-map-goal]', 'control');
if (await page.locator('[data-page-draw]').isVisible()) await click('[data-page-draw]');
await click('[data-mirror="sides"]');
await about();
await click('[data-note-add]');
await page.waitForSelector('[data-note-dialog]');
await page.fill('[data-note-round]', '1');
await page.fill('[data-note-text]', 'Mgła opada na dolinę.');
await page.waitForTimeout(300);
await shot('runda');
await click('[data-note-done]');
await page.waitForSelector('[data-note-dialog]', { state: 'detached' });
await click('[data-note-add]');
await page.waitForSelector('[data-note-dialog]');
await page.selectOption('[data-note-event]', 'enter');
await page.fill('[data-note-text]', 'Kto tu wchodzi?');
await page.selectOption('[data-note-who]', 'kraken');
await click('[data-note-add-line]');
await page.locator('[data-note-text]').nth(1).fill('To ja, i nie boję się ciebie.');
await page.locator('[data-note-who]').nth(1).selectOption('hero');
await click('[data-note-preview]');
await page.waitForSelector('[data-story="kraken"]');
await page.waitForTimeout(500);
await shot('podglad');
await click('[data-story-skip]');
await page.waitForSelector('[data-story]', { state: 'detached' });
await click('[data-note-pick]');
await page.waitForSelector('[data-note-picking]');
await page.waitForTimeout(400);
for (const c of ['4,1', '3,0', '5,0']) await press(c);
check((await page.locator('[data-picked]').count()) === 6, 'six hexes pointed out, with the mirror');
await shot('pola');
await click('[data-note-picked]');
await page.waitForSelector('[data-note-dialog]');
await page.waitForTimeout(400);
check((await page.locator('[data-note-hexes]').getAttribute('data-note-hexes')) === '6', 'back in the window with the hexes');
const wide = await page.locator('[data-note-dialog]').evaluate((e) => e.parentElement!.scrollWidth - e.parentElement!.clientWidth);
check(wide <= 1, `nothing sticks out sideways (${wide})`);
await shot('rozmowa');
await click('[data-note-done]');
await page.waitForTimeout(700);
await page.locator('[data-notes]').scrollIntoViewIfNeeded();
await shot('lista');
await page.reload();
await page.waitForTimeout(800);
if (await page.locator('[data-new-game]').count() === 0) await page.locator('[data-title-start], .title-start').first().click().catch(() => undefined);
await click('[data-new-game]');
await click('[data-maps-open]');
await click('[data-map-play]');
await page.waitForSelector('[data-step="table"]');
await page.waitForTimeout(500);
await page.getByText(process.argv[3] === 'en' ? 'Start the game' : 'Rozpocznij grę').click();
await page.waitForSelector('[data-story="narrator"]', { timeout: 30000 });
// An upright phone asks to be turned first.
if (await page.locator('[data-rotate-prompt] button').count()) await click('[data-rotate-prompt] button');
check((await page.locator('[data-story]').innerText()).includes('gła opada na dolinę.'), 'the note of the first round');
await page.waitForTimeout(700);
await shot('gra-runda');
await page.locator('[data-story] button[data-enter]').click();
await page.waitForSelector('[data-story]', { state: 'detached' });
// The first hero steps out of its base, whichever side it is on.
await page.waitForTimeout(500);
for (const hex of ['-1,4', '9,4']) {
  if (await page.locator('[data-story]').count()) break;
  await page.locator(`[data-hex="${hex}"]`).first().click({ timeout: 3000 }).catch(() => undefined);
  await page.waitForTimeout(1500);
}
check((await page.locator('[data-story="kraken"]').count()) === 1, 'the conversation when the hero comes to the hex');
await shot('gra-rozmowa');
check(errors.length === 0, `no errors on the page ${errors.slice(0, 3).join(' / ')}`);
await close();
console.log(fails.length ? `${fails.length} failed` : 'all fine');
process.exit(fails.length ? 1 : 0);
