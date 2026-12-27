// Życie is always a heart on the screen: no text node may hold the bare letter "Ż" (or "HP" in English). Goes through the rules window, a battle with the
// spell book and the settlement. Screenshots: .tmp/serca-*.png. Usage: npx tsx scripts/browser/serca.ts [en]
import { openGame, startServer, type Game } from './game';

const en = process.argv[2] === 'en';
const lang = en ? '&lang=en' : '';
const stop = await startServer();
const bare = async (g: Game, where: string) => {
  const found = await g.page.evaluate((word) => {
    const re = new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, 'u');
    const out: string[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (re.test(walk.currentNode.textContent ?? '') && !walk.currentNode.parentElement?.closest('script,style')) out.push(walk.currentNode.parentElement!.textContent!.slice(0, 120));
    return out;
  }, en ? 'HP' : 'Ż');
  console.log(found.length ? 'BARE' : 'ok', where, found.join(' | '));
};
const rules = async () => {
  const g = await openGame(`steps=0&seed=3&players=1${lang}`, { scale: 0.7 });
  g.page.setDefaultTimeout(15000);
  await g.page.waitForTimeout(800);
  await g.page.keyboard.press('r');
  for (const [i, tab] of ['rules', 'manual', 'units', 'treasures', 'artifacts', 'spells', 'places'].entries()) {
    await g.page.locator('.rules-tabs .btn').nth(i).click();
    await g.page.waitForTimeout(400);
    await bare(g, tab);
  }
  await g.page.locator('.rules-tabs .btn').nth(5).click();
  await g.page.locator('[data-filter="circle-4"]').click();
  await g.page.locator('[data-rules-spell="crystalCitadel"]').scrollIntoViewIfNeeded();
  await g.page.screenshot({ path: '.tmp/serca-czary.png' });
  await g.close();
};
const battle = async () => {
  const g = await openGame(`steps=400&until=battle&mode=pvp&seed=3&realm=1&empire=1${lang}`, { scale: 0.7 });
  g.page.setDefaultTimeout(15000);
  await g.page.waitForTimeout(1500);
  await bare(g, 'battle');
  await g.page.keyboard.press('d');
  await g.page.waitForTimeout(500);
  await bare(g, 'log');
  await g.page.screenshot({ path: '.tmp/serca-dziennik.png' });
  await g.close();
};
const town = async () => {
  const g = await openGame(`steps=0&seed=3&size=long&empire=1&gold=30&players=1${lang}`, { scale: 0.7 });
  g.page.setDefaultTimeout(15000);
  await g.page.waitForTimeout(800);
  await g.page.locator('[data-enter-settlement]').first().click();
  await g.page.locator('[data-building="council"]').click();
  await g.page.waitForTimeout(500);
  await bare(g, 'settlement council');
  await g.close();
};
await Promise.all([rules, battle, town].map((f) => f().catch((e) => console.log(f.name, 'FAILED', String(e).slice(0, 300)))));
await stop();
