// Backlog 108: a bot (Ala) walks into a guardian at the start while a person (Bartek) watches: the arena must not appear, the window
// "Trwa tura gracza Ala … toczy walkę" stands instead, and afterwards the map shows the result.
import { openGame } from './game';

const g = await openGame(`mode=pvp&mebot=1&steps=0&size=medium&growth=1&encounter=0&seed=${process.argv[2] ?? 2}`);
const { page } = g;
let arena = 0, fightWindow = 0, shot = false;
for (let i = 0; i < 60; i++) {
  const s = await page.evaluate(() => ({ arena: Boolean(document.querySelector('.arena-frame')), text: document.querySelector('[data-turn-wait]')?.textContent ?? '' }));
  if (s.arena) arena++;
  if (/toczy walkę/.test(s.text)) {
    fightWindow++;
    if (!shot) (await page.screenshot({ path: '.tmp/walka-bota.png' }), (shot = true));
  }
  await page.waitForTimeout(100);
}
const log = await page.evaluate(() => document.body.textContent?.match(/[^.]{0,80}(pokonał|wygrał|przegrał|walk)[^.]{0,60}/g)?.slice(0, 4));
console.log({ arena, fightWindow, log, errors: g.errors.slice(0, 5) });
await g.close();
