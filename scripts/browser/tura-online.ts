// Backlog 107 and 108 online: a person against a bot at an online table. After the person ends the turn the window "Trwa tura gracza …" stands
// in the middle, and the bot's battles are not drawn (no arena while the window is up). Scratch server first (see wlasny-online.ts), then:
//   npx tsx scripts/browser/tura-online.ts <file with the registration answer> [turns = 6]
import { readFileSync } from 'node:fs';
import { openGame } from './game';

const URL = process.env.SERVER_URL ?? 'http://localhost:8090';
const { token } = JSON.parse(readFileSync(process.argv[2], 'utf8').trim().split('\n')[0]) as { token: string };
const turns = Number(process.argv[3] ?? 6);
const game = await openGame('', { serverUrl: URL, token, scale: 1 });
const p = game.page;
try {
  await p.waitForTimeout(3000);
  await p.getByRole('button', { name: 'Nowa gra', exact: true }).click();
  await p.waitForTimeout(500);
  const pick = async (name: string) => { await p.locator('.opt-card-title', { hasText: new RegExp(`^${name}$`) }).click(); await p.waitForTimeout(300); };
  await pick('Potyczka');
  await pick(process.env.TIER_NAME ?? 'Wyprawa');
  // The goal page (Wyprawa and up) needs a pick; the other pages go on with Dalej.
  for (let i = 0; i < 8 && !(await p.getByLabel('Kto gra').count()); i++) {
    if (await p.getByText('Jaki cel gry?').count()) await pick(process.env.GOAL_NAME ?? 'Kryształy do Drzewa');
    else if (await p.locator('[data-wizard-next]').count()) await p.locator('[data-wizard-next]').click();
    await p.waitForTimeout(800);
  }
  await p.screenshot({ path: '.tmp/online-wiz.png' });
  await p.getByLabel('Kto gra').nth(1).selectOption('bot', { timeout: 5000 });
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Zajmij miejsce' }).first().click();
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Zacznij|Start|Rozpocznij/ }).first().click();
  await p.waitForTimeout(4000);
  let waitSeen = 0, arenaUnderWait = 0, text = '';
  for (let t = 0; t < turns; t++) {
    // The person's turn (if the bot started, wait for it).
    for (let i = 0; i < 300; i++) {
      const s = await p.evaluate(() => ({ wait: Boolean(document.querySelector('[data-turn-wait]')), arena: Boolean(document.querySelector('.arena-frame')), text: document.querySelector('[data-turn-wait]')?.textContent ?? '' }));
      if (s.wait) { waitSeen++; text = s.text; if (s.arena) arenaUnderWait++; }
      const mine = await p.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Zakończ turę' && !(b as HTMLButtonElement).disabled && (b as HTMLElement).offsetParent));
      if (mine && !s.wait) break;
      await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /^(Dalej|OK|Zamknij)$/.test(x.textContent?.trim() ?? '')); (b as HTMLButtonElement | undefined)?.click(); });
      await p.waitForTimeout(150);
    }
    await p.evaluate(() => { const all = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Zakończ turę' && (b as HTMLElement).offsetParent); (all[0] as HTMLButtonElement | undefined)?.click(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const all = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Zakończ turę' && (b as HTMLElement).offsetParent); if (all.length > 1) (all[all.length - 1] as HTMLButtonElement).click(); });
  }
  console.log({ waitSeen, arenaUnderWait, text, errors: game.errors.slice(0, 5) });
} finally {
  await game.close();
}
