// The explanations of the right button: hold it over an element with a hint (the footer, the move points, a shut button) and the window must show the text
// (also in English), vanish on release, and no hint may appear by merely hovering; the native `title` must be gone. Usage:
// npx tsx scripts/browser/dymki.ts [pl|en] [gold]; with gold 1 the build button is shut and explains why.
import { openGame } from './game';

const lang = process.argv[2] ?? 'pl';
const game = await openGame(`steps=0&seed=3&size=long&kingdom=1&economy=1&gold=${process.argv[3] ?? 40}&players=1&lang=${lang}`, { scale: 1 });
try {
  const p = game.page;
  await p.locator('[data-footer-goal]').waitFor({ timeout: 30000 });
  await p.waitForTimeout(1200);
  const probe = async (label: string, sel: string) => {
    const el = p.locator(sel).first();
    if (!(await el.count())) return console.log(label, 'NOT FOUND', sel);
    const box = (await el.boundingBox())!;
    await p.mouse.move(box.x + box.width / 2 - 3, box.y + box.height / 2);
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await p.waitForTimeout(900);
    const hovering = await p.locator('[data-hint-window]').count();
    await p.mouse.down({ button: 'right' });
    await p.waitForTimeout(300);
    const held = await p.locator('[aria-label="Szczegóły"], [aria-label="Details"]').allInnerTexts();
    await p.mouse.up({ button: 'right' });
    await p.waitForTimeout(200);
    const after = await p.locator('[aria-label="Szczegóły"], [aria-label="Details"]').count();
    console.log(label, '| on hover:', hovering, '| held:', JSON.stringify(held[0]?.slice(0, 90) ?? null), '| left after release:', after, '| native title:', await el.getAttribute('title'));
    await p.mouse.move(2, 2);
  };
  await probe('footer goal', '[data-footer-goal]');
  await probe('footer round', '[data-footer-round]');
  await probe('goals', '[data-goals]');
  await probe('round row', '[data-round-row]');
  await probe('move points', '[data-move-box]');
  await probe('treasures', '[data-treasure-btn]');
  await probe('round track', '[data-track-hit]');
  await p.locator('[data-enter-settlement]').click();
  await p.locator('[data-settlement]').waitFor();
  await p.locator('[data-building="council"]').click();
  await p.locator('[data-tree-node="treasury"]').click().catch(() => undefined);
  await p.waitForTimeout(300);
  await probe('build button (gold 1: shut, "Za mało")', '[data-build]');
  if (game.errors.length) console.log(game.errors.join('\n'));
} finally { await game.close(); }
