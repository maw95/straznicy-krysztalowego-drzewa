// The window of one note in the map editor: what sets it off and who says what. The notes are told by the engine (engine/story.ts); the checks and
// limits are in engine/playerMaps.ts.

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { basesOf } from '../engine/customMaps';
import { FACTION_HEROES, FACTION_NAMES, UNITS, type TeamId } from '../engine/data';
import { MAP_LIMITS, MAP_SPEAKERS, notesOf, SIDE_LABELS, TRIAL_RACES, wordsOf, type PlayerMap } from '../engine/playerMaps';
import type { StoryEvent, StoryLine, StoryNote, StoryWhen } from '../engine/story';
import { ALL_TEAM_IDS } from '../engine/teams';
import { asset, Frame, Modal, Portrait } from './common';
import { BASE_COLOURS } from './mapTools';
import { StoryWindow, storyPages } from './StoryWindow';

export const EVENT_NAMES: Record<StoryEvent, string> = {
  round: 'Upływ czasu (runda)', enter: 'Wejście bohatera na pole', battle: 'Początek walki', ended: 'Koniec walki', won: 'Wygrana walka', lost: 'Przegrana walka',
};
/** A note in the list of the editor, in a few words. */
export const noteTitle = (n: StoryNote): string => (n.when.on === 'round' ? `Runda ${n.when.round ?? 1}` : EVENT_NAMES[n.when.on!]);

const isSide = (who: string): who is TeamId => (ALL_TEAM_IDS as readonly string[]).includes(who);
/** The face of a speaker while the game has not been set up yet: a side shows the first hero of the faction the trial gives it. */
const stand = (who: string | undefined): string | undefined => (!who ? undefined : who === 'hero' ? FACTION_HEROES[TRIAL_RACES[0]][0] : isSide(who) ? FACTION_HEROES[TRIAL_RACES[ALL_TEAM_IDS.indexOf(who)]][0] : who);

export function MapNoteDialog({ map, note, onChange, onPick, onDelete, onClose }: { map: PlayerMap; note: StoryNote; onChange: (note: StoryNote) => void; /** Goes to the map to point out the hexes. */ onPick: () => void; onDelete: () => void; onClose: () => void }) {
  const [page, setPage] = useState<number | null>(null);
  const { when } = note;
  const lines = note.lines ?? [];
  const sides = basesOf(map);
  const words = wordsOf(notesOf(map));
  const setWhen = (w: Partial<StoryWhen>) => {
    const next = { ...when, ...w };
    if (!next.faction) delete next.faction;
    if (!next.all) delete next.all;
    onChange({ ...note, when: next });
  };
  const setEvent = (on: StoryEvent) => onChange({ ...note, when: { on, ...(when.faction ? { faction: when.faction } : {}), ...(on === 'round' ? { round: when.round ?? 2 } : { at: when.at ?? [], ...(when.all ? { all: true } : {}) }) } });
  const setLines = (l: StoryLine[]) => onChange({ ...note, lines: l });
  const setLine = (i: number, l: StoryLine) => setLines(lines.map((x, j) => (j === i ? l : x)));
  const move = (i: number, by: number) => { const l = [...lines]; [l[i], l[i + by]] = [l[i + by], l[i]]; setLines(l); };
  const pages = storyPages([{ type: 'story', id: note.id, lines: lines.filter((l) => l.text.trim()).map((l) => { const who = stand(l.who); return { ...(who ? { who } : {}), text: l.text }; }) }]);
  const hexes = when.at?.length ?? 0;
  return (
    <Frame style={{ width: 'min(680px, calc(95 * var(--vw)))' }} innerClass="slate scroll" innerStyle={{ padding: '18px 20px', maxHeight: 'calc(82 * var(--dvh))' }}>
      <div className="map-form cell-form" data-note-dialog={note.id}>
        <b className="scenario-title">Komunikat w grze</b>
        <label>
          <span className="lbl">Kiedy się pokaże</span>
          <select value={when.on} onChange={(e) => setEvent(e.target.value as StoryEvent)} data-note-event>
            {(Object.keys(EVENT_NAMES) as StoryEvent[]).map((on) => <option key={on} value={on}>{EVENT_NAMES[on]}</option>)}
          </select>
        </label>
        {when.on === 'round' ? (
          <label>
            <span className="lbl">Od której rundy</span>
            <input type="number" inputMode="numeric" min={1} max={MAP_LIMITS.lastRound} value={when.round || ''} data-note-round onChange={(e) => setWhen({ round: Math.min(MAP_LIMITS.lastRound, Math.max(0, Math.round(Number(e.target.value)) || 0)) })} onBlur={() => { if (!when.round) setWhen({ round: 1 }); }} />
          </label>
        ) : (
          <div className="cell-part">
            <div className="lbl">Na których polach</div>
            <div className="cell-row">
              <button className="btn plate parch btn-small" onClick={onPick} data-note-pick>Wskaż pola na mapie</button>
              <span className="map-note" data-note-hexes={hexes}>{hexes ? `Wskazane pola: ${hexes}` : when.on === 'enter' ? 'Wskaż co najmniej jedno pole.' : 'Bez wskazania: każda walka na mapie.'}</span>
            </div>
          </div>
        )}
        <label>
          <span className="lbl">{when.on === 'round' ? 'Kto go zobaczy' : 'Kto go wywołuje'}</span>
          <select value={when.faction ?? ''} onChange={(e) => setWhen({ faction: (e.target.value || undefined) as TeamId | undefined })} data-note-side>
            <option value="">{when.on === 'round' ? 'Wszyscy gracze' : 'Każda strona'}</option>
            {ALL_TEAM_IDS.filter((t) => sides.includes(t) || t === when.faction).map((t) => <option key={t} value={t}>{SIDE_LABELS[t]}</option>)}
          </select>
        </label>
        {when.on !== 'round' && (
          <label className="note-check">
            <input type="checkbox" checked={Boolean(when.all)} onChange={(e) => setWhen({ all: e.target.checked })} data-note-all />
            <span>Pokaż wszystkim graczom. Bez tego widzi go tylko strona, która go wywołała, każda jeden raz.</span>
          </label>
        )}
        <div className="cell-part">
          <div className="lbl">Kto i co mówi</div>
          {lines.map((l, i) => {
            const face = stand(l.who);
            return (
              <div key={i} className="note-line" data-note-line={i}>
                {face && l.who !== 'hero' && !isSide(l.who!) ? <Portrait unitId={face} size={50} /> : <img src={asset(l.who ? 'ui/losowy.webp' : 'ui/logo.webp')} alt="" width={50} height={50} style={{ objectFit: 'contain' }} />}
                <div className="note-words">
                  <select value={l.who ?? ''} aria-label="Kto mówi" onChange={(e) => setLine(i, { ...(e.target.value ? { who: e.target.value } : {}), text: l.text })} data-note-who>
                    <option value="">Narrator</option>
                    {(when.on !== 'round' || l.who === 'hero') && <option value="hero">Bohater, który to wywołał</option>}
                    <optgroup label="Bohater strony">{ALL_TEAM_IDS.map((t, n) => (sides.includes(t) || l.who === t) && <option key={t} value={t}>{BASE_COLOURS[n]}</option>)}</optgroup>
                    {MAP_SPEAKERS.map((g) => <optgroup key={g.faction ?? 'neutral'} label={FACTION_NAMES[g.faction ?? 'neutral']}>{g.units.map((id) => <option key={id} value={id}>{UNITS[id].name}</option>)}</optgroup>)}
                  </select>
                  <textarea rows={3} maxLength={Math.min(MAP_LIMITS.line, l.text.length + Math.max(0, MAP_LIMITS.words - words))} value={l.text} aria-label="Tekst" placeholder="Co mówi?" onChange={(e) => setLine(i, { ...l, text: e.target.value })} data-note-text />
                </div>
                <div className="note-order">
                  <button className="btn plate parch btn-tiny" disabled={i === 0} aria-label="Wyżej" title="Wyżej" onClick={() => move(i, -1)}>↑</button>
                  <button className="btn plate parch btn-tiny" disabled={i === lines.length - 1} aria-label="Niżej" title="Niżej" onClick={() => move(i, 1)}>↓</button>
                  <button className="btn plate parch btn-tiny" disabled={lines.length === 1} aria-label="Usuń wypowiedź" title="Usuń wypowiedź" onClick={() => setLines(lines.filter((_, j) => j !== i))}>✕</button>
                </div>
              </div>
            );
          })}
          <div className="cell-row">
            <button className="btn plate parch btn-small" disabled={lines.length >= MAP_LIMITS.lines} onClick={() => setLines([...lines, { text: '' }])} data-note-add-line>Dodaj wypowiedź</button>
            <button className="btn plate parch btn-small" disabled={!pages.length} onClick={() => setPage(0)} data-note-preview>Podgląd</button>
          </div>
          {!pages.length && <div className="map-note">Komunikat bez tekstu nie pokaże się w grze i nie zostanie zapisany.</div>}
        </div>
        <div className="cell-row note-end">
          <button className="btn plate parch btn-bar" onClick={onDelete} data-note-delete>Usuń komunikat</button>
          <button className="btn prim btn-bar" data-enter onClick={onClose} data-note-done>Gotowe</button>
        </div>
      </div>
      {/* Outside this window: it would otherwise be laid out inside its frame. */}
      {createPortal((
      <Modal open={page !== null} onClose={() => setPage(null)} cross={false}>
        {page !== null && pages[page] && (
          <StoryWindow page={pages[page]} mine={[]} earlier={pages.slice(0, page).flatMap((p) => (p.who ? [p.who] : []))} onNext={() => setPage(page + 1 < pages.length ? page + 1 : null)} onSkip={() => setPage(null)} />
        )}
      </Modal>
      ), document.body)}
    </Frame>
  );
}
