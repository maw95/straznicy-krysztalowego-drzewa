// The words two heroes exchange when their battle begins: two small parchment bubbles over the arena, the attacker's first. They need no click, take no clicks
// away from the arena and go by themselves; a battle with neutrals has none.

import { useEffect, useState } from 'react';
import { banterOf } from '../content/banter';
import { UNITS, type FactionId } from '../engine/data';
import type { BattleState } from '../engine/types';
import { scaledMs } from './animSpeed';
import { asset, COMPACT_QUERY, FACTION_RING, useMedia } from './common';
import { store } from './storage';

const SHOWN_MS = 7500;
const KEY = 'skd-banter';

/** Whether the heroes speak before a battle (Opcje). */
export function banterOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export const setBanterOn = (on: boolean): void => void store(KEY, on ? 'on' : 'off');

export function BattleBanter({ battle }: { battle: BattleState }) {
  const [gone, setGone] = useState(() => !banterOn());
  /** On a phone one bubble at a time, in the bar under the arena: the attacker first, then the answer. */
  const phone = useMedia(COMPACT_QUERY);
  const [answer, setAnswer] = useState(false);
  useEffect(() => {
    const all = Math.max(4000, scaledMs(SHOWN_MS));
    const t = window.setTimeout(() => setGone(true), all);
    const half = window.setTimeout(() => setAnswer(true), all / 2);
    return () => { window.clearTimeout(t); window.clearTimeout(half); };
  }, []);
  const [a, d] = [battle.attackerHero, battle.defenderHero];
  if (gone || !d || battle.kind !== 'heroes') return null;
  const people = (id: string) => UNITS[id]?.side as FactionId;
  if (!(people(a) in FACTION_RING) || !(people(d) in FACTION_RING)) return null;
  const line = (who: string, to: string, at: 'first' | 'second') => (
    <div className={`banter ${at}`} data-banter={who}>
      <img src={asset(`cards/portraits/${who}.jpg`)} alt="" style={{ borderColor: FACTION_RING[people(who)] }} />
      <div className="banter-words parch">
        <b>{UNITS[who].name}</b>
        <span>{banterOf(who, people(who), to, people(to))}</span>
      </div>
    </div>
  );
  return (
    <div className="banter-row" aria-live="polite">
      {(!phone || !answer) && line(a, d, 'first')}
      {(!phone || answer) && line(d, a, 'second')}
    </div>
  );
}
