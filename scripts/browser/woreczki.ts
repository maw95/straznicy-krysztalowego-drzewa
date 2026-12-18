// Black-and-white stickers for the four map-tile bags (S, M, L, XL) of the board edition: one A4 sheet,
// a row per bag and a column per copy (3 copies). Fonts as in the printed rulebook.
// Usage: npx tsx scripts/browser/woreczki.ts [--zrzut]   (--zrzut: small PNG in .tmp/ instead of the PDF)

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const OUT = 'docs/wersja_planszowa/do_druku/12_naklejki_woreczki_kafelkow.pdf';
const COPIES = 3;

const BAGS = [
  { code: 'S', name: 'krótka mapa', rows: 6, tiles: 23, take: 'potrzebny do każdej mapy' },
  { code: 'M', name: 'średnia mapa', rows: 8, tiles: 16, take: 'weź też woreczek S' },
  { code: 'L', name: 'długa mapa', rows: 11, tiles: 30, take: 'weź też woreczki S i M' },
  { code: 'XL', name: 'bardzo długa mapa', rows: 14, tiles: 52, take: 'weź też woreczki S, M i L' },
];

// A pointy-top hexagon path in a 100 × 115.47 box.
const HEX = 'M50 1 L99 29.5 L99 86 L50 114.5 L1 86 L1 29.5 Z';
const hex = (cls: string) => `<svg viewBox="0 0 100 115.5" class="${cls}"><path d="${HEX}"/></svg>`;

const tilesWord = (n: number) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kafelki' : 'kafelków');

const label = (b: (typeof BAGS)[number], i: number) => `
<div class="label">
  <div class="frame">
    <div class="top">Kafelki mapy</div>
    <div class="big">${hex('outline')}<span class="code ${b.code.length > 1 ? 'wide' : ''}">${b.code}</span></div>
    <div class="name">${b.name}</div>
    <div class="meter">${BAGS.map((_, j) => hex(j <= i ? 'dot full' : 'dot')).join('')}</div>
    <div class="take">${b.take}</div>
    <div class="fine">${b.rows} rzędów · w woreczku ${b.tiles} ${tilesWord(b.tiles)}</div>
  </div>
</div>`;

const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&display=swap">
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; }
body { width: 210mm; height: 297mm; display: grid; grid-template-columns: repeat(${COPIES}, 64mm); grid-auto-rows: 68mm;
  justify-content: center; align-content: center; gap: 2mm; color: #000; background: #fff; position: relative; }
.label { border: 0.2mm dashed #888; padding: 2.2mm; }
.frame { height: 100%; border: 0.7mm solid #000; outline: 0.25mm solid #000; outline-offset: -1.6mm; border-radius: 2.5mm;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2mm 3mm; }
.top { font: 600 7.5pt 'Cinzel', serif; letter-spacing: 0.25em; text-transform: uppercase; }
.big { position: relative; width: 25mm; height: 28.9mm; margin: 1.2mm 0 0.6mm; }
.big svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.outline path { fill: none; stroke: #000; stroke-width: 3.2; }
.code { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font: 700 40pt 'Cinzel', serif; line-height: 1; padding-top: 0.6mm; }
.code.wide { font-size: 29pt; letter-spacing: -0.02em; }
.name { font: 700 15pt 'Cormorant Garamond', serif; line-height: 1.05; }
.meter { display: flex; gap: 1mm; margin: 1.4mm 0 1mm; }
.dot { width: 3.4mm; height: 3.9mm; }
.dot path { fill: none; stroke: #000; stroke-width: 9; }
.dot.full path { fill: #000; }
.take { font: italic 600 10pt 'Cormorant Garamond', serif; line-height: 1.1; }
.fine { font: 600 7.5pt 'Cormorant Garamond', serif; color: #333; margin-top: 0.4mm; }
.head { position: absolute; left: 8mm; top: 4mm; font: 8pt sans-serif; color: #666; }
.scale { position: absolute; left: 8mm; bottom: 5mm; font: 7pt sans-serif; color: #666; display: flex; align-items: center; gap: 3mm; }
.scale i { display: block; width: 50mm; border-top: 0.3mm solid #000; }
</style></head><body>
<div class="head">Naklejki na woreczki z kafelkami mapy · rząd = woreczek, kolumna = egzemplarz gry · wytnij po przerywanej linii</div>
${BAGS.map((b, i) => Array.from({ length: COPIES }, () => label(b, i)).join('')).join('')}
<div class="scale"><i></i>ten odcinek ma 50 mm — jeśli nie, drukuj w skali 100% („rozmiar rzeczywisty”)</div>
</body></html>`;

const shot = process.argv.includes('--zrzut');
mkdirSync('.tmp', { recursive: true });
const file = resolve('.tmp/woreczki.html');
writeFileSync(file, html);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: shot ? 1.2 : 1 });
  await page.goto(`file://${file}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  if (shot) {
    await page.screenshot({ path: '.tmp/woreczki.png', fullPage: true });
    console.log('.tmp/woreczki.png');
  } else {
    await page.pdf({ path: OUT, format: 'A4', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });
    console.log(OUT);
  }
} finally {
  await browser.close();
}
