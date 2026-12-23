// The game screen's sound: the music and effect settings, the click of the buttons, the unlocking of audio and the music theme of the moment.

import { useEffect, useState } from 'react';
import { music, type Theme } from './music';
import { sfx } from './sfx';

/** Redraws the screen when the music or effect settings change (the theme depends on them); clicks the buttons; unlocks audio on the first gesture. */
export function useGameAudio(): void {
  const [, setTick] = useState(0);
  useEffect(() => music.subscribe(() => setTick((t) => t + 1)), []);
  useEffect(() => sfx.subscribe(() => setTick((t) => t + 1)), []);
  // A soft click on every button (the sound belongs to the press, not to what the button does).
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const b = (e.target as HTMLElement | null)?.closest?.('button');
      if (b && !(b as HTMLButtonElement).disabled) sfx.play('ui_click');
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, []);
  useEffect(() => {
    const unlock = () => music.unlock();
    // Kept for the whole game: a refused or failed track (music.ts locks itself again) is retried with the next gesture.
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
}

/** Plays `wanted`. Crossing from one land to another must not make the music flicker: between the map and the land themes it waits a moment for the hero to settle. */
export function useMusicTheme(wanted: Theme): void {
  const [theme, setTheme] = useState<Theme>(wanted);
  useEffect(() => {
    const onMap = (t: Theme) => t === 'adventure' || t.startsWith('faction:');
    if (!onMap(wanted) || !onMap(theme)) return setTheme(wanted);
    const id = window.setTimeout(() => setTheme(wanted), 1500);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  useEffect(() => music.play(theme), [theme]);
}
