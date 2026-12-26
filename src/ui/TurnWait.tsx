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

/** An hourglass drawn in SVG, in the gilt of the game's frames: the sand of the upper bulb sinks in a hollow, a heap grows below under a
 *  thin trickle with a few loose grains, and then the glass turns over (CSS in styles.css). */
function Hourglass() {
  const glass = 'M13 14 H47 C47 28 34 36 32.5 45 C34 54 47 62 47 76 H13 C13 62 26 54 27.5 45 C26 36 13 28 13 14 Z';
  return (
    <svg className="hourglass" viewBox="0 0 60 90" aria-hidden="true">
      <defs>
        <linearGradient id="hg-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBE7A6" /><stop offset="0.45" stopColor="#D2A343" /><stop offset="1" stopColor="#7A5215" />
        </linearGradient>
        <linearGradient id="hg-sand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B97F1E" /><stop offset="0.45" stopColor="#FFD873" /><stop offset="1" stopColor="#A96F14" />
        </linearGradient>
        <linearGradient id="hg-pane" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#CFE9F2" stopOpacity="0.55" /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.12" /><stop offset="1" stopColor="#8FB8C9" stopOpacity="0.5" />
        </linearGradient>
        <clipPath id="hg-inside"><path d={glass} /></clipPath>
      </defs>
      <g className="hourglass-body">
        <path d={glass} fill="rgba(40,26,10,0.35)" />
        <g clipPath="url(#hg-inside)">
          <path className="hourglass-sand-top" d="M10 22 Q30 31 50 22 L50 46 H10 Z" fill="url(#hg-sand)" />
          <path className="hourglass-sand-bottom" d="M10 76 V66 Q22 64 30 53 Q38 64 50 66 V76 Z" fill="url(#hg-sand)" />
          <g className="hourglass-stream">
            <line x1="30" y1="44" x2="30" y2="74" stroke="#FFD873" strokeWidth="1.4" strokeDasharray="5 1.5" />
            <circle className="hourglass-grain" cx="28" cy="50" r="0.9" fill="#FFE9AE" />
            <circle className="hourglass-grain late" cx="32" cy="50" r="0.8" fill="#FFE9AE" />
          </g>
        </g>
        <path d={glass} fill="url(#hg-pane)" stroke="#F3DC9A" strokeWidth="1.2" />
        <path d="M17 17 C18 27 24 33 27 39" fill="none" stroke="#FFF" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
        {[10, 50].map((x) => (
          <g key={x}>
            <rect x={x - 2.2} y="11" width="4.4" height="68" rx="2" fill="url(#hg-gold)" stroke="#3A2508" strokeWidth="0.7" />
            <circle cx={x} cy="45" r="3.4" fill="url(#hg-gold)" stroke="#3A2508" strokeWidth="0.7" />
          </g>
        ))}
        {[4, 77].map((y) => (
          <g key={y}>
            <rect x="4" y={y} width="52" height="9" rx="3.5" fill="url(#hg-gold)" stroke="#3A2508" strokeWidth="0.9" />
            <circle cx="30" cy={y + 4.5} r="2.6" fill="#7FD3F0" stroke="#3A2508" strokeWidth="0.7" />
          </g>
        ))}
      </g>
    </svg>
  );
}
