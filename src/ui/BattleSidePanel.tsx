// A side of the battle next to the arena: its units with Życie, Atak, Szybkość and effects, and its reserve.

import { UNITS, type TeamId, type Side } from '../engine/data';
import { unitAttackBase, unitSpeed } from '../engine/battle';
import type { BattleUnit, GameState } from '../engine/types';
import { raceOf, sideName } from '../engine/teams';
import { asset, Frame, lifeColour, Portrait, sideRing } from './common';
import { StatIcon } from './markers';
import { details } from './details';
import { StatusSigns, UnitDetails } from './battleStatus';
import { spriteIdOf } from './sprites';

interface Props {
  s: Side;
  state: GameState;
  active: BattleUnit | null;
  onUnit: (u: BattleUnit) => void;
}

export function SidePanel({ s, state, active, onUnit }: Props) {
  const b = state.battle!;
  const units = Object.values(b.units).filter((u) => u.side === s && !u.swappedOut);
  const many = units.length > 3;
  const reserve = s === 'neutral' ? [] : reserveOf(state, s);
  return (
    <Frame className="side side-battle" innerClass={`slate scroll ${many ? 'unit-rows-many' : ''}`} innerStyle={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* The faction's crest instead of a ribbon with its name (the name did not fit): the name is in the hint. */}
      <img data-side-crest={s} src={asset(`cards/crests/${s === 'neutral' ? 'neutral' : raceOf(state, s)}.png`)} alt={sideName(state, s)} title={sideName(state, s)} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
        style={{ display: 'block', alignSelf: 'center', width: many ? 'min(64px, calc(9 * var(--vh)))' : 'min(84px, calc(12 * var(--vh)))', height: many ? 'min(64px, calc(9 * var(--vh)))' : 'min(84px, calc(12 * var(--vh)))', objectFit: 'contain', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.55))' }} />
      {units.map((u) => (
        <button key={u.id} className={`btn unit-row ${active?.id === u.id ? 'on' : ''} ${u.alive ? '' : 'dead'}`} onClick={() => onUnit(u)} {...details(() => <UnitDetails u={u} />, { pin: true })}>
          <Portrait unitId={spriteIdOf(u)} size={many ? 52 : 74} ring={sideRing(state, s)} dim={!u.alive} />
          <div style={{ minWidth: 0 }}>
            <div className="unit-row-name">{UNITS[u.defId].name}</div>
            <div className="unit-row-life" title="Życie">
              <i style={{ width: `${Math.max(0, Math.min(1, u.hp / u.maxHp)) * 100}%`, background: lifeColour(u.hp, u.maxHp) }} />
              <b>{u.hp}/{u.maxHp}</b>
            </div>
            <div className="unit-row-stats">
              <span><StatIcon stat="A" light /> {unitAttackBase(u)}</span>
              <span><StatIcon stat="S" light /> {unitSpeed(u)}</span>
              {many && <StatusSigns u={u} size={22} />}
            </div>
          </div>
          {!many && <StatusSigns u={u} />}
        </button>
      ))}
      <div style={{ flex: 1 }} />
      {s !== 'neutral' && reserve.length > 0 && (
        <div className="reserve" data-reserve>
          <span className="lbl">Rezerwa</span>
          {reserve.map((id) => <Portrait key={id} unitId={id} size={40} ring={sideRing(state, s)} title={UNITS[id].name} />)}
        </div>
      )}
    </Frame>
  );
}

/** Supports of a faction still alive but not on the arena. */
export const reserveOf = (state: GameState, s: TeamId) => state.factions[s].supportsAlive.filter((id) => !state.battle!.units[id]);
