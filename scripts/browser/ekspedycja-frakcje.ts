// The Expedition with any hero: the choice grouped by faction, a run with a hero of the Iron Clan (the opponent is another faction), the battle starts.
// Screenshots in .tmp/: ekspedycja-wybor-<view>.png, ekspedycja-etap.png, ekspedycja-bitwa.png. Usage: npx tsx scripts/browser/ekspedycja-frakcje.ts [en]
import { clearDialogs, openGame } from './game';

const en = process.argv[2] === 'en';
for (const view of ['desktop', 'telefon'] as const) {
  const game = await openGame(en ? 'lang=en' : '', { view, scale: view === 'desktop' ? 0.6 : 1 });
  const p = game.page;
  try {
    await p.waitForTimeout(800);
    await p.locator('[data-new-game]').click();
    await p.locator('[data-expedition-open]').click();
    await p.locator('[data-expedition-heroes]').waitFor();
    const rows: string[] = [];
    for (const f of await p.locator('[data-expedition-factions] [data-faction]').evaluateAll((els) => els.map((e) => e.getAttribute('data-faction')!))) {
      await p.locator(`[data-expedition-factions] [data-faction="${f}"]`).click();
      rows.push(`${f}: ${await p.locator('[data-expedition-heroes] [data-hero]').count()}`);
    }
    console.log(view, 'rows:', rows.join(', '));
    console.log(view, 'intro:', (await p.locator('[data-expedition] .exp-intro').innerText()).slice(0, 220));
    await p.screenshot({ path: `.tmp/ekspedycja-wybor-${view}.png` });
    await p.locator('[data-expedition-factions] [data-faction="clans"]').click();
    await p.locator('[data-expedition-heroes] [data-hero="ironThane"]').click();
    await p.locator('[data-expedition-new]').click();
    await p.locator('[data-expedition-run]').waitFor();
    console.log(view, 'run page:', (await p.locator('[data-expedition-run]').innerText()).replace(/\n+/g, ' | ').slice(0, 260));
    if (view === 'desktop') {
      await p.screenshot({ path: '.tmp/ekspedycja-etap.png' });
      await p.locator('[data-expedition-fight]').click();
      await p.waitForTimeout(1500);
      await clearDialogs(p);
      await p.waitForTimeout(500);
      await p.screenshot({ path: '.tmp/ekspedycja-bitwa.png' });
    }
    console.log(view, 'errors', game.errors);
  } catch (e) {
    console.log(view, 'FAIL', String(e).slice(0, 300));
    await p.screenshot({ path: `.tmp/ekspedycja-frakcje-stan-${view}.png` });
  } finally {
    await game.close();
  }
}
