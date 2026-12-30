// The Chronicle in the menu: the map of the world with its places, the peoples, the heroes and the creatures. Entries open while playing (chronicle.ts); a closed
// one shows only a question mark and how to find it. On a narrow screen the chosen entry takes the place of the list.

import { useEffect, useRef, useState } from 'react';
import { PEOPLES, PLACES } from '../content/chronicle';
import { DWELLING_LORE } from '../content/dwellingLore';
import { HERO_LORE } from '../content/heroLore';
import { SUPPORT_LORE } from '../content/supportLore';
import { UNIT_QUOTES } from '../content/quotes';
import { FACTION_NAMES, UNITS, type FactionId } from '../engine/data';
import { ALL_ENTRIES, CREATURE_IDS, HERO_IDS, markRead, openEntries, PEOPLE_IDS, placeCampaign, readEntries, type EntryId } from './chronicle';
import { asset, FACTION_RING, Frame, Ribbon } from './common';

const TABS = [
  { id: 'map', name: 'Mapa świata' },
  { id: 'peoples', name: 'Ludy' },
  { id: 'heroes', name: 'Postacie' },
  { id: 'creatures', name: 'Istoty' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const ENTRIES: Record<Tab, EntryId[]> = {
  map: ALL_ENTRIES.filter((id) => id.startsWith('place:')),
  peoples: PEOPLE_IDS.map((f) => `people:${f}`),
  heroes: HERO_IDS.map((id) => `unit:${id}`),
  creatures: CREATURE_IDS.map((id) => `unit:${id}`),
};
const GROUPS: Array<FactionId | 'neutral'> = [...PEOPLE_IDS, 'neutral'];
const rest = (id: EntryId) => id.slice(id.indexOf(':') + 1);

export function ChronicleDialog() {
  const [open] = useState(openEntries);
  const [read, setRead] = useState(readEntries);
  const [tab, setTab] = useState<Tab>('map');
  const [picked, setPicked] = useState<EntryId | null>(null);
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (page.current) page.current.scrollTop = 0;
  }, [picked, tab]);

  // On a phone the map is wider than the screen: it opens on the Crown of the World, in the middle.
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollLeft = tab === 'map' ? (el.scrollWidth - el.clientWidth) / 2 : 0;
  }, [tab]);

  const pick = (id: EntryId) => {
    setPicked(id);
    if (!open.has(id) || read.has(id)) return;
    markRead(id);
    setRead(new Set([...read, id]));
  };
  const isNew = (id: EntryId) => open.has(id) && !read.has(id);
  const mark = (id: EntryId) => `${open.has(id) ? '' : 'closed'} ${isNew(id) ? 'new' : ''} ${picked === id ? 'on' : ''}`;
  const count = (t: Tab) => ENTRIES[t].filter((id) => open.has(id)).length;

  const faces = (ids: EntryId[]) =>
    GROUPS.map((side) => {
      const mine = ids.filter((id) => UNITS[rest(id)].side === side);
      return mine.length ? (
        <section key={side}>
          <h3>{FACTION_NAMES[side]}</h3>
          <div className="chron-faces">
            {mine.map((id) => (
              <button key={id} className={`chron-face ${mark(id)}`} data-chron-entry={id} aria-label={open.has(id) ? UNITS[rest(id)].name : 'Nieodkryty wpis'} title={open.has(id) ? UNITS[rest(id)].name : 'Nieodkryty wpis'} onClick={() => pick(id)}>
                {open.has(id) ? <img src={asset(`cards/portraits/${rest(id)}.jpg`)} alt="" loading="lazy" style={{ borderColor: side === 'neutral' ? '#8A6A2E' : FACTION_RING[side] }} /> : <span aria-hidden="true">?</span>}
              </button>
            ))}
          </div>
        </section>
      ) : null;
    });

  return (
    <Frame paper className="chron-frame" style={{ width: 'min(1180px, calc(96 * var(--vw)))', height: 'min(calc(92 * var(--vh)), calc(100 * var(--vh)) - 28px - 2 * var(--overlay-pad, 24px))' }} innerStyle={{ padding: '18px 16px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Ribbon style={{ width: 'min(420px, 100%)', alignSelf: 'center' }}>Kronika</Ribbon>
      <div className="chron-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} data-chron-tab={t.id} className={`btn plate parch ${tab === t.id ? 'on' : ''}`} onClick={() => { setTab(t.id); setPicked(null); }}>
            <span>{t.name}</span> <small>{`${count(t.id)}/${ENTRIES[t.id].length}`}</small>
            {ENTRIES[t.id].some(isNew) && <i className="chron-dot" title="Nowe wpisy" />}
          </button>
        ))}
      </div>
      <div className={`chron-body ${picked ? 'picked' : ''}`} data-chronicle={tab}>
        <div className="chron-list parch" ref={list}>
          {tab === 'map' && (
            <div className="chron-map">
              <img src={asset('ui/kronika/mapa.webp')} alt="Mapa świata" width={1536} height={1152} />
              {PLACES.map((p) => {
                const id = `place:${p.id}`;
                return (
                  <button key={p.id} className={`chron-pin ${mark(id)}`} data-chron-entry={id} style={{ left: `${p.at[0]}%`, top: `${p.at[1]}%` }} aria-label={open.has(id) ? p.name : 'Nieodkryte miejsce'} title={open.has(id) ? p.name : 'Nieodkryte miejsce'} onClick={() => pick(id)}>
                    {open.has(id) ? '' : '?'}
                  </button>
                );
              })}
            </div>
          )}
          {tab === 'peoples' && (
            <div className="chron-peoples">
              {PEOPLE_IDS.map((f) => {
                const id = `people:${f}`;
                return (
                  <button key={f} className={`chron-people ${mark(id)}`} data-chron-entry={id} onClick={() => pick(id)}>
                    <img src={asset(`cards/crests/${f}.png`)} alt="" />
                    <b>{open.has(id) ? FACTION_NAMES[f] : 'Nieznany lud'}</b>
                  </button>
                );
              })}
            </div>
          )}
          {tab === 'heroes' && faces(ENTRIES.heroes)}
          {tab === 'creatures' && faces(ENTRIES.creatures)}
        </div>
        <div className="chron-page parch" ref={page} data-chron-page={picked ?? ''}>
          {picked ? <Entry id={picked} open={open} /> : <p className="chron-hint">Kronika zapełnia się, gdy grasz: spotkane ludy i postacie trafiają tu same, a miejsca odkrywają wygrane scenariusze kampanii. Wybierz wpis.</p>}
        </div>
      </div>
      <div className="novel-bar">
        {picked && <button className="btn plate parch novel-btn chron-back" data-chron-back onClick={() => setPicked(null)}>← Wróć</button>}
      </div>
    </Frame>
  );
}

const Quote = ({ children }: { children?: string }) => (children ? <blockquote className="lore-quote">{children}</blockquote> : null);

function Entry({ id, open }: { id: EntryId; open: Set<EntryId> }) {
  const key = rest(id);
  if (!open.has(id)) {
    const campaign = id.startsWith('place:') ? placeCampaign(key) : undefined;
    return (
      <>
        <h2>?</h2>
        {id.startsWith('place:') ? (
          <>
            <p>Tego miejsca jeszcze nie ma w Kronice.</p>
            {campaign && <p>Prowadzi do niego kampania: <b>{campaign}</b></p>}
          </>
        ) : id.startsWith('people:') ? (
          <p>Zagraj tym ludem albo spotkaj jego bohatera w bitwie.</p>
        ) : (
          <p>Spotkaj tę postać w bitwie, po swojej stronie albo naprzeciwko.</p>
        )}
      </>
    );
  }
  if (id.startsWith('place:')) {
    const p = PLACES.find((x) => x.id === key)!;
    return (
      <>
        <h2>{p.name}</h2>
        {p.seat && <img className="chron-crest" src={asset(`cards/crests/${p.seat}.png`)} alt={FACTION_NAMES[p.seat]} />}
        <p>{p.text}</p>
      </>
    );
  }
  if (id.startsWith('people:')) {
    const f = key as FactionId;
    return (
      <>
        <h2>{FACTION_NAMES[f]}</h2>
        <img className="chron-crest" src={asset(`cards/crests/${f}.png`)} alt="" />
        <p>{PEOPLES[f].text}</p>
        <h3>Sto lat temu</h3>
        {open.has('secrets') ? <p data-chron-secret>{PEOPLES[f].secret}</p> : <p className="chron-shut">O tym się tu nie mówi. Prawdę odsłoni kampania finałowa „Pieśń Kamieni”.</p>}
      </>
    );
  }
  const def = UNITS[key];
  const lore = HERO_LORE[key] ?? SUPPORT_LORE[key];
  const dwelling = DWELLING_LORE[key];
  return (
    <>
      <h2>{def.name}</h2>
      <img className="chron-portrait" src={asset(`cards/portraits/${key}.jpg`)} alt="" />
      <Quote>{UNIT_QUOTES[key]}</Quote>
      {lore && <p>{lore}</p>}
      {dwelling && <p>{dwelling}</p>}
    </>
  );
}
