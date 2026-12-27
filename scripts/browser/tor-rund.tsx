// The round track for games of several lengths (drawn alone, so no long game has to be played) -> .tmp/tor-rund.png, and the bottom bar of a real
// game on a desktop and on a phone -> .tmp/tor-<name>.png. Usage: npx tsx scripts/browser/tor-rund.tsx
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { openGame } from './game';

(globalThis as { React?: unknown }).React = React; // tsx compiles JSX the classic way
const { RoundTrack } = await import('../../src/ui/RoundTrack');

const TRACKS: Array<[number, number, number]> = [[3, 8, 0], [5, 12, 0], [10, 24, 2], [20, 36, 0], [34, 36, 0], [17, 45, 0], [40, 72, 0], [105, 144, 0], [142, 144, 0], [210, 210, 0]];
async function tracks() {
  const cells = [440, 240, 130].map((size) => `<div style="display:flex;flex-wrap:wrap;gap:30px 50px;padding:20px 40px">${(size > 300 ? TRACKS.slice(2, 4) : TRACKS).map(([round, limit, ritual]) => renderToStaticMarkup(<RoundTrack round={round} limit={limit} ritual={ritual} ritualRounds={3} size={size} />)).join('')}</div>`).join('');
  const file = resolve('.tmp/tor-rund.html');
  writeFileSync(file, `<style>@font-face { font-family: 'Eagle Lake'; src: url('../public/assets/fonts/EagleLake-Regular.woff2'); size-adjust: 84%; } :root { --title: 'Eagle Lake'; }</style><body style="margin:0;background:#33463c;font-family:'EB Garamond',serif">${cells.replaceAll('"/assets/', '"../public/assets/')}</body>`);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1450 }, deviceScaleFactor: 1.3 });
  await page.goto(`file://${file}`);
  await page.screenshot({ path: '.tmp/tor-rund.png' });
  await browser.close();
}

const GAMES: Array<[string, string, 'desktop' | 'poziomo']> = [
  ['pulpit', 'steps=6&seed=3&size=long&players=1&kingdom=1&economy=1&objective=control', 'desktop'],
  ['telefon', 'steps=6&seed=3&size=long&players=1&kingdom=1&economy=1&objective=control', 'poziomo'],
  ['telefon-krysztaly', 'steps=6&seed=3&size=long&players=1', 'poziomo'],
];
async function bar([name, query, view]: (typeof GAMES)[number]) {
  const game = await openGame(query, { scale: 1, view });
  const p = game.page;
  await p.locator('.adv-bar').waitFor({ timeout: 25000 }).catch(() => undefined);
  await p.waitForTimeout(1200);
  await p.getByRole('button', { name: /^Jestem/ }).click({ timeout: 500 }).catch(() => undefined);
  await p.waitForTimeout(400);
  console.log(name, await p.evaluate(() => (document.querySelector('.adv-bar') as HTMLElement | null)?.innerText.replace(/\s+/g, ' ')), game.errors.join(' | '));
  await p.screenshot({ path: `.tmp/tor-${name}.png` });
  return game;
}
// The first page starts the server the others use, so it is closed last.
// Only the tracks: `npx tsx scripts/browser/tor-rund.tsx tor`
if (process.argv[2] === 'tor') { await tracks(); process.exit(0); }
const [first] = await Promise.all([bar(GAMES[0]), tracks()]);
const rest = await Promise.all(GAMES.slice(1).map(bar));
for (const g of [...rest, first]) await g.close();
