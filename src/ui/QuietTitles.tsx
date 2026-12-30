// Apart from the keywords (keywords.ts) the game never explains by hovering: what its `title` attributes say is shown by the right mouse button (details.tsx). The browser would still show
// them in its own grey box after a rest of the pointer, so the attribute is moved to `data-title` the moment the pointer comes over the element (the
// text, and its English, stay where they were). A touch screen has no browser tooltips, so there is nothing to do there.

import { useEffect } from 'react';

const canHover = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Takes the browser tooltip off every element from `el` up. */
function quiet(el: Element | null) {
  for (let n = el; n; n = n.parentElement) {
    const t = n.getAttribute('title');
    if (t === null) continue;
    if (t.trim()) n.setAttribute('data-title', t);
    n.removeAttribute('title');
  }
}

export function QuietTitles() {
  useEffect(() => {
    if (!canHover()) return;
    let raf = 0;
    let at = { x: 0, y: 0 };
    // elementFromPoint, not the event target: a disabled button gets no mouse events in some browsers.
    const look = () => {
      raf = 0;
      quiet(document.elementFromPoint(at.x, at.y));
    };
    const onMove = (e: MouseEvent) => {
      at = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(look);
    };
    window.addEventListener('mousemove', onMove, true);
    return () => {
      window.removeEventListener('mousemove', onMove, true);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
