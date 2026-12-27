// Checks the golden scrollbars in Firefox (goldBars.ts): the Chronicle's map, the rules, a battle panel, the hero's panel beside the map, and the map under a window. The bar must not cover the content
// or the corner ornaments, must move with the wheel, a drag and a click on the groove, and must vanish with its window.
// Screenshots -> .tmp/paski-<screen>.png. Usage: npx tsx scripts/browser/paski.ts
import { startServer } from './game';
import { openFirefox } from './firefox';

const SCREENS: { name: string; query: string; clicks: string[]; box: string }[] = [
  { name: 'kronika', query: '', clicks: ['[data-chronicle-open]'], box: '.chron-list' },
  { name: 'zasady', query: '', clicks: ['Zasady i karty', 'Artefakty'], box: '.overlay [data-gold-bar]' },
  { name: 'mapa', query: 'steps=0&seed=3&size=medium&realm=1&players=1', clicks: [], box: '[data-side-scroll]' },
  { name: 'bitwa', query: 'steps=6&seed=3', clicks: [], box: '.side-battle > .gi' },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stop = await startServer();
let bad = 0;
await Promise.all(SCREENS.map(async (s) => {
  const g = await openFirefox(s.query, { width: 1366, height: 700 });
  const check = (what: string, ok: boolean, more: unknown = '') => { if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', s.name, what, more); };
  try {
    for (const c of s.clicks) { await g.evaluate(`(((/^\\[/.test(${JSON.stringify(c)}) && document.querySelector(${JSON.stringify(c)})) || [...document.querySelectorAll('button')].find((b) => b.textContent.includes(${JSON.stringify(c)}))).click(), 0)`); await wait(1200); }
    const state = () => g.evaluate<{ top: number; max: number; pad: number; right: number; bars: number[][] }>(`(() => {
      const b = document.querySelector(${JSON.stringify(s.box)}), r = b.getBoundingClientRect(), c = getComputedStyle(b);
      return { top: b.scrollTop, max: b.scrollHeight - b.clientHeight, pad: parseFloat(c.paddingRight), right: r.right - parseFloat(c.borderRightWidth),
        bars: [...document.querySelectorAll('.gold-bar.y')].filter((e) => e.style.display === 'block').map((e) => [e, e.firstChild].flatMap((n) => { const q = n.getBoundingClientRect(); return [q.left, q.top, q.bottom]; })) };
    })()`);
    const a = await state();
    await g.screenshot(`.tmp/paski-${s.name}.png`);
    const bar = a.bars.find((b) => Math.abs(b[0] + 13 - a.right) < 2);
    check('bar drawn', !!bar, JSON.stringify(a));
    if (!bar) return;
    // Every bar on the screen against the corners of every frame not under a window (54 px, 9 px outside the frame) and the buttons that lie over the edges.
    const hits = await g.evaluate<string[]>(`(() => {
      const meet = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const things = [...document.querySelectorAll('.gf')].filter((f) => getComputedStyle(f, '::after').display !== 'none' && ![...document.querySelectorAll('.overlay')].some((o) => !o.contains(f))).flatMap((f) => {
        const r = f.getBoundingClientRect();
        return [r.left - 9, r.right - 45].flatMap((left) => [r.top - 9, r.bottom - 45].map((top) => ({ name: f.className, left, top, right: left + 54, bottom: top + 54 })));
      }).concat([...document.querySelectorAll('.treasure-btn, .music-btn, .fullscreen-btn')].map((b) => { const r = b.getBoundingClientRect(); return { name: b.className, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }));
      return [...document.querySelectorAll('.gold-bar')].filter((e) => e.style.display === 'block').flatMap((e) => things.filter((t) => meet(e.getBoundingClientRect(), t)).map((t) => t.name));
    })()`);
    check('no bar over an ornament or a button', !hits.length, hits.join());
    check('content keeps clear of the bar', a.right - a.pad <= bar[0]);
    await g.wheel(bar[0] - 60, (bar[1] + bar[2]) / 2, 30); await wait(500);
    const w = await state(); check('wheel', w.top > a.top, w.top);
    const now = w.bars.find((b) => b[0] === bar[0])!;
    const mid = (now[4] + now[5]) / 2;
    await g.mouse([['move', bar[0] + 4, mid], ['down'], ['move', bar[0] + 4, 698], ['up']]); await wait(300);
    const d = await state(); check('drag to the end', Math.abs(d.top - d.max) <= 1, `${d.top}/${d.max}`);
    await g.mouse([['move', bar[0] + 4, bar[1] + 3], ['down'], ['up']]); await wait(900);
    const k = await state(); check('click on the groove', k.top < d.top, k.top);
    if (s.clicks.length) {
      await g.evaluate(`(document.querySelector('.close-x').click(), 0)`); await wait(700);
      check('bar gone with the window', !(await g.evaluate<boolean>(`[...document.querySelectorAll('.gold-bar')].some((e) => e.style.display === 'block' && Math.abs(e.getBoundingClientRect().left - ${bar[0]}) < 1)`)));
    }
    if (s.name === 'mapa') {
      await g.evaluate(`(document.querySelector('[data-treasure-btn]').click(), 0)`); await wait(900);
      check('no bars of the map under a window', !(await g.evaluate<boolean>(`[...document.querySelectorAll('.gold-bar')].some((e) => e.style.display === 'block')`)));
    }
  } catch (e) { bad++; console.log('BAD', s.name, String(e)); } finally { await g.close(); }
}));
await stop();
process.exitCode = bad ? 1 : 0;
