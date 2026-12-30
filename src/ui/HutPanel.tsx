// The panel of the hut the active hero stands in, and the reminder of a parcel it carries (quests.ts).

import { UNITS } from '../engine/data';
import { thingsText } from '../engine/economy';
import { hutPayable } from '../engine/kingdom';
import { parcelUnderWay, questBlock, questText, QUEST_VOICES, questKind } from '../engine/quests';
import type { Action, GameState, HeroState } from '../engine/types';
import { sfx } from './sfx';
import { StatText } from './markers';

const BUTTON = { padding: '4px 12px', fontSize: 16 } as const;
const HEADING = { fontFamily: 'var(--caps)', fontSize: 14, color: '#6B4A22', letterSpacing: 1 } as const;
const BOX = { padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 4 } as const;

export function HutPanel({ state, hero, canAct, onAction }: { state: GameState; hero: HeroState; canAct: boolean; onAction: (a: Action) => void }) {
  const huts = state.kingdom?.huts;
  if (!huts) return null;
  const hut = canAct ? huts[hero.pos] : undefined;
  const carried = Object.values(huts).find((h) => !h.done && h.parcel?.heroId === hero.id && parcelUnderWay(state, h));
  const deliver = (unitId?: string) => {
    sfx.play('coins_buy');
    onAction({ type: 'hutDeliver', unitId });
  };
  let open = null;
  if (hut && !hut.done) {
    const kind = questKind(hut);
    const voice = QUEST_VOICES[kind];
    const { ask, reward } = questText(state, hut);
    const blocked = kind === 'trade'
      ? hutPayable(state, hero) ? null : hut.want.artifact ? 'Chatka chce artefaktu z plecaka, a plecak jest pusty.' : 'Nie masz jeszcze tego, o co prosi chatka.'
      : questBlock(state, hero, hero.pos);
    open = (
      <div className="plate parch" data-hut={kind} style={BOX}>
        <b style={{ ...HEADING, textTransform: 'uppercase' }}>{voice.who}</b>
        <div style={{ fontSize: 15, fontStyle: 'italic' }}>{voice.says}</div>
        <div style={{ fontSize: 15 }}>{kind === 'trade' ? <>Przynieś: <b><StatText text={thingsText(hut.want)} /></b>.</> : <>Zadanie: <b>{ask}</b>.</>} Nagroda: <b><StatText text={reward} /></b>.</div>
        {blocked && kind !== 'trade' && <div style={{ fontSize: 13 }}>{blocked}</div>}
        {kind === 'levy' ? (
          !blocked && state.factions[hero.faction].supportsAlive.map((id) => (
            <button key={id} className="btn plate parch" data-hut-levy={id} style={{ padding: '2px 8px', fontSize: 15 }} onClick={() => deliver(id)}>Zostaw: {UNITS[id].name}</button>
          ))
        ) : (
          <button className="btn prim" data-hut-deliver disabled={Boolean(blocked)} title={blocked ?? undefined} style={BUTTON} onClick={() => deliver()}>
            {kind === 'courier' ? 'Weź paczkę' : kind === 'hunt' || kind === 'trial' ? 'Odbierz nagrodę' : 'Wykonaj zadanie'}
          </button>
        )}
      </div>
    );
  }
  return (
    <>
      {open}
      {carried && (
        <div className="plate parch" data-parcel style={BOX}>
          <b style={{ ...HEADING, textTransform: 'uppercase' }}>Paczka z chatki</b>
          <div style={{ fontSize: 15 }}>Donieś ją do wskazanej chatki do końca rundy <b>{carried.parcel!.until}</b>.</div>
        </div>
      )}
    </>
  );
}
