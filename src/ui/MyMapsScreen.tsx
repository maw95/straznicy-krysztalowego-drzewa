// "Moje mapy": the player's own maps on this device, with a new one, a map from somebody else (a file or a code), and what can be done with each.

import { useEffect, useMemo, useRef, useState } from 'react';
import { OBJECTIVES } from '../engine/objectives';
import { blankMap, mapProblems, sizeOfMap, type PlayerMap } from '../engine/playerMaps';
import { Frame, Modal, Ribbon } from './common';
import { downloadFile, fileName } from './download';
import { ConfirmDialog, type Confirmation } from './gameDialogs';
import { PLAN_NAMES } from './mapTools';
import { deleteAccountMap, savedToken } from '../online/api';
import { deleteMap, listMaps, mapCode, mapFile, MAX_MAPS, readMap, saveMap, syncMaps, type StoredMap } from './playerMapStore';
import { ScoutMap } from './ScoutMap';
import { SIZE_CODES } from './setupShared';

const FRESH: Array<[string, number, number]> = [['Mała', 9, 7], ['Średnia', 13, 9], ['Duża', 17, 11], ['Ogromna', 23, 13]];

function MapRow({ entry, onEdit, onPlay, onShare, onCopy, onDelete }: { entry: StoredMap; onEdit: () => void; onPlay: () => void; onShare: () => void; onCopy: () => void; onDelete: () => void }) {
  const { map } = entry;
  const bad = useMemo(() => mapProblems(map).some((p) => p.level === 'error'), [map]);
  return (
    <div className="well my-map" data-my-map={entry.key}>
      <button className="btn-bare my-map-picture" onClick={onEdit} aria-label={`Edytuj mapę ${map.name}`}><ScoutMap map={map} objective={map.play.objective} known="all" bare width={190} /></button>
      <div className="my-map-text">
        <b>{map.name}</b>
        {map.summary && <span>{map.summary}</span>}
        <small>{`${SIZE_CODES[sizeOfMap(map)]} · ${PLAN_NAMES[map.play.tier]} · ${OBJECTIVES[map.play.objective].name}`}</small>
        {bad && <small className="map-problem error">Mapa ma błędy: otwórz ją w kreatorze.</small>}
        <div className="my-map-buttons">
          <button className="btn prim btn-small" disabled={bad} onClick={onPlay} data-map-play>Zagraj</button>
          <button className="btn plate parch btn-small" onClick={onEdit} data-map-edit>Edytuj</button>
          <button className="btn plate parch btn-small" onClick={onShare} data-map-share>Udostępnij</button>
          <button className="btn plate parch btn-small" onClick={onCopy} data-map-copy>Kopia</button>
          <button className="btn plate parch btn-small" onClick={onDelete} data-map-delete>Usuń</button>
        </div>
      </div>
    </div>
  );
}

function ShareDialog({ map, onClose }: { map: PlayerMap | null; onClose: () => void }) {
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setCode('');
    setCopied(false);
    let on = true;
    if (map) void mapCode(map).then((c) => on && setCode(c));
    return () => { on = false; };
  }, [map]);
  return (
    <Modal open={map !== null} onClose={onClose}>
      {map && (
        <Frame paper style={{ width: 'min(560px, calc(94 * var(--vw)))' }} innerStyle={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <b className="scenario-title">{map.name}</b>
          <div>Wyślij komuś ten kod albo plik. W „Moje mapy” wklei go przyciskiem „Wczytaj mapę”.</div>
          <textarea readOnly rows={5} value={code} className="map-code" aria-label="Kod mapy" data-map-code onFocus={(e) => e.target.select()} />
          <div className="my-map-buttons" style={{ justifyContent: 'center' }}>
            <button className="btn prim btn-wide" disabled={!code} onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined)} data-copy-code>{copied ? 'Skopiowano' : 'Kopiuj kod'}</button>
            <button className="btn plate parch btn-wide" onClick={() => downloadFile(`${fileName(map.name)}.json`, mapFile(map))} data-map-file>Pobierz plik</button>
          </div>
        </Frame>
      )}
    </Modal>
  );
}

function ImportDialog({ open, onClose, onMap }: { open: boolean; onClose: () => void; onMap: (map: PlayerMap) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setText(''); setError(null); } }, [open]);
  const take = async (source: string) => {
    const map = await readMap(source);
    if (typeof map === 'string') setError(map);
    else onMap(map);
  };
  return (
    <Modal open={open} onClose={onClose} cross={false}>
      <Frame paper style={{ width: 'min(560px, calc(94 * var(--vw)))' }} innerStyle={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>Wklej kod mapy albo wybierz plik.</div>
        <textarea rows={5} value={text} className="map-code" aria-label="Kod mapy" data-import-code onChange={(e) => setText(e.target.value)} />
        {error && <p role="alert" className="map-problem error">{error}</p>}
        <div className="my-map-buttons" style={{ justifyContent: 'center' }}>
          <button className="btn prim btn-wide" disabled={!text.trim()} onClick={() => void take(text)} data-import-go>Wczytaj kod</button>
          <button className="btn plate parch btn-wide" onClick={() => file.current?.click()}>Wybierz plik</button>
          <button className="btn plate parch btn-wide" onClick={onClose}>Anuluj</button>
        </div>
        <input
          ref={file}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            if (f.size > 256 * 1024) return setError('Ten plik jest za duży na mapę.');
            await take(await f.text());
          }}
        />
      </Frame>
    </Modal>
  );
}

export function MyMapsScreen({ onBack, onEdit, onPlay }: { onBack: () => void; onEdit: (entry: StoredMap) => void; onPlay: (map: PlayerMap) => void }) {
  const [maps, setMaps] = useState(listMaps);
  const [share, setShare] = useState<PlayerMap | null>(null);
  const [importing, setImporting] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [account] = useState(() => savedToken() !== null);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState<string | null>(null);
  const sync = async () => {
    setSyncing(true);
    setSynced(null);
    setError(null);
    try {
      const { sent, taken, noRoom } = await syncMaps();
      setSynced(`Wysłane na konto: ${sent}. Pobrane z konta: ${taken}.`);
      if (noRoom) setError(`Nie wszystkie mapy z konta się zmieściły: możesz mieć najwyżej ${MAX_MAPS} map.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Serwer gry odpowiedział błędem.');
    }
    setMaps(listMaps());
    setSyncing(false);
  };
  const remove = (key: string) => {
    deleteMap(key);
    setMaps(listMaps());
    if (account) void deleteAccountMap(key).catch(() => setError('Mapa jest usunięta z tej przeglądarki, ale nie z konta (brak połączenia z serwerem). Po synchronizacji wróci: usuń ją wtedy jeszcze raz.'));
  };
  const add = (map: PlayerMap): StoredMap | null => {
    const entry = saveMap(map);
    setError(entry ? null : maps.length >= MAX_MAPS ? `Możesz mieć najwyżej ${MAX_MAPS} map. Usuń którąś, żeby zrobić miejsce.` : 'Przeglądarka nie zapisała mapy (brak miejsca albo tryb prywatny).');
    setMaps(listMaps());
    return entry;
  };
  return (
    <Frame crest style={{ width: 'min(1100px, calc(96 * var(--vw)))', position: 'relative' }} innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Ribbon style={{ width: 'min(520px, calc(90 * var(--vw)))', alignSelf: 'center' }}>Moje mapy</Ribbon>
      <div className="my-map-buttons" style={{ justifyContent: 'center' }}>
        <button className="btn prim btn-wide" onClick={() => setChoosing(!choosing)} aria-expanded={choosing} data-map-new>Nowa mapa</button>
        <button className="btn plate parch btn-wide" onClick={() => setImporting(true)} data-map-import>Wczytaj mapę</button>
        {account && <button className="btn plate parch btn-wide" disabled={syncing} onClick={() => void sync()} data-map-sync>{syncing ? 'Synchronizuję…' : 'Synchronizuj z kontem'}</button>}
      </div>
      {choosing && (
        <div className="my-map-buttons" style={{ justifyContent: 'center' }} data-new-sizes>
          {FRESH.map(([name, w, h]) => (
            <button key={name} className="btn plate parch btn-wide" data-new-size={`${w}x${h}`} onClick={() => { const entry = add({ ...blankMap(w, h), name: `Moja mapa ${maps.length + 1}` }); if (entry) onEdit(entry); }}>{`${name} (${w} × ${h})`}</button>
          ))}
        </div>
      )}
      {error && <p role="alert" className="map-problem error" style={{ textAlign: 'center' }}>{error}</p>}
      {synced && <p role="status" className="map-note" style={{ textAlign: 'center' }} data-sync-note>{synced}</p>}
      <div className="my-maps" data-wizard-page="maps">
        {maps.map((entry) => (
          <MapRow
            key={entry.key}
            entry={entry}
            onEdit={() => onEdit(entry)}
            onPlay={() => onPlay(entry.map)}
            onShare={() => setShare(entry.map)}
            onCopy={() => add({ ...entry.map, name: `${entry.map.name.slice(0, 31)} (kopia)` })}
            onDelete={() => setConfirm({ text: `Usunąć mapę „${entry.map.name}”? Nie da się tego cofnąć.`, yes: 'Usuń', onYes: () => remove(entry.key) })}
          />
        ))}
      </div>
      {!maps.length && <div className="map-note" style={{ textAlign: 'center' }}>Nie masz jeszcze żadnej mapy. Narysuj własną albo wczytaj mapę od kogoś.</div>}
      <div className="map-note" style={{ textAlign: 'center' }}>{account ? 'Mapy są zapisane w tej przeglądarce. „Synchronizuj z kontem” wymienia je z twoim kontem; z dwóch wersji mapy zostaje nowsza.' : 'Mapy są zapisane w tej przeglądarce. Na inne urządzenie przeniesiesz je kodem albo plikiem, a po zalogowaniu się także przez konto.'}</div>
      <div style={{ display: 'flex', justifyContent: 'center' }}><button className="btn plate parch wizard-nav" onClick={onBack} data-maps-back>← Wstecz</button></div>
      <ShareDialog map={share} onClose={() => setShare(null)} />
      <ImportDialog open={importing} onClose={() => setImporting(false)} onMap={(map) => { setImporting(false); add(map); }} />
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </Frame>
  );
}
