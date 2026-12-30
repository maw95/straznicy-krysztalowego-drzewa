// What the details window shows now (details.tsx draws it). Apart from the window, so that the texts inside it can open it too (keywords in markers.tsx).

import type { ReactNode } from 'react';

export interface Shown {
  content: ReactNode;
  x: number;
  y: number;
  /** Opened by the pointer resting on a keyword: moving away closes it. */
  hover?: boolean;
}

let shown: Shown | null = null;
const listeners = new Set<() => void>();

export const currentDetails = (): Shown | null => shown;

export function showDetails(next: Shown | null): void {
  shown = next;
  listeners.forEach((fn) => fn());
}

export function onDetails(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
