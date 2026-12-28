// The world map in the goal Artefakt: a clicked hex gets no mark (the settlement picked on the list flashes, the arrows have a golden cursor), and the Artifact is a crown, on the map and in a hero's hands.
// -> .tmp/pole-klik*.png. Usage: npx tsx scripts/browser/pole-klik.ts
import { openGame } from './game';

const game = await openGame('steps=0&mode=pvp&seed=3&objective=artifact&kingdom=1&reveal=1', { view: 'desktop', scale: 1 });
const p = game.page;
const framed = () => p.locator('[data-hex-mark]').count();
try {
  p.setDefaultTimeout(5000);
  await p.locator('[data-handoff] button').first().click();
  await p.waitForTimeout(2500);
  const sign = p.locator('[data-artifact-sign]').first();
  console.log('artifact signs:', await p.locator('[data-artifact-sign]').count());
  await p.screenshot({ path: '.tmp/pole-klik.png' });
  const box = await sign.boundingBox();
  if (box) {
    await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await p.waitForTimeout(600);
    console.log('outlines after a click:', await framed());
    // A key after a click must not bring the browser's own focus ring on the hex.
    await p.keyboard.press('Shift');
    console.log('focus ring:', await p.evaluate(() => { const e = document.activeElement as HTMLElement; return e.matches('.hexbtn') ? getComputedStyle(e).outlineStyle : 'none (no hex has the focus)'; }));
    await p.screenshot({ path: '.tmp/pole-klik-po.png', clip: { x: box.x - 220, y: box.y - 200, width: 480, height: 440 } });
  }
  const row = p.locator('[data-settlement-link]').first();
  if (await row.count()) {
    await row.click();
    await p.waitForTimeout(500);
    console.log('marks after the list:', await framed());
    await p.screenshot({ path: '.tmp/pole-klik-lista.png' });
    await p.waitForTimeout(2200);
    console.log('outlines 2 s later:', await framed());
  } else console.log('no settlement on the list');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(300);
  console.log('marks with the arrows:', await framed());
  await p.screenshot({ path: '.tmp/pole-klik-kursor.png' });
  console.log('errors', game.errors);
} finally {
  await game.close();
}
