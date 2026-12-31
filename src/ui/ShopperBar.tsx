// Whom the settlement serves: the heroes a player can teach or shop for (their main hero and their commander), one of them picked.

import type { ReactNode } from 'react';
import { levelOf } from '../engine/growth';
import { heroLabel } from '../engine/realm';
import type { HeroState } from '../engine/types';
import { Portrait } from './common';

export function ShopperBar({ label, heroes, picked, onPick, note }: { label: string; heroes: HeroState[]; picked: HeroState; onPick: (id: string) => void; /** What to show under the name (mana, the backpack). */ note: (h: HeroState) => ReactNode }) {
  return (
    <div className="shopper" data-shopper={picked.id}>
      <span className="mx-label">{label}</span>
      <div className="shopper-heroes">
        {heroes.map((h) => (
          <button key={h.id} type="button" className={`shopper-hero${h.id === picked.id ? ' on' : ''}`} aria-pressed={h.id === picked.id} data-shopper-hero={h.id} disabled={heroes.length === 1} onClick={() => onPick(h.id)}>
            <Portrait unitId={h.id} size={44} preview={false} />
            <span className="shopper-text">
              <b>{heroLabel(h)}</b>
              <span className="shopper-note">{h.level !== undefined && <span>{`poziom ${levelOf(h)}`}</span>}{note(h)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
