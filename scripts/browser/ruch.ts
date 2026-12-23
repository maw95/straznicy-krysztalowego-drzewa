// The movement and the blow of units as the arena draws them, frame by frame: a contact sheet of screenshots of the harness page (a burrower dives and comes up, a flyer
// takes off and lands, a walker walks). Usage: npx tsx scripts/browser/ruch.ts sandWyrm,roc -> .tmp/ruch/NN.png
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { PORT, startServer } from './game';

const ids = process.argv[2] ?? 'sandWyrm,roc';
const stop = await startServer();
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 760, height: ids.split(',').length * 170 } });
const errors: string[] = [];
p.on('pageerror', (e) => errors.push(String(e)));
await p.goto(`http://localhost:${PORT}/scripts/browser/harness/ruch.html?ids=${ids}`);
mkdirSync('.tmp/ruch', { recursive: true });
const start = Date.now();
for (let i = 0; i < 24; i++) {
  await p.waitForTimeout(Math.max(0, 2600 + i * 360 - (Date.now() - start)));
  await p.screenshot({ path: `.tmp/ruch/${String(i).padStart(2, '0')}.png` });
}
console.log('klatki: .tmp/ruch/, błędy:', errors);
await browser.close();
await stop();
