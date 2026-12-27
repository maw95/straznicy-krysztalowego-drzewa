// The difficulty of a digital Potyczka (author 27.12.2026): five buttons on the wizard's map page, one choice for all the bots; the seats show it. Checks on
// each view: every name fits its button, nothing is wider than the screen, the icons load, the started game has the picked level at every bot.
// -> .tmp/trudnosc-<view>[-en]-<page>.png    Usage: npx tsx scripts/browser/trudnosc.ts [views=desktop,telefon,poziomo,laptop] [level=hell]
import { openGame, startServer, type View } from './game';

const views = (process.argv[2] ?? 'desktop,telefon,poziomo,laptop').split(',') as View[];
const level = process.argv[3] ?? 'hell';
const stop = await startServer();
const run = async (view: View, lang: string) => {
  const game = await openGame(lang === 'en' ? 'lang=en' : '', { view, scale: view === 'desktop' || view === 'laptop' ? 0.7 : 1 });
  const p = game.page;
  const name = `${view}${lang === 'en' ? '-en' : ''}`;
  try {
    await p.locator('[data-new-game]').click({ timeout: 90000 });
    await p.locator('[data-mode="pvp"]').click();
    await p.locator('[data-wizard-page="where"] .opt-card').first().click();
    await p.locator('[data-wizard-page="tier"] .opt-card').nth(2).click();
    await p.locator('[data-difficulty]').waitFor();
    const before = await p.locator('[data-difficulty]').getAttribute('data-difficulty');
    await p.locator(`[data-difficulty] [data-level="${level}"]`).click();
    await p.waitForTimeout(500);
    const names = await p.locator('[data-difficulty] .level-btn').evaluateAll((els) => els.map((e) => {
      const r = e.getBoundingClientRect();
      return `${e.textContent}${e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 ? ' OVERFLOW' : ''} ${Math.round(r.width)}x${Math.round(r.height)}@${Math.round(r.top)}`;
    }));
    const next = await p.evaluate(() => { const f = document.querySelector('.wizard-frame .scroll')!; return `${f.scrollHeight - f.clientHeight}`; });
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await p.locator('[data-difficulty]').scrollIntoViewIfNeeded();
    await p.screenshot({ path: `.tmp/trudnosc-${name}-mapa.png` });
    await p.locator('[data-wizard-next]').click();
    await p.locator('.wizard-frame .opt-card').first().click();
    await p.locator('select').first().waitFor();
    await p.waitForTimeout(500);
    const line = await p.locator('.difficulty-line').innerText();
    await p.screenshot({ path: `.tmp/trudnosc-${name}-stol.png` });
    if (lang === 'pl') {
      await p.locator('[data-add-seat]').first().click();
      await p.getByRole('button', { name: 'Rozpocznij grę' }).click();
      await p.waitForTimeout(1500);
    }
    const seats = lang === 'pl' ? await p.evaluate(() => JSON.parse(localStorage.getItem('skd-autosave') ?? 'null')?.setup?.seats?.map((s: { controller: string; botLevel?: string }) => `${s.controller}/${s.botLevel ?? '-'}`)) : '-';
    console.log(`${name}: default ${before}; ${names.join(' | ')}; the page scrolls by ${next}; wider than the screen by ${wide}; seats show "${line.replace(/\n/g, ' ')}"; game ${seats}; errors ${game.errors.length} ${game.errors.slice(0, 2)}`);
  } catch (e) {
    console.log(`${name}: FAIL ${String(e).slice(0, 300)}`, game.errors.slice(0, 2));
    await p.screenshot({ path: `.tmp/trudnosc-${name}-fail.png` });
  } finally {
    await game.close();
  }
};
await Promise.all(views.flatMap((v) => [run(v, 'pl'), ...(v === 'desktop' || v === 'telefon' ? [run(v, 'en')] : [])]));
await stop();
