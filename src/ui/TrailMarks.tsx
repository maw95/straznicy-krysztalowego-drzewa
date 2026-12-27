// The way walked this round drawn with quiet marks (backlog 126): footprints or a thin dashed line. Four looks for the author to choose from
// (?slad=1..4 in the development build); without it the red dashes stay.

import { memo } from 'react';
import { marksAlong } from './heroTrails';

export type TrailLook = 1 | 2 | 3 | 4;

export function trailLook(): TrailLook | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null;
  const n = Number(new URLSearchParams(window.location.search).get('slad'));
  return n >= 1 && n <= 4 ? (n as TrailLook) : null;
}

// A left boot pointing right, one unit long: the sole and the heel.
const BOOT = 'M-0.1 -0.13C0.06 -0.2 0.28 -0.23 0.42 -0.15C0.53 -0.08 0.52 0.07 0.42 0.12C0.27 0.18 0.08 0.12 -0.1 0.11ZM-0.19 -0.12L-0.19 0.11C-0.34 0.15 -0.48 0.1 -0.48 0C-0.48 -0.11 -0.34 -0.16 -0.19 -0.12Z';
// A stroke of a pen: it swells and runs out to a point in the way of the walk.
const STROKE = 'M-0.5 0C-0.42 -0.2 -0.2 -0.22 0.5 0C-0.2 0.22 -0.42 0.2 -0.5 0Z';
const STUD = 'M0 -0.5L0.5 0L0 0.5L-0.5 0Z';

const LOOKS: Record<TrailLook, { boots: boolean; ink: string; rim: string; halo: string; step: number; size: number }> = {
  // Pressed into the ground: dark, with a light rim.
  1: { boots: true, ink: '#2A1808', rim: 'rgba(255,238,200,0.75)', halo: 'rgba(255,240,206,0.55)', step: 0.15, size: 0.145 },
  // The same prints in pale gold.
  2: { boots: true, ink: '#FBE7B4', rim: 'rgba(44,26,6,0.8)', halo: 'rgba(20,10,0,0.75)', step: 0.15, size: 0.145 },
  // A thin line of pale gold strokes.
  3: { boots: false, ink: '#FBE7B4', rim: 'rgba(44,26,6,0.8)', halo: 'rgba(20,10,0,0.8)', step: 0.145, size: 0.1 },
  // A thin line of sepia ink, as on an old map.
  4: { boots: false, ink: '#2E1908', rim: 'rgba(255,238,200,0.8)', halo: 'rgba(255,240,206,0.6)', step: 0.145, size: 0.1 },
};

/** One walked stretch; `width` is the width of a map hex. The older the step, the fainter. */
export const TrailMarks = memo(function TrailMarks({ d, start, width, look, faint }: { d: string; start: { x: number; y: number }; width: number; look: TrailLook; faint: boolean }) {
  const { boots, ink, rim, halo, step, size } = LOOKS[look];
  const marks = marksAlong(d, step * width);
  const long = size * width;
  const lip = Math.max(0.6, width * 0.006);
  return (
    <g data-trail-marks={look} opacity={faint ? 0.5 : 1} style={{ filter: `drop-shadow(0 0 ${width * 0.014}px ${halo})` }}>
      {!boots && (
        <path d={STUD} transform={`translate(${start.x} ${start.y}) scale(${width * 0.07})`} fill={ink} stroke={rim} strokeWidth="0.16" />
      )}
      {marks.map((m, i) => {
        const side = boots ? (i % 2 ? 1 : -1) : 0;
        const turn = (m.angle * Math.PI) / 180;
        const x = m.x - Math.sin(turn) * side * width * 0.036, y = m.y + Math.cos(turn) * side * width * 0.036;
        const place = `rotate(${m.angle + side * 6}) scale(${long} ${side > 0 ? -long : long})`;
        return (
          <g key={i} opacity={0.7 + (0.3 * (i + 1)) / marks.length}>
            <path d={boots ? BOOT : STROKE} transform={`translate(${x} ${y}) ${place}`} fill={rim} stroke={rim} strokeWidth={(lip * 2) / long} strokeLinejoin="round" />
            <path d={boots ? BOOT : STROKE} transform={`translate(${x} ${y}) ${place}`} fill={ink} />
          </g>
        );
      })}
    </g>
  );
});
