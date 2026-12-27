// The golden scrollbar for browsers that cannot style their own (Firefox: only two flat colours, and on Linux the bar floats over the content).
// Chrome and Safari draw the same bar from `::-webkit-scrollbar` in styles.css; touch screens keep the system's thin bar.
// Every box that scrolls gets `data-gold-bar` (its own bar is hidden by CSS), some padding so that the bar does not cover its content,
// and a bar drawn over the page. The bars live outside React's tree, in one layer at the end of <body>.

/** Width of the bar, its distance from the edge of the box and from the content (px). */
const BAR = 14;
const EDGE = 3;
const GAP = 5;
const MIN_THUMB = 54;
/** Free space at both ends of the groove: the corner ornaments of a golden frame reach this far into it. */
const CORNER = 40;
/** The background of a window reaches the top of the screen, where the sound and full screen buttons are. */
const BUTTONS = 46;
const END = 4;

type Axis = 'y' | 'x';
interface Bar { box: HTMLElement; axis: Axis; track: HTMLElement; thumb: HTMLElement; /** Pixels of scroll for one pixel of the thumb. */ ratio: number; shown: string }

/** Length and place of the thumb in a groove `track` px long (pure, for tests). */
export function thumbOf(track: number, view: number, content: number, scroll: number): { length: number; offset: number } {
  const length = Math.min(track, Math.max(Math.min(MIN_THUMB, track / 2), (track * view) / content));
  const range = content - view;
  return { length, offset: range > 0 ? (Math.min(range, Math.max(0, scroll)) / range) * (track - length) : 0 };
}

const scrolls = (box: HTMLElement, axis: Axis) => (axis === 'y' ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth) > 1;

export function installGoldBars(): void {
  if (typeof CSS === 'undefined' || CSS.supports('selector(::-webkit-scrollbar)') || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'gold-bars';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  let bars: Bar[] = [];
  let frame = 0;

  const add = (box: HTMLElement, axis: Axis) => {
    const track = document.createElement('div');
    const thumb = document.createElement('div');
    track.className = `gold-bar ${axis}`;
    thumb.className = 'gold-thumb';
    track.append(thumb);
    layer.append(track);
    const bar: Bar = { box, axis, track, thumb, ratio: 1, shown: '' };
    bars.push(bar);
    const at = (e: PointerEvent) => (axis === 'y' ? e.clientY : e.clientX);
    const by = (px: number, behavior: ScrollBehavior = 'instant') => box.scrollBy({ [axis === 'y' ? 'top' : 'left']: px, behavior });
    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      // Keeps the focus and the text selection where they are.
      e.preventDefault();
      if (e.target !== thumb) {
        const r = thumb.getBoundingClientRect();
        by((at(e) < (axis === 'y' ? r.top : r.left) ? -0.9 : 0.9) * (axis === 'y' ? box.clientHeight : box.clientWidth), 'smooth');
        return;
      }
      const from = at(e);
      const scroll = axis === 'y' ? box.scrollTop : box.scrollLeft;
      const move = (m: PointerEvent) => { box[axis === 'y' ? 'scrollTop' : 'scrollLeft'] = scroll + (at(m) - from) * bar.ratio; };
      const end = () => {
        thumb.classList.remove('held');
        thumb.removeEventListener('pointermove', move);
      };
      thumb.classList.add('held');
      thumb.setPointerCapture(e.pointerId);
      thumb.addEventListener('pointermove', move);
      thumb.addEventListener('lostpointercapture', end, { once: true });
    });
    track.addEventListener('wheel', (e) => {
      e.preventDefault();
      by(e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? box.clientHeight : 1));
    }, { passive: false });
  };

  /** Is the box itself at this point of the screen, not a window lying over it? */
  const visibleAt = (box: HTMLElement, x: number, y: number) => {
    const top = document.elementsFromPoint(x, y).find((el) => !layer.contains(el));
    return !!top && (box.contains(top) || top.contains(box));
  };

  const place = (bar: Bar) => {
    const { box, axis, track, thumb } = bar;
    let next = '';
    if (box.isConnected && scrolls(box, axis)) {
      const r = box.getBoundingClientRect();
      // `zoom` and animations of a window scale the box: the groove is measured on the screen.
      const scale = box.offsetWidth ? r.width / box.offsetWidth : 1;
      const top = r.top + box.clientTop * scale;
      const left = r.left + box.clientLeft * scale;
      const height = box.clientHeight * scale;
      const width = box.clientWidth * scale;
      const end = box.matches('.gf:not(.no-corners) > .gi') ? CORNER : box.matches('.overlay') ? BUTTONS : END;
      const y = axis === 'y';
      const inset = Math.min(end, (y ? height : width) / 5);
      // Two bars leave the corner between them free.
      const other = scrolls(box, y ? 'x' : 'y') && bars.some((b) => b.box === box && b !== bar) ? BAR : 0;
      const length = (y ? height : width) - 2 * inset - other;
      const x0 = y ? left + width - BAR - EDGE : left + inset;
      const y0 = y ? top + inset : top + height - BAR - EDGE;
      const mid = (part: number): [number, number] => (y ? [x0 + BAR / 2, y0 + length * part] : [x0 + length * part, y0 + BAR / 2]);
      if (length > 24 && (visibleAt(box, ...mid(0.25)) || visibleAt(box, ...mid(0.75)))) {
        const t = y ? thumbOf(length, box.clientHeight, box.scrollHeight, box.scrollTop) : thumbOf(length, box.clientWidth, box.scrollWidth, box.scrollLeft);
        bar.ratio = ((y ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth)) / Math.max(1, length - t.length);
        next = [x0, y0, length, t.length, t.offset].map((n) => n.toFixed(1)).join(' ');
      }
    }
    if (next === bar.shown) return;
    bar.shown = next;
    track.style.display = next ? 'block' : 'none';
    if (!next) return;
    const [x0, y0, length, size, offset] = next.split(' ');
    track.style.transform = `translate(${x0}px, ${y0}px)`;
    track.style[axis === 'y' ? 'height' : 'width'] = `${length}px`;
    thumb.style[axis === 'y' ? 'height' : 'width'] = `${size}px`;
    thumb.style.transform = axis === 'y' ? `translateY(${offset}px)` : `translateX(${offset}px)`;
  };

  // Runs only while something on the screen scrolls: windows slide in, so the bars follow them frame by frame.
  const follow = () => {
    bars.forEach(place);
    frame = bars.length ? requestAnimationFrame(follow) : 0;
  };

  const scan = () => {
    bars = bars.filter((b) => b.box.isConnected || (b.track.remove(), false));
    for (const box of document.body.querySelectorAll<HTMLElement>('*')) {
      const y = box.scrollHeight - box.clientHeight > 1;
      const x = box.scrollWidth - box.clientWidth > 1;
      if ((!x && !y) || !box.clientHeight || layer.contains(box)) continue;
      const style = getComputedStyle(box);
      const marked = box.hasAttribute('data-gold-bar');
      // A box that hides its bar on purpose stays without one.
      if (!marked && style.scrollbarWidth === 'none') continue;
      for (const axis of ['y', 'x'] as const) {
        if (!(axis === 'y' ? y : x) || !/auto|scroll/.test(axis === 'y' ? style.overflowY : style.overflowX)) continue;
        if (bars.some((b) => b.box === box && b.axis === axis)) continue;
        box.setAttribute('data-gold-bar', '');
        // The room for the bar stays when the content gets shorter: taking it back could make the box scroll again, without end.
        // The building tree and the maps are measured and dragged, so there the bar lies over the edge.
        const side = axis === 'y' ? 'padding-right' : 'padding-bottom';
        if (!box.matches('.tree-view, .map-view, textarea') && parseFloat(style.getPropertyValue(side)) < BAR + EDGE + GAP) box.style.setProperty(side, `${BAR + EDGE + GAP}px`, 'important');
        add(box, axis);
      }
    }
    if (bars.length && !frame) follow();
  };

  // Content changes come in bursts (battles, animations): one look at the page per 120 ms at most.
  let timer = 0;
  const later = () => { timer ||= window.setTimeout(() => { timer = 0; scan(); }, 120); };
  new MutationObserver((changes) => { if (changes.some((c) => !layer.contains(c.target))) later(); })
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'open'] });
  window.addEventListener('resize', later);
  // Pictures and fonts that arrive late make the content longer.
  document.addEventListener('load', later, true);
  document.fonts?.ready.then(later);
  later();
}
