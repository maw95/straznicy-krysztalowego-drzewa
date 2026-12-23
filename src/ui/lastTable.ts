// The last table a new game was started with ("Zagraj ponownie" on the first page): the wizard's choices and the seats, kept in this browser.

import { UNITS } from '../engine/data';
import type { TableConfig } from '../online/api';
import type { SeatDraft } from './setupShared';
import { store } from './storage';

const KEY = 'skd-last-table';

export interface LastTable {
  table: TableConfig;
  seats: SeatDraft[];
}

export const saveLastTable = (last: LastTable): void => void store(KEY, JSON.stringify(last));

/** The stored table, or null when there is none or it no longer fits the game (a hero that is gone, an older format). */
export function readLastTable(): LastTable | null {
  try {
    const last = JSON.parse(localStorage.getItem(KEY) ?? 'null') as LastTable | null;
    if (!last?.table?.mode || !last.table.tier || !Array.isArray(last.table.seats) || !Array.isArray(last.seats) || !last.seats.length) return null;
    return last.seats.every((s) => s && typeof s.name === 'string' && UNITS[s.heroId]) ? last : null;
  } catch {
    return null;
  }
}
