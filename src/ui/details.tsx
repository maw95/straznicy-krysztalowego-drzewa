// Details under the right mouse button, as in Heroes: holding the right button over a unit, a treasure or
// a map hex shows a window with its details, and letting go hides it. A short right click (a touchpad's
// two-finger click cannot be held) shows it only for that moment; on a touch screen holding a finger does
// what holding the right button does. The browser's own menu never opens (main.tsx).
// Nothing is explained by hovering. An element without details of its own shows what its `title` says (a price, an ability, the reason a button is
// shut) in the same window; `QuietTitles` keeps the browser's own tooltip of those attributes from appearing.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StatText } from './markers';
import { viewHeight, viewWidth } from './uiScale';
import { uiScale } from './uiScale';

/** A finger held this long (ms) opens the window. */
const LONG_PRESS_MS = 450;
/** A finger moving further than this (px) is scrolling, not holding. */
const TOUCH_SLOP = 10;

interface Shown {
  content: ReactNode;
  x: number;
  y: number;
}

let shown: Shown | null = null;
const listeners = new Set<() => void>();
function show(next: Shown | null) {
  shown = next;
  listeners.forEach((fn) => fn());
}

/**
 * The details of the press under way. Elements nest (a guardian's portrait on a map hex), and the press
 * reaches the inner one first: each sets the candidate and the outer one, set last, wins — it is the one
 * that knows most (the hex tells about its guardian too). The layer picks the candidate up afterwards.
 */
let candidate: { render: () => ReactNode; touch: boolean; pin: boolean } | null = null;

/**
 * Props for an element that has details: `render` builds the window's content when it opens. With `pin` (the unit and treasure
 * cards) the window stays open after a finger comes up on a touch screen and closes on the next press anywhere;
 * with the mouse it always closes when the right button is released.
 */
export function details(render: () => ReactNode, opts: { pin?: boolean } = {}) {
  return {
    onPointerDown: (e: React.PointerEvent) => {
      const touch = e.pointerType === 'touch';
      if ((touch && e.button === 0) || (!touch && e.button === 2)) candidate = { render, touch, pin: Boolean(opts.pin) };
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
}

/** The hint of the nearest element from `el` up that has one: its `title` (or `data-title`, where the title has been moved). */
function hintOf(el: Element | null): string | null {
  for (let n = el; n; n = n.parentElement) {
    const text = (n.getAttribute('title') ?? n.getAttribute('data-title'))?.trim();
    if (text) return text;
  }
  return null;
}

/** The window of a plain hint. */
const hintWindow = (text: string) => (
  <div className="plate parch" data-hint-window style={{ padding: '8px 14px', fontSize: 16, lineHeight: 1.35, maxWidth: 'min(340px, calc(90 * var(--vw)))' }}>
    <StatText text={text} />
  </div>
);

/** Whether a details window is open. */
export function useDetailsShown(): boolean {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((t) => t + 1);
    listeners.add(fn);
    return () => void listeners.delete(fn);
  }, []);
  return shown !== null;
}

/** The window itself, near the pointer and kept inside the screen. Mount once, next to the card preview layer. */
export function DetailsLayer() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((t) => t + 1);
    listeners.add(fn);
    let pinned = false;
    let pressTimer = 0;
    let touchStart: { x: number; y: number } | null = null;
    let suppressClick = false;
    // The listener waiting for the right button to come up, if any (removed with the layer).
    let rightUp: ((e: PointerEvent) => void) | null = null;

    const onDown = (e: PointerEvent) => {
      // A long press on a touch screen often ends without a click: what it left behind must not swallow this tap.
      suppressClick = false;
      // Any press closes a window left open by a short right click.
      if (shown && pinned) {
        show(null);
        pinned = false;
        // The tap that closes a card on a touch screen must not also move a hero or attack.
        if (e.pointerType === 'touch') suppressClick = true;
      }
      let c = candidate;
      candidate = null;
      if (!c && ((e.pointerType === 'touch' && e.button === 0) || (e.pointerType !== 'touch' && e.button === 2))) {
        // The element under the pointer, not the event's target: a shut button may keep the event from its parts.
        const at = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(e.clientX, e.clientY) : null;
        const text = hintOf(at ?? (e.target as Element | null));
        if (text) c = { render: () => hintWindow(text), touch: e.pointerType === 'touch', pin: true };
      }
      if (!c) return;
      if (c.touch) {
        window.clearTimeout(pressTimer);
        touchStart = { x: e.clientX, y: e.clientY };
        pressTimer = window.setTimeout(() => {
          show({ content: c!.render(), x: touchStart!.x, y: touchStart!.y });
          suppressClick = true;
          pinned = c!.pin;
        }, LONG_PRESS_MS);
        return;
      }
      show({ content: c.render(), x: e.clientX, y: e.clientY });
      if (rightUp) window.removeEventListener('pointerup', rightUp);
      const onUp = (up: PointerEvent) => {
        if (up.button !== 2) return;
        window.removeEventListener('pointerup', onUp);
        rightUp = null;
        show(null);
      };
      rightUp = onUp;
      window.addEventListener('pointerup', onUp);
    };
    const onMove = (e: PointerEvent) => {
      if (touchStart && !shown && Math.hypot(e.clientX - touchStart.x, e.clientY - touchStart.y) > TOUCH_SLOP) {
        window.clearTimeout(pressTimer);
        touchStart = null;
      }
    };
    const onTouchEnd = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      window.clearTimeout(pressTimer);
      touchStart = null;
      if (shown && !pinned) show(null);
    };
    // The click that ends a long press must not also move a hero or attack.
    const onClick = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.stopPropagation();
      e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && shown) {
        show(null);
        pinned = false;
      }
    };
    // A second finger means a gesture (zooming a map or the building tree), not a long press.
    const onFingers = (e: TouchEvent) => {
      if (e.touches.length < 2) return;
      window.clearTimeout(pressTimer);
      touchStart = null;
    };
    window.addEventListener('touchstart', onFingers, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onTouchEnd);
    window.addEventListener('pointercancel', onTouchEnd);
    window.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey);
    return () => {
      listeners.delete(fn);
      window.clearTimeout(pressTimer);
      window.removeEventListener('touchstart', onFingers);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onTouchEnd);
      window.removeEventListener('pointercancel', onTouchEnd);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey);
      if (rightUp) window.removeEventListener('pointerup', rightUp);
    };
  }, []);

  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    if (!shown || !box.current) return setPlace(null);
    const k = uiScale();
    const { width, height } = { width: box.current.offsetWidth, height: box.current.offsetHeight };
    const [x, y] = [shown.x / k, shown.y / k];
    const gap = 18;
    const left = x + gap + width < viewWidth() - 8 ? x + gap : Math.max(8, x - gap - width);
    const top = Math.max(8, Math.min(viewHeight() - height - 8, y - height / 2));
    setPlace({ left, top });
  }, [shown]);

  if (!shown) return null;
  return (
    <div
      ref={box}
      role="dialog"
      aria-label="Szczegóły"
      onContextMenu={(e) => e.preventDefault()}
      style={{ position: 'fixed', left: place?.left ?? -9999, top: place?.top ?? 0, zIndex: 95, pointerEvents: 'none', animation: 'fade-in 0.12s ease-out both' }}
    >
      {shown.content}
    </div>
  );
}
