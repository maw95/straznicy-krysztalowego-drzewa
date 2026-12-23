// Writing to the browser's storage when it may be full (about 5 MB for the whole site): the testers' journal is the only thing in it that grows without end,
// so it makes room for what the player would really miss (the autosave, the named saves).

/** The journal's key (journal.ts). */
export const JOURNAL_KEY = 'skd-journal';

/** Forgets the move lists of the journal's older games until it takes at most `maxChars`; the newest game, the results and the bug reports stay. */
export function trimJournal<T extends { games: Array<{ save: { actions: unknown[] } }> }>(j: T, maxChars: number): T {
  let size = JSON.stringify(j).length;
  for (let i = 0; i < j.games.length - 1 && size > maxChars; i++) {
    const save = j.games[i].save;
    if (!save.actions.length) continue;
    size -= JSON.stringify(save.actions).length - 2;
    j.games[i].save = { ...save, actions: [] };
  }
  return j;
}

/** Stores `value`; when the storage is full, the journal gives up its old move lists and the write is tried again. False: it was not stored. */
export function store(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    try {
      const raw = localStorage.getItem(JOURNAL_KEY);
      if (!raw) return false;
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(trimJournal(JSON.parse(raw), 0)));
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false; // blocked storage (private mode), or full of something else
    }
  }
}
