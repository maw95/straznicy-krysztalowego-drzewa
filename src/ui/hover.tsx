// The card of a unit or a treasure under the right mouse button (a long press on a phone).

import type { ItemKind } from '../engine/data';
import { details } from './details';
import { TreasureCard } from './TreasureCard';
import { UnitCard } from './UnitCard';

/** The card of a unit (`unitId`) or a treasure (`item:<kind>`). */
export function CardFor({ id, width }: { id: string; width: number }) {
  return id.startsWith('item:') ? <TreasureCard kind={id.slice(5) as ItemKind} width={width} /> : <UnitCard unitId={id} width={width} />;
}

/** Props to spread on an element whose card the right button shows (details.tsx): a unit (`unitId`) or a treasure (`item:<kind>`). */
export const hoverCard = (id: string) => details(() => <CardFor id={id} width={280} />, { pin: true });
