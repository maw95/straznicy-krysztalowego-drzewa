import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { SvgDefs } from './ui/common';
import './ui/styles.css';
import './ui/kit.css';
import './ui/phone.css';
import './ui/frame.css';
import { installDomTranslator } from './i18n/dom';
import { getLang, setDictionaryLoader } from './i18n/lang';
import { installGoldBars } from './ui/goldBars';
import { registerPwa } from './pwa';
import { installUiScale } from './ui/uiScale';

// The review pages (?figury, ?sprity, ?cards) are files of their own: players never download them.
const CardGallery = lazy(() => import('./ui/CardGallery').then((m) => ({ default: m.CardGallery })));
const FigureGallery = lazy(() => import('./ui/FigureGallery').then((m) => ({ default: m.FigureGallery })));
const SpriteGallery = lazy(() => import('./ui/SpriteGallery').then((m) => ({ default: m.SpriteGallery })));

// The English dictionary is a file of its own too: fetched before the first screen in English, or when a player picks English.
const loadEnglish = () => import('./i18n/en');
setDictionaryLoader(loadEnglish);

// The right button belongs to the game (details under it, as in Heroes): the browser's menu never opens.
// Text fields keep copying and pasting with Ctrl+C / Ctrl+V.
window.addEventListener('contextmenu', (e) => e.preventDefault());

installUiScale();

const render = () => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Suspense fallback={null}>
        {new URLSearchParams(window.location.search).has('figury') ? (
          <FigureGallery />
        ) : new URLSearchParams(window.location.search).has('sprity') ? (
          <SpriteGallery />
        ) : new URLSearchParams(window.location.search).has('cards') ? (
          <>
            <SvgDefs />
            <CardGallery />
          </>
        ) : (
          <App />
        )}
      </Suspense>
    </ErrorBoundary>
  </StrictMode>,
);

(getLang() === 'en' ? loadEnglish() : Promise.resolve())
  .catch(() => undefined)
  .then(() => {
    render();
    // English: the dictionary is put on the screen as React draws it (src/i18n).
    installDomTranslator(document.body);
    installGoldBars();
  });
registerPwa();
