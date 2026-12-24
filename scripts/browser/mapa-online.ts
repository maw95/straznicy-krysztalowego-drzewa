// A player's own map with a server: two accounts in two browsers. One draws a map, syncs it with the account and opens a table on it; the other joins, and the game starts for both.
// Run it against a scratch server on its own port and database, never the author's:
//   cd ../straznicy-krysztalowego-drzewa-backend && PORT=8090 DATABASE_PATH=<scratch>/mapy.db ALLOWED_ORIGINS=http://localhost:5180 npx tsx src/main.ts
//   npx tsx scripts/browser/mapa-online.ts
import { openGame } from './game';

const SERVER = process.env.SERVER_URL ?? 'http://localhost:8090';
const account = async (nick: string) => ((await (await fetch(`${SERVER}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nick, password: 'tajnehaslo' }) })).json()) as { token: string }).token;
const tag = String(Date.now() % 100000);
const [ta, tb] = [await account(`Ala${tag}`), await account(`Olek${tag}`)];
const A = await openGame('', { serverUrl: SERVER, token: ta, scale: 1 });
const B = await openGame('', { serverUrl: SERVER, token: tb, scale: 1 });
const [pa, pb] = [A.page, B.page];
const fails: string[] = [];
const check = (ok: boolean, what: string) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) fails.push(what); };
const click = (p: typeof pa, sel: string) => p.locator(sel).first().click({ timeout: 8000 });
const card = (p: typeof pa, title: string) => p.locator('.opt-card', { has: p.locator('.opt-card-title', { hasText: new RegExp(`^${title}$`) }) }).first().click({ timeout: 8000 });
try {
  // From the menu of a logged-in player to the maps.
  await pa.getByRole('button', { name: '← Wstecz' }).click({ timeout: 15000 });
  await click(pa, '[data-new-game]');
  await click(pa, '[data-maps-open]');
  await click(pa, '[data-map-new]');
  await click(pa, '[data-new-size="13x9"]');
  await pa.locator('[data-map-name]').fill('Zielona Dolina');
  await pa.locator('[data-map-name]').blur();
  await click(pa, '[data-editor-back]');
  await click(pa, '[data-map-sync]');
  await pa.locator('[data-sync-note]').waitFor({ timeout: 8000 });
  check((await pa.locator('[data-sync-note]').innerText()) === 'Wysłane na konto: 1. Pobrane z konta: 0.', 'the map went to the account');
  await pa.evaluate(() => localStorage.removeItem('skd-player-maps'));
  await click(pa, '[data-map-sync]');
  await pa.waitForFunction(() => document.querySelector('[data-sync-note]')?.textContent?.includes('Pobrane z konta: 1'), null, { timeout: 8000 });
  check((await pa.locator('[data-my-map]').count()) === 1, 'and came back to an empty browser');
  await pa.screenshot({ path: '.tmp/mapa-online-lista.jpg', type: 'jpeg', quality: 70 });
  await click(pa, '[data-maps-back]');
  await click(pa, '[data-mode="pvp"]');
  await pa.locator('[data-wizard-page="where"] .opt-card').nth(1).click();
  await pa.getByRole('button', { name: 'Nowa gra', exact: true }).click({ timeout: 8000 });
  await pa.waitForTimeout(500);
  if (await pa.locator('.opt-card-title', { hasText: /^Wyprawa$/ }).count()) await card(pa, 'Wyprawa');
  await card(pa, 'Moja mapa');
  await pa.locator('tr[data-my-map]').first().click({ timeout: 8000 });
  for (let i = 0; i < 8 && !(await pa.locator('[data-table-summary]').count()); i++) {
    if (await pa.locator('[data-wizard-page="objective"]').count()) await card(pa, 'Kryształy do Drzewa').catch(() => undefined);
    await pa.locator('[data-wizard-next]').click({ timeout: 2000 }).catch(() => undefined);
    await pa.waitForTimeout(700);
  }
  const summary = await pa.locator('[data-table-summary]').innerText();
  check(summary.includes('Mapa gracza: Zielona Dolina'), `the table: ${summary.replace(/\s+/g, ' ')}`);
  const code = (await pa.locator('body').innerText()).match(/[A-ZĄĆĘŁŃÓŚŹŻ]+-\d{4}/)![0];
  await pb.getByRole('button', { name: 'Dołącz do gry', exact: true }).click();
  await pb.getByLabel('Kod pokoju').fill(code);
  await pb.getByRole('button', { name: 'Dołącz', exact: true }).click();
  await pb.locator('[data-table-summary]').waitFor({ timeout: 8000 });
  check((await pb.locator('[data-table-summary]').innerText()).includes('Mapa gracza: Zielona Dolina'), 'the guest sees whose map it is');
  await pa.screenshot({ path: '.tmp/mapa-online-stol.jpg', type: 'jpeg', quality: 70 });
  for (const p of [pa, pb]) { await p.getByRole('button', { name: 'Zajmij miejsce' }).first().click({ timeout: 8000 }); await p.waitForTimeout(700); }
  await pa.getByRole('button', { name: 'Rozpocznij grę' }).click();
  for (const [who, p] of [['owner', pa], ['guest', pb]] as const) check(await p.getByText('Runda', { exact: false }).first().waitFor({ timeout: 15000 }).then(() => true, () => false), `the game is on for the ${who}`);
  await pb.waitForTimeout(1500);
  await pb.screenshot({ path: '.tmp/mapa-online-gra.jpg', type: 'jpeg', quality: 70 });
} catch (e) {
  fails.push(String(e).slice(0, 400));
  await pa.screenshot({ path: '.tmp/mapa-online-blad.jpg', type: 'jpeg', quality: 70 });
}
const errors = [...A.errors, ...B.errors];
if (errors.length) fails.push(...errors);
await Promise.all([A.close(), B.close()]);
console.log(fails.length ? `FAILED:\n${fails.join('\n')}` : 'all fine');
process.exit(fails.length ? 1 : 0);
