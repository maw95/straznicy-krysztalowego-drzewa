// The card of a unit or a treasure under the right mouse button (a long press on a phone).

import { useContext } from 'react';
import { abilityTextFor, ITEMS, type ItemKind } from '../engine/data';
import { KeywordNotes } from './markers';
import { details } from './details';
import { TreasureCard } from './TreasureCard';
import { DigitalCardsContext, UnitCard } from './UnitCard';

/** The card of a unit (`unitId`) or a treasure (`item:<kind>`). */
export function CardFor({ id, width }: { id: string; width: number }) {
  const digital = useContext(DigitalCardsContext);
  const kind = id.startsWith('item:') ? (id.slice(5) as ItemKind) : null;
  return (
    <div style={{ width }}>
      {kind ? <TreasureCard kind={kind} width={width} /> : <UnitCard unitId={id} width={width} />}
      <KeywordNotes text={kind ? ITEMS[kind].text : abilityTextFor(id, digital)} />
    </div>
  );
}

/** Props to spread on an element whose card the right button shows (details.tsx): a unit (`unitId`) or a treasure (`item:<kind>`). */
export const hoverCard = (id: string) => details(() => <CardFor id={id} width={280} />, { pin: true });
