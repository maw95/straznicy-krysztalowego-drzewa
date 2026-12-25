// Marks a scrolling box with `data-more` while there is content below what shows: the style fades its bottom edge and
// draws an arrow, so a cut section does not look broken (a thin scrollbar alone goes unnoticed).

import { useCallback, useRef } from 'react';

export function useScrollHint(): (el: HTMLElement | null) => void {
  const cleanup = useRef<(() => void) | null>(null);
  return useCallback((el) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!el) return;
    const check = () => el.toggleAttribute('data-more', el.scrollHeight - el.clientHeight - el.scrollTop > 8);
    el.addEventListener('scroll', check, { passive: true });
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    const content = typeof MutationObserver === 'undefined' ? null : new MutationObserver(check);
    sizes?.observe(el);
    content?.observe(el, { childList: true, subtree: true });
    check();
    cleanup.current = () => {
      el.removeEventListener('scroll', check);
      sizes?.disconnect();
      content?.disconnect();
    };
  }, []);
}
