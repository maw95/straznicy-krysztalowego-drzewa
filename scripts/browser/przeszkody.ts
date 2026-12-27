// The obstacles of the digital arenas over the hexes they block, as the game draws them: every faction's arena with one layout (default 1; `hand` is the hand-made one).
// Only the drawing is switched to that arena, the battle under it stays the same. Usage: npx tsx scripts/browser/przeszkody.ts [layout] [arena,arena…] -> .tmp/przeszkody-<arena>.png
import { WIDE_OBSTACLES } from '../../src/engine/arenaLayout';
import { clearDialogs, openGame, startServer } from './game';

const layout = process.argv[2] === 'hand' ? 'undefined' : String(Number(process.argv[2] ?? 1));
const arenas = (process.argv[3]?.split(',') ?? Object.keys(WIDE_OBSTACLES)).slice();
const stop = await startServer();
const work = async () => {
  for (let arena = arenas.shift(); arena; arena = arenas.shift()) {
    const game = await openGame('', { scale: Number(process.env.SKALA ?? 0.6) });
    try {
      await game.page.route('**/src/ui/ArenaBoard.tsx*', async (route) => {
        const res = await route.fetch();
        const body = (await res.text())
          .replaceAll('b.arena', `"${arena}"`)
          .replaceAll('b.obstacleLayout', layout)
          .replaceAll('cells: b.obstacles', `cells: wideObstacleGroups("${arena}", ${layout}).flatMap((g) => g.cells)`);
        await route.fulfill({ response: res, body });
      });
      await game.page.goto(game.page.url() + '?steps=400&until=battle&mode=pvp&seed=3');
      await game.page.locator('[data-obstacle]').first().waitFor({ state: 'attached', timeout: 40000 });
      await clearDialogs(game.page);
      await game.page.waitForTimeout(2500);
      await game.page.locator('.arena-frame').first().screenshot({ path: `.tmp/przeszkody-${arena}.png` });
      console.log(arena, await game.page.locator('[data-obstacle]').count(), game.errors.slice(0, 2).join(' | '));
    } catch (e) {
      console.log(arena, 'FAIL', String(e).slice(0, 200));
    } finally {
      await game.close();
    }
  }
};
await Promise.all([work(), work(), work(), work()]);
await stop();
process.exit(0);
