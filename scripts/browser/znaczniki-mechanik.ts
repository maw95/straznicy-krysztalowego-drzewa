// Markers of the new factions' mechanics: bots play with Autoplay; the first sight of each marker is photographed -> .tmp/znacznik-<kind>.png.
// Usage: npx tsx scripts/browser/znaczniki-mechanik.ts [races=swarm,frost] [seconds=90] [seed=3]
import { openGame } from './game';
const races = process.argv[2] ?? 'swarm,frost';
const limit = Number(process.argv[3] ?? 90) * 1000;
const seed = process.argv[4] ?? '3';
const g = await openGame(`steps=600&until=battle&mode=pvp&races=${races}&seed=${seed}&size=medium&objective=artifact`, { scale: 1 });
const p = g.page;
await p.waitForTimeout(1500);
await p.getByRole('button', { name: /^Jestem G/ }).first().click().catch(() => undefined);
await p.getByRole('button', { name: 'Opcje' }).first().click();
await p.getByLabel(/Autoplay/).check();
await p.getByRole('button', { name: 'Zamknij' }).click();
const sel: Record<string, string> = { mycelium: '[data-mycelium]', trail: '[data-frost-trail]', frostBadge: 'img[src*="frost_chill"]', mirage: 'img[src*="markers/mirage"]', buried: 'img[src*="markers/buried"]' };
const shot = new Set<string>();
const start = Date.now();
while (Date.now() - start < limit) {
  for (const [k, s] of Object.entries(sel)) if (!shot.has(k) && (await p.locator(s).count())) { shot.add(k); await p.waitForTimeout(300); await p.locator('.arena-frame').first().screenshot({ path: `.tmp/znacznik-${k}.png` }); console.log('seen', k); }
  if (await p.locator('text=/Wygra|Koniec gry/').count()) break;
  await p.waitForTimeout(150);
}
await p.screenshot({ path: '.tmp/znacznik-final.png' });
console.log('arena:', await p.locator('.arena-frame').count());
console.log('seen:', [...shot], 'errors:', g.errors.slice(0, 3));
await g.close();
