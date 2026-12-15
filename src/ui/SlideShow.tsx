// Full-screen story slides: a picture with a slow camera move and a few sentences under it. Used by the introduction (Intro.tsx) and by the story
// campaigns (CampaignScreen.tsx): the opening, the turning point and the ending. Drawn over everything, straight in the body.

import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { asset } from './common';

export interface Slide {
  id: string;
  title: string;
  text: string[];
  /** The slide's own picture; without one, or when its file is missing, the stand-in art is shown. */
  art?: string;
  /** Stand-in art that is already in the game; several images are shown side by side. */
  stand: string[];
  /** Slow camera move over the stand-in art: start and end transform. */
  pan?: [string, string];
  /** Which part of the stand-in art stays in view (CSS object-position). */
  focus?: string;
}

/** The real slide art is composed for a 16:9 screen: only a gentle push-in, nothing cut off or turned. */
const ART_PAN: [string, string] = ['scale(1)', 'scale(1.06)'];

export function SlideShow({ slides, label, onClose }: { slides: Slide[]; label: string; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const next = () => (index === slides.length - 1 ? onClose() : setIndex(index + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!['Escape', 'Enter', ' ', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      // The screen under the slides (a dialog's Enter, the game's shortcuts) does not hear these keys.
      e.stopImmediatePropagation();
      // Enter and Space on a focused button already click it.
      const onButton = e.target instanceof HTMLButtonElement && Boolean(e.target.closest('.intro')) && (e.key === 'Enter' || e.key === ' ');
      if (e.key === 'Escape') onClose();
      else if (!onButton && e.key !== 'ArrowLeft') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' && index > 0) setIndex(index - 1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return createPortal(
    <div className="intro" role="dialog" aria-label={label} data-slides>
      {slides.map((s, i) => {
        const own = Boolean(s.art) && !missing.has(s.id);
        const art = own ? [s.art!] : s.stand;
        const pan = own ? ART_PAN : s.pan ?? ART_PAN;
        // Only the current slide and its neighbours are in the page: cross-fades without loading everything at once.
        if (Math.abs(i - index) > 1) return null;
        return (
          <div key={s.id} className={`intro-slide ${i === index ? 'on' : ''}`} aria-hidden={i !== index}>
            <div className="intro-art" style={{ ['--pan-from' as string]: pan[0], ['--pan-to' as string]: pan[1] } as CSSProperties}>
              {art.map((src) => (
                <img
                  key={src}
                  src={asset(src)}
                  alt=""
                  style={{ objectPosition: own ? 'center top' : s.focus ?? 'center', objectFit: src.endsWith('.png') ? 'contain' : 'cover' }}
                  onError={own ? () => setMissing((m) => new Set(m).add(s.id)) : undefined}
                />
              ))}
            </div>
          </div>
        );
      })}
      <button className="btn plate parch intro-skip" onClick={onClose}>
        Pomiń
      </button>
      <div className="intro-panel">
        <div key={index} className="intro-text">
          <h2>{slides[index].title}</h2>
          {slides[index].text.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="intro-nav">
          {slides.length > 1 && (
            <div className="intro-dots" aria-label={`Slajd ${index + 1} z ${slides.length}`}>
              {slides.map((s, i) => (
                <button key={s.id} className={i === index ? 'on' : ''} aria-label={`Slajd ${i + 1}`} onClick={() => setIndex(i)} />
              ))}
            </div>
          )}
          <button className="btn prim intro-next" onClick={next} autoFocus>
            Dalej
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
