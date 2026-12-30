// The window of the hut a hero has just stepped into (it opens by itself, so the quest cannot be missed), the button in the side panel that opens it again,
// and the reminder of a parcel the hero carries (quests.ts).

import { useEffect, useState } from 'react';
import { UNITS } from '../engine/data';
import { thingsText, type Hut } from '../engine/economy';
import { hutPayable } from '../engine/kingdom';
import { parcelUnderWay, questBlock, questText, QUEST_VOICES, questKind } from '../engine/quests';
import { raceOf } from '../engine/teams';
import type { Action, GameState, HeroState } from '../engine/types';
import { GameButton, Modal, Portrait, Ribbon, tileImage } from './common';
import { tileArt } from './mapTileInfo';
import { sfx } from './sfx';
import { StatText } from './markers';

const BUTTON = { padding: '4px 12px', fontSize: 16 } as const;
const HEADING = { fontFamily: 'var(--caps)', fontSize: 14, color: '#6B4A22', letterSpacing: 1 } as const;
const BOX = { padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 4 } as const;

/** What a hut wants from this hero now: the words of its window and why its quest cannot be done yet (null: it can). */
function hutTalk(state: GameState, hero: HeroState, hut: Hut) {
  const kind = questKind(hut);
  const blocked = kind === 'trade'
    ? hutPayable(state, hero) ? null : hut.want.artifact ? 'Chatka chce artefaktu z plecaka, a plecak jest pusty.' : 'Nie masz jeszcze tego, o co prosi chatka.'
    : questBlock(state, hero, hero.pos);
  return { kind, blocked, voice: QUEST_VOICES[kind], ...questText(state, hut) };
}

/** The hut `hero` stands in, while its quest waits and the player at the screen may act. */
const hutHere = (state: GameState, hero: HeroState | null | undefined, canAct: boolean): Hut | undefined => {
  const hut = canAct && hero?.alive ? state.kingdom?.huts?.[hero.pos] : undefined;
  return hut?.done ? undefined : hut;
};

/** Whether the window of the hut is closed: it opens by itself when a hero steps in, and once closed it stays so until the hero leaves (or `open`). */
export function useHutWindow(hero: HeroState | null | undefined) {
  /** Where each hero stood when the player closed the window. */
  const [at, setAt] = useState<Record<string, string>>({});
  const id = hero?.id, pos = hero?.pos;
  useEffect(() => {
    if (id && at[id] && at[id] !== pos) setAt((a) => ({ ...a, [id]: '' }));
  }, [at, id, pos]);
  const put = (where: string) => id && setAt((a) => ({ ...a, [id]: where }));
  return { closed: Boolean(id && at[id] === pos), close: () => void put(pos ?? ''), open: () => void put('') };
}

/**
 * The window itself. It belongs beside the other windows of the map: the side panel would clip it on a phone. Only its buttons close it (no `onClose`):
 * the second click of a double click on the hut lands beside the window and would close it unread.
 */
export function HutWindow({ state, hero, canAct, closed, onClose, onAction }: { state: GameState; hero: HeroState; canAct: boolean; closed: boolean; onClose: () => void; onAction: (a: Action) => void }) {
  const hut = hutHere(state, hero, canAct);
  const tile = state.tiles[hero.pos];
  const talk = hut && hutTalk(state, hero, hut);
  const deliver = (unitId?: string) => {
    sfx.play('coins_buy');
    onClose();
    onAction({ type: 'hutDeliver', unitId });
  };
  return (
    <Modal open={Boolean(talk) && !closed}>
      {talk && (
        <div className="sheet sheet-window hut-window" data-hut={talk.kind}>
          <Ribbon style={{ width: 'min(340px, calc(80 * var(--vw)))' }}>{talk.voice.who}</Ribbon>
          <img className="hut-picture" src={tileImage(tile, tileArt(state, tile), raceOf(state, tile.side))} alt="" />
          <div className="hut-says">{talk.voice.says}</div>
          <div className="well hut-deal">
            <div><span className="lbl">{talk.kind === 'trade' ? 'Przynieś' : 'Zadanie'}</span><b><StatText text={talk.kind === 'trade' ? thingsText(hut!.want) : talk.ask} /></b></div>
            <div><span className="lbl">Nagroda</span><b><StatText text={talk.reward} /></b></div>
          </div>
          {talk.blocked && <div className="hut-blocked">{talk.blocked}{talk.kind === 'hunt' && !hut!.beatenBy && hut!.heard?.includes(hero.faction) ? ' Ich pole jest zaznaczone na mapie.' : ''}</div>}
          {talk.kind === 'levy' && !talk.blocked && (
            <div className="gb-row">
              {state.factions[hero.faction].supportsAlive.map((id) => (
                <button key={id} className="hut-levy" data-hut-levy={id} onClick={() => deliver(id)}>
                  <Portrait unitId={id} size={64} />
                  <span>Zostaw: {UNITS[id].name}</span>
                </button>
              ))}
            </div>
          )}
          <div className="gb-row">
            {talk.blocked ? <GameButton kind="main" data-enter data-hut-close onClick={onClose}>Rozumiem</GameButton> : (
              <>
                <GameButton data-hut-close onClick={onClose}>Nie teraz</GameButton>
                {talk.kind !== 'levy' && (
                  <GameButton kind="main" data-enter data-hut-deliver onClick={() => deliver()}>
                    {talk.kind === 'courier' ? 'Weź paczkę' : talk.kind === 'hunt' || talk.kind === 'trial' ? 'Odbierz nagrodę' : 'Wykonaj zadanie'}
                  </GameButton>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export function HutPanel({ state, hero, canAct, onOpen }: { state: GameState; hero: HeroState; canAct: boolean; onOpen: () => void }) {
  const huts = state.kingdom?.huts;
  if (!huts) return null;
  const hut = hutHere(state, hero, canAct);
  const carried = Object.values(huts).find((h) => !h.done && h.parcel?.heroId === hero.id && parcelUnderWay(state, h));
  return (
    <>
      {hut && (
        <button className="btn prim" data-hut-open style={BUTTON} onClick={onOpen}>
          Chatka: {QUEST_VOICES[questKind(hut)].who}
        </button>
      )}
      {carried && (
        <div className="plate parch" data-parcel style={BOX}>
          <b style={{ ...HEADING, textTransform: 'uppercase' }}>Paczka z chatki</b>
          <div style={{ fontSize: 15 }}>Donieś ją do wskazanej chatki do końca rundy <b>{carried.parcel!.until}</b>.</div>
        </div>
      )}
    </>
  );
}
