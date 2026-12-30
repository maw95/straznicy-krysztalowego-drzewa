// The Elixir of Rebirth: a window in the middle of the screen with the cards of the units it can bring back. A click marks a card, "Gotowe" confirms.

import { useState } from 'react';
import { UNITS } from '../engine/data';
import { Frame } from './common';
import { hoverCard } from './hover';
import { CloseSeal, useEscapeClose } from './TreasureButton';
import { CARD_H, UnitCard } from './UnitCard';
import { viewHeight, viewWidth } from './uiScale';

export interface ReviveChoice {
  /** What the choice stands for: the battle unit in a battle, the unit id on the map. */
  id: string;
  unitId: string;
  /** A hero who already came back once: shown greyed out with the reason. */
  spent?: boolean;
}

const MAX_CARD = 260;
const MIN_CARD = 130;

/** Cards as large as the screen allows: up to four in a row and the whole card visible above the button. */
function cardWidth(count: number): number {
  const columns = Math.max(1, Math.min(count, 4));
  const byWidth = (Math.min(viewWidth(), 1200) - 90 - (columns - 1) * 18) / columns;
  const byHeight = ((viewHeight() - 190) * 300) / CARD_H;
  return Math.round(Math.max(MIN_CARD, Math.min(MAX_CARD, byWidth, byHeight)));
}

export function ReviveDialog({ choices, onConfirm, onClose }: { choices: ReviveChoice[]; onConfirm: (id: string) => void; onClose: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  useEscapeClose(onClose);
  const width = cardWidth(choices.length);
  const chosen = choices.find((c) => c.id === picked && !c.spent);
  return (
    <Frame className="revive-frame">
      <div className="revive-dialog" role="dialog" aria-label="Kogo wskrzesić?" data-revive>
        <h2>Kogo wskrzesić?</h2>
        <div className="revive-cards">
          {choices.map((c) => (
            <div key={c.id} className="revive-choice">
              <button
                className={`revive-card ${chosen?.id === c.id ? 'on' : ''}`}
                data-revive-unit={c.unitId}
                aria-label={UNITS[c.unitId].name}
                aria-pressed={chosen?.id === c.id}
                aria-disabled={c.spent || undefined}
                onClick={() => !c.spent && setPicked(c.id)}
                {...hoverCard(c.unitId)}
              >
                <UnitCard unitId={c.unitId} width={width} />
              </button>
              {c.spent && <span className="revive-spent">Już raz wskrzeszony</span>}
            </div>
          ))}
        </div>
        <button className="btn prim revive-done" data-enter disabled={!chosen} onClick={() => chosen && onConfirm(chosen.id)}>Gotowe</button>
      </div>
      {/* After "Gotowe" in the document, so that Enter confirms a marked card instead of closing. */}
      <CloseSeal onClose={onClose} />
    </Frame>
  );
}
