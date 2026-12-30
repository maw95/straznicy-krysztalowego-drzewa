// The window of one hex in the map editor: who exactly guards it, what lies in the chest, what already stands in the settlement; for a base also what
// its side starts with. Whatever is left alone is drawn as in every other game. The rules of these settings are in engine/playerMaps.ts.

import { useState, type ReactNode } from 'react';
import { type CellProps, type MapThing, type SideStart } from '../engine/customMaps';
import { FACTION_NAMES, itemDef, ITEMS, UNITS, type FactionId, type ItemKind, type TeamId } from '../engine/data';
import { RESOURCE_NAMES } from '../engine/economy';
import { BUILDING_NAMES } from '../engine/kingdom';
import { buildingLevels, MAP_BUILDINGS, MAP_GUARDS, MAP_LIMITS, PLACE_PROPS, placeAt, SIDE_LABELS, type PlayerMap } from '../engine/playerMaps';
import { ARTIFACTS, RARITY_NAMES } from '../engine/sites';
import { asset, FACTION_RING, Frame, Portrait, SIDE_RING } from './common';
import { ArtifactMedal } from './growthUi';
import { propsOf, sideAt, type Cell } from './mapEdit';
import { THINGS } from './mapTools';
import { RESOURCE_ICON } from './resources';
import { chip } from './setupShared';
import { itemArt } from './statScale';

const KINDS = Object.keys(ITEMS) as ItemKind[];
const AMOUNTS = [
  { key: 'gold', name: 'złoto', icon: 'ikony/mapa/zloto.webp', max: MAP_LIMITS.startGold, from: 'kingdom' },
  ...(['wood', 'ore', 'dust'] as const).map((key) => ({ key, name: RESOURCE_NAMES[key], icon: RESOURCE_ICON[key], max: MAP_LIMITS.startRes, from: 'economy' })),
] as const;
const ORDER = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];

const Part = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <section className="cell-part">
    <div className="lbl">{title}</div>
    {note && <div className="map-note">{note}</div>}
    {children}
  </section>
);

function Guards({ chosen, onChange }: { chosen: string[]; onChange: (guards: string[]) => void }) {
  const [group, setGroup] = useState<FactionId | 'neutral'>('neutral');
  const units = MAP_GUARDS.find((g) => (g.faction ?? 'neutral') === group)!.units;
  const ringOf = (id: string) => (UNITS[id].side in FACTION_RING ? FACTION_RING[UNITS[id].side as FactionId] : SIDE_RING.neutral);
  const face = (id: string, key: string, label: string, onClick: () => void, off = false) => (
    <button key={key} className="cell-pick" aria-label={label} disabled={off} onClick={onClick}><Portrait unitId={id} size={50} ring={ringOf(id)} /><span>{UNITS[id].name}</span></button>
  );
  return (
    <Part title="Strażnicy" note={chosen.length ? `Dokładnie ta grupa, najwyżej ${MAP_LIMITS.guards} jednostek. Pierwsza dowodzi i widać ją na mapie. Dotknij, żeby zabrać.` : 'Losowi przy każdej partii. Dotknij jednostek niżej, żeby ułożyć własną grupę.'}>
      {chosen.length > 0 && (
        <div className="cell-row" data-guards>
          {chosen.map((id, i) => face(id, `${id}${i}`, `Zabierz: ${UNITS[id].name}`, () => onChange(chosen.filter((_, j) => j !== i))))}
          <button className="btn plate parch btn-small" onClick={() => onChange([])} data-guards-random>Losowi</button>
        </div>
      )}
      <select value={group} onChange={(e) => setGroup(e.target.value as FactionId | 'neutral')} aria-label="Skąd są strażnicy" data-guards-group>
        {MAP_GUARDS.map((g) => <option key={g.faction ?? 'neutral'} value={g.faction ?? 'neutral'}>{g.faction ? FACTION_NAMES[g.faction] : FACTION_NAMES.neutral}</option>)}
      </select>
      <div className="cell-row" data-guards-pool>{units.map((id) => face(id, id, `Dodaj: ${UNITS[id].name}`, () => onChange([...chosen, id]), chosen.length >= MAP_LIMITS.guards))}</div>
    </Part>
  );
}

function Artifact({ chosen, sets, onChange }: { chosen?: string; sets: boolean; onChange: (id?: string) => void }) {
  return (
    <Part title="Artefakt w skrzyni">
      <button className={`${chip(!chosen)} cell-chip`} aria-pressed={!chosen} onClick={() => onChange()} data-artifact-random>Losowy</button>
      {([1, 2, 3] as const).map((rarity) => (
        <div key={rarity}>
          <div className="map-note">{RARITY_NAMES[rarity]}</div>
          <div className="cell-row">
            {ARTIFACTS.filter((a) => a.rarity === rarity && (sets || !a.set)).map((a) => (
              <button key={a.id} className={`cell-pick${chosen === a.id ? ' on' : ''}`} aria-pressed={chosen === a.id} title={`${a.name}. ${a.text}`} onClick={() => onChange(a.id)} data-artifact={a.id}><ArtifactMedal art={a} size={44} /><span className="fancy-name">{a.name}</span></button>
            ))}
          </div>
        </div>
      ))}
    </Part>
  );
}

const Treasure = ({ kind, on, label, onClick, off }: { kind: ItemKind | 'random'; on?: boolean; label?: string; onClick: () => void; off?: boolean }) => {
  const def = kind === 'random' ? null : itemDef(kind, true);
  const name = def?.name ?? 'Losowy skarb';
  return (
    <button className={`cell-pick${on ? ' on' : ''}`} aria-pressed={on} aria-label={label ? `${label}: ${name}` : undefined} title={def ? `${name}. ${def.text}` : 'Losowany z pudełka przy każdej partii.'} disabled={off} onClick={onClick} data-item={kind}>
      {def ? <img src={itemArt(def.kind, true)} alt="" width={44} height={44} className="cell-item" /> : <img src={asset('ui/losowy.webp')} alt="" width={44} height={44} style={{ objectFit: 'contain' }} />}
      <span className="fancy-name">{name}</span>
    </button>
  );
};

function Buildings({ levels, tier, onChange }: { levels: NonNullable<CellProps['buildings']>; tier: PlayerMap['play']['tier']; onChange: (levels: NonNullable<CellProps['buildings']>) => void }) {
  const known = MAP_BUILDINGS.filter((b) => buildingLevels(b, tier) > 0);
  return (
    <Part title="Gotowe budynki" note={known.length ? 'Budynek dostaje od razu te, których potrzebuje. Resztę stawia się jak zwykle.' : 'Budynki są w grze od poziomu Osada.'}>
      {known.map((b) => {
        const top = buildingLevels(b, tier);
        const now = Math.min(levels[b] ?? 0, top);
        const least = tier === 'empire' && b === 'barracks' ? 1 : 0;
        return (
          <div key={b} className="cell-building" role="group" aria-label={BUILDING_NAMES[b][0]} data-building={b}>
            <span>{now ? BUILDING_NAMES[b][now - 1] : BUILDING_NAMES[b][0]}</span>
            {Array.from({ length: top + 1 - least }, (_, i) => i + least).map((n) => {
              const on = Math.max(now, least) === n;
              return <button key={n} className={`${chip(on)} cell-chip`} aria-pressed={on} aria-label={n ? `Poziom ${n}` : 'Nie stoi'} onClick={() => { const { [b]: _old, ...rest } = levels; onChange(n > least ? { ...rest, [b]: n } : rest); }}>{n ? 'I'.repeat(n) : '—'}</button>;
            })}
          </div>
        );
      })}
    </Part>
  );
}

function Start({ start, tier, onChange }: { start: SideStart; tier: PlayerMap['play']['tier']; onChange: (start: SideStart) => void }) {
  const amounts = AMOUNTS.filter((a) => ORDER.indexOf(tier) >= ORDER.indexOf(a.from));
  const setAmount = (key: (typeof AMOUNTS)[number]['key'], text: string, max: number) => {
    const { [key]: _old, ...rest } = start;
    const n = Math.min(max, Math.max(0, Math.round(Number(text))));
    onChange(text.trim() === '' || Number.isNaN(n) ? rest : { ...rest, [key]: n });
  };
  const { items, ...money } = start;
  const full = (items?.length ?? 0) >= MAP_LIMITS.startItems;
  return (
    <>
      <Part title="Złoto i surowce na start" note={amounts.length ? 'Puste pole: tyle, ile daje poziom gry.' : 'Złoto jest w grze od poziomu Osada.'}>
        {amounts.length > 0 && (
          <div className="cell-amounts">
            {amounts.map((a) => (
              <label key={a.key} title={a.name}>
                <img src={asset(a.icon)} alt="" width={30} height={30} />
                <input type="number" inputMode="numeric" min={0} max={a.max} value={start[a.key] ?? ''} placeholder="?" aria-label={a.name} data-start={a.key} onChange={(e) => setAmount(a.key, e.target.value, a.max)} />
              </label>
            ))}
          </div>
        )}
      </Part>
      <Part title="Skarby na start" note={items ? `Dokładnie te, najwyżej ${MAP_LIMITS.startItems}. Dotknij, żeby zabrać.` : 'Tyle, ile daje poziom gry.'}>
        <div className="cell-row">
          <button className={`${chip(!items)} cell-chip`} aria-pressed={!items} onClick={() => onChange(money)} data-items-default>Jak zwykle</button>
          <button className={`${chip(Boolean(items))} cell-chip`} aria-pressed={Boolean(items)} onClick={() => items ?? onChange({ ...money, items: [] })} data-items-own>Własne</button>
        </div>
        {items && (
          <>
            <div className="cell-row" data-items>{items.length ? items.map((k, i) => <Treasure key={`${k}${i}`} kind={k} label="Zabierz" onClick={() => onChange({ ...money, items: items.filter((_, j) => j !== i) })} />) : <span className="map-note">Strona zaczyna bez skarbów.</span>}</div>
            <div className="lbl">Dodaj skarb</div>
            <div className="cell-row" data-items-pool>{(['random', ...KINDS] as const).map((k) => <Treasure key={k} kind={k} label="Dodaj" off={full} onClick={() => onChange({ ...money, items: [...items, k] })} />)}</div>
          </>
        )}
      </Part>
    </>
  );
}

const TITLE = (map: PlayerMap, cell: Cell, place: MapThing | 'base') => (place === 'base' ? SIDE_LABELS[sideAt(map, cell)!] : THINGS[place].name);

export function MapCellDialog({ map, cell, mirrored, onProps, onStart, onEverySide, onClose }: {
  map: PlayerMap;
  cell: Cell;
  /** The mirror is on and this hex has a partner that gets the same. */
  mirrored: boolean;
  onProps: (props: Omit<CellProps, 'at'>) => void;
  onStart: (side: TeamId, start: SideStart) => void;
  /** Gives every base what this one has. */
  onEverySide: (side: TeamId) => void;
  onClose: () => void;
}) {
  const place = placeAt(map, cell);
  if (!place || !PLACE_PROPS[place]) return null;
  const props = propsOf(map, cell);
  const { tier } = map.play;
  const side = place === 'base' ? sideAt(map, cell)! : null;
  const has = (p: Exclude<keyof CellProps, 'at'>) => PLACE_PROPS[place]!.includes(p);
  const set = <K extends Exclude<keyof CellProps, 'at'>>(key: K, value: CellProps[K]) => onProps({ ...props, [key]: value });
  return (
    <Frame style={{ width: 'min(680px, calc(95 * var(--vw)))' }} innerClass="slate scroll" innerStyle={{ padding: '18px 20px', maxHeight: 'calc(82 * var(--dvh))' }}>
      <div className="map-form cell-form" data-cell-dialog={cell.join()}>
        <b className="scenario-title">{TITLE(map, cell, place)}</b>
        {mirrored && <div className="map-note" data-cell-mirrored>Symetria jest włączona: to samo dostaje pole po drugiej stronie.</div>}
        {has('guards') && <Guards chosen={props.guards ?? []} onChange={(g) => set('guards', g)} />}
        {has('artifact') && <Artifact chosen={props.artifact} sets={ORDER.indexOf(tier) >= ORDER.indexOf('kingdom')} onChange={(a) => set('artifact', a)} />}
        {has('item') && (
          <Part title="Jaki skarb">
            <div className="cell-row">
              <Treasure kind="random" on={!props.item} onClick={() => set('item', undefined)} />
              {KINDS.map((k) => <Treasure key={k} kind={k} on={props.item === k} onClick={() => set('item', k)} />)}
            </div>
          </Part>
        )}
        {side && <Start start={map.start?.[side] ?? {}} tier={tier} onChange={(s) => onStart(side, s)} />}
        {has('buildings') && <Buildings levels={props.buildings ?? {}} tier={tier} onChange={(b) => set('buildings', b)} />}
        {side && <button className="btn plate parch btn-bar" onClick={() => onEverySide(side)} data-every-side>To samo dla każdej bazy</button>}
        <button className="btn prim btn-bar" data-enter onClick={onClose} data-cell-done>Gotowe</button>
      </div>
    </Frame>
  );
}
