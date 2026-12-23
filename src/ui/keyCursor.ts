// The map and the arena by keyboard: the arrows move a cursor from hex to hex, Enter does what a click on that hex does.
// Pointy-top hexes: left and right stay in the row; up and down go to the neighbour nearest the column the cursor started in, so a straight walk stays straight.

import { useEffect, useRef, useState } from 'react';
import { neighbors, key, parseKey, type HexKey } from '../engine/hex';

/** The middle of a hex across the screen, in hex widths. */
const across = (k: HexKey): number => parseKey(k).q + parseKey(k).r / 2;

/** The hex an arrow leads to from `from`, or null at the edge. `column` is where the walk began (in hex widths). */
export function arrowStep(from: HexKey, arrow: string, has: (k: HexKey) => boolean, column: number): HexKey | null {
  const r = parseKey(from).r;
  const row = arrow === 'ArrowUp' ? r - 1 : arrow === 'ArrowDown' ? r + 1 : r;
  const next = neighbors(parseKey(from)).map(key).filter((k) => has(k) && parseKey(k).r === row && (row !== r || (arrow === 'ArrowRight' ? across(k) > across(from) : across(k) < across(from))));
  return next.sort((a, b) => Math.abs(across(a) - column) - Math.abs(across(b) - column) || across(a) - across(b))[0] ?? null;
}

interface KeyCursor {
  /** Off while something else has the keyboard (a window over the board, another player's turn). */
  enabled: boolean;
  /** Where the first arrow starts from. */
  start: () => HexKey | null | undefined;
  has: (k: HexKey) => boolean;
  /** The cursor came to a hex (null: it is gone, the pointer took over). */
  onMove: (k: HexKey | null) => void;
  onEnter: (k: HexKey) => void;
}

/** The hex under the keyboard's cursor, or null while the pointer is used. */
export function useKeyCursor(options: KeyCursor): HexKey | null {
  const [at, setAt] = useState<HexKey | null>(null);
  const now = useRef({ ...options, at });
  now.current = { ...options, at };
  const column = useRef(0);
  useEffect(() => {
    const move = (k: HexKey | null) => { setAt(k); now.current.onMove(k); };
    const onKey = (e: KeyboardEvent) => {
      const o = now.current;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (!o.enabled || e.ctrlKey || e.metaKey || e.altKey || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || document.querySelector('.overlay:not(.leaving)')) return;
      if (e.key.startsWith('Arrow')) {
        const from = o.at ?? o.start();
        if (!from) return;
        e.preventDefault();
        // The button clicked last must not take the Enter meant for the board.
        (document.activeElement as HTMLElement | null)?.blur?.();
        if (!o.at) column.current = across(from);
        const to = arrowStep(from, e.key, o.has, column.current);
        if (to && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) column.current = across(to);
        move(to ?? from);
      } else if (e.key === 'Enter' && o.at) {
        e.preventDefault();
        o.onEnter(o.at);
      }
    };
    const onPointer = () => { if (now.current.at) move(null); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);
  // The map scrolls after the cursor.
  useEffect(() => {
    if (at) document.querySelector(`[data-hex="${at}"]`)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [at]);
  return options.enabled ? at : null;
}
