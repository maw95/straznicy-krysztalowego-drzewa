import { useState } from 'react';
import { FACTION_NAMES } from '../engine/data';
import { settlementCalls, type Settlement } from '../engine/kingdom';
import { raceOf } from '../engine/teams';
import type { GameState } from '../engine/types';
import { asset, Seal } from './common';

/** So many settlements stand in the side panel until the list is unrolled. */
const SHOWN = 3;

/**
 * The own settlements in the side panel of the map, each a picture of its town with its name: a click opens it. Round badges say that something can be built or
 * recruited there now; the compass shows the settlement on the map.
 */
export function SettlementTiles({ state, mine, here, open, flash, onOpen, onShow }: {
  state: GameState;
  mine: Settlement[];
  /** The settlement the hero stands in. */
  here?: string;
  /** Whether a click opens the settlement now (the person's own turn); otherwise it only shows it on the map. */
  open: boolean;
  /** The hex shown on the map a moment ago. */
  flash: string | null;
  onOpen: (id: string) => void;
  onShow: (hex: string) => void;
}) {
  const [all, setAll] = useState(false);
  return (
    <div className="well settlement-list" data-settlements style={{ padding: '8px 10px' }}>
      <div className="lbl">Osady</div>
      <div className="settlement-rows">
        {(all ? mine : mine.slice(0, SHOWN)).map((s) => {
          // The land the settlement stands on: a conquered one keeps its own look and crest.
          const race = raceOf(state, s.land);
          const calls = open ? settlementCalls(state, s, s.owner!) : null;
          const garrison = s.garrison?.length ?? 0;
          return (
            <div key={s.id} className={`settlement-tile ${flash === s.at ? 'flash' : ''} ${here === s.id ? 'here' : ''}`} style={{ backgroundImage: `url(${asset(`osady/kafel_${race}.webp`)})` }}>
              <button className="settlement-open" data-settlement-link={s.id} data-enter-settlement={here === s.id && open ? '' : undefined}
                title={`${open ? `Otwórz osadę ${s.name}` : `Pokaż na mapie: ${s.name}`}${here === s.id ? ' (stoi tu bohater)' : ''}`} onClick={() => (open ? onOpen(s.id) : onShow(s.at))}>
                <img className="settlement-crest" src={asset(`cards/crests/${race}.png`)} alt={FACTION_NAMES[race]} data-settlement-crest={race} />
                <span className="settlement-name">{s.name}</span>
              </button>
              <span className="settlement-badges">
                {calls?.build && <i data-can-build title="Można tu coś zbudować"><img src={asset('ikony/przyciski/kowadlo.webp')} alt="Można tu coś zbudować" /></i>}
                {calls?.recruit && <i data-can-recruit title="Są rekruci do najęcia"><img src={asset('ikony/przyciski/helm.webp')} alt="Są rekruci do najęcia" /></i>}
                {garrison > 0 && <span className="settlement-garrison" title={`Garnizon: ${garrison}`}><Seal name="battle" size={20} /> {garrison}</span>}
              </span>
              {open && <button className="settlement-find" data-settlement-find={s.id} title={`Pokaż na mapie: ${s.name}`} aria-label={`Pokaż na mapie: ${s.name}`} onClick={() => onShow(s.at)}><img src={asset('ikony/przyciski/kompas.webp')} alt="" /></button>}
            </div>
          );
        })}
        {mine.length > SHOWN && (
          <button className="settlement-more" data-settlements-more onClick={() => setAll((v) => !v)}>{all ? 'Zwiń listę' : `+${mine.length - SHOWN} więcej`}</button>
        )}
      </div>
    </div>
  );
}
