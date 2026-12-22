// HTML file -> PDF through Chromium (Playwright): A4, backgrounds, page numbers in the footer, PDF bookmarks
// from the headings (outline). Used by scripts/docs/ksiega_pdf.py.
//   node scripts/docs/pdf.mjs <in.html> <out.pdf>
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const [src, out] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(src).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({
  path: out,
  preferCSSPageSize: true,
  printBackground: true,
  outline: true,
  tagged: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate:
    '<div style="width:100%;text-align:center;font-family:Georgia,serif;font-size:9px;color:#8a6a45">' +
    '<span class="pageNumber"></span></div>',
});
await browser.close();
