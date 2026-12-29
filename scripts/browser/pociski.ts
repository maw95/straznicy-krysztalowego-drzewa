// Films the shots of a battle of two bots, or a spell cast from the test panel (real time, every painted frame), for looking at projectiles and spell effects.
//   npx tsx scripts/browser/pociski.ts shots <hero> <race> <supports,...> [seconds] [seed]   -> .tmp/pociski/<hero>.mp4
//   npx tsx scripts/browser/pociski.ts spell <spell id>                                       -> .tmp/pociski/<spell>.mp4
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import type { Page } from 'playwright';
import { openGame } from './game';

const [what, id, race = 'dawn', supports = '', seconds = '20', seed = '3'] = process.argv.slice(2);
const dir = `.tmp/pociski/${id}`;
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

/** Records the page until the returned function is called; that one makes the film, cropped to the arena. */
async function film(p: Page) {
  const cdp = await p.context().newCDPSession(p);
  const at: number[] = [];
  cdp.on('Page.screencastFrame', (f) => {
    writeFileSync(`${dir}/${String(at.length).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
    at.push(f.metadata.timestamp ?? 0);
    void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 });
  return async () => {
    const box = await p.locator('.arena-frame').boundingBox().catch(() => null);
    await cdp.send('Page.stopScreencast');
    const list = at.map((t, i) => `file '${String(i).padStart(5, '0')}.jpg'\nduration ${Math.max(0.001, (at[i + 1] ?? t + 0.04) - t).toFixed(4)}`).join('\n');
    writeFileSync(`${dir}/list.txt`, list);
    const crop = box ? `crop=${Math.floor(box.width / 2) * 2}:${Math.floor(box.height / 2) * 2}:${Math.max(0, Math.floor(box.x))}:${Math.max(0, Math.floor(box.y))},` : '';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', `${dir}/list.txt`, '-vf', `${crop}fps=30`, '-pix_fmt', 'yuv420p', '-crf', '21', `.tmp/pociski/${id}.mp4`]);
    console.log(at.length, 'frames ->', `.tmp/pociski/${id}.mp4`);
    return at;
  };
}

const g = await openGame(what === 'shots' ? `mode=arena&ruleset=digital&steps=60&until=battle&human=0&race=${race}&hero=${id}&supports=${supports}&seed=${seed}` : 'steps=0&seed=3&size=medium&realm=1&players=1&dev=1', { scale: 1 });
const p = g.page;
try {
  if (what === 'shots') {
    await p.locator('.arena-frame').waitFor({ timeout: 15000 });
    // Which shots were seen, and how long after the shot the damage number came.
    await p.evaluate(() => {
      const w = window as unknown as { shots: Array<[string, number, string]> };
      w.shots = [];
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        if (n.dataset.shot) w.shots.push([n.dataset.shot, Math.round(performance.timeOrigin + performance.now()), n.style.getPropertyValue('--fly')]);
        else if (n.classList.contains('dmg')) w.shots.push(['damage', Math.round(performance.timeOrigin + performance.now()), '']);
      }))).observe(document.body, { childList: true, subtree: true });
    });
    const stop = await film(p);
    await p.waitForTimeout(Number(seconds) * 1000);
    const at = await stop();
    // [what, second of the film, frame, flight time]
    const seen = await p.evaluate(() => (window as unknown as { shots: Array<[string, number, string]> }).shots);
    console.log(JSON.stringify(seen.map(([k, t, fly]) => [k, Number((t / 1000 - at[0]).toFixed(2)), at.findIndex((x) => x * 1000 >= t), fly])));
  } else {
    await p.locator('[data-dev-panel]').waitFor({ timeout: 10000 });
    await p.locator('[data-dev-scene="elementalBook"]').click();
    const go = p.getByRole('button', { name: 'Do bitwy!' });
    if (await go.count()) {
      const cards = go.locator('xpath=preceding-sibling::div[1]/button');
      await cards.nth(0).click();
      await cards.nth(1).click();
      await go.click();
    }
    const ready = p.getByRole('button', { name: /Gotowe/ });
    const end = p.getByRole('button', { name: 'Koniec', exact: true });
    for (let i = 0; i < 40 && !(await p.locator('[data-spell-btn]').count()); i++) {
      if (await ready.count()) await ready.first().click().catch(() => undefined);
      if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
      await p.waitForTimeout(800);
    }
    await p.locator('[data-spell-btn]').click();
    await p.locator('[data-spell-list]').waitFor();
    for (const to of ['Następna strona', 'Poprzednia strona']) for (let i = 0; i < 6 && !(await p.locator(`[data-spell="${id}"]`).count()); i++) await p.getByRole('button', { name: to }).click();
    await p.locator(`[data-spell="${id}"]`).click();
    await p.locator('[data-spell-list]').waitFor({ state: 'detached' });
    const box = (await p.locator('[data-spell-aim]').first().boundingBox())!;
    const stop = await film(p);
    await p.waitForTimeout(400);
    await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await p.waitForTimeout(150);
    console.log('fx:', await p.locator('[data-fx]').evaluateAll((els) => els.map((e) => e.getAttribute('data-fx'))));
    await p.waitForTimeout(2300);
    await stop();
  }
  if (g.errors.length) console.log(g.errors.slice(0, 5).join('\n'));
} finally {
  await g.close();
}
