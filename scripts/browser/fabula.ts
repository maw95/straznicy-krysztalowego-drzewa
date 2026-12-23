// The windows of the story during a game: the narrator's page and a scene of characters, on a desktop and on a phone. [VIEWS=desktop] npx tsx scripts/browser/fabula.ts
import { openGame } from './game';

const views = (process.env.VIEWS ?? 'desktop,telefon,poziomo').split(',') as Array<'desktop' | 'telefon' | 'poziomo'>;
for (const view of views) {
  const game = await openGame('', { view });
  const p = game.page;
  try {
    // The second scenario of the first campaign: a note of the narrator on the start, a scene in the second round.
    await p.evaluate(() => localStorage.setItem('skd-campaign', JSON.stringify({ 'korzenie-switu': ['zwiedly-lisc'] })));
    await p.reload();
    await p.locator('[data-new-game]').click();
    await p.locator('[data-campaign-open]').click();
    await p.locator('button[data-campaign="korzenie-switu"]').click();
    await p.locator('[data-scenario="serce-korzenia"]').click();
    await p.locator('[data-campaign-name]').fill('Ala');
    await p.locator('[data-scenario-start]').click();
    const story = p.locator('[data-story]');
    if (view === 'telefon') await p.locator('button', { hasText: 'Graj w pionie' }).click({ timeout: 8000 });
    for (let shot = 0, turns = 0; shot < 5 && turns < 8; ) {
      await story.waitFor({ timeout: 4000 }).catch(() => undefined);
      if (!(await story.count())) {
        turns += 1;
        await p.locator('button', { hasText: 'Zakończ turę' }).first().click({ timeout: 4000 }).catch(() => undefined);
        // Ending a turn with movement left asks first.
        await p.locator('.overlay button[data-enter]').first().click({ timeout: 800 }).catch(() => undefined);
        continue;
      }
      await p.waitForTimeout(700);
      const fits = await story.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; });
      console.log(view, shot, await story.getAttribute('data-story'), 'fits', fits);
      await p.screenshot({ path: `.tmp/fabula-${view}-${shot}.png` });
      await story.locator('[data-enter]').click();
      await p.waitForTimeout(500);
      shot += 1;
    }
    console.log(view, 'errors', game.errors.filter((e) => !/CONNECTION/.test(e)));
  } catch (e) {
    console.log(view, 'FAIL', String(e).slice(0, 300));
  } finally {
    await game.close();
  }
}
process.exit(0);
