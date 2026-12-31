// A film of units as the arena draws them, for the review form: moves, blows, hits, deaths, one after another (a clock of its own, so a slow computer shows the same).
//   npx tsx scripts/browser/pokaz.ts skyEagle,griffin .tmp/przeglad/media/ptaki.mp4 stand,move,attack,hit,die [columns = 2]
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { PORT, startServer } from './game';

const [ids, out, acts = 'attack', cols = '2'] = process.argv.slice(2);
const MS: Record<string, number> = { move: 2400, attack: 2100, hit: 1300, die: 2600, stand: 3200 };
const FPS = 25;
const stop = await startServer();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(cols) * 420, height: Math.ceil(ids.split(',').length / Number(cols)) * 230 } });
page.on('pageerror', (e) => console.log('ERROR', e.message));
await page.goto(`http://localhost:${PORT}/scripts/browser/harness/pokaz.html?ids=${ids}&cols=${cols}`);
await page.waitForFunction('window.ready');
await page.addStyleTag({ content: 'body{background:#56693f !important}' });
await page.clock.install();
await page.clock.pauseAt(Date.now() + 5000);
const film = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const shoot = async (ms: number) => {
  for (let t = 0; t < ms; t += 1000 / FPS) {
    film.stdin.write(await page.screenshot({ type: 'jpeg', quality: 92 }));
    await page.clock.runFor(1000 / FPS);
  }
};
await shoot(500);
for (const a of acts.split(',')) {
  await page.evaluate(`window.act('${a}')`);
  await shoot(MS[a]);
  if (a === 'hit') await page.evaluate("window.act('rest')");
}
film.stdin.end();
await new Promise((ok) => film.on('close', ok));
await browser.close();
await stop();
