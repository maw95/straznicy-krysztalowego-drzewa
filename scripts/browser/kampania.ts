// Click check of the story campaigns: the menu card, the five campaign buttons, a campaign's two columns (scenarios, story), the orders of the first
// scenario and its game with the opening story note, the name field (Wyrusz waits for a name) and the hall of fame (two sample lines). Screenshots -> .tmp/kampania-<view>-<step>.png. Usage: npx tsx scripts/browser/kampania.ts [campaign id]
import { openGame, type View } from './game';

const id = process.argv[2] ?? 'korzenie-switu';
// ALL=1 shows the campaigns of the unfinished factions too.
const query = process.env.ALL ? 'allFactions=1' : '';
for (const view of (process.env.VIEWS?.split(',') ?? ['desktop', 'malypoziomo']) as View[]) {
  const game = await openGame(query, { view, scale: view === 'desktop' ? 0.6 : 1 });
  const p = game.page;
  try {
    await p.waitForTimeout(800);
    // A finale campaign is locked until the ones before it are won: pretend they are.
    await p.evaluate(async (id) => {
      const { CAMPAIGNS } = await import('/src/engine/campaign.ts' as string);
      const at = CAMPAIGNS.findIndex((c: { id: string }) => c.id === id);
      if (CAMPAIGNS[at].finale) localStorage.setItem('skd-campaign', JSON.stringify(Object.fromEntries(CAMPAIGNS.slice(0, at).map((c: { id: string; scenarios: { id: string }[] }) => [c.id, c.scenarios.map((s) => s.id)]))));
    }, id);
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
    // The campaign's opening slide comes before the first game.
    await p.locator('[data-slides]').waitFor();
    await p.waitForTimeout(1600);
    console.log(view, 'opening slide:', await p.locator('[data-slides] h2').innerText());
    await p.screenshot({ path: `.tmp/kampania-${view}-slajd.png` });
    await p.locator('[data-slides] .intro-next').click();
    await p.waitForTimeout(1500);
    const note = p.locator('[data-story]');
    console.log(view, 'story note on start:', await note.count(), (await note.count()) ? (await note.first().innerText()).slice(0, 60) : '');
    await p.screenshot({ path: `.tmp/kampania-${view}-start.png` });
    // The decision of a won scenario, left open: it waits in the orders of the next one.
    const at = await p.evaluate(async (id) => {
      const { campaignById } = await import('/src/engine/campaign.ts' as string);
      const c = campaignById(id);
      const i = c.scenarios.findIndex((x: { choice?: unknown }) => x.choice);
      localStorage.setItem('skd-campaign', JSON.stringify({ ...JSON.parse(localStorage.getItem('skd-campaign') ?? '{}'), [id]: c.scenarios.slice(0, i + 1).map((x: { id: string }) => x.id) }));
      return (c.scenarios[i + 1]?.id ?? null) as string | null;
    }, id);
    // The last campaign decides after its last battle: no orders to wait in.
    if (!at) {
      console.log(view, 'the decision comes after the last scenario; errors', game.errors);
      continue;
    }
    await p.reload();
    await p.waitForTimeout(800);
    await p.locator('[data-new-game]').click();
    await p.locator('[data-campaign-open]').click();
    await p.locator(`button[data-campaign="${id}"]`).click();
    await p.locator(`[data-scenario="${at}"]`).click();
    await p.locator('[data-campaign-choice]').waitFor();
    console.log(view, 'start waits for the decision:', await p.locator('[data-scenario-start]').isDisabled());
    await p.locator('[data-choice-option="0"]').click();
    await p.locator('[data-choice-after]').waitFor();
    console.log(view, 'decided, start open:', !(await p.locator('[data-scenario-start]').isDisabled()));
    await p.locator('[data-campaign-choice]').scrollIntoViewIfNeeded();
    await p.screenshot({ path: `.tmp/kampania-${view}-decyzja.png` });
    console.log(view, 'errors', game.errors);
  } catch (e) {
    console.log(view, 'FAIL', String(e).slice(0, 200));
    await p.screenshot({ path: `.tmp/kampania-${view}-stan.png` });
  } finally {
    await game.close();
  }
}
