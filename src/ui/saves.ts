// Saved games are the setup plus the action log; replaying them through the
// engine rebuilds the exact state (the engine is deterministic).

import { scenarioOf } from '../engine/campaign';
import { applyAction, createGame } from '../engine/game';
import type { Action, GameState, SetupOptions } from '../engine/types';
import { store } from './storage';

export interface SaveFile {
  setup: SetupOptions;
  actions: Action[];
  /** Bug reports written during this game (they do not affect the replay). */
  reports?: BugReport[];
  /** The game's version that wrote it (missing in older saves): a later one may play the same moves differently. */
  version?: string;
}

/** A problem described by a player, pinned to the moment of the game it happened in. */
export interface BugReport {
  createdAt: string;
  /** Number of actions played when the report was written: replay this many to see the moment. */
  actionIndex: number;
  round: number;
  /** 'adventure', 'battle:fight', 'battle:deploy', 'over'… */
  screen: string;
  text: string;
  /** Last log lines the player could see. */
  recentLog: string[];
  viewport: string;
  userAgent: string;
}

const KEY = 'skd-autosave';

export function replay(save: SaveFile): GameState {
  let s = createGame(save.setup);
  for (const a of save.actions) s = applyAction(s, a);
  return s;
}

export function writeAutosave(save: SaveFile | null) {
  if (save) {
    keepPrevious(save);
    store(KEY, JSON.stringify(save));
    return;
  }
  autosaved = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage unavailable: the game just isn't kept across reloads
  }
}

/** The game the autosave holds now (its seed), as far as this page knows. */
let autosaved: number | null = null;
/** An unfinished game shorter than this is not worth keeping when another one begins. */
const WORTH_KEEPING = 20;
export const PREVIOUS_GAME = 'Poprzednia partia';

/** There is one autosave: when another game takes it over (a new game or a training, or a second tab), the unfinished game it held goes to the named saves. */
function keepPrevious(save: SaveFile) {
  if (autosaved === save.setup.seed) return;
  autosaved = save.setup.seed;
  const old = readAutosave();
  // The Expedition keeps its own battle, and a training is started again.
  if (!old || old.setup.seed === save.setup.seed || old.actions.length < WORTH_KEEPING || old.setup.expedition || old.setup.training) return;
  // Kept already under a name of the player's own ("Zapisz i wyjdź").
  if (listNamedSaves().some((n) => n.save.setup.seed === old.setup.seed && n.save.actions.length >= old.actions.length)) return;
  saveNamed(PREVIOUS_GAME, old);
}

export function readAutosave(): SaveFile | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseSave(raw) : null;
  } catch {
    return null;
  }
}

/** A game kept under a name the player chose (several can be kept; saving under the same name replaces it). */
export interface NamedSave {
  id: string;
  name: string;
  savedAt: string;
  save: SaveFile;
}

const NAMED_KEY = 'skd-saves';
/** More than this and the oldest save goes (the browser's storage is small). */
export const MAX_NAMED_SAVES = 20;

/** The named saves, newest first. */
export function listNamedSaves(): NamedSave[] {
  try {
    const list = JSON.parse(localStorage.getItem(NAMED_KEY) ?? '[]');
    return (Array.isArray(list) ? (list as NamedSave[]) : []).filter((x) => x && typeof x.name === 'string' && x.save?.setup && Array.isArray(x.save.actions)).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  } catch {
    return [];
  }
}

const writeNamed = (list: NamedSave[]): boolean => store(NAMED_KEY, JSON.stringify(list.slice(0, MAX_NAMED_SAVES)));

/** Keeps the game under `name` (an empty name becomes "Zapis"); returns the stored save, or null when the browser would not keep it. */
export function saveNamed(name: string, save: SaveFile): NamedSave | null {
  const clean = name.trim().slice(0, 40) || 'Zapis';
  const entry: NamedSave = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: clean, savedAt: new Date().toISOString(), save };
  return writeNamed([entry, ...listNamedSaves().filter((x) => x.name.toLowerCase() !== clean.toLowerCase())]) ? entry : null;
}

export function deleteNamedSave(id: string) {
  writeNamed(listNamedSaves().filter((x) => x.id !== id));
}

/** Validates the shape of a save before replaying it. */
export function parseSave(text: string): SaveFile {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !data.setup || !Array.isArray(data.actions)) throw new Error('To nie jest plik zapisu gry.');
  if (!Array.isArray(data.setup.seats) || typeof data.setup.seed !== 'number') throw new Error('Plik zapisu jest uszkodzony.');
  // Saves from before the rule switches (abilities/treasures) replay differently: refuse them clearly.
  if (typeof data.setup.rules?.abilities !== 'boolean') throw new Error('Zapis pochodzi ze starszej wersji gry i nie da się go wczytać.');
  return { setup: data.setup, actions: data.actions, reports: Array.isArray(data.reports) ? data.reports : [], ...(typeof data.version === 'string' ? { version: data.version } : {}) };
}

/** Each description replays the whole game: made once per save. */
const described = new WeakMap<SaveFile, string>();
export function describeSave(save: SaveFile): string {
  let text = described.get(save);
  if (text === undefined) described.set(save, (text = describe(save)));
  return text;
}

function describe(save: SaveFile): string {
  try {
    const s = replay(save);
    const heroes = save.setup.seats.map((x) => x.name).join(', ');
    const campaign = scenarioOf(save.setup);
    if (campaign) return `Kampania: ${campaign.scenario.title} · runda ${s.round}`;
    if (save.setup.expedition) return `Ekspedycja: etap ${save.setup.expedition.stage + 1} · runda ${s.round} · ${heroes}`;
    const mode = save.setup.mode === 'coop' ? 'Kooperacja' : save.setup.mode === 'arena' ? 'Arena' : save.setup.rules?.ruleset === 'digital' ? 'Potyczka' : 'Rywalizacja';
    return `${mode} · runda ${s.round} · ${heroes}`;
  } catch {
    return 'Zapis nie daje się odtworzyć';
  }
}

/**
 * Sends a report to the development server, which writes it to bug-reports/ in the project.
 * Returns the file name, or null when no server takes reports (e.g. a static build).
 */
export async function sendReport(save: SaveFile): Promise<string | null> {
  try {
    const res = await fetch('./__bug-report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(save) });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.file === 'string' ? data.file : null;
  } catch {
    return null;
  }
}
