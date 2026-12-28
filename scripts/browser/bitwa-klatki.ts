// Watches a battle of two bots in the real arena and keeps a picture every 150 ms: how the attacks look in play (size, headroom over the top row, the moment of the blow).
// Usage: npx tsx scripts/browser/bitwa-klatki.ts [hero] [race] [seconds] [seed]   -> .tmp/bitwa/NNN.jpg
import { mkdirSync, rmSync } from 'node:fs';
import { openGame } from './game';

const [hero = 'goldDragon', race = 'dawn', seconds = '20', seed = '3'] = process.argv.slice(2);
rmSync('.tmp/bitwa', { recursive: true, force: true });
mkdirSync('.tmp/bitwa', { recursive: true });
const g = await openGame(`mode=arena&ruleset=digital&steps=60&until=battle&human=0&race=${race}&hero=${hero}&seed=${seed}`, { scale: 0.6 });
await g.page.locator('.arena-frame').waitFor({ timeout: 15000 });
const end = Date.now() + Number(seconds) * 1000;
let n = 0;
while (Date.now() < end) {
  const t = Date.now();
  await g.page.locator('.arena-frame').screenshot({ path: `.tmp/bitwa/${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 }).catch(() => undefined);
  await g.page.waitForTimeout(Math.max(0, 150 - (Date.now() - t)));
}
console.log(n, 'pictures', g.errors.slice(0, 3));
await g.close();
