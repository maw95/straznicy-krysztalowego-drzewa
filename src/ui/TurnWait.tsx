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

/** An hourglass drawn in SVG: the upper sand sinks, the lower one grows, a thin stream falls, and then the glass turns over (CSS in styles.css). */
function Hourglass() {
  return (
    <svg className="hourglass" viewBox="0 0 40 60" aria-hidden="true">
      <defs>
        <clipPath id="hg-top">
          <path d="M9 8 H31 C31 20 22 25 20.6 30 H19.4 C18 25 9 20 9 8 Z" />
        </clipPath>
        <clipPath id="hg-bottom">
          <path d="M19.4 30 H20.6 C22 35 31 40 31 52 H9 C9 40 18 35 19.4 30 Z" />
        </clipPath>
      </defs>
      <g className="hourglass-body">
        <path d="M9 8 H31 C31 20 22 25 20.6 30 C22 35 31 40 31 52 H9 C9 40 18 35 19.4 30 C18 25 9 20 9 8 Z" fill="rgba(255,248,225,0.25)" stroke="#6b4a1f" strokeWidth="1.6" />
        <rect className="hourglass-sand-top" x="6" y="8" width="28" height="22" clipPath="url(#hg-top)" fill="#d9a441" />
        <rect className="hourglass-sand-bottom" x="6" y="30" width="28" height="22" clipPath="url(#hg-bottom)" fill="#d9a441" />
        <rect className="hourglass-stream" x="19.5" y="30" width="1" height="20" fill="#d9a441" />
        <rect x="5" y="4" width="30" height="4" rx="1.5" fill="#7a5426" />
        <rect x="5" y="52" width="30" height="4" rx="1.5" fill="#7a5426" />
      </g>
    </svg>
  );
}
