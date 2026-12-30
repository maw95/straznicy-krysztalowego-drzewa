// "Nowa wersja — co nowego": once after each release, the changes since the version the player last saw
// (several releases at once if they skipped some). A brand-new player gets nothing (everything is new);
// someone who played before this window existed sees the newest release.

import { useEffect, useRef } from 'react';
import { loadChangelog, newerThan, newsSince, type Release } from './ChangelogDialog';
import { Frame, Ribbon } from './common';

const KEY = 'skd-last-version';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The releases to show now, or null when there is nothing new for this player. */
export async function pendingNews(current: string = __APP_VERSION__): Promise<Release[] | null> {
  if (!newsDue(current)) return null;
  const news = newsSince(await loadChangelog(), read(KEY), current);
  return news.length ? news : null;
}

/** Whether there may be something to show (then the changelog has to be fetched). */
export function newsDue(current: string = __APP_VERSION__): boolean {
  const seen = read(KEY);
  if (seen) return newerThan(current, seen);
  // No version remembered: a player from before this window (they saw the intro or played), or a new one.
  const playedBefore = read('skd-intro') === 'seen' || read('skd-journal') !== null || read('skd-autosave') !== null;
  return playedBefore;
}

/** This version's news has been seen (or there was none): the window waits for the next release. */
export function markNewsSeen(current: string = __APP_VERSION__) {
  try {
    localStorage.setItem(KEY, current);
  } catch {
    // No storage: the window may come back next time.
  }
}

export function WhatsNew({ releases, onClose, onHistory }: { releases: Release[]; onClose: () => void; onHistory: () => void }) {
  // Focus on "Do gry!" (Enter closes the window) without scrolling a long list to its end: it opens at the top.
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);
  return (
    <div>
      <Frame paper style={{ width: 'min(680px, calc(96 * var(--vw)))' }} innerClass="scroll" innerStyle={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 17, maxHeight: 'calc(86 * var(--vh))' }}>
        <Ribbon>Nowa wersja — co nowego</Ribbon>
        {releases.map((r) => (
          <section key={r.version} className="changelog-release" aria-label={`Wersja ${r.version}`}>
            <h3>Wersja {r.version}</h3>
            <ul>
              {r.changes.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </section>
        ))}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn plate parch" style={{ padding: '6px 16px', fontSize: 16 }} onClick={onHistory}>
            Pełna historia zmian
          </button>
          <button ref={button} className="btn prim btn-dialog" data-enter onClick={onClose}>
            Do gry!
          </button>
        </div>
      </Frame>
    </div>
  );
}
