// The wizard's list of the player's own maps (the map editor): a name, the size and the picture of the picked one.

import { sizeOfMap, type PlayerMap } from '../engine/playerMaps';
import type { StoredMap } from './playerMapStore';
import { ScoutMap } from './ScoutMap';
import { SIZE_CODES } from './setupShared';

const same = (a: PlayerMap | null, b: PlayerMap) => a !== null && JSON.stringify([a.name, a.rows, a.things, a.cells, a.start, a.story]) === JSON.stringify([b.name, b.rows, b.things, b.cells, b.start, b.story]);

export function PlayerMapPicker({ maps, selected, why, onSelect }: { maps: StoredMap[]; selected: PlayerMap | null; /** Why the picked map cannot be played with these settings. */ why: string | null; onSelect: (map: PlayerMap) => void }) {
  return (
    <div className="scenario-picker" data-my-map-picker>
      <div className="scenario-list">
        <table className="scenario-table">
          <thead><tr><th>Mapa</th><th>Nazwa</th></tr></thead>
          <tbody>
            {maps.map(({ key, map }) => (
              <tr key={key} className={same(selected, map) ? 'on' : ''} aria-selected={same(selected, map)} data-my-map={key} onClick={() => onSelect(map)}>
                <td><b className="size-code">{SIZE_CODES[sizeOfMap(map)]}</b></td>
                <td>{map.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="scenario-card well">
        {selected && (
          <>
            <div className="scenario-title">{selected.name}</div>
            <ScoutMap map={selected} objective={selected.play.objective} known="all" />
            {selected.summary && <p>{selected.summary}</p>}
            {why && <p role="alert" className="map-problem error">{why}</p>}
          </>
        )}
      </div>
    </div>
  );
}
