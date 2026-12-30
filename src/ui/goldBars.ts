// The golden scrollbar, drawn by the game in every browser: the browsers' own bars look different everywhere (Firefox has only two flat colours, and on
// Linux it floats over the content), and none of them can keep clear of the ornaments of a frame. Touch screens keep the system's thin bar.
// Every box that scrolls gets `data-gold-bar` (its own bar is hidden by CSS), some padding so that the bar does not cover its content,
// and a bar drawn over the page. The bars live outside React's tree, in one layer at the end of <body>.

/** Width of the bar, its distance from the edge of the box and from the content (px). */
const BAR = 9;
const EDGE = 4;
const GAP = 5;
/** The turned ends of the rod take 60 px. */
const MIN_THUMB = 72;
/** Free space at both ends of the groove, and between the groove and an ornament or a button in its way. */
const END = 4;
/** Buttons that lie over the edge of a box that scrolls: the groove ends before them, as before the corners of a frame. */
const BUTTONS = '.treasure-btn, .music-btn, .fullscreen-btn, .lang-switch:not(.inline)';
/** The map, the arena and the building tree are measured and dragged: there the bar lies over the edge, without room of its own. */
const NO_ROOM = '.tree-view, .map-view, .map-scroll, .arena-frame .scroll, textarea';

type Axis = 'y' | 'x';
interface Bar { box: HTMLElement; axis: Axis; track: HTMLElement; thumb: HTMLElement; /** Pixels of scroll for one pixel of the thumb. */ ratio: number; shown: string }

/** Length and place of the thumb in a groove `track` px long (pure, for tests). */
export function thumbOf(track: number, view: number, content: number, scroll: number): { length: number; offset: number } {
  const length = Math.min(track, Math.max(Math.min(MIN_THUMB, track / 2), (track * view) / content));
  const range = content - view;
  return { length, offset: range > 0 ? (Math.min(range, Math.max(0, scroll)) / range) * (track - length) : 0 };
}

/** The part of a groove from `start` to `end` that is left between the things in its way (`[from, to]`); each one cuts the end it is nearer to (pure, for tests). */
export function freePart(start: number, end: number, blocks: [number, number][]): [number, number] {
  const middle = (start + end) / 2;
  let [from, to] = [start, end];
  for (const [a, b] of blocks) {
    if (b + END <= start || a - END >= end) continue;
    if ((a + b) / 2 < middle) from = Math.max(from, b + END);
    else to = Math.min(to, a - END);
  }
  return [from, to];
}

const scrolls = (box: HTMLElement, axis: Axis) => (axis === 'y' ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth) > 1;

export function installGoldBars(): void {
  if (typeof matchMedia === 'undefined' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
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

  // How far the painted corners reach out of a frame, and their size (`.gf::after`: smaller in small windows, none in some frames).
  let corners = new WeakMap<Element, { out: number; size: number } | null>();
  const cornersOf = (frame: Element) => {
    let c = corners.get(frame);
    if (c === undefined) {
      const style = getComputedStyle(frame, '::after');
      const size = parseFloat(style.backgroundSize);
      c = style.display === 'none' || style.backgroundImage === 'none' || !(size > 0) ? null : { out: -parseFloat(style.top) || 0, size };
      corners.set(frame, c);
    }
    return c;
  };

  /** The things on the screen the bars of this box must not cover: the corners of the frames around it and the buttons. */
  const ornaments = (box: HTMLElement) => {
    const found: { left: number; top: number; right: number; bottom: number }[] = [];
    for (let frame = box.closest('.gf'); frame; frame = frame.parentElement?.closest('.gf') ?? null) {
      const c = cornersOf(frame);
      if (!c) continue;
      const r = frame.getBoundingClientRect();
      // `top` is counted from the inside of the frame's border.
      const out = c.out - (frame as HTMLElement).clientTop;
      for (const left of [r.left - out, r.right + out - c.size])
        for (const top of [r.top - out, r.bottom + out - c.size]) found.push({ left, top, right: left + c.size, bottom: top + c.size });
    }
    for (const button of document.querySelectorAll(BUTTONS)) {
      const r = button.getBoundingClientRect();
      if (r.width && !box.contains(button)) found.push(r);
    }
    return found;
  };

  const place = (bar: Bar) => {
    const { box, axis, track, thumb } = bar;
    let next = '';
    // Under an open window the bars of the screen would shine through its dark background.
    const covered = [...document.querySelectorAll('.overlay')].some((o) => !o.contains(box));
    if (box.isConnected && !covered && scrolls(box, axis)) {
      const r = box.getBoundingClientRect();
      // `zoom` and animations of a window scale the box: the groove is measured on the screen.
      const scale = box.offsetWidth ? r.width / box.offsetWidth : 1;
      const top = r.top + box.clientTop * scale;
      const left = r.left + box.clientLeft * scale;
      const height = box.clientHeight * scale;
      const width = box.clientWidth * scale;
      const y = axis === 'y';
      // Two bars leave the corner between them free.
      const other = scrolls(box, y ? 'x' : 'y') && bars.some((b) => b.box === box && b !== bar) ? BAR + EDGE : 0;
      const across = y ? left + width - BAR - EDGE : top + height - BAR - EDGE;
      const blocks = ornaments(box)
        .filter((o) => (y ? o.left < across + BAR && o.right > across : o.top < across + BAR && o.bottom > across))
        .map((o): [number, number] => (y ? [o.top, o.bottom] : [o.left, o.right]));
      const [from, to] = freePart((y ? top : left) + END, (y ? top + height : left + width) - END - other, blocks);
      const length = to - from;
      const x0 = y ? across : from;
      const y0 = y ? from : across;
      const mid = (part: number): [number, number] => (y ? [x0 + BAR / 2, y0 + length * part] : [x0 + length * part, y0 + BAR / 2]);
      if (length > 24 && visibleAt(box, ...mid(0.1)) && visibleAt(box, ...mid(0.5)) && visibleAt(box, ...mid(0.9))) {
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
        const side = axis === 'y' ? 'padding-right' : 'padding-bottom';
        if (!box.matches(NO_ROOM) && parseFloat(style.getPropertyValue(side)) < BAR + EDGE + GAP) box.style.setProperty(side, `${BAR + EDGE + GAP}px`, 'important');
        add(box, axis);
      }
    }
    if (bars.length && !frame) follow();
  };

  // A new window gets its bars at once; changes that come in bursts (battles, animations) cost one look at the page per 120 ms at most.
  let timer = 0;
  let last = -Infinity;
  const later = () => {
    timer ||= window.setTimeout(() => { timer = 0; last = performance.now(); scan(); }, Math.max(0, 120 - (performance.now() - last)));
  };
  new MutationObserver((changes) => { if (changes.some((c) => !layer.contains(c.target))) later(); })
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'open'] });
  window.addEventListener('resize', () => { corners = new WeakMap(); later(); });
  // Pictures and fonts that arrive late make the content longer.
  document.addEventListener('load', later, true);
  document.fonts?.ready.then(later);
  later();
}
