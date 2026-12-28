// Click check: what the browser plays when a treasure and a spell are used in a battle (every Audio.play is recorded), and that nothing flies from the
// unit whose turn it is. Usage: npx tsx scripts/browser/dzwieki-magii.ts
import { openGame } from './game';

const game = await openGame('steps=0&seed=3&size=medium&realm=1&players=1&dev=1', { scale: 1 });
try {
  const p = game.page;
  p.setDefaultTimeout(6000);
  await p.evaluate(`(() => { window.__heard = []; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__heard.push(this.src.split('/').pop()); return play.call(this); }; })()`);
  const heard = () => p.evaluate(`window.__heard.splice(0).filter((x) => x !== 'ui_click.mp3' && x !== 'footstep_walk.mp3')`);
  const files = () => p.evaluate(`performance.getEntriesByType('resource').filter((r) => /magic_|item_/.test(r.name)).map((r) => r.name.split('/').pop() + ' ' + r.responseStatus)`);
  for (const kind of ['lightning', 'damage_scroll']) {
    await p.locator('[data-dev-panel] select').filter({ has: p.locator(`option[value="${kind}"]`) }).selectOption(kind);
    await p.locator('[data-dev="treasure"]').click();
    await p.getByRole('button', { name: 'Do ekwipunku' }).click();
  }
  await p.locator('[data-dev-scene="spellbook"]').click();
  await p.locator('[data-dev-min]').click();
  const go = p.getByRole('button', { name: 'Do bitwy!' });
  if (await go.count()) {
    const cards = go.locator('xpath=preceding-sibling::div[1]/button');
    await cards.nth(0).click();
    await cards.nth(1).click();
    await go.click();
  }
  const ready = p.getByRole('button', { name: /Gotowe/ });
  await ready.waitFor({ timeout: 10000 }).catch(() => undefined);
  if (await ready.count()) await ready.first().click();
  const end = p.getByRole('button', { name: 'Koniec', exact: true });
  for (let i = 0; i < 30 && !(await p.locator('[data-spell-btn]').count()); i++) {
    if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
    await p.waitForTimeout(700);
  }
  // The enemies' ids are read from the aims of a spell on an enemy.
  const cast = async (id: string) => {
    await p.locator('[data-spell-btn]').click();
    await p.locator(`[data-spell="${id}"]`).click();
    await p.locator('[data-spell-aim]').first().waitFor({ state: 'attached' });
  };
  await cast('thunder');
  const aim = await p.locator('[data-spell-aim]').first().boundingBox();
  const at = { x: aim!.x + aim!.width / 2, y: aim!.y + aim!.height / 2 };
  await p.keyboard.press('Escape');
  const use = async (kind: string) => {
    await p.locator('[data-treasure-btn]').click();
    await p.locator(`[data-item-slot="${kind}"]`).click();
    await heard();
    await p.waitForTimeout(900); // the chest fades out first
    await p.mouse.click(at.x, at.y);
    const done = p.getByRole('button', { name: 'Gotowe', exact: true });
    await p.waitForTimeout(150);
    if (await done.count()) await done.click();
    await p.waitForTimeout(500);
    await p.screenshot({ path: `.tmp/dzwieki-${kind}.png` });
    console.log(kind, '->', await heard(), '| projectiles', await p.locator('.projectile').count());
  };
  await use('damage_scroll');
  await use('lightning');
  await cast('thunder');
  await p.waitForTimeout(900);
  await heard();
  await p.mouse.click(at.x, at.y);
  await p.waitForTimeout(500);
  console.log('spell thunder ->', await heard(), '| fx', await p.locator('[data-fx]').count());
  console.log('files', await files(), '| errors', game.errors);
} catch (e) {
  console.log('FAIL', String(e).slice(0, 500));
  await game.page.screenshot({ path: '.tmp/dzwieki-stan.png' });
} finally {
  await game.close();
}
