// First look at a battle (no Autoplay): which marker pictures are on the arena right away (the Desert Empire's buried Queen, the Swarm's mycelium...).
// Usage: npx tsx scripts/browser/znaczniki-start.ts [races=sands,frost] [seed=3]
import { openGame } from './game';
const g = await openGame(`steps=600&until=battle&mode=pvp&races=${process.argv[2] ?? 'sands,frost'}&seed=${process.argv[3] ?? '3'}&size=medium&objective=artifact`, { scale: 1 });
const p = g.page;
await p.waitForTimeout(2500);
await p.getByRole('button', { name: /^Jestem G/ }).first().click().catch(() => undefined);
await p.waitForTimeout(1500);
for (const k of ['markers/buried', 'markers/mirage', 'frost_chill', 'swarm_mycelium', 'frost_trail']) console.log(k, await p.locator(`[href*="${k}"], img[src*="${k}"]`).count());
await p.screenshot({ path: '.tmp/znacznik-start.png' });
await g.close();
