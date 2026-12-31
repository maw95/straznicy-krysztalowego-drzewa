// Whether the standing units move (breathe, beat their wings): a switch in the options, on unless the system asks to "reduce motion".
import { motionEnabled } from './motion';

const KEY = 'skd-idle-motion';

function read(): boolean {
  try {
    const kept = localStorage.getItem(KEY);
    return kept === null ? motionEnabled() : kept === '1';
  } catch {
    return true;
  }
}

let on = read();

export const idleMotion = (): boolean => on;

export function setIdleMotion(value: boolean) {
  on = value;
  try {
    localStorage.setItem(KEY, value ? '1' : '0');
  } catch {
    /* private mode: the choice lasts until the page closes */
  }
}
