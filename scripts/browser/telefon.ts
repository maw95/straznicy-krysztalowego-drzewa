// The screen check (backlog 47): walks the screens of the game on phones held sideways (and the menu upright), a low laptop and a desktop, and lists what overlaps the edge,
// is cut off by its box with no way to scroll to it, scrolls the page sideways, is too small to touch (under 44 px) or works only on hover. Screenshots of the screens that fail go to .tmp/telefon-<screen>-<view>.png,
// the list to .tmp/telefon-raport.txt. Usage: npx tsx scripts/browser/telefon.ts [screen,screen] (default: all); VIEWS=laptop,poziomo picks the windows, JOBS=n how many
// pages at the same time (default 5), SHOT=1 takes every screenshot.

import { writeFileSync } from 'node:fs';
import type { Page } from 'playwright';
import { openGame, startServer, type View } from './game';

interface Screen {
  id: string;
  query: string;
  /** Gets from the page's first state to the screen. */
  go?: (p: Page) => Promise<void>;
  /** Views to check (default: the three landscape phones). */
  views?: View[];
}

const LANDSCAPE: View[] = ['niskipoziomo', 'malypoziomo', 'poziomo', 'duzypoziomo', 'laptop', 'desktop'];
const MAP = 'steps=0&seed=3&size=medium&realm=1&players=1&dev=1';
/** A button of the developer panel: pressed by script, because the panel lies over a page that is still loading. */
const dev = async (p: Page, sel: string) => { await p.locator(sel).waitFor(); await p.locator(sel).evaluate((b) => (b as HTMLElement).click()); };
const closeDev = async (p: Page) => { await p.locator('[data-dev-panel] button:has-text("Zamknij")').click().catch(() => undefined); };

/** The 6 on 6 arena up to the hero's activation (artifact, spells, supports, deployment, the supports' activations). */
const toArenaFight = async (p: Page) => {
  await p.locator('[data-gear-offer]').first().click();
  await p.getByRole('button', { name: /Biorę ten artefakt|I take this artifact/ }).click();
  await p.locator('[data-spell-offer]').nth(0).click();
  await p.locator('[data-spell-offer]').nth(1).click();
  await p.getByRole('button', { name: /Biorę te czary|I take these spells/ }).click();
  const go = p.getByRole('button', { name: /Do bitwy\!|To battle\!/ });
  await go.waitFor();
  const cards = go.locator('xpath=preceding-sibling::div[1]/button');
  for (let i = 0; i < 5; i++) await cards.nth(i).click();
  await go.click();
  const ready = p.getByRole('button', { name: /Gotowe|Ready/ });
  const end = p.getByRole('button', { name: /^(Koniec|End)$/ });
  for (let i = 0; i < 60 && !(await p.locator('[data-spell-btn]').count()); i++) {
    const take = p.getByRole('button', { name: /Biorę ten skarb|I take this treasure/ });
    if (await take.count()) { await p.locator('[aria-pressed]').first().click().catch(() => undefined); await take.click().catch(() => undefined); }
    else if (await ready.count()) await ready.first().click().catch(() => undefined);
    else if ((await end.count()) && (await end.first().isEnabled())) await end.first().click().catch(() => undefined);
    await p.waitForTimeout(700);
  }
};
const ARENA = 'steps=0&mode=arena&size=6&seed=5';

/** Walks the new-game wizard (Rywalizacja, this computer, a level, the first goal) up to the page `page`. */
/** The map editor with a new map. */
const mapsTo = async (p: Page) => {
  await p.locator('[data-new-game]').click();
  await p.locator('[data-maps-open]').click();
  await p.locator('[data-map-new]').click();
  await p.locator('[data-new-size="17x11"]').click();
  await p.locator('[data-map-canvas]').waitFor();
  await p.waitForTimeout(500);
};
const wizardTo = async (p: Page, page: string) => {
  const here = (id: string) => id === 'seats' ? p.locator('[data-seat-heroes]').first().waitFor() : p.locator(`[data-wizard-page="${id}"]`).waitFor();
  await p.locator('[data-new-game]').click();
  await p.locator('[data-mode="pvp"]').click();
  if (page === 'where') return here('where');
  await p.locator('[data-wizard-page="where"] .opt-card').first().click();
  if (page === 'tier') return here('tier');
  await p.locator('[data-wizard-page="tier"] .opt-card', { hasText: page === 'scenario' ? 'Wyprawa' : 'Imperium' }).click();
  // The pages after the level depend on it (its goals, the maps drawn by hand): go on until the wanted one shows up. Only the page on the screen is
  // acted on, so a slow machine cannot skip one.
  const quick = { timeout: 1500 };
  for (let i = 0; i < 60; i++) {
    await p.waitForTimeout(250);
    const now = await p.evaluate(() => document.querySelector('[data-wizard-page]')?.getAttribute('data-wizard-page') ?? (document.querySelector('[data-seat-heroes]') ? 'seats' : ''));
    if (now === page) return;
    if (now === 'objective') await p.locator('[data-wizard-page="objective"] .opt-card').first().click(quick).catch(() => undefined);
    else if (now === 'map' && page === 'scenario') await p.locator('.opt-card', { hasText: 'Gotowy scenariusz' }).click(quick).catch(() => undefined);
    else if (now && now !== 'tier') await p.locator('[data-wizard-next]').click(quick).catch(() => undefined);
  }
  await here(page);
};

/** A settlement with everything built (a scene of the developer panel) and, with `building`, the window of that building. */
const toBuilt = async (p: Page, building?: string) => {
  await dev(p, '[data-dev-scene="settlement"]');
  await p.waitForTimeout(500);
  await closeDev(p);
  if (!(await p.locator('[data-settlement]').count())) await p.locator('[data-enter-settlement]').click();
  await p.locator('[data-settlement]').waitFor();
  if (building) await p.locator(`[data-settlement] [data-building^="${building}"]`).first().click({ force: true });
  await p.waitForTimeout(700);
};

const rulesTab = async (p: Page, tab: string) => { await closeDev(p); await p.keyboard.press('r'); await p.locator('.rules-tabs button', { hasText: tab }).first().click(); await p.waitForTimeout(700); };
const fromMode = (sel: string) => async (p: Page) => { await p.locator('[data-new-game]').click(); await p.locator(sel).click(); await p.waitForTimeout(500); };

/** The campaigns' page; a campaign's page; the orders of its first scenario. */
const campaignTo = async (p: Page, id?: string, orders?: boolean) => {
  await p.locator('[data-new-game]').click();
  await p.locator('[data-campaign-open]').click();
  await p.locator('[data-campaigns]').waitFor();
  if (!id) return;
  await p.locator(`button[data-campaign="${id}"]`).click();
  await p.locator('[data-campaign-about]').waitFor();
  if (!orders) return;
  await p.locator('[data-scenario][data-state="open"]').first().click();
  await p.locator('[data-scenario-intro]').waitFor();
};

/** A Chronicle of a player who has met half of the world. */
const fillChronicle = (p: Page) => p.evaluate(() => localStorage.setItem('skd-chronicle', JSON.stringify(['people:dawn', 'people:horde', 'secrets', 'unit:goldDragon', 'unit:blackDragon', 'unit:braveDuck', 'place:crown', 'place:source', 'place:circle', 'place:glacier'])));

const SCREENS: Screen[] = [
  { id: 'menu', query: '', views: [...LANDSCAPE, 'telefon'] },
  { id: 'kreator-tryby', query: '', go: async (p) => { await p.locator('[data-new-game]').click(); await p.locator('[data-wizard-page="mode"]').waitFor(); } },
  { id: 'kampanie', query: 'allFactions=1', go: async (p) => { await campaignTo(p); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'kampania-opis', query: 'allFactions=1', go: async (p) => { await campaignTo(p, 'korzenie-switu'); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'kampania-rozkazy', query: 'allFactions=1', go: async (p) => { await campaignTo(p, 'korzenie-switu', true); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'powiesc', query: '', go: async (p) => { await p.locator('[data-novel-open], button:has-text("Powieść")').first().click(); await p.waitForTimeout(500); } },
  { id: 'kronika', query: '', go: async (p) => { await fillChronicle(p); await p.locator('[data-chronicle-open]').click(); await p.waitForTimeout(700); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'kronika-lud', query: '', go: async (p) => { await fillChronicle(p); await p.locator('[data-chronicle-open]').click(); await p.locator('[data-chron-tab="peoples"]').click(); await p.locator('[data-chron-entry="people:horde"]').click(); await p.waitForTimeout(400); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'kronika-postacie', query: '', go: async (p) => { await fillChronicle(p); await p.locator('[data-chronicle-open]').click(); await p.locator('[data-chron-tab="heroes"]').click(); await p.waitForTimeout(500); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'moje-mapy', query: '', go: async (p) => { await mapsTo(p); await p.locator('[data-editor-back]').click(); await p.locator('[data-map-play]').waitFor(); await p.waitForTimeout(400); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'edytor-map', query: '', go: async (p) => { await mapsTo(p); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'edytor-map-opis', query: '', go: async (p) => { await mapsTo(p); const about = p.locator('[data-page-about]'); if (await about.isVisible()) await about.click(); await p.waitForTimeout(300); }, views: [...LANDSCAPE, 'telefon'] },
  { id: 'kreator-gdzie', query: '', go: async (p) => { await wizardTo(p, 'where'); } },
  { id: 'kreator-poziom', query: '', go: async (p) => { await wizardTo(p, 'tier'); } },
  { id: 'kreator-cel', query: '', go: async (p) => { await wizardTo(p, 'objective'); } },
  { id: 'kreator-mapa', query: '', go: async (p) => { await wizardTo(p, 'map'); } },
  { id: 'kreator-scenariusz', query: '', go: async (p) => { await wizardTo(p, 'scenario'); } },
  { id: 'kreator-gracze', query: '', go: (p) => wizardTo(p, 'seats') },
  /** The table of a goal with two roles: a box per team. */
  { id: 'stol-druzyny', query: '', go: async (p) => {
    await p.locator('[data-new-game]').click();
    await p.locator('[data-mode="pvp"]').click();
    await p.locator('[data-wizard-page="where"] .opt-card').first().click();
    await p.locator('[data-wizard-page="tier"] .opt-card', { hasText: 'Przygoda' }).click();
    await p.locator('[data-wizard-page="map"]').waitFor();
    await p.getByRole('button', { name: 'Dalej →' }).click();
    await p.locator('[data-role-columns]').waitFor();
    await p.locator('[data-add-seat="horde"]').click();
  } },
  { id: 'kreator-zapisy', query: '', go: async (p) => { await p.locator('.opt-card', { hasText: 'Wczytaj grę' }).click(); await p.locator('[data-wizard-page="where"] .opt-card').first().click(); await p.locator('[data-wizard-page="load"]').waitFor(); } },
  { id: 'mapa', query: MAP, go: closeDev },
  { id: 'osada', query: MAP, go: async (p) => { await closeDev(p); await p.locator('[data-enter-settlement]').click(); await p.locator('[data-settlement]').waitFor(); } },
  { id: 'osada-drzewko', query: MAP, go: async (p) => { await closeDev(p); await p.locator('[data-enter-settlement]').click(); await p.locator('[data-building="council"]').click(); await p.locator('[data-building-tree]').waitFor(); } },
  { id: 'zasady', query: MAP, go: async (p) => { await closeDev(p); await p.keyboard.press('r'); await p.waitForTimeout(400); } },
  { id: 'bitwa-ustawianie', query: `${MAP.replace('&dev=1', '')}&encounter=0`, go: async (p) => { await p.waitForTimeout(1200); } },
  { id: 'bohater-plecak', query: MAP, go: async (p) => { await closeDev(p); await p.locator('[data-hero-sheet-open]').click(); await p.waitForTimeout(400); } },
  { id: 'opcje', query: MAP, go: async (p) => { await closeDev(p); await p.keyboard.press('o'); await p.waitForTimeout(400); } },
  { id: 'zglos-blad', query: MAP, go: async (p) => { await closeDev(p); await p.keyboard.press('b'); await p.waitForTimeout(400); } },
  { id: 'skrzynia', query: 'steps=0&seed=3&size=medium&realm=1&players=1', go: async (p) => { await p.locator('[data-treasure-btn]').first().click(); await p.waitForTimeout(400); } },
  { id: 'trening', query: '', go: fromMode('[data-training-open]') },
  { id: 'ekspedycja', query: '', go: fromMode('[data-expedition-open]') },
  { id: 'online', query: '', go: async (p) => { await p.locator('[data-new-game]').click(); await p.locator('[data-mode="pvp"]').click(); await p.locator('[data-wizard-page="where"] .opt-card').nth(1).click(); await p.waitForTimeout(700); } },
  { id: 'testerzy', query: '', go: async (p) => { await p.locator('.btn-testers').click(); await p.waitForTimeout(400); } },
  { id: 'autorzy', query: '', go: async (p) => { await p.locator('[data-credits-open]').click(); await p.waitForTimeout(400); } },
  { id: 'zasady-instrukcja', query: MAP, go: (p) => rulesTab(p, 'Instrukcja') },
  { id: 'zasady-jednostki', query: MAP, go: (p) => rulesTab(p, 'Jednostki') },
  { id: 'zasady-skarby', query: MAP, go: (p) => rulesTab(p, 'Skarby') },
  { id: 'osada-pelna', query: MAP, go: (p) => toBuilt(p) },
  ...['council', 'barracks', 'tavern', 'market', 'magic', 'hospital', 'forge'].map((b) => ({ id: `osada-${b}`, query: MAP, go: (p: Page) => toBuilt(p, b) })),
  { id: 'bohater-karta', query: MAP, go: async (p) => { await dev(p, '[data-dev="spells"]'); await closeDev(p); await p.locator('[data-hero-portrait]').first().click(); await p.waitForTimeout(500); } },
  { id: 'ksiega-pelna', query: MAP, go: async (p) => { await dev(p, '[data-dev-scene="spellbook"]'); await p.waitForTimeout(1200); await closeDev(p); await p.getByRole('button', { name: /Gotowe|Ready/ }).first().click(); await p.locator('[data-spell-btn]').click(); await p.waitForTimeout(500); } },
  { id: 'pojedynek', query: 'steps=400&until=battle&seed=3&mode=pvp&battle=board', go: async (p) => { await p.waitForTimeout(800); } },
  { id: 'arena-walka', query: ARENA, go: toArenaFight },
  { id: 'arena-ksiega', query: ARENA, go: async (p) => { await toArenaFight(p); await p.locator('[data-spell-btn]').click(); await p.locator('[data-spell-list]').waitFor(); } },
  { id: 'arena-artefakt', query: 'steps=0&mode=arena&size=6&seed=5', go: async (p) => { await p.locator('[data-gear-offer]').first().waitFor(); } },
  { id: 'arena-pomocnicy', query: 'steps=0&mode=arena&size=6&seed=5', go: async (p) => { await p.locator('[data-gear-offer]').first().click(); await p.getByRole('button', { name: /Biorę ten artefakt|I take this artifact/ }).click(); await p.locator('[data-spell-offer]').first().waitFor(); await p.locator('[data-spell-offer]').nth(0).click(); await p.locator('[data-spell-offer]').nth(1).click(); await p.getByRole('button', { name: /Biorę te czary|I take these spells/ }).click(); await p.getByRole('button', { name: /Do bitwy\!|To battle\!/ }).waitFor(); } },
  { id: 'arena-czary', query: 'steps=0&mode=arena&size=6&seed=5', go: async (p) => { await p.locator('[data-gear-offer]').first().click(); await p.getByRole('button', { name: /Biorę ten artefakt|I take this artifact/ }).click(); await p.locator('[data-spell-offer]').first().waitFor(); } },
];

/** What is wrong with the page as it is now: plain JavaScript run in the page (a function of this file would get helpers from the bundler that the page does not have). */
const INSPECT = `(() => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.className || el.tagName).toString().trim().replace(/\\s+/g, ' ').slice(0, 28);
    const key = el.dataset ? Object.keys(el.dataset)[0] : '';
    return el.tagName.toLowerCase() + (key ? '[' + key + ']' : '') + ' "' + t + '"';
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0' && cs.pointerEvents !== 'none';
  };
  /* Inside something that scrolls on this axis, an element beyond the edge is only a scrolled one. */
  const scrolled = (el, axis) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const o = axis === 'x' ? cs.overflowX : cs.overflowY;
      if ((o === 'auto' || o === 'scroll') && (axis === 'x' ? n.scrollWidth > n.clientWidth : n.scrollHeight > n.clientHeight)) return true;
      if (cs.position === 'fixed') return false;
    }
    /* The page itself scrolls down: a button below the fold is reachable (sideways it must not scroll). */
    return axis === 'y' && document.documentElement.scrollHeight > vh + 1 && getComputedStyle(el).position !== 'fixed';
  };
  /* Text and buttons cut off by a box (or by the window) that nobody can scroll: what a player cannot get to. The scroll containers in between make them reachable,
     unless they lie above or left of where the container's scrolling starts (a centred column that is too tall). */
  const cut = [];
  const cutOf = (el) => {
    const r = el.getBoundingClientRect();
    let top = r.top, bottom = r.bottom, left = r.left, right = r.right;
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (n !== el || n.scrollHeight > n.clientHeight + 6) {
        const b = n.getBoundingClientRect();
        const oy = cs.overflowY, ox = cs.overflowX;
        const z = n.offsetHeight ? b.height / n.offsetHeight : 1;
        if (n !== el && n !== document.body && n !== document.documentElement) {
          if (oy === 'auto' || oy === 'scroll') {
            if (top - b.top + n.scrollTop * z < -4) return 'above the scroll start of ' + label(n);
            if (n.scrollHeight > n.clientHeight) { top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); if (bottom <= top) { top = b.top; bottom = b.top + 1; } }
          } else if ((oy === 'hidden' || oy === 'clip') && b.height > 1 && (bottom > b.bottom + 6 || top < b.top - 6)) return 'cut ' + Math.round(Math.max(bottom - b.bottom, b.top - top)) + 'px by ' + label(n) + '.' + String(n.className).slice(0, 40);
          if (ox === 'auto' || ox === 'scroll') { if (n.scrollWidth > n.clientWidth) { left = Math.max(left, b.left); right = Math.min(right, b.right); if (right <= left) { left = b.left; right = b.left + 1; } } }
          else if ((ox === 'hidden' || ox === 'clip') && b.width > 1 && (right > b.right + 6 || left < b.left - 6)) return 'cut sideways ' + Math.round(Math.max(right - b.right, b.left - left)) + 'px by ' + label(n) + '.' + String(n.className).slice(0, 40);
        }
      }
      if (cs.position === 'fixed') { if (bottom > vh + 4 || top < -4) return 'beyond the window by ' + Math.round(Math.max(bottom - vh, -top)) + 'px, nothing scrolls'; return ''; }
    }
    const pageScrolls = document.documentElement.scrollHeight > vh + 1 && getComputedStyle(document.body).overflowY !== 'hidden';
    if (!pageScrolls && (bottom > vh + 4 || top < -4)) return 'beyond the window by ' + Math.round(Math.max(bottom - vh, -top)) + 'px, nothing scrolls';
    return '';
  };
  for (const el of document.querySelectorAll('button, input, select, textarea, p, h1, h2, h3, b, span, div, dd, dt, td, li')) {
    const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.data.trim().length > 1);
    if (!own && !/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) continue;
    /* Closed folds, the map and the arena (panned and zoomed with fingers) and hidden boxes are not content that got lost. */
    if (el.closest('.unfold:not(.open), [data-map-scroll], .map-scroll, [data-settlement] button[data-building], .arena-board, svg, [aria-hidden="true"], .tooltip, [data-dev-panel]')) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    let faded = false;
    for (let n = el.parentElement; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0') faded = true;
    if (faded) continue;
    const why = cutOf(el);
    if (why) cut.push(label(el) + ' ' + why);
  }
  /* What lies on top of something else: a button another element covers, and texts written over each other or over a button they do not belong to. */
  const over = [];
  const layers = [...document.querySelectorAll('.overlay, [data-settlement], [role="dialog"]')].filter((o) => o.getBoundingClientRect().width > 0);
  const top = layers[layers.length - 1] || document.body;
  const skip = '.unfold:not(.open), [data-map-scroll], .map-scroll, [data-settlement] button[data-building], .arena-board, svg, [aria-hidden="true"], .tooltip, [data-dev-panel]';
  const clipped = (el, r) => {
    let t = r.top, b = r.bottom, l = r.left, q = r.right;
    for (let n = el.parentElement; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.overflowY !== 'visible' || cs.overflowX !== 'visible') { const x = n.getBoundingClientRect(); t = Math.max(t, x.top); b = Math.min(b, x.bottom); l = Math.max(l, x.left); q = Math.min(q, x.right); }
      if (cs.position === 'fixed') break;
    }
    return { top: Math.max(0, t), bottom: Math.min(vh, b), left: Math.max(0, l), right: Math.min(vw, q) };
  };
  for (const el of top.querySelectorAll('button')) {
    if (!visible(el) || el.closest(skip)) continue;
    const r = clipped(el, el.getBoundingClientRect());
    if (r.right - r.left < 8 || r.bottom - r.top < 8) continue;
    const hits = [0.2, 0.5, 0.8].map((f) => document.elementFromPoint(r.left + (r.right - r.left) * f, (r.top + r.bottom) / 2)).filter((x) => x && !el.contains(x) && !x.contains(el));
    if (hits.length) over.push(label(el) + ' covered by ' + label(hits[0]));
  }
  const texts = [];
  const tw = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n && texts.length < 500; n = tw.nextNode()) {
    const el = n.parentElement;
    if (n.data.trim().length < 2 || !el || el.closest(skip) || !visible(el) && getComputedStyle(el).pointerEvents !== 'none') continue;
    if ([...(function* () { for (let m = el; m; m = m.parentElement) yield m; })()].some((m) => getComputedStyle(m).opacity === '0' || getComputedStyle(m).visibility === 'hidden')) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const b of range.getClientRects()) { const r = clipped(el, b); if (r.right - r.left > 4 && r.bottom - r.top > 6) texts.push({ el, r, t: n.data.trim().slice(0, 18), btn: el.closest('button') }); }
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.el === b.el) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 5 && h > 7) over.push('texts "' + a.t + '" and "' + b.t + '"');
  }
  const off = [];
  const small = [];
  for (const el of document.querySelectorAll('button, a[href], [role="button"], input, select, textarea')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 && !scrolled(el, 'x')) off.push(label(el) + ' right ' + Math.round(r.right - vw) + 'px beyond');
    else if (r.left < -1 && !scrolled(el, 'x')) off.push(label(el) + ' left ' + Math.round(-r.left) + 'px beyond');
    else if (r.bottom > vh + 1 && !scrolled(el, 'y')) off.push(label(el) + ' bottom ' + Math.round(r.bottom - vh) + 'px beyond');
    else if (r.top < -1 && !scrolled(el, 'y')) off.push(label(el) + ' top ' + Math.round(-r.top) + 'px beyond');
    if (r.width < 44 || r.height < 44) small.push(label(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  /* Hover-only: information kept in title attributes of things that are not buttons (a phone has no hover). */
  const hover = document.querySelectorAll('[title]:not(button):not(a):not(img)').length;
  /* Texts that are still Polish (checked with TEST_LANG=en: what the English dictionary lacks). */
  const polish = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.data.replace(/\\s+/g, ' ').trim();
    if (t.length > 2 && /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(t) && !polish.includes(t)) polish.push(t);
  }
  return { hscroll: document.documentElement.scrollWidth - vw, cut, over, off, small, hover, polish };
})()`;

const wanted = process.argv[2]?.split(',');
/** TEST_LANG=en runs every screen in English and lists the texts that stayed Polish. */
const TEST_LANG = process.env.TEST_LANG;
const only = process.env.VIEWS?.split(',') as View[] | undefined;
const jobs = SCREENS.filter((s) => !wanted || wanted.includes(s.id)).flatMap((screen) => (only ?? screen.views ?? LANDSCAPE).map((view) => ({ screen, view })));
const reports: string[][] = jobs.map(() => []);
let failed = 0;

async function check({ screen, view }: (typeof jobs)[number], lines: string[]) {
  const game = await openGame(TEST_LANG ? `${screen.query}${screen.query ? '&' : ''}lang=${TEST_LANG}` : screen.query, { view, scale: 1 });
  game.page.setDefaultTimeout(15000);
  try {
    const p = game.page;
    await p.waitForTimeout(700);
    await screen.go?.(p);
    await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; setTimeout(ok, 4000); })))));
    await p.waitForTimeout(600);
    // A busy computer may still be sliding the window in.
    await p.waitForFunction(() => ![...document.querySelectorAll('.overlay > .modal-body')].some((m) => m.getAnimations().some((x) => x.playState === 'running')), null, { timeout: 8000 }).catch(() => undefined);
    await p.waitForTimeout(250);
    const r = (await p.evaluate(INSPECT)) as { hscroll: number; cut: string[]; over: string[]; off: string[]; small: string[]; hover: number; polish: string[] };
    const bad = r.hscroll > 0 || r.off.length > 0 || r.cut.length > 0 || r.over.length > 0;
    if (bad) failed++;
    if (bad || process.env.SHOT) await p.screenshot({ path: `.tmp/telefon-${screen.id}-${view}.png` });
    lines.push(`${bad ? 'USTERKA' : 'ok     '} ${screen.id.padEnd(18)} ${view.padEnd(12)} hscroll ${r.hscroll}  ucięte ${r.cut.length}  nachodzi ${r.over.length}  poza ekranem ${r.off.length}  za małe ${r.small.length}  tylko-hover ${r.hover}`);
    for (const o of r.cut.slice(0, 5)) lines.push(`    ucięte: ${o}`);
    for (const o of r.over.slice(0, 5)) lines.push(`    nachodzi: ${o}`);
    for (const o of r.off.slice(0, 5)) lines.push(`    poza ekranem: ${o}`);
    if (view.endsWith('poziomo') || view === 'telefon') for (const o of r.small.slice(0, process.env.SMALL ? 40 : 4)) lines.push(`    za mały cel: ${o}`);
    if (TEST_LANG === 'en') for (const o of r.polish) lines.push(`    POLSKI: ${o}`);
    if (game.errors.length) lines.push(`    błędy: ${game.errors.slice(0, 2).join(' | ').slice(0, 200)}`);
  } catch (e) {
    failed++;
    lines.push(`PADŁO   ${screen.id.padEnd(18)} ${view.padEnd(12)} ${String(e).slice(0, 160).replace(/\n/g, ' ')}`);
    await game.page.screenshot({ path: `.tmp/telefon-${screen.id}-${view}-stan.png` }).catch(() => undefined);
  } finally {
    await game.close();
  }
}

const stop = await startServer();
let next = 0;
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 5) }, async () => {
  while (next < jobs.length) { const i = next++; await check(jobs[i], reports[i]); }
}));
await stop();
const lines = reports.flat();
writeFileSync('.tmp/telefon-raport.txt', lines.join('\n') + '\n');
console.log(lines.join('\n'));
console.log(`\n${failed} z ${jobs.length} ekranów z usterkami (przewijanie poziome, treść ucięta lub poza ekranem); raport: .tmp/telefon-raport.txt`);
process.exit(failed ? 1 : 0);
