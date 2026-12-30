// The novel of the world (src/content/powiesc.pl.md, generated from docs/swiat/POWIESC.md) as data for its reader (NovelDialog.tsx): chapters with paragraphs.
// `# ` starts a part of the book, `## ` a chapter, `---` closes one; a paragraph is all the lines up to an empty one. Pure functions, no React.

import { parseInline, type Inline } from './manualDoc';

export interface Chapter {
  title: string;
  /** The part of the book that opens with this chapter, and the words said before the chapter. */
  part?: string;
  lead: Inline[][];
  paragraphs: Inline[][];
  /** The picture of the campaign the chapter tells (its opening slide). */
  art?: string;
}

/** The chapters that tell a campaign, by their number in the book. */
const ART: Record<number, string> = {
  6: 'glod-popiolu', 7: 'ostatnia-kuznia', 8: 'korzenie-switu', 9: 'piesn-glebin', 10: 'wielka-wedrowka', 11: 'skradzione-serce', 12: 'zagadka-bez-odpowiedzi', 13: 'ostatnia-warta',
  14: 'szept-grzybni', 15: 'dlug-poslancow', 16: 'szare-lato', 17: 'nieotwarty-list', 18: 'piesn-kamieni', 19: 'wielkie-scalenie', 20: 'ostatni-zjazd',
};

export function parseNovel(md: string): Chapter[] {
  const chapters: Chapter[] = [];
  let part: string | undefined;
  let lead: Inline[][] = [];
  for (const block of md.replace(/<!--[\s\S]*?-->/g, '').split(/\n\s*\n/)) {
    const text = block.split('\n').map((l) => l.trim()).join(' ').trim();
    if (!text || text === '---') continue;
    if (text.startsWith('## ')) {
      const title = text.slice(3);
      const art = ART[Number.parseInt(title, 10)];
      chapters.push({ title, lead, paragraphs: [], ...(part ? { part } : {}), ...(art ? { art: `ui/kampanie/${art}-opening.webp` } : {}) });
      part = undefined;
      lead = [];
    } else if (text.startsWith('# ')) part = text.slice(2);
    else if (part) lead.push(parseInline(text));
    // What stands before the first chapter is the motto of the title page, which the dialog has words of its own for.
    else chapters.at(-1)?.paragraphs.push(parseInline(text));
  }
  return chapters;
}
