// The player's own maps in this browser, and how they travel: a file, or a code to paste (the map packed and written as text).

import { parsePlayerMap, type PlayerMap } from '../engine/playerMaps';
import { store } from './storage';

const KEY = 'skd-player-maps';
export const MAX_MAPS = 50;

export interface StoredMap {
  key: string;
  /** When it was last changed (ms since epoch). */
  at: number;
  map: PlayerMap;
}

/** The maps, newest change first; what is not a map any more is left out. */
export function listMaps(): StoredMap[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as StoredMap[];
    return raw.flatMap((s) => {
      const map = parsePlayerMap(s?.map);
      return typeof map === 'string' || typeof s.key !== 'string' ? [] : [{ key: s.key, at: Number(s.at) || 0, map }];
    }).sort((a, b) => b.at - a.at);
  } catch {
    return [];
  }
}

const newKey = () => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;

/** Keeps the map under its key (a new one without it). Null: the browser would not store it, or there are too many. */
export function saveMap(map: PlayerMap, key: string = newKey()): StoredMap | null {
  const others = listMaps().filter((s) => s.key !== key);
  if (others.length >= MAX_MAPS) return null;
  const entry = { key, at: Date.now(), map };
  return store(KEY, JSON.stringify([entry, ...others])) ? entry : null;
}

export const deleteMap = (key: string): void => void store(KEY, JSON.stringify(listMaps().filter((s) => s.key !== key)));

// ------------------------------------------------------------------ files and codes

export const mapFile = (map: PlayerMap): string => JSON.stringify({ format: 'gleamroot-map', version: 1, map }, null, 1);

/** Packed (deflate), or plain where the browser cannot pack. */
const PACKED = 'GM1-';
const PLAIN = 'GM0-';
/** A map is about 1–2 kB; a code that unpacks to much more is not one. */
const MAX_TEXT = 64 * 1024;

const toText = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromText = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));

async function through(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const writer = (stream.writable as WritableStream<Uint8Array>).getWriter();
  // A broken code fails on both ends of the stream: the reader below reports it.
  writer.write(bytes).catch(() => undefined);
  writer.close().catch(() => undefined);
  const reader = (stream.readable as ReadableStream<Uint8Array>).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_TEXT) {
      void reader.cancel();
      throw new Error('too long');
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export async function mapCode(map: PlayerMap): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(map));
  return typeof CompressionStream === 'undefined' ? PLAIN + toText(bytes) : PACKED + toText(await through(bytes, new CompressionStream('deflate-raw')));
}

/** A map from the text of a file or from a code (spaces and line breaks of a messenger do not matter), or a Polish reason. */
export async function readMap(text: string): Promise<PlayerMap | string> {
  const t = text.trim();
  try {
    if (t.startsWith('{')) {
      const file = JSON.parse(t) as { map?: unknown };
      return parsePlayerMap(file.map ?? file);
    }
    const code = t.replace(/\s+/g, '');
    const packed = code.startsWith(PACKED);
    if ((!packed && !code.startsWith(PLAIN)) || code.length > MAX_TEXT) return 'To nie jest kod mapy.';
    const bytes = fromText(code.slice(PACKED.length));
    return parsePlayerMap(JSON.parse(new TextDecoder().decode(packed ? await through(bytes, new DecompressionStream('deflate-raw')) : bytes)));
  } catch {
    return 'Tej mapy nie da się odczytać: kod albo plik jest uszkodzony.';
  }
}
