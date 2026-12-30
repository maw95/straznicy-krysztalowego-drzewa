// Zooming and moving the adventure map: buttons, the mouse wheel round the cursor, two fingers, dragging with the left button (a drag never
// counts as a click), and the view kept past the round track in the top left corner (padX, padY).

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { uiScale } from './uiScale';

/** The widest a hex gets when zoomed in (px). */
export const MAX_HEX_W = 150;

/**
 * The hex width `W` of the map now and `zoomTo(w, at?)`, which zooms keeping the point under `at` (or the middle of the view) in place.
 * `fitW` is the width at which the whole map fits; `boardRef` is the scrolled view and `mapRef` the board inside it.
 */
export function useMapZoom(
  boardRef: RefObject<HTMLDivElement | null>,
  mapRef: RefObject<HTMLDivElement | null>,
  { fitW, padX, padY, measured }: { fitW: number; padX: number; padY: number; measured: boolean },
): { W: number; zoomTo: (w: number, at?: { x: number; y: number }) => void } {
  const [zoomW, setZoomW] = useState<number | null>(null);
  const W = Math.max(fitW, Math.min(MAX_HEX_W, zoomW ?? MAX_HEX_W));
  const placedPad = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el || !measured) return;
    el.scrollLeft += padX - placedPad.current.x;
    el.scrollTop += padY - placedPad.current.y;
    placedPad.current = { x: padX, y: padY };
  }, [measured, padX, padY]);

  // Zooming keeps the point of the map under the cursor (or in the middle of the view) where it was.
  const zoomAnchor = useRef<{ fx: number; fy: number; x: number; y: number; minX: number; minY: number } | null>(null);
  const dragged = useRef(false);
  const zoomTo = (w: number, at?: { x: number; y: number }) => {
    const el = boardRef.current;
    const map = mapRef.current;
    if (el && map) {
      const { x, y } = at ?? { x: el.clientWidth / 2, y: el.clientHeight / 2 };
      zoomAnchor.current = { fx: (el.scrollLeft + x - map.offsetLeft) / Math.max(1, map.offsetWidth), fy: (el.scrollTop + y - map.offsetTop) / Math.max(1, map.offsetHeight), x, y,
        // Zooming goes past the map's left or top edge only when the view already is there.
        minX: el.scrollLeft < padX ? 0 : padX, minY: el.scrollTop < padY ? 0 : padY };
    }
    setZoomW(Math.max(fitW, Math.min(MAX_HEX_W, w)));
  };
  useLayoutEffect(() => {
    const el = boardRef.current;
    const map = mapRef.current;
    const a = zoomAnchor.current;
    if (!el || !map || !a) return;
    zoomAnchor.current = null;
    // Zoomed all the way out: back to the normal view of the whole map.
    const whole = W <= fitW + 0.5;
    el.scrollLeft = whole ? padX : Math.max(a.minX, map.offsetLeft + a.fx * map.offsetWidth - a.x);
    el.scrollTop = whole ? padY : Math.max(a.minY, map.offsetTop + a.fy * map.offsetHeight - a.y);
  }, [W]);
  // Two fingers on the map zoom it (the page itself does not zoom there).
  const pinch = useRef<{ d: number; w: number } | null>(null);
  const zoomRef = useRef(zoomTo);
  zoomRef.current = zoomTo;
  const wRef = useRef(W);
  wRef.current = W;
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const spread = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    const start = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch.current = { d: spread(e), w: wRef.current };
    };
    const move = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinch.current) return;
      e.preventDefault();
      zoomRef.current(pinch.current.w * (spread(e) / pinch.current.d));
    };
    const end = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch.current = null;
    };
    // Mouse wheel zooms around the cursor; dragging with the left button scrolls (a drag never counts as a click).
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomRef.current(wRef.current * (e.deltaY < 0 ? 1.15 : 1 / 1.15), { x: (e.clientX - rect.left) / uiScale(), y: (e.clientY - rect.top) / uiScale() });
    };
    let drag: { x: number; y: number; sl: number; st: number; moved: boolean } | null = null;
    const down = (e: MouseEvent) => {
      if (e.button !== 0) return;
      dragged.current = false;
      drag = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false };
    };
    const drive = (e: MouseEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      el.scrollLeft = drag.sl - dx / uiScale();
      el.scrollTop = drag.st - dy / uiScale();
    };
    const up = () => {
      if (drag?.moved) dragged.current = true;
      drag = null;
    };
    const swallow = (e: MouseEvent) => {
      if (!dragged.current) return;
      dragged.current = false;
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
  return { W, zoomTo };
}
