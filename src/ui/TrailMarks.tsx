// The way walked this round: footprints of boots pressed into the ground, the older the fainter (the followed steps are in heroTrails.ts).

import { memo } from 'react';
import { marksAlong } from './heroTrails';

// A left boot pointing right, one unit long: the sole and the heel.
const BOOT = 'M-0.1 -0.13C0.06 -0.2 0.28 -0.23 0.42 -0.15C0.53 -0.08 0.52 0.07 0.42 0.12C0.27 0.18 0.08 0.12 -0.1 0.11ZM-0.19 -0.12L-0.19 0.11C-0.34 0.15 -0.48 0.1 -0.48 0C-0.48 -0.11 -0.34 -0.16 -0.19 -0.12Z';
const INK = '#2A1808';
/** A light rim and a soft halo keep the dark prints visible on dark ground. */
const RIM = 'rgba(255,238,200,0.75)';
const HALO = 'rgba(255,240,206,0.55)';

/** One walked stretch (a path of `trailPath`); `width` is the width of a map hex, `faint` is for the heroes other than the active one. */
export const TrailMarks = memo(function TrailMarks({ d, width, faint }: { d: string; width: number; faint: boolean }) {
  const marks = marksAlong(d, width * 0.15);
  const long = width * 0.145;
  const rim = Math.max(0.6, width * 0.006) * 2 / long;
  return (
    <g data-trail={d} opacity={faint ? 0.5 : 1} style={{ filter: `drop-shadow(0 0 ${width * 0.014}px ${HALO})` }}>
      {marks.map((m, i) => {
        const side = i % 2 ? 1 : -1;
        const turn = (m.angle * Math.PI) / 180;
        const x = m.x - Math.sin(turn) * side * width * 0.036, y = m.y + Math.cos(turn) * side * width * 0.036;
        return (
          <g key={i} opacity={0.7 + (0.3 * (i + 1)) / marks.length} transform={`translate(${x} ${y}) rotate(${m.angle + side * 6}) scale(${long} ${side * -long})`}>
            <path d={BOOT} fill={RIM} stroke={RIM} strokeWidth={rim} strokeLinejoin="round" />
            <path d={BOOT} fill={INK} />
          </g>
        );
      })}
    </g>
  );
});
