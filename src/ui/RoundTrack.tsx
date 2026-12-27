// The round track of the digital game: a clock whose one lap is the whole game, however long it is. The painted dial is empty (golden frame, the
// Crystal Tree, a round channel in the colours of the four quarters); the painted markers are pictures of their own and are set out here for the
// limit of this game: a socket for each round, or in a long game golden ticks, a long one every fifth or tenth round. Rounds to come have their gem, a
// played one is an empty socket, and the played part of the channel is darker; the diamond is the current round.
// Another kind of marker = another cell in the sheet (scripts/assets/roundboard.py) and a line in MARK.
// Near the limit the board and the rounds still to play glow (roundWarning).

import { asset } from './common';
import { roundExplained, roundWarning } from './roundWarning';

/** The board picture's own units (scripts/assets/roundboard.py prints them), the centre of the channel and its edges. */
const VIEW = { w: 1012, h: 962 };
const CENTRE = { x: 507, y: 467 };
const CHANNEL = { from: 235, to: 370 };
const ASPECT = VIEW.h / VIEW.w;
/** Radius of the circle the rounds stand on. */
const RING = (CHANNEL.from + CHANNEL.to) / 2;
/** Longer games get ticks instead of sockets. */
export const MAX_SOCKETS = 24;

/** Cells of the marker sheet (4 x 2). */
const MARK = { gem: 0, empty: 4, diamond: 5, long: 6, short: 7 } as const;
/** Half the height of a socket's frame as a share of its cell. */
const CELL_HALF = 0.35;

/** The outline of the board itself (flat top and bottom, points to the sides). */
const boardClip = 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)';

const angle = (round: number, limit: number) => ((round - 0.5) / limit) * 360;

/** A point of the ring, clockwise from the top. */
function spot(degrees: number, radius = RING): { x: number; y: number } {
  const a = (degrees * Math.PI) / 180;
  return { x: CENTRE.x + radius * Math.sin(a), y: CENTRE.y - radius * Math.cos(a) };
}

/** The place of a round: 1 = just past the top, clockwise; the last one just before the top. */
const place = (round: number, limit: number) => spot(angle(round, limit));

const hexagon = (c: { x: number; y: number }, r: number) =>
  Array.from({ length: 6 }, (_, k) => `${(c.x + r * Math.sin((k * Math.PI) / 3)).toFixed(1)},${(c.y - r * Math.cos((k * Math.PI) / 3)).toFixed(1)}`).join(' ');

/** How far apart the short ticks of a long game stand: every round, or every second or fifth one when they would run together. */
const tickStep = (limit: number) => (limit <= 80 ? 1 : limit <= 160 ? 2 : 5);

/** A painted marker with its middle at a point; `half` is half the height a socket would have at this scale. */
function Marker({ at, half, cell, turn = 0, opacity }: { at: { x: number; y: number }; half: number; cell: number; turn?: number; opacity?: number }) {
  const size = half / CELL_HALF;
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${turn.toFixed(1)})`} opacity={opacity}>
      <svg x={-size / 2} y={-size / 2} width={size} height={size} viewBox={`${cell % 4} ${Math.floor(cell / 4)} 1 1`}>
        <image href={asset('ui/round_marks.webp')} width={4} height={2} preserveAspectRatio="none" />
      </svg>
    </g>
  );
}

/** The played part of the channel, from the top to the current round. */
function playedArc(degrees: number): string {
  const [a, b, c, d] = [spot(0, CHANNEL.to), spot(degrees, CHANNEL.to), spot(degrees, CHANNEL.from), spot(0, CHANNEL.from)];
  const big = degrees > 180 ? 1 : 0;
  return `M${a.x} ${a.y} A${CHANNEL.to} ${CHANNEL.to} 0 ${big} 1 ${b.x} ${b.y} L${c.x} ${c.y} A${CHANNEL.from} ${CHANNEL.from} 0 ${big} 0 ${d.x} ${d.y} Z`;
}

export function RoundTrack({ round, limit, ritual, ritualRounds, size = 150 }: { round: number; limit: number; ritual: number; ritualRounds: number; size?: number }) {
  const h = size * ASPECT;
  const now = Math.min(round, limit);
  const dial = limit > MAX_SOCKETS;
  const step = tickStep(limit);
  const major = limit <= 60 ? 5 : 10;
  const socket = Math.min(56, (Math.PI * RING * 1.07) / limit);
  /** The current round's diamond, never too small to be seen. */
  const seat = dial ? 46 : Math.max(44, socket * 1.08);
  const at = place(now, limit);
  const warning = roundWarning(round, limit);
  const quarter = (n: number) => Math.floor(((n - 0.5) / limit) * 4);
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
        {now > 1 && <path d={playedArc(angle(now, limit))} fill="#04070A" opacity={0.5} />}
        {all.map((n) => {
          const played = n < now;
          const left = !!warning && !played;
          const long = n % major === 0;
          if (n === now || (dial && !long && !left && n % step !== 0)) return null; // the current one is drawn last, over its neighbours
          const c = place(n, limit);
          return (
            <g key={n} data-round-mark={n} data-played={played || undefined}>
              {dial ? (
                <Marker at={c} half={limit <= 60 ? (long ? 54 : 44) : long ? 46 : 34} cell={long ? MARK.long : MARK.short} turn={angle(n, limit)} opacity={played ? 0.4 : undefined} />
              ) : (
                <Marker at={c} half={socket} cell={played ? MARK.empty : MARK.gem + quarter(n)} opacity={played ? 0.75 : undefined} />
              )}
              {left && <polygon className="track-warning" data-warn-socket={n} points={hexagon(c, dial ? 20 : socket * 0.68)} fill={warning.color} opacity={0.8} />}
            </g>
          );
        })}
        {/* Ritual of the Horde: rubies under the Tree, one for each round held. */}
        {ritual > 0 && Array.from({ length: ritualRounds }, (_, k) => (
          <Marker key={`r${k}`} at={{ x: CENTRE.x + (k - (ritualRounds - 1) / 2) * 74, y: CENTRE.y + 150 }} half={40} cell={k < ritual ? MARK.gem + 2 : MARK.empty} />
        ))}
        <g data-round-mark={now} data-socket={now} data-x={at.x.toFixed(0)} data-y={at.y.toFixed(0)} data-warn-socket={warning ? now : undefined}>
          <g className="track-crystal"><Marker at={at} half={seat} cell={MARK.diamond} /></g>
        </g>
      </svg>
      {/* The count, in the free corner beside the hexagon: its right end stays by the frame, a longer one grows to the left. */}
      <span data-round-count style={{ position: 'absolute', right: '80%', top: '-1%', whiteSpace: 'nowrap', pointerEvents: 'auto', fontSize: Math.max(14, size * 0.085), lineHeight: 1.1, fontWeight: 500, fontVariantNumeric: 'lining-nums tabular-nums', color: warning?.color ?? '#F6E3B0', textShadow: '0 1px 2px #000, 0 0 5px #000, 0 0 9px #000' }}>
        {`${round}/${limit}`}
      </span>
    </div>
  );
}
