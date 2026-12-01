// Backlog 107 and 108: a person against a bot. After the person ends the turn the window "Trwa tura gracza Bartek" stands in the middle,
// and the bot's battles (against guardians) are not shown: the arena never appears while the bot moves, only the map.
// Usage: npx tsx scripts/browser/tura-bota.ts [seed = 3] [turns = 6]
import { openGame } from './game';

const seed = Number(process.argv[2] ?? 3);
const turns = Number(process.argv[3] ?? 6);
const g = await openGame(`mode=pvp&foebot=1&steps=0&size=${process.env.SIZE ?? 'short'}&${process.env.TIER ?? 'growth'}=1&seed=${seed}`);
const { page } = g;
let shots = 0;
let arenaInBotTurn = 0;
let windowSeen = 0;
let botBattles = 0;
for (let t = 0; t < turns; t++) {
  // The person's turn: end it (and confirm when there are move points left).
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => /Zakończ turę/.test(b.textContent ?? '') && !(b as HTMLButtonElement).disabled && (b as HTMLElement).offsetParent);
    (btn as HTMLButtonElement | undefined)?.click();
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    // The confirmation ("move points left") comes after the panel's button in the page: click the last one.
    const all = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Zakończ turę' && (b as HTMLElement).offsetParent);
    if (all.length > 1) (all[all.length - 1] as HTMLButtonElement).click();
  });
  // While the bot moves: sample the screen.
  for (let i = 0; i < 200; i++) {
    const s = await page.evaluate(() => ({
      wait: Boolean(document.querySelector('[data-turn-wait]')),
      text: document.querySelector('[data-turn-wait]')?.textContent ?? '',
      arena: Boolean(document.querySelector('.arena-frame')),
      battleText: /toczy walkę/.test(document.querySelector('[data-turn-wait]')?.textContent ?? ''),
      over: /Koniec gry|zwycięstwo|Zwycięstwo/.test(document.body.textContent ?? '') && !document.querySelector('[data-turn-wait]'),
    }));
    if (s.wait) windowSeen++;
    if (s.battleText) botBattles++;
    if (s.arena && s.wait) arenaInBotTurn++;
    if (s.wait && (shots < 1 || (s.battleText && shots < 3))) { await page.screenshot({ path: `.tmp/tura-bota-${shots++}.png` }); console.log('okno:', s.text); }
    // Back to the person: the window is gone.
    const mine = await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => /Zakończ turę/.test(b.textContent ?? '') && !(b as HTMLButtonElement).disabled && (b as HTMLElement).offsetParent));
    if (mine && !s.wait && i > 2) break;
    // Results of the person's own battles: close them so the game goes on.
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /^(Dalej|OK|Zamknij)$/.test(x.textContent?.trim() ?? '')); (b as HTMLButtonElement | undefined)?.click(); });
    await page.waitForTimeout(150);
  }
}
console.log({ windowSeen, botBattleSamples: botBattles, arenaShownInBotBattle: arenaInBotTurn, errors: g.errors.slice(0, 5) });
await g.close();
