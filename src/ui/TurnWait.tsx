// "Trwa tura gracza X" (backlog 107): while a person at this screen waits for a bot or another online player, a small window in the middle of
// the screen names who is moving, shows their faction's crest and an hourglass whose sand runs and turns over. It lets clicks through, so the
// map under it can still be looked at.

import { asset } from './common';
import { FACTION_NAMES, type FactionId } from '../engine/data';

/** `others`: simultaneous turns (backlog 109), this player's group is done and these players still move: "Czekamy na: …". */
export function TurnWait({ name, race, battle, others }: { name: string; race: FactionId; battle?: boolean; others?: string[] }) {
  return (
    <div className="turn-wait plate parch" role="status" aria-live="polite" data-turn-wait>
      <img className="turn-wait-crest" src={asset(`cards/crests/${race}.png`)} alt="" />
      <div className="turn-wait-text">
        <div className="turn-wait-title">
          {others ? <>Czekamy na: <b>{others.join(', ')}</b></> : <>Trwa tura gracza <b>{name}</b></>}
        </div>
        <div className="turn-wait-sub">{others ? 'Twoja strona skończyła rundę' : battle ? `${FACTION_NAMES[race]} toczy walkę…` : FACTION_NAMES[race]}</div>
      </div>
      <Hourglass />
    </div>
  );
}

/** The painted hourglass (the icon of "Zakończ turę", scripts/assets/klepsydra.py): the frame with a strip of pictures of the running sand
 *  behind its glass. The sand runs through, the glass turns over and starts again. Only transforms and opacity move (styles.css), so the
 *  browser keeps it going while the computer thinks about its move. */
function Hourglass() {
  return (
    <span className="hourglass" aria-hidden="true">
      <span className="hourglass-turning">
        <span className="hourglass-glass"><img className="hourglass-sand" src={asset('ui/klepsydra-piasek.webp')} alt="" /></span>
        <img className="hourglass-frame" src={asset('ui/klepsydra.webp')} alt="" />
      </span>
      {/* The next round, standing upright again: it fades in over the turned one, whose lid is painted from the other side. */}
      <span className="hourglass-fresh">
        <span className="hourglass-glass"><img src={asset('ui/klepsydra-piasek.webp')} alt="" /></span>
        <img className="hourglass-frame" src={asset('ui/klepsydra.webp')} alt="" />
      </span>
    </span>
  );
}
