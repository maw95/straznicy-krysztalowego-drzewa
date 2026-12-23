// The novel of the world in the menu ("Powieść"): a title page with the contents, then one chapter at a time on parchment; the chapter last read is remembered.
// The text exists only in Polish (docs/POWIESC.md); the same book as a PDF is public/assets/powiesc/ (scripts/docs/ksiega_pdf.py --powiesc makes both).

import { useEffect, useMemo, useRef, useState } from 'react';
import md from '../content/powiesc.pl.md?raw';
import { useLang } from '../i18n/lang';
import { asset, Frame, Ribbon } from './common';
import type { Inline } from './manualDoc';
import { parseNovel } from './novelDoc';

export const NOVEL_PDF = 'powiesc/Gleamroot_Opowiesc_o_peknietej_Iskrze.pdf';
const KEY = 'skd-novel';

const readPlace = (max: number): number | null => {
  try {
    const n = Number.parseInt(localStorage.getItem(KEY) ?? '', 10);
    return n >= 0 && n < max ? n : null;
  } catch {
    return null;
  }
};

const Words = ({ inl }: { inl: Inline[] }) => <>{inl.map((i, k) => (i.t === 'b' ? <b key={k}>{i.v}</b> : i.t === 'i' ? <i key={k}>{i.v}</i> : i.v))}</>;

export function NovelDialog({ onClose }: { onClose: () => void }) {
  const [lang] = useLang();
  const chapters = useMemo(() => parseNovel(md), []);
  /** The open chapter; null = the title page. */
  const [at, setAt] = useState<number | null>(null);
  const [place, setPlace] = useState(() => readPlace(chapters.length));
  const pageRef = useRef<HTMLDivElement>(null);
  const open = (n: number | null) => {
    setAt(n);
    if (n === null) return;
    setPlace(n);
    try {
      localStorage.setItem(KEY, String(n));
    } catch {
      // A browser without storage: the book just does not remember the place.
    }
  };
  useEffect(() => {
    if (pageRef.current) pageRef.current.scrollTop = 0;
    pageRef.current?.focus({ preventScroll: true });
  }, [at]);
  const ch = at === null ? null : chapters[at];
  const download = <a className="btn plate parch novel-btn" href={asset(NOVEL_PDF)} download data-novel-pdf>Pobierz PDF</a>;

  return (
    <Frame crest style={{ width: 'min(920px, 96vw)', height: '90vh' }} innerStyle={{ padding: '18px 16px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Ribbon style={{ width: 'min(420px, 100%)', alignSelf: 'center' }}>Powieść</Ribbon>
      <div className="novel-page" ref={pageRef} tabIndex={-1} data-novel={at ?? 'title'}>
        {ch ? (
          <article translate="no" lang="pl">
            {ch.part && <div className="novel-part">{ch.part}</div>}
            {ch.lead.map((p, i) => <p key={i} className="novel-lead"><Words inl={p} /></p>)}
            <h2>{ch.title}</h2>
            {ch.art && <img className="novel-art" src={asset(ch.art)} alt="" />}
            {ch.paragraphs.map((p, i) => <p key={i}><Words inl={p} /></p>)}
            <div className="story-flourish" style={{ textAlign: 'center' }} aria-hidden>❦</div>
          </article>
        ) : (
          <>
            <h2 translate="no" lang="pl">Opowieść o pękniętej Iskrze</h2>
            <p className="novel-lead">Cała historia świata gry, opowiedziana przez Żbiczkę Bajdurkę z Wolnej Kompanii.</p>
            <p className="novel-note">Uwaga: powieść zdradza przebieg i zakończenie wszystkich kampanii. Jeśli wolisz odkrywać je w grze, przeczytaj na razie tylko część pierwszą.</p>
            {lang === 'en' && <p className="novel-note" translate="no">The novel is available only in Polish for now.</p>}
            <nav className="novel-toc" aria-label="Spis treści" translate="no" lang="pl">
              {chapters.map((c, i) => (
                <div key={c.title}>
                  {c.part && <div className="novel-toc-part">{c.part}</div>}
                  <button className={place === i ? 'on' : ''} data-novel-chapter={i} onClick={() => open(i)}>{c.title}</button>
                </div>
              ))}
            </nav>
          </>
        )}
      </div>
      <div className="novel-bar">
        {at === null ? (
          <>
            {download}
            <button className="btn prim novel-btn" data-enter data-novel-read onClick={() => open(place ?? 0)}>{place === null ? 'Czytaj' : 'Czytaj dalej'}</button>
          </>
        ) : (
          <>
            <button className="btn plate parch novel-btn" disabled={at === 0} onClick={() => open(at - 1)}>← Poprzedni</button>
            <button className="btn plate parch novel-btn" data-novel-contents onClick={() => open(null)}>Spis treści</button>
            <button className="btn plate parch novel-btn" data-novel-next disabled={at === chapters.length - 1} onClick={() => open(at + 1)}>Następny →</button>
          </>
        )}
        <button className="btn plate parch novel-btn" onClick={onClose}>Zamknij</button>
      </div>
    </Frame>
  );
}
