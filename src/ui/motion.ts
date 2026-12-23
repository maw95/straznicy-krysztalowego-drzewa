// Smooth changes of the interface: screens of the menu cross-fade, sections unfold, the colours of a faction melt into another's.
// Done with the browser's View Transitions (one snapshot of the old screen fades into the new one) where they exist, and with CSS
// animations where they do not. Always on, except for a player whose system asks to "reduce motion".
import { flushSync } from 'react-dom';

const supported = () => typeof document !== 'undefined' && typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function';

export const motionEnabled = (): boolean => !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Puts the answer on the page (`html.no-motion` stops the animations of this file). */
export function applyMotionClass() {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('no-motion', !motionEnabled());
  document.documentElement.classList.toggle('no-vt', !supported());
}

/**
 * Runs `change` (a state change of React, or a change of the page) as a cross-fade from the old look to the new one.
 * `ms` is the length of the fade (it is the default of the stylesheet when missing).
 */
export function withTransition(change: () => void, ms?: number) {
  if (!supported() || !motionEnabled()) return change();
  const root = document.documentElement;
  if (ms) root.style.setProperty('--vt-ms', `${ms}ms`);
  const t = (document as Document & { startViewTransition: (cb: () => void) => { finished: Promise<void>; ready?: Promise<void> } }).startViewTransition(() => flushSync(change));
  const clear = () => root.style.removeProperty('--vt-ms');
  t.finished.then(clear, clear);
  // A quick second click starts the next fade before this one is ready: the browser then drops this one and reports it here; nothing is wrong.
  t.ready?.catch(() => undefined);
}

applyMotionClass();
