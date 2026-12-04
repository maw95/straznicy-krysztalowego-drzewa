// Backlog 109 stage 5: two people at an online Potyczka table with simultaneous turns. Both end their turns at once; the script reports who sees
// the "Czekamy na" window and the round badge. Scratch server first (see wlasny-online.ts), then:
//   npx tsx scripts/browser/tury-jednoczesne.ts <file with the two registration answers> [rounds = 3]
// VIEW=telefon for a phone, ONE_END=1 ends only the first player's turn and takes a screenshot of the wait window.
// SIZE=short|medium|long|giant picks the map size (default giant: sides never meet; a small map checks the switch to turn order after contact).
// MOVE=1 walks each hero toward the middle of the map before ending its turn (clicks the hex nearest the middle that the hero can reach), so on a
// big map (fog of war: only revealed hexes can be reached) the sides meet and the switch from simultaneous turns to turn order shows in the log (badge off, "Czekamy na" per turn).
// Screenshots are best-effort (they time out under heavy CPU load). Run from a clean worktree (SKD_BROWSER_PORT=5181) when other work edits src/: Vite reloads the page.
// RESUME=1 skips the table setup: after a server restart both clients come back to the same running game (restart check).
import { readFileSync } from 'node:fs';
import { openGame, type View } from './game';

const URL = process.env.SERVER_URL ?? 'http://localhost:8090';
const [ta, tb] = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l) as { token: string });
const rounds = Number(process.argv[3] ?? 3);
const SIZE = process.env.SIZE ?? 'giant';
const view = (process.env.VIEW ?? 'desktop') as View;
const A = await openGame('', { serverUrl: URL, token: ta.token, scale: 1, view });
const B = await openGame('', { serverUrl: URL, token: tb.token, scale: 1, view });
const pa = A.page, pb = B.page;
type P = typeof pa;
const pick = async (p: P, name: string) => { await p.locator('.opt-card-title', { hasText: new RegExp(`^${name}$`) }).click(); await p.waitForTimeout(300); };
try {
  if (!process.env.RESUME) {
  await pa.waitForTimeout(3000);
  await pa.getByRole('button', { name: 'Nowa gra', exact: true }).click();
  await pa.waitForTimeout(500);
  await pick(pa, 'Potyczka');
  await pick(pa, process.env.TIER_NAME ?? 'Wyprawa');
  for (let i = 0; i < 8 && !(await pa.getByLabel('Kto gra').count()); i++) {
    if (await pa.getByText('Jaki cel gry?').count()) await pick(pa, 'Kryształy do Drzewa');
    else if (await pa.locator(`[data-size="${SIZE}"]`).count()) { await pa.locator(`[data-size="${SIZE}"]`).click(); await pa.waitForTimeout(300); await pa.locator('[data-wizard-next]').click(); }
    else if (await pa.locator('[data-wizard-next]').count()) await pa.locator('[data-wizard-next]').click();
    await pa.waitForTimeout(800);
  }
  await pa.screenshot({ path: '.tmp/sim-wiz.png' }).catch(() => {});
  // Second seat stays a human (default); take the first, B takes the second.
  await pa.waitForTimeout(1500);
  const code = (await pa.locator('body').innerText()).match(/[A-ZĄĆĘŁŃÓŚŹŻ]+-\d{4}/)![0];
  console.log('code', code, '|', (await pa.locator('[data-table-summary]').innerText()).replace(/\s+/g, ' '));
  console.log('switch on A:', await pa.locator('[data-sim-turns] input').isChecked());
  await pb.waitForTimeout(2500);
  await pb.getByRole('button', { name: 'Dołącz do gry', exact: true }).click();
  await pb.getByLabel('Kod pokoju').fill(code);
  await pb.getByRole('button', { name: 'Dołącz', exact: true }).click();
  await pb.waitForTimeout(2000);
  await pa.getByRole('button', { name: 'Zajmij miejsce' }).first().click();
  await pa.waitForTimeout(600);
  await pb.getByRole('button', { name: 'Zajmij miejsce' }).first().click();
  await pa.waitForTimeout(800);
  await pa.getByRole('button', { name: /Zacznij|Start|Rozpocznij/ }).first().click();
  await pa.waitForTimeout(4000);
  } else { await pa.waitForTimeout(6000); }
  const probe = (p: P) => p.evaluate(() => ({
    round: document.body.innerText.match(/Runda \d+ ?(?:z|\/) ?\d+/)?.[0] ?? null,
    wait: document.querySelector('[data-turn-wait]')?.textContent ?? null,
    badge: Boolean(document.querySelector('[data-sim-badge]')),
    end: [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Zakończ turę' && !(b as HTMLButtonElement).disabled && (b as HTMLElement).offsetParent),
  }));
  const dismiss = (p: P) => p.evaluate(() => { const vis = [...document.querySelectorAll('button')].filter((x) => (x as HTMLElement).offsetParent); const b = vis.find((x) => x.classList.contains('skill-card')) ?? vis.find((x) => /^(Dalej|OK|Zamknij|Do ekwipunku|Do walki|Rozumiem)$/.test(x.textContent?.trim() ?? '')); (b as HTMLButtonElement | undefined)?.click(); });
  const endTurn = async (p: P) => {
    await p.evaluate(() => { const all = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Zakończ turę' && (b as HTMLElement).offsetParent); (all[0] as HTMLButtonElement | undefined)?.click(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const all = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Zakończ turę' && (b as HTMLElement).offsetParent); if (all.length > 1) (all[all.length - 1] as HTMLButtonElement).click(); });
  };
  // Click hexes from the middle of the map outwards until one moves the hero (the movement line of the hero panel changes).
  const APPROACH = `(async () => {
    const stats = () => document.querySelector('[data-hero-stats]')?.textContent ?? '';
    const boxes = [...document.querySelectorAll('.hexbtn[data-hex]')].filter((el) => el.getAttribute('aria-label') !== 'Nieodkryte pole').map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (!boxes.length) return 'no hexes';
    const mx = boxes.reduce((a, b) => a + b.x, 0) / boxes.length, my = boxes.reduce((a, b) => a + b.y, 0) / boxes.length;
    boxes.sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my));
    const before = stats();
    for (const b of boxes.slice(0, 40)) {
      b.el.click();
      await new Promise((r) => setTimeout(r, 250));
      if (stats() !== before) return 'moved to ' + b.el.dataset.hex;
    }
    return 'not moved';
  })()`;
  const approach = (p: P) => p.evaluate(APPROACH) as Promise<string>;
  console.log('start', await probe(pa), await probe(pb));
  if (process.env.ONE_END) { await endTurn(pa); await pa.waitForTimeout(1500); await pa.screenshot({ path: '.tmp/sim-A-wait.png' }).catch(() => {}); }
  await pa.screenshot({ path: '.tmp/sim-A0.png' }).catch(() => {});
  await pb.screenshot({ path: '.tmp/sim-B0.png' }).catch(() => {});
  let lastBadge: boolean | null = null, lastRound: string | null = null;
  for (let r = 0; r < rounds; r++) {
    // Whoever can move ends the turn; both sides can move at once while far apart.
    let both = 0, badgeSeen = 0;
    for (let i = 0; i < 40; i++) {
      await dismiss(pa); await dismiss(pb);
      const [x, y] = [await probe(pa), await probe(pb)];
      if (x.end && y.end) both++;
      if (x.badge) badgeSeen++;
      if (x.badge !== lastBadge || x.round !== lastRound) { console.log(`  [${i}] A: ${x.round} badge=${x.badge} wait=${x.wait ?? '-'} | B: ${y.round} badge=${y.badge} wait=${y.wait ?? '-'}`); lastBadge = x.badge; lastRound = x.round; }
      if (x.end && process.env.MOVE) console.log('A', await approach(pa));
      if (x.end) await endTurn(pa);
      if (y.end && process.env.MOVE) console.log('B', await approach(pb));
      if (y.end) await endTurn(pb);
      await pa.waitForTimeout(500);
      if (i === 3) console.log(`round ${r + 1} sample`, JSON.stringify([x, y]));
    }
    console.log(`round ${r + 1}: both could move together ${both}x, badge on A ${badgeSeen}x`, JSON.stringify([await probe(pa), await probe(pb)]));
  }
  await pa.screenshot({ path: '.tmp/sim-A1.png' }).catch(() => {});
  await pb.screenshot({ path: '.tmp/sim-B1.png' }).catch(() => {});
  console.log('errors', A.errors.slice(0, 5), B.errors.slice(0, 5));
} finally {
  await A.close();
  await B.close();
}
