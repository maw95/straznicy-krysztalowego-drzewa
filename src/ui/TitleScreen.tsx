// Title screen at every launch: the logo over the cover art and one START button. Browsers allow
// full screen and music only after a click or a key press, so START is that first gesture.
// Once per browser session (a reload in the same tab goes straight to the menu).

import { LanguageSwitch } from './LanguageSwitch';
import { useEffect } from 'react';
import { Logo, useCoverArt } from './Logo';
import { asset } from './common';
import { autoFullscreen, enterFullscreen } from './fullscreen';
import { firstTrack, music } from './music';
import { shareGames } from './shareGames';
import { introSeen, SLIDES } from './Intro';

const KEY = 'skd-title-done';

export function titlePending(): boolean {
  try {
    return sessionStorage.getItem(KEY) !== 'done';
  } catch {
    return true;
  }
}

function markDone() {
  try {
    sessionStorage.setItem(KEY, 'done');
  } catch {
    // storage unavailable: the title shows again on the next load
  }
}

/**
 * While the title is on screen, fetch what comes right after START: the menu music and, on the first
 * visit, the intro art (first slide first). Later loads come from the browser cache. A file that fails
 * to load just loads again when it is needed.
 */
function preloadNext() {
  const images = introSeen() ? [] : SLIDES.map((s) => s.art);
  for (const src of images) new Image().src = asset(src);
  if (typeof fetch === 'function') fetch(asset(firstTrack('menu'))).catch(() => {});
}

export function TitleScreen({ onStart }: { onStart: () => void }) {
  const cover = useCoverArt();
  useEffect(preloadNext, []);

  const start = () => {
    if (autoFullscreen()) enterFullscreen();
    music.unlock();
    markDone();
    onStart();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A focused button already starts on Enter and Space.
      if (e.target instanceof HTMLButtonElement) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="title-screen" role="dialog" aria-label="Gleamroot: Strażnicy Kryształowego Drzewa">
      {/* The cover is a wide painting: a tall screen would show only its middle strip, so there stands the night Tree from the intro. */}
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={asset('intro/01-drzewo.jpg')} />
        <img className="title-art" src={cover} alt="" />
      </picture>
      <div className="title-shade" aria-hidden="true" />
      <LanguageSwitch />
      <div className="title-body">
        <h1>
          <Logo />
        </h1>
        <p className="title-motto">Wybierz stronę. Drzewo czeka.</p>
        <button className="btn title-start" onClick={start} autoFocus>
          <span>Start</span>
        </button>
      </div>
      <div className="title-version">Wersja {__APP_VERSION__}</div>
      {shareGames() && <div className="title-share">Skończone gry trafiają do twórcy, bez nazw graczy. Wyłączysz to w menu i w Opcjach.</div>}
    </div>
  );
}
