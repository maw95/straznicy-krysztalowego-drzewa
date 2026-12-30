// The size of the interface (Options): 100, 115 or 130%. The whole #root is zoomed; lengths taken from the window (vw, vh) are written in the styles as
// `calc(94 * var(--vw))`, whose unit is divided by the same scale, so that a full-screen view stays exactly full screen. Code that counts from the window uses
// viewWidth() and viewHeight(), and code that turns mouse positions into places inside the page divides by uiScale().

export const UI_SCALES = [1, 1.15, 1.3];
const KEY = 'skd-ui-scale';
/** The least room (in layout pixels) the desktop screens are made for: a scale that leaves less is not used. */
const LEAST = { w: 1180, h: 620 };

let chosen = 1;
let used = 1;

const fits = (s: number) => s === 1 || (typeof window !== 'undefined' && window.innerWidth / s >= LEAST.w && window.innerHeight / s >= LEAST.h);

function apply() {
  used = [...UI_SCALES].reverse().find((s) => s <= chosen && fits(s)) ?? 1;
  const root = document.getElementById('root');
  document.documentElement.style.setProperty('--ui', String(used));
  document.documentElement.toggleAttribute('data-ui-large', used > 1);
  if (root) root.style.setProperty('zoom', used === 1 ? '' : String(used));
}

/** Reads the choice kept in this browser and keeps the scale right when the window changes. */
export function installUiScale() {
  try {
    const kept = Number(localStorage.getItem(KEY));
    if (UI_SCALES.includes(kept)) chosen = kept;
  } catch { /* a private window without storage: 100% */ }
  apply();
  window.addEventListener('resize', apply);
}

export function setUiScale(scale: number) {
  chosen = scale;
  try {
    localStorage.setItem(KEY, String(scale));
  } catch { /* kept only until the page is closed */ }
  apply();
  // The boards measure their room again.
  window.dispatchEvent(new Event('resize'));
}

/** The scale in use now (a small window may use less than was chosen). */
export const uiScale = (): number => used;
export const chosenUiScale = (): number => chosen;
/** The scales this window has room for. */
export const uiScalesHere = (): number[] => UI_SCALES.filter(fits);
export const viewWidth = (): number => window.innerWidth / used;
export const viewHeight = (): number => window.innerHeight / used;
