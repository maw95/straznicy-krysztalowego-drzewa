// The story told during a game (src/engine/story.ts): a window with one page at a time. The narrator speaks from a parchment page with a painted
// initial; the characters speak in a scene: two portraits face each other, the one who speaks is lit, and the words stand on a parchment between them.

import { FACTION_NAMES, UNITS } from '../engine/data';
import type { FactionId } from '../engine/data';
import type { LogEvent } from '../engine/types';
import { asset, FACTION_RING, Ribbon } from './common';

/** A page waiting to be read. `scene` = who takes part in the scene, in the order they speak (empty for a note of the narrator). */
export interface StoryPage {
  key: string;
  title?: string;
  who?: string;
  text: string;
  scene: string[];
  page: number;
  pages: number;
}

/** The pages of story events, one after another. */
export function storyPages(events: Array<Extract<LogEvent, { type: 'story' }>>): StoryPage[] {
  return events.flatMap((e): StoryPage[] => {
    if (!e.lines) return [{ key: e.id, title: e.title, text: e.text ?? '', scene: [], page: 0, pages: 1 }];
    const scene = [...new Set(e.lines.flatMap((l) => (l.who ? [l.who] : [])))];
    return e.lines.map((l, page) => ({ key: `${e.id}:${page}`, who: l.who, text: l.text, scene, page, pages: e.lines!.length }));
  });
}

/** Who stands on each side of a page: the player's hero (or whoever speaks first) on the left, on the right whoever spoke last of the others. */
export function storySides(page: StoryPage, mine: string[], earlier: string[] = []): [string | undefined, string | undefined] {
  const left = page.scene.find((id) => mine.includes(id)) ?? page.scene[0];
  const others = page.scene.filter((id) => id !== left);
  const spoken = [...earlier, ...(page.who ? [page.who] : [])].filter((id) => others.includes(id));
  return [left, spoken[spoken.length - 1] ?? others[0]];
}

function Face({ unitId, side, on }: { unitId?: string; side: 'left' | 'right'; on: boolean }) {
  const def = unitId ? UNITS[unitId] : undefined;
  if (!unitId || !def) return <span className={`talk-face ${side}`} aria-hidden="true" />;
  const ring = def.side in FACTION_RING ? FACTION_RING[def.side as FactionId] : '#8A6A2E';
  return (
    <figure className={`talk-face ${side} ${on ? 'on' : ''}`} style={{ ['--ring' as string]: ring }}>
      <img src={asset(`cards/portraits/${unitId}.jpg`)} alt="" />
      {def.side in FACTION_NAMES && <img className="talk-crest" src={asset(`cards/crests/${def.side}.png`)} alt="" title={FACTION_NAMES[def.side as FactionId]} />}
    </figure>
  );
}

export function StoryWindow({ page, mine, earlier, onNext, onSkip }: { page: StoryPage; mine: string[]; earlier?: string[]; onNext: () => void; onSkip: () => void }) {
  const next = (
    <button className="btn prim" data-enter style={{ padding: '6px 28px', fontSize: 20 }} onClick={onNext}>
      Dalej
    </button>
  );
  if (!page.scene.length) {
    return (
      <div className="story-page parch" data-story="narrator">
        {page.title && <Ribbon style={{ width: 'min(420px, 82vw)' }}>{page.title}</Ribbon>}
        <p key={page.key} className="story-words story-initial">{page.text}</p>
        <span className="story-flourish" aria-hidden="true">❦</span>
        {next}
      </div>
    );
  }
  const [left, right] = storySides(page, mine, earlier);
  const at = !page.who ? 'nobody' : page.who === left ? 'left' : 'right';
  return (
    <div className="story-talk" data-story={page.who ?? 'narrator'} data-at={at}>
      <Face key={`l-${left}`} unitId={left} side="left" on={at === 'left'} />
      <div className="talk-sheet parch">
        {page.who && <div className="talk-name">{UNITS[page.who]?.name}</div>}
        <p key={page.key} className="story-words">{page.text}</p>
        <div className="talk-foot">
          {page.page < page.pages - 1 ? <button className="talk-skip" data-story-skip onClick={onSkip}>Pomiń rozmowę</button> : <span />}
          <span className="talk-dots" aria-hidden="true">
            {Array.from({ length: page.pages }, (_, i) => <i key={i} className={i === page.page ? 'on' : ''} />)}
          </span>
          {next}
        </div>
      </div>
      <Face key={`r-${right}`} unitId={right} side="right" on={at === 'right'} />
    </div>
  );
}
