// The attack of units as the arena plays it, frame by frame (a clock of its own, so a slow computer shows the same): a strip of pictures per unit and the moment of the blow.
//   npx tsx scripts/browser/atak.ts caveTroll,boar        -> .tmp/atak.png
//   FAR=1 npx tsx scripts/browser/atak.ts goldDragon      a target far away (shots, the breath of a dragon)
//   STEP=80 LEN=1600                                      milliseconds between the pictures and of the whole strip
//   DIE=1                                                 the death instead of the attack
import { chromium } from 'playwright';
import { PORT, startServer } from './game';

const ids = process.argv[2] ?? 'caveTroll';
const far = process.env.FAR === '1';
const step = Number(process.env.STEP ?? 130);
const len = Number(process.env.LEN ?? 1700);
const width = far ? 760 : 430;
const height = ids.split(',').length * 230;

const stop = await startServer();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`http://localhost:${PORT}/scripts/browser/harness/atak.html?ids=${ids}${far ? '&far=1' : ''}${process.env.DIE === '1' ? '&die=1' : ''}`);
await page.waitForFunction('window.ready');
await page.addStyleTag({ content: 'body{margin:0;background:#56693f}' });
await page.clock.install();
await page.clock.pauseAt(Date.now() + 5000);
const from = (await page.evaluate('window.strike(); performance.now()')) as number;
const shots: string[] = [];
for (let t = 0; t <= len; t += step) {
  shots.push((await page.screenshot({ scale: 'css' })).toString('base64'));
  await page.clock.runFor(step);
}
const impacts = (await page.evaluate('window.impacts')) as Record<string, number>;
console.log(Object.entries(impacts).map(([u, t]) => `${u}: the blow after ${Math.round(t - from)} ms`).join('\n') || 'no blow');
if (errors.length) console.log('ERRORS', errors);
const cols = far ? 3 : 5;
const strip = await browser.newPage({ viewport: { width: cols * width * 0.6, height: Math.ceil(shots.length / cols) * height * 0.6 } });
await strip.setContent(`<style>body{margin:0;font-size:0}img{width:${width * 0.6}px}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
await strip.screenshot({ path: '.tmp/atak.png' });
await browser.close();
await stop();
