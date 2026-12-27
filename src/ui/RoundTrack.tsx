// The round track of the digital game: a clock whose one lap is the whole game, however long it is. The painted board (golden frame, the Crystal
// Tree, a ring in four colours: scripts/assets/roundboard.py) is empty; the rounds are drawn here for the limit of this game: a socket for each
// round, or in a long game the ticks of a dial. The crystal stands at the current round, the rounds played are dimmed.
// Near the limit the board and the rounds still to play glow (roundWarning).

import { asset } from './common';
import { roundExplained, roundWarning } from './roundWarning';

/** The board picture's own units (scripts/assets/roundboard.py prints them) and the centre of the ring. */
const VIEW = { w: 1234, h: 1168 };
const CENTRE = { x: 622, y: 574 };
const ASPECT = VIEW.h / VIEW.w;
/** Radius of the circle the rounds stand on. */
const RING = 384;
/** Longer games get ticks instead of sockets. */
export const MAX_SOCKETS = 36;
const LIGHTS = ['#5CE08A', '#6CB4FF', '#FF6F6F', '#C68BFF'];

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

/** How far apart the ticks of a long game stand: every round, or every second or fifth one when they would run together. */
const tickStep = (limit: number) => (limit <= 80 ? 1 : limit <= 160 ? 2 : 5);

export function RoundTrack({ round, limit, ritual, ritualRounds, size = 150 }: { round: number; limit: number; ritual: number; ritualRounds: number; size?: number }) {
  const h = size * ASPECT;
  const now = Math.min(round, limit);
  const dial = limit > MAX_SOCKETS;
  const socket = Math.min(70, (Math.PI * RING * 0.98) / limit);
  const crystal = dial ? 74 : Math.max(62, socket * 1.35);
  const at = spot(now, limit);
  const warning = roundWarning(round, limit);
  const light = (n: number) => LIGHTS[Math.floor(((n - 0.5) / limit) * 4)];
  const all = Array.from({ length: limit }, (_, k) => k + 1);
  const step = tickStep(limit);
  const major = limit <= 60 ? 5 : 10;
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
        {dial
          ? all.filter((n) => n % step === 0 || n % major === 0 || (warning && n >= now)).map((n) => {
              const big = n % major === 0;
              const a = spot(n, limit, big ? 312 : 345);
              const b = spot(n, limit, big ? 456 : 423);
              const left = !!warning && n >= now;
              return (
                <line key={n} data-round-mark={n} data-played={n < now || undefined} data-warn-socket={left ? n : undefined} className={left ? 'track-warning' : undefined}
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={left ? warning.color : big ? '#F6CF6B' : light(n)} strokeWidth={left ? 18 : big ? 15 : 9} strokeLinecap="round" opacity={left ? undefined : n < now ? 0.28 : 1} />
              );
            })
          : all.map((n) => {
              const c = spot(n, limit);
              const played = n < now;
              return (
                <g key={n} data-round-mark={n} data-played={played || undefined}>
                  <polygon points={hexagon(c, socket * 0.86)} fill={played ? '#0A1012' : light(n)} fillOpacity={played ? 0.75 : 0.55} stroke={played ? '#7A5A22' : '#F0C35A'} strokeWidth={Math.max(7, socket * 0.16)} strokeLinejoin="round" />
                  {warning && !played && <polygon className="track-warning" data-warn-socket={n} points={hexagon(c, socket * 0.78)} fill={warning.color} />}
                </g>
              );
            })}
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
