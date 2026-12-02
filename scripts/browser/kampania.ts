// Click check of the story campaigns: the menu card, the five campaign buttons, a campaign's two columns (scenarios, story), the orders of the first
// scenario and its game with the opening story note, the name field (Wyrusz waits for a name) and the hall of fame (two sample lines). Screenshots -> .tmp/kampania-<view>-<step>.png. Usage: npx tsx scripts/browser/kampania.ts [campaign id]
import { openGame, type View } from './game';

const id = process.argv[2] ?? 'korzenie-switu';
for (const view of (process.env.VIEWS?.split(',') ?? ['desktop', 'malypoziomo']) as View[]) {
  const game = await openGame('', { view, scale: view === 'desktop' ? 0.6 : 1 });
  const p = game.page;
  try {
    await p.waitForTimeout(800);
    await p.evaluate((id) => localStorage.setItem('skd-campaign-hall', JSON.stringify([
      { run: 'a', campaign: id, name: 'Babcia Zosia', won: 8, points: 812, at: 1 },
      { run: 'b', campaign: id, name: 'Kuba', won: 3, points: 245, at: 2 },
    ])), id);
    await p.reload();
    await p.waitForTimeout(800);
    await p.locator('[data-new-game]').click();
    await p.locator('[data-campaign-open]').click();
    await p.locator('[data-campaigns]').waitFor();
    console.log(view, 'campaigns:', await p.locator('.campaign-pick').count());
    await p.screenshot({ path: `.tmp/kampania-${view}-wybor.png` });
    await p.locator(`button[data-campaign="${id}"]`).click();
    await p.locator('[data-campaign-about]').waitFor();
    console.log(view, 'scenarios:', await p.locator('[data-scenario]').count(), 'open:', await p.locator('[data-scenario][data-state="open"]').count(), 'hall lines:', await p.locator('[data-campaign-hall] tr').count());
    await p.screenshot({ path: `.tmp/kampania-${view}-lista.png` });
    await p.locator('[data-scenario][data-state="open"]').first().click();
    await p.locator('[data-scenario-intro]').waitFor();
    await p.waitForTimeout(400);
    console.log(view, 'start disabled without a name:', await p.locator('[data-scenario-start]').isDisabled());
    await p.locator('[data-campaign-name]').fill('Ala');
    await p.screenshot({ path: `.tmp/kampania-${view}-rozkazy.png` });
    await p.locator('[data-scenario-start]').click();
    await p.waitForTimeout(1500);
    const note = p.locator('[data-story]');
    console.log(view, 'story note on start:', await note.count(), (await note.count()) ? (await note.first().innerText()).slice(0, 60) : '');
    await p.screenshot({ path: `.tmp/kampania-${view}-start.png` });
    console.log(view, 'errors', game.errors);
  } catch (e) {
    console.log(view, 'FAIL', String(e).slice(0, 200));
    await p.screenshot({ path: `.tmp/kampania-${view}-stan.png` });
  } finally {
    await game.close();
  }
}
