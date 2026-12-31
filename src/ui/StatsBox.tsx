// "Twoje partie" on the first page of the menu: the share of won games, wins and losses of the three modes, the points with the player's rank.

import { asset } from './common';
import type { PlayerRecord, Tally } from './journal';
import { RankEmblem, rankOf, WinRing } from './rank';

const MODES: [name: string, key: 'skirmish' | 'arena' | 'tournament', icon: string][] = [
  ['Potyczka', 'skirmish', 'ui/menu/rywal.webp'],
  ['Arena', 'arena', 'ui/menu/arena.webp'],
  ['Turniej', 'tournament', 'ui/puchar_zloty.png'],
];

/** Wins against losses: green up to a thin gold line, red behind it (an empty groove before the first game). */
function WinBar({ won, lost }: Tally) {
  const all = won + lost;
  return (
    <span className={`win-bar${all ? '' : ' empty'}`}>
      {all > 0 && <span className="win-bar-won" style={{ width: `${(100 * won) / all}%` }} />}
      {won > 0 && lost > 0 && <span className="win-bar-line" style={{ left: `${(100 * won) / all}%` }} />}
    </span>
  );
}

export function StatsBox({ stats, onStats }: { stats: PlayerRecord; onStats: () => void }) {
  const { rank, step, next, way } = rankOf(stats.points);
  return (
    <div className={`stats-box rank-${rank.id}`} aria-label="Twoje partie" onClick={onStats}>
      <div className="stats-title"><span>Twoje partie</span><button className="stats-more" onClick={(e) => { e.stopPropagation(); onStats(); }}>Dokładne dane</button></div>
      <div className="stats-body">
        <WinRing rate={stats.winRate} />
        <div className="stats-modes">
          {MODES.map(([name, key, icon]) => (
            <div key={key} className="stats-mode" data-stats-mode={key}>
              <img src={asset(icon)} alt="" className={key === 'tournament' ? 'cup' : undefined} />
              <span>{name}</span>
              <WinBar won={stats[key].won} lost={stats[key].lost} />
              <b title={`Wygrane: ${stats[key].won}, przegrane: ${stats[key].lost}`}><span className="win">{stats[key].won}</span>:<span className="loss">{stats[key].lost}</span></b>
            </div>
          ))}
        </div>
        <div className="stats-rank" title={next ? `Następna ranga: ${next.name} od ${next.from} punktów` : 'Najwyższa ranga'}>
          <RankEmblem step={step} />
          <div className="stats-rank-text">
            <b className="points" data-points>{stats.points}</b>
            <span className="rank-name">{rank.name}</span>
            <span className="rank-way"><span style={{ width: `${Math.round(way * 100)}%` }} /></span>
            <small>{next ? `do następnej: ${next.from - stats.points}` : 'najwyższa ranga'}</small>
          </div>
        </div>
      </div>
    </div>
  );
}
