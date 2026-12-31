// The player's rank: how many points their won games have brought, in seven steps from bronze to legend. The higher the step, the richer the emblem
// (laurels from gold up, wings from emerald up, a crown on the last). Drawn in SVG so it is sharp at every size.

import { useId } from 'react';

export interface Rank { id: string; name: string; from: number; /** Light, middle and dark of the metal, then the stone's light and dark. */ tones: [string, string, string, string, string] }

/** A win brings 1 to 40 points (about 12 on a middle-sized map), so silver comes after about ten wins; every step is longer than the one before. */
export const RANKS: Rank[] = [
  { id: 'bronze', name: 'Brąz', from: 0, tones: ['#F0B88A', '#A8623A', '#4E2411', '#FFB36B', '#7A2E10'] },
  { id: 'silver', name: 'Srebro', from: 150, tones: ['#FFFFFF', '#A9B7C6', '#465362', '#CFE6FF', '#3E5F86'] },
  { id: 'gold', name: 'Złoto', from: 450, tones: ['#FFF2B0', '#D9A02E', '#6E4306', '#FFE07A', '#A3340F'] },
  { id: 'platinum', name: 'Platyna', from: 1000, tones: ['#F2FFFC', '#8FC4C6', '#2B5560', '#B8FFF4', '#116A78'] },
  { id: 'emerald', name: 'Szmaragd', from: 2000, tones: ['#FFF0B4', '#C99A34', '#5C3B08', '#8CFFB8', '#067A3E'] },
  { id: 'diamond', name: 'Diament', from: 3800, tones: ['#FFFFFF', '#B5C9F2', '#3D4C94', '#FFFFFF', '#5B8DFF'] },
  { id: 'legend', name: 'Legenda', from: 7000, tones: ['#FFF7CF', '#E8B646', '#7A4A08', '#E9FBFF', '#1E8BFF'] },
];

export function rankOf(points: number): { rank: Rank; step: number; next: Rank | null; /** Share of the way to the next step. */ way: number } {
  const step = Math.max(0, RANKS.filter((r) => points >= r.from).length - 1);
  const next = RANKS[step + 1] ?? null;
  return { rank: RANKS[step], step, next, way: next ? (points - RANKS[step].from) / (next.from - RANKS[step].from) : 1 };
}

const LEAVES = [0, 1, 2, 3, 4, 5];
const FEATHERS = [0, 1, 2, 3, 4];

export function RankEmblem({ step, size = 84 }: { step: number; size?: number }) {
  const id = useId().replace(/:/g, '');
  const { tones: [light, mid, dark, gemLight, gemDark] } = RANKS[step];
  const metal = `url(#${id}m)`;
  const both = (draw: (key: string) => JSX.Element) => [<g key="l">{draw('l')}</g>, <g key="r" transform="translate(120 0) scale(-1 1)">{draw('r')}</g>];
  return (
    <svg className={`rank-emblem ${RANKS[step].id}`} data-rank={RANKS[step].id} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stopColor={light} /><stop offset="0.45" stopColor={mid} /><stop offset="0.62" stopColor={light} stopOpacity="0.95" /><stop offset="1" stopColor={dark} /></linearGradient>
        <radialGradient id={`${id}g`} cx="0.38" cy="0.28" r="0.85"><stop offset="0" stopColor={gemLight} /><stop offset="1" stopColor={gemDark} /></radialGradient>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor={gemLight} stopOpacity="0.55" /><stop offset="1" stopColor={gemLight} stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#26365E" /><stop offset="1" stopColor="#0B1226" /></linearGradient>
      </defs>
      {step >= 3 && <circle cx="60" cy="60" r="60" fill={`url(#${id}h)`} />}
      {/* wings */}
      {step >= 4 && both(() => <>{FEATHERS.map((n) => <path key={n} d={`M42 ${66 - n * 5} Q ${20 - n * 3} ${62 - n * 9} ${4 + n * 2} ${64 - n * 13} Q ${16 - n} ${72 - n * 7} 42 ${76 - n * 5} Z`} fill={metal} stroke={dark} strokeWidth="1.2" />)}</>)}
      {/* laurels */}
      {step >= 2 && both(() => <>{LEAVES.map((n) => { const a = (112 + n * 22) * (Math.PI / 180); const x = 60 + Math.cos(a) * 47, y = 62 + Math.sin(a) * 47; return <ellipse key={n} cx={x} cy={y} rx="9" ry="3.8" transform={`rotate(${112 + n * 22 + 62} ${x} ${y})`} fill={metal} stroke={dark} strokeWidth="1" />; })}</>)}
      {/* shield */}
      <path d="M60 16 L92 27 Q95 72 60 104 Q25 72 28 27 Z" fill={metal} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M60 24 L85 32.500 Q86 67 60 94 Q34 67 35 32.500 Z" fill={`url(#${id}f)`} stroke={dark} strokeWidth="1.5" />
      {/* stone */}
      <path d="M60 34 L76 50 L60 82 L44 50 Z" fill={`url(#${id}g)`} stroke={metal} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M44 50 L76 50 M60 34 L53 50 L60 82 L67 50 Z" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" strokeLinejoin="round" />
      <path d="M53 45 L58 38" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2.2" strokeLinecap="round" />
      {/* one stud for each step on the way */}
      {step === 1 && both(() => <circle cx="36" cy="26" r="4" fill={metal} stroke={dark} strokeWidth="1.2" />)}
      {step >= 5 && both(() => <path d="M22 98 L27 105 L22 112 L17 105 Z" fill={`url(#${id}g)`} stroke={mid} strokeWidth="1.2" />)}
      {step === 6 && <path d="M38 20 L35 3 L48 11 L60 -1 L72 11 L85 3 L82 20 Z" transform="translate(0 2)" fill={metal} stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />}
      {step === 6 && [[48, 17], [60, 14], [72, 17]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" fill={gemLight} stroke={gemDark} strokeWidth="1" />)}
    </svg>
  );
}

/** The ring with the share of won games. */
export function WinRing({ rate, size = 112 }: { rate: number | null; size?: number }) {
  const id = useId().replace(/:/g, '');
  const R = 42, len = 2 * Math.PI * R, share = (rate ?? 0) / 100;
  return (
    <div className="win-ring" data-win-rate={rate ?? undefined} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="106" y2="106"><stop offset="0" stopColor="#FFF0A8" /><stop offset="0.5" stopColor="#E3A934" /><stop offset="1" stopColor="#9A5F12" /></linearGradient>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C08A2C" /><stop offset="1" stopColor="#7A4A10" /></linearGradient>
          <radialGradient id={`${id}b`} cx="0.5" cy="0.35"><stop offset="0" stopColor="#25386A" /><stop offset="1" stopColor="#0A1022" /></radialGradient>
        </defs>
        <circle cx="55" cy="55" r="52" fill="#1E1204" />
        <circle cx="55" cy="55" r="50.500" fill="none" stroke={`url(#${id}a)`} strokeWidth="2" />
        <circle cx="55" cy="55" r={R} fill="none" stroke="#3A1712" strokeWidth="11" />
        {rate !== null && <circle cx="55" cy="55" r={R} fill="none" stroke={`url(#${id}w)`} strokeWidth="11" strokeDasharray={`${share * len} ${len}`} transform="rotate(-90 55 55)" />}
        {Array.from({ length: 20 }, (_, n) => <line key={n} x1="55" y1="7.500" x2="55" y2="18.500" stroke="#1E1204" strokeWidth="1.2" strokeOpacity="0.55" transform={`rotate(${n * 18} 55 55)`} />)}
        <circle cx="55" cy="55" r="35" fill={`url(#${id}b)`} stroke={`url(#${id}a)`} strokeWidth="2" />
        {/* The won part begins and ends with a line of the frame's own gold and width. */}
        {rate !== null && rate > 0 && rate < 100 && [0, share].map((v) => { const c = Math.sin(v * 2 * Math.PI), d = -Math.cos(v * 2 * Math.PI); return <line key={v} x1={55 + c * 35} y1={55 + d * 35} x2={55 + c * 50} y2={55 + d * 50} stroke={`url(#${id}a)`} strokeWidth="2" />; })}
      </svg>
      <span className="win-ring-text"><b>{rate === null ? '—' : `${rate}%`}</b><small>wygranych</small></span>
    </div>
  );
}
