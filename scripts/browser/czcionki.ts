// The same screens in several fonts (backlog 129g): npx tsx scripts/browser/czcionki.ts <map|battle|menu|manual|phone> -> .tmp/czcionki/<screen>-<font>.png
// The candidates' files lie in .tmp/czcionki (Google Fonts, OFL).
import { readFileSync, readdirSync } from 'node:fs';
import { openGame } from './game';

const FONTS: Array<[id: string, family: string, size: number]> = [['teraz', '', 100], ['eagle', 'Eagle Lake', 84], ['almendra', 'Almendra', 112], ['fondamento', 'Fondamento', 104], ['metamorphous', 'Metamorphous', 86]];
const screen = process.argv[2] ?? 'map';
const QUERY: Record<string, string> = { map: 'steps=60&mode=pvp&seed=3&size=medium&growth=1&kingdom=1&economy=1', battle: 'steps=400&until=battle&mode=pvp&seed=3', phone: 'steps=400&until=battle&mode=pvp&seed=3', menu: '', manual: '' };
const DIR = '.tmp/czcionki';
const face = readdirSync(DIR).filter((f) => f.endsWith('.woff2')).map((f) => {
  const [family, weight, ...subset] = f.replace('.woff2', '').split('-');
  const range = subset.join('-') === 'latin' ? 'U+0000-00FF, U+2010-2044, U+20AC, U+2190-2193' : 'U+0100-02BA, U+1E00-1E9F';
  return `@font-face { font-family: '${family}'; font-weight: ${weight === '700' ? '600 900' : '400 500'}; unicode-range: ${range}; size-adjust: ${FONTS.find((x) => x[1] === family)![2]}%; src: url(data:font/woff2;base64,${readFileSync(`${DIR}/${f}`).toString('base64')}); }`;
}).join('\n');
const game = await openGame(QUERY[screen], { scale: 1, view: screen === 'phone' ? 'poziomo' : 'desktop' });
try {
  const p = game.page;
  await p.waitForTimeout(2500);
  if (screen === 'menu') await p.getByText('Nowa gra').first().click();
  if (screen === 'manual') { await p.getByRole('button', { name: /Zasady/ }).first().click(); await p.waitForTimeout(500); await p.getByText('Instrukcja', { exact: true }).first().click().catch(() => undefined); }
  await p.addStyleTag({ content: face });
  await p.waitForTimeout(800);
  for (const [id, family] of FONTS) {
    await p.evaluate(`(() => { const s = document.documentElement.style; ${family ? `s.setProperty('--body', "'${family}', 'Garamond Gry', serif"); ${id === 'eagle' ? '' : `s.setProperty('--title', "'${family}', serif");`}` : `s.removeProperty('--body'); s.removeProperty('--title');`} })()`);
    await p.evaluate('document.fonts.ready.then(() => 1)');
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${DIR}/${screen}-${id}.png` });
    if (id === 'eagle') await p.evaluate(`document.documentElement.style.removeProperty('--title')`);
  }
  console.log(screen, 'ok', game.errors.slice(0, 2).join(' '));
} finally {
  await game.close();
}
