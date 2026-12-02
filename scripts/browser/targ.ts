// Click check of the market window (level 4+): the exchange (wood for dust without gold, gold for ore), the headings, the sale of a backpack artifact
// and the building window's ribbon. Screenshots -> .tmp/targ.png (desktop) and .tmp/targ-telefon.png. Usage: npx tsx scripts/browser/targ.ts
import { ARTIFACTS } from '../../src/engine/sites';
import { openGame } from './game';

const art = ARTIFACTS.find((a) => a.rarity === 2)!.id;
for (const [label, opts] of [['targ', { scale: 1 }], ['targ-telefon', { scale: 1, view: 'poziomo' }]] as const) {
  const game = await openGame(`steps=0&seed=3&size=medium&economy=1&gold=20&res=9&players=1&built=market&pack=${art}`, opts as never);
  try {
    const p = game.page;
    const num = async (sel: string) => Number((await p.locator(sel).first().innerText()).replace(/\D/g, ''));
    await p.locator('[data-enter-settlement]').click();
    await p.locator('[data-building="market"]').click();
    await p.locator('[data-exchange]').waitFor();
    console.log(label, 'headings:', (await p.locator('.market-head').allInnerTexts()).join(' | '), '| ribbon:', await p.locator('.settlement-modal > .rib').innerText());
    await p.locator('[data-exchange-from="wood"]').click();
    await p.locator('[data-exchange-to="dust"]').click();
    console.log(label, 'wood->dust start:', await p.locator('[data-exchange-sum]').innerText(), '|', await p.locator('.mx-rate').innerText());
    await p.locator('[data-exchange-all]').click();
    console.log(label, 'wood->dust all:', await p.locator('[data-exchange-sum]').innerText());
    const gold = await num('[data-gold]');
    await p.locator('[data-exchange-go]').click();
    await p.waitForTimeout(300);
    console.log(label, 'gold', gold, '->', await num('[data-gold]'), '| chips:', (await p.locator('[data-exchange-from] .mx-count').allInnerTexts()).join(','));
    await p.locator('[data-exchange-from="gold"]').click();
    await p.locator('[data-exchange-to="ore"]').click();
    await p.locator('[data-exchange-more]').click();
    console.log(label, 'gold->ore:', await p.locator('[data-exchange-sum]').innerText());
    await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => (i.onload = i.onerror = ok))))));
    await p.locator('.settlement-modal').screenshot({ path: `.tmp/${label}.png` });
    await p.locator(`[data-sell="${art}"]`).click();
    await p.waitForTimeout(300);
    console.log(label, 'after the sale:', await p.locator('[data-sale-empty]').count() ? 'pack empty' : 'still there');
    if (game.errors.length) console.log(game.errors.join('\n'));
  } finally {
    await game.close();
  }
}
