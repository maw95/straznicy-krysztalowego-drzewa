// The faction side of the choice screens: every support of every faction has its own description and it fits the lower window without scrolling.
// One browser per view, all at once. Screenshots: .tmp/opisy-<view>.png. Usage: npx tsx scripts/browser/opisy-pomocnikow.ts [en]
import { openGame, startServer, type View } from './game';

const en = process.argv[2] === 'en';
const stop = await startServer();
const check = async (view: View) => {
  const game = await openGame(en ? 'lang=en' : '', { view, scale: view === 'telefon' ? 1 : 0.6 });
  const p = game.page;
  try {
    await p.waitForTimeout(800);
    await p.locator('[data-new-game]').click();
    await p.locator('[data-expedition-open]').click();
    await p.locator('[data-expedition-heroes]').waitFor();
    const factions = await p.locator('[data-expedition-factions] [data-faction]').evaluateAll((els) => els.map((e) => e.getAttribute('data-faction')!).filter((f) => f !== 'random'));
    let seen = 0;
    const bad: string[] = [];
    for (const f of factions) {
      await p.locator(`[data-expedition-factions] [data-faction="${f}"]`).click();
      await p.mouse.move(0, 0); // on a phone the page scrolls to the card: a portrait coming under a resting pointer would be looked at instead
      const rows = await p.evaluate(async () => {
        const out: { u: string; over: number; letters: number }[] = [];
        for (const b of Array.from(document.querySelectorAll<HTMLElement>('.faction-panel [data-look]'))) {
          b.click();
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const look = document.querySelector(`[data-unit-look="${b.dataset.look}"]`);
          const box = look?.closest('.scroll');
          out.push({ u: b.dataset.look!, over: box ? box.scrollHeight - box.clientHeight : 999, letters: look?.querySelector('[data-hero-lore]')?.textContent?.length ?? 0 });
        }
        return out;
      });
      seen += rows.length;
      bad.push(...rows.filter((r) => r.over > 1 || r.letters < 90).map((r) => `${r.u} (+${r.over}px, ${r.letters} letters)`));
    }
    await p.locator('[data-expedition-factions] [data-faction="swarm"]').click();
    await p.locator('.faction-panel [data-look="mycoMother"]').evaluate((e) => (e as HTMLElement).click());
    await p.waitForTimeout(500);
    await p.screenshot({ path: `.tmp/opisy-${view}.png` });
    console.log(view, 'supports:', seen, 'blurb:', await p.locator('.fp-blurb').count(), 'too long or missing:', bad.join(', ') || 'none', game.errors.join('\n'));
  } finally {
    await game.close();
  }
};
try {
  await Promise.all((['desktop', 'laptop', 'wielki', 'telefon'] as const).map(check));
} finally {
  await stop();
}
