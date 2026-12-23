// Texts that do not fit after a change of fonts: walks through the main screens and lists every one-line text wider than its box, and takes pictures.
// Several screens at a time, ~1 min: npx tsx scripts/browser/fonty.ts [screen,screen]   pictures: .tmp/fonty-<screen>.png
import { clearDialogs, openGame, type Game, type View } from './game';

const clipped = (game: Game) => game.page.evaluate(`[...document.querySelectorAll('body *')].filter((e) => {
  const s = getComputedStyle(e);
  return e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.offsetWidth > 0 && s.display !== 'inline'
    && e.scrollWidth > e.clientWidth + 1 && (s.whiteSpace === 'nowrap' || s.overflowX === 'hidden');
}).map((e) => e.className + ' | ' + e.textContent.trim().slice(0, 50) + ' | ' + e.scrollWidth + '>' + e.clientWidth).slice(0, 25)`) as Promise<string[]>;
/** The board of a game in progress must be on the screen, or an empty list would prove nothing. */
const inGame = (selector: string) => async (g: Game) => {
  await g.page.locator(selector).first().waitFor({ timeout: 40000 });
  await g.page.waitForTimeout(2500);
  await clearDialogs(g.page);
};
const rules = (tab: string) => async (g: Game) => {
  await g.page.locator('button').filter({ hasText: /Zasady i karty|Rules and cards/ }).first().click();
  await g.page.locator('button').filter({ hasText: new RegExp(`^(${tab})$`) }).first().click();
};
const slide = async (g: Game) => {
  await g.page.evaluate(`import('/src/engine/campaign.ts').then((m) => localStorage.setItem('skd-campaign', JSON.stringify(Object.fromEntries(m.CAMPAIGNS.slice(0, 10).map((c) => [c.id, c.scenarios.map((s) => s.id)])))))`);
  await g.page.reload();
  await g.page.locator('[data-new-game]').click();
  await g.page.locator('[data-campaign-open]').click();
  await g.page.locator('button[data-campaign="szare-lato"]').click();
  await g.page.waitForTimeout(500);
  console.log('kampania', await clipped(g));
  await g.page.locator('[data-scenario][data-state="open"]').first().click();
  await g.page.locator('[data-campaign-name]').fill('Ala');
  await g.page.locator('[data-scenario-start]').click();
  await g.page.locator('[data-slides]').waitFor();
};
const MAP = 'steps=60&mode=pvp&seed=3';
const BATTLE = 'steps=400&until=battle&mode=pvp&seed=3';
const SCREENS: Array<[string, View, string, (g: Game) => Promise<void>]> = [
  ['mapa', 'desktop', MAP, inGame('.hexbtn')],
  ['bitwa', 'desktop', BATTLE, inGame('.arena-frame')],
  ['bitwa-en', 'desktop', `${BATTLE}&lang=en`, inGame('.arena-frame')],
  ['mapa-telefon', 'telefon', MAP, inGame('.hexbtn')],
  ['bitwa-poziomo', 'poziomo', BATTLE, inGame('.arena-frame')],
  ['karty', 'desktop', '', rules('Jednostki')],
  ['karty-en', 'telefon', 'lang=en', rules('Units')],
  ['instrukcja', 'telefon', '', rules('Instrukcja')],
  ['slajd', 'telefon', '', slide],
];
const only = process.argv[2]?.split(',');
const queue = SCREENS.filter(([n]) => !only || only.includes(n));
// The first page starts the Vite server and stays open until the end, so the others can come and go.
const keeper = await openGame('');
const worker = async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, view, query, act] = next;
    const g = await openGame(query, { view, scale: 1 });
    try {
      await act(g);
      await g.page.waitForTimeout(900);
      console.log(name, await clipped(g), g.errors.slice(0, 2));
    } catch (e) {
      console.log(name, 'FAIL', String(e).slice(0, 200));
    } finally {
      await g.page.screenshot({ path: `.tmp/fonty-${name}.png` }).catch(() => undefined);
      await g.close();
    }
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
await keeper.close();
process.exit(0);
