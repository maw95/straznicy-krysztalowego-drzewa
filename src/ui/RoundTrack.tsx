// The round track of the digital game: a clock whose one lap is the whole game, however long it is. The painted board (golden frame, the Crystal
// Tree, leaves, a colour for each quarter) and the painted sockets come from the board edition's sheet (scripts/assets/roundboard.py); the sockets
// are set out here for the limit of this game: one for each round, and in a long game one for every tenth (fifth) round with gems between them.
// The last round of a quarter has a glowing socket. The crystal stands at the current round, the rounds played are dimmed.
// Near the limit the board and the rounds still to play glow (roundWarning).

import { asset } from './common';
import { roundExplained, roundWarning } from './roundWarning';

/** The board picture's own units (scripts/assets/roundboard.py prints them) and the centre of the ring. */
const VIEW = { w: 1234, h: 1168 };
const CENTRE = { x: 622, y: 574 };
const ASPECT = VIEW.h / VIEW.w;
/** The farthest a socket may reach from the centre (the golden frame), and the radius a small one stands on. */
const REACH = 474;
const RING = 424;
/** The socket sheet: cells of 4 x 3 (roundboard.py), and the half height of a socket's frame as a share of its cell. */
const CELL_HALF = 52 / 176;
/** Longer games get a dial: a socket for the main rounds only. */
export const MAX_SOCKETS = 36;
const LIGHTS = ['#4FD67C', '#5AA8FF', '#FF5A5A', '#C07CFF'];
const ROW = { played: 0, ahead: 1, lit: 2 } as const;

const hexClip = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';
/** The outline of the board itself (flat top and bottom, points to the sides). */
const boardClip = 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)';

/** The place of a round (1 = just past the top, clockwise; the last one just before the top) at a distance from the centre. */
function spot(round: number, limit: number, radius = RING): { x: number; y: number } {
  const a = ((round - 0.5) / limit) * 2 * Math.PI;
  return { x: CENTRE.x + radius * Math.sin(a), y: CENTRE.y - radius * Math.cos(a) };
}

const hexagon = (c: { x: number; y: number }, r: number) =>
  Array.from({ length: 6 }, (_, k) => `${(c.x + r * Math.sin((k * Math.PI) / 3)).toFixed(1)},${(c.y - r * Math.cos((k * Math.PI) / 3)).toFixed(1)}`).join(' ');

/** How far apart the gems of a long game stand: every round, or every second or fifth one when they would run together. */
const tickStep = (limit: number) => (limit <= 80 ? 1 : limit <= 160 ? 2 : 5);

/** A painted socket; `half` is half the height of its frame. */
function Socket({ at, half, quarter, look }: { at: { x: number; y: number }; half: number; quarter: number; look: keyof typeof ROW }) {
  const cell = half / CELL_HALF;
  return (
    <svg x={at.x - cell / 2} y={at.y - cell / 2} width={cell} height={cell} viewBox={`${quarter} ${ROW[look]} 1 1`}>
      <image href={asset('ui/round_sockets.webp')} width={4} height={3} preserveAspectRatio="none" />
    </svg>
  );
}

export function RoundTrack({ round, limit, ritual, ritualRounds, size = 150 }: { round: number; limit: number; ritual: number; ritualRounds: number; size?: number }) {
  const h = size * ASPECT;
  const now = Math.min(round, limit);
  const dial = limit > MAX_SOCKETS;
  const step = tickStep(limit);
  const major = limit <= 60 ? 5 : 10;
  const socket = dial ? 38 : Math.min(74, (Math.PI * RING * 1.06) / limit);
  const ring = Math.min(RING, REACH - Math.max(58, socket));
  /** The current round's own frame, never too small for its crystal to be seen. */
  const seat = Math.max(58, socket * 1.08);
  const crystal = seat * 0.74;
  const at = spot(now, limit, ring);
  const warning = roundWarning(round, limit);
  const quarter = (n: number) => Math.floor(((n - 0.5) / limit) * 4);
  /** The last round of a quarter has the glowing socket, as 8, 12, 18 and 24 have on the board. */
  const closes = (n: number) => n === limit || quarter(n + 1) !== quarter(n);
  const all = Array.from({ length: limit }, (_, k) => k + 1);
  return (
    <div
      role="img"
      aria-label={`Runda ${round} z ${limit}`}
      title={`${roundExplained(round, limit)}${ritual ? ` · rytuał ${ritual}/${ritualRounds}` : ''}`}
      style={{ position: 'relative', width: size, height: h, flex: 'none', pointerEvents: 'none', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.7))' }}
    >
      {warning && (
        <span className="track-warning" data-track-warning={warning.level} style={{ position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${size * 0.04}px ${warning.color}) drop-shadow(0 0 ${size * 0.08}px ${warning.color})` }}>
          <span style={{ position: 'absolute', inset: '1%', clipPath: boardClip, background: warning.color }} />
        </span>
      )}
      <img src={asset('ui/round_board.webp')} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      {/* The board itself takes the pointer (clicks do not reach the map under it); the corners of the picture around the hexagon let it through. */}
      <span data-track-hit style={{ position: 'absolute', inset: 0, clipPath: boardClip, pointerEvents: 'auto' }} />
      <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} data-track-kind={dial ? 'dial' : 'sockets'} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {all.map((n) => {
          const main = !dial || n % major === 0;
          const left = !!warning && n >= now;
          if (!main && !left && n % step !== 0) return null;
          if (n === now) return null; // drawn last, over its neighbours
          const c = spot(n, limit, ring);
          const played = n < now;
          return (
            <g key={n} data-round-mark={n} data-played={played || undefined}>
              {main ? (
                <Socket at={c} half={!dial && closes(n) ? socket * 1.06 : socket} quarter={quarter(n)} look={played ? 'played' : !dial && closes(n) ? 'lit' : 'ahead'} />
              ) : (
                <path d="M0 -30 L9 0 L0 30 L-9 0 Z" transform={`translate(${c.x} ${c.y}) rotate(${((n - 0.5) / limit) * 360})`} fill={played ? '#1A1712' : LIGHTS[quarter(n)]} stroke={played ? '#7A5F30' : '#E9BC58'} strokeWidth={4} />
              )}
              {left && <polygon className="track-warning" data-warn-socket={n} points={hexagon(c, dial ? 24 : socket * 0.72)} fill={warning.color} opacity={0.8} />}
            </g>
          );
        })}
        <g data-round-mark={now}>
          <Socket at={at} half={seat} quarter={quarter(now)} look="lit" />
          {warning && <polygon className="track-warning" data-warn-socket={now} points={hexagon(at, seat * 0.74)} fill={warning.color} opacity={0.8} />}
        </g>
      </svg>
      {/* Ritual of the Horde: red pips under the Tree, one per round held. */}
      {ritual > 0 && (
        <div style={{ position: 'absolute', left: '50%', top: '63%', transform: 'translate(-50%, -50%)', display: 'flex', gap: size * 0.02 }}>
          {Array.from({ length: ritualRounds }, (_, k) => (
            <span key={k} style={{ width: size * 0.045, height: size * 0.045, clipPath: hexClip, background: k < ritual ? '#E0503C' : 'rgba(10,15,15,0.85)', boxShadow: '0 0 6px #E0503C' }} />
          ))}
        </div>
      )}
      <img
        className="track-crystal"
        data-socket={now}
        src={asset('ui/round_crystal.png')}
        alt=""
        style={{ position: 'absolute', left: `${(at.x / VIEW.w) * 100}%`, top: `${(at.y / VIEW.h) * 100}%`, height: (crystal * 2 * size) / VIEW.w, transform: 'translate(-50%, -50%)' }}
      />
      {/* The count, in the free corner beside the hexagon: its right end stays by the frame, a longer one grows to the left. */}
      <span data-round-count style={{ position: 'absolute', right: '80%', top: '-1%', whiteSpace: 'nowrap', pointerEvents: 'auto', fontSize: Math.max(14, size * 0.085), lineHeight: 1.1, fontWeight: 500, fontVariantNumeric: 'lining-nums tabular-nums', color: warning?.color ?? '#F6E3B0', textShadow: '0 1px 2px #000, 0 0 5px #000, 0 0 9px #000' }}>
        {`${round}/${limit}`}
      </span>
    </div>
  );
}
