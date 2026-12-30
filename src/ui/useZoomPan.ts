// Zooming of a scrollable view whose content is drawn at `zoom` times its fitted size: two fingers on a touch screen, the mouse wheel around the
// cursor, and dragging with the left button once zoomed in (a drag never counts as a click). One finger scrolls the view by itself.

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { uiScale } from './uiScale';

export function useZoomPan(view: RefObject<HTMLElement>, content: RefObject<HTMLElement>, maxZoom: number, start = 1) {
  // `start`: the zoom it opens with (a phone sees a readable part of the tree first); once the player zooms, the choice is theirs.
  const [chosen, setWanted] = useState<number | null>(null);
  const wanted = chosen ?? start;
  const zoom = Math.max(1, Math.min(maxZoom, wanted));
  // The point of the content under the cursor (or in the middle of the view) stays where it was.
  const anchor = useRef<{ fx: number; fy: number; x: number; y: number } | null>(null);
  const zoomTo = (next: number, at?: { x: number; y: number }) => {
    const el = view.current;
    const inner = content.current;
    const clamped = Math.max(1, Math.min(maxZoom, next));
    if (el && inner && clamped !== zoom) {
      const { x, y } = at ?? { x: el.clientWidth / 2, y: el.clientHeight / 2 };
      anchor.current = { fx: (el.scrollLeft + x - inner.offsetLeft) / Math.max(1, inner.offsetWidth), fy: (el.scrollTop + y - inner.offsetTop) / Math.max(1, inner.offsetHeight), x, y };
    }
    setWanted(clamped);
  };
  useLayoutEffect(() => {
    const el = view.current;
    const inner = content.current;
    const a = anchor.current;
    if (!el || !inner || !a) return;
    anchor.current = null;
    el.scrollLeft = inner.offsetLeft + a.fx * inner.offsetWidth - a.x;
    el.scrollTop = inner.offsetTop + a.fy * inner.offsetHeight - a.y;
  }, [zoom]);

  const now = useRef({ zoom, zoomTo });
  now.current = { zoom, zoomTo };
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const spread = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    const local = (x: number, y: number) => {
      const rect = el.getBoundingClientRect();
      return { x: (x - rect.left) / uiScale(), y: (y - rect.top) / uiScale() };
    };
    let pinch: { d: number; zoom: number } | null = null;
    const start = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch = { d: Math.max(1, spread(e)), zoom: now.current.zoom };
    };
    const move = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinch) return;
      e.preventDefault();
      const [a, b] = [e.touches[0], e.touches[1]];
      now.current.zoomTo(pinch.zoom * (spread(e) / pinch.d), local((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2));
    };
    const end = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      now.current.zoomTo(now.current.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), local(e.clientX, e.clientY));
    };
    let drag: { x: number; y: number; left: number; top: number; moved: boolean } | null = null;
    let dragged = false;
    const down = (e: MouseEvent) => {
      dragged = false;
      if (e.button === 0 && now.current.zoom > 1) drag = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false };
    };
    const drive = (e: MouseEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      e.preventDefault();
      el.scrollLeft = drag.left - dx / uiScale();
      el.scrollTop = drag.top - dy / uiScale();
    };
    const up = () => {
      if (drag?.moved) dragged = true;
      drag = null;
    };
    const swallow = (e: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      e.stopPropagation();
      e.preventDefault();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('mousedown', down);
    window.addEventListener('mousemove', drive);
    window.addEventListener('mouseup', up);
    el.addEventListener('click', swallow, true);
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('mousedown', down);
      window.removeEventListener('mousemove', drive);
      window.removeEventListener('mouseup', up);
      el.removeEventListener('click', swallow, true);
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, []);

  return { zoom, zoomTo };
}
