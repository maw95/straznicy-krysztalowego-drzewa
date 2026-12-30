// The novel in the menu: cut into chapters, in step with its source (docs/swiat/POWIESC.md), without the notes for the author.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../src/content/powiesc.en.md?raw';
import md from '../src/content/powiesc.pl.md?raw';
import { NOVEL_PDF } from '../src/ui/NovelDialog';
import { parseNovel } from '../src/ui/novelDoc';

describe('the novel', () => {
  const chapters = parseNovel(md);

  it('has a prologue, twenty chapters in three parts and an epilogue', () => {
    expect(chapters).toHaveLength(22);
    expect(chapters.filter((c) => c.part)).toHaveLength(3);
    for (const c of chapters) expect(c.paragraphs.length, c.title).toBeGreaterThan(3);
  });

  it('shows pictures that exist and has its PDF', () => {
    expect(chapters.filter((c) => c.art)).toHaveLength(15);
    for (const c of chapters) if (c.art) expect(existsSync(`public/assets/${c.art}`), c.art).toBe(true);
    expect(existsSync(`public/assets/${NOVEL_PDF.pl}`)).toBe(true);
    expect(existsSync(`public/assets/${NOVEL_PDF.en}`)).toBe(true);
  });

  it('is the text of docs/swiat/POWIESC.md (after a change: python3 scripts/docs/ksiega_pdf.py --powiesc)', () => {
    const source = readFileSync('docs/swiat/POWIESC.md', 'utf8');
    const start = source.indexOf('## Prolog.');
    const body = source.slice(start, source.indexOf('## Uwagi dla autora')).replace(/\n---\s*$/, '').trimEnd();
    expect(md).toContain(body);
    expect(md).not.toMatch(/Dla autora|Uwagi dla autora/);
  });

  it('has the same chapters in English, paragraph for paragraph', () => {
    const english = parseNovel(en);
    expect(english.map((c) => c.title.match(/^\d+/)?.[0])).toEqual(chapters.map((c) => c.title.match(/^\d+/)?.[0]));
    expect(english.map((c) => c.art)).toEqual(chapters.map((c) => c.art));
    expect(english.map((c) => [!!c.part, c.lead.length, c.paragraphs.length])).toEqual(chapters.map((c) => [!!c.part, c.lead.length, c.paragraphs.length]));
    expect(en).not.toMatch(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„]/);
  });
});
