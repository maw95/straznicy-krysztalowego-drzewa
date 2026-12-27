// The map editor (backlog 120): the palette on the left, the map in the middle, the map's name, level and faults on the right. Every change is kept
// at once (playerMapStore.ts); undo takes strokes back. The strokes themselves are in mapEdit.ts, the rules of a map in the engine (playerMaps.ts).

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { basesOf, MAP_THINGS, type MapThing } from '../engine/customMaps';
import { MAP_SIZE_NAMES } from '../engine/data';
import { OBJECTIVES } from '../engine/objectives';
import { goalsOf, MAP_LIMITS, mapProblems, notesOf, openingOf, PLACE_PROPS, placeAt, sizeOfMap, thingUsed, trialSides, whyNoGame, type MapPlan, type PlayerMap } from '../engine/playerMaps';
import { ROLE_GOALS } from '../engine/teams';
import { asset, Frame, Modal } from './common';
import { MapCellDialog } from './MapCellDialog';
import { MapNoteDialog, noteTitle } from './MapNoteDialog';
import { cellAt, cellCentre, GroundFills, HEX_R, MapCells, mapBox, ThingMark } from './MapPicture';
import { addNote, baseCell, canResize, hasPartner, keepTexts, mirrorCells, resize, sameForAll, setNote, setNotes, setOpening, setProps, setStart, stroke, toggleNoteHex, type Cell, type Mirror, type Tool } from './mapEdit';
import { emptyTrial, trialGames, trialVerdict, type TrialResult } from './mapTrial';
import { BASE_COLOURS, BASE_RINGS, GROUNDS, MARKS, PLAN_NAMES, THING_GROUPS, THINGS } from './mapTools';
import { chip, SIZE_CODES } from './setupShared';

const UNDO_STEPS = 200;
const KINDS = Object.keys(MAP_THINGS) as MapThing[];
/** The tools of the palette: the brushes, and the one that opens the window of a hex. */
type Hand = Tool | 'props' | { note: string };
const sameTool = (a: Hand, b: Hand) => JSON.stringify(a) === JSON.stringify(b);
const MIRRORS: Array<[Mirror, string, string]> = [
  ['none', 'Bez lustra', 'Rysujesz tylko tam, gdzie dotkniesz.'],
  ['sides', 'Lustro', 'Lewa i prawa połowa rysują się razem.'],
  ['turn', 'Obrót', 'Druga połowa to pierwsza obrócona o pół obrotu.'],
  ['quarters', 'Ćwiartki', 'Wszystkie cztery ćwiartki rysują się razem: dla map z czterema bazami.'],
];
/** How wide a hex is on the screen (px) at each step of the zoom; 0 = the whole map in the window. */
const ZOOMS = [0, 40, 56, 76, 100];

function useTrial(map: PlayerMap) {
  const [result, setResult] = useState<TrialResult | null>(null);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const sides = trialSides(map, map.play).length;
  const games = trialGames(sides);
  const worker = useRef<Worker | null>(null);
  const stop = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
    setRunning(false);
  }, []);
  // The result belongs to the map as it was: a stroke (not a new name) makes it old.
  const drawn = JSON.stringify([map.rows, map.things, map.cells, map.start, map.play]);
  useEffect(() => {
    setResult(null);
    setFailed(false);
    return stop;
  }, [drawn, stop]);
  const start = () => {
    stop();
    setFailed(false);
    setResult(emptyTrial(sides));
    setRunning(true);
    const w = new Worker(new URL('./mapTrial.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = (e: MessageEvent<TrialResult>) => {
      setResult(e.data);
      if (e.data.games >= games) stop();
    };
    w.onerror = () => {
      setFailed(true);
      setResult(null);
      stop();
    };
    w.postMessage(map);
  };
  return { result, running, failed, sides, games, start, stop };
}

export function MapEditor({ initial, onChange, onBack, onPlay }: { initial: PlayerMap; /** Keeps the map; false: it could not be stored. */ onChange: (map: PlayerMap) => boolean; onBack: () => void; onPlay: (map: PlayerMap) => void }) {
  const [map, setMap] = useState(initial);
  const [past, setPast] = useState<PlayerMap[]>([]);
  const [future, setFuture] = useState<PlayerMap[]>([]);
  const [tool, setTool] = useState<Hand>({ ground: '#' });
  const [wide, setWide] = useState(false);
  const [mirror, setMirror] = useState<Mirror>('none');
  const [zoom, setZoom] = useState(0);
  const [moving, setMoving] = useState(false);
  const [hover, setHover] = useState<Cell | null>(null);
  const [page, setPage] = useState<'draw' | 'about'>('draw');
  const [stored, setStored] = useState(true);
  const [cannot, setCannot] = useState<string | null>(null);
  /** The hex whose window is open. */
  const [asked, setAsked] = useState<Cell | null>(null);
  /** The note whose window is open. */
  const [noted, setNoted] = useState<string | null>(null);
  const trial = useTrial(map);

  // Kept a moment after the last change, and at once on the way out (before the list of maps reads the store).
  const saved = useRef(initial);
  const latest = useRef(map);
  latest.current = map;
  const keep = useRef(onChange);
  keep.current = onChange;
  const flush = useCallback(() => {
    if (saved.current === latest.current) return;
    saved.current = latest.current;
    setStored(keep.current(latest.current));
  }, []);
  useEffect(() => {
    const t = window.setTimeout(flush, 400);
    return () => window.clearTimeout(t);
  }, [map, flush]);
  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  const commit = (next: PlayerMap, from: PlayerMap = map) => {
    if (next === from) return;
    setPast((p) => [...p.slice(1 - UNDO_STEPS), from]);
    setFuture([]);
    setMap(next);
  };
  /** Undo is for the drawing: the texts written since stay. */
  const withTexts = (m: PlayerMap): PlayerMap => keepTexts(m, map);
  const undo = () => {
    if (!past.length) return;
    setFuture([map, ...future]);
    setMap(withTexts(past[past.length - 1]));
    setPast(past.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    setPast([...past, map]);
    setMap(withTexts(future[0]));
    setFuture(future.slice(1));
  };
  const keys = useRef({ undo, redo });
  keys.current = { undo, redo };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (!(e.ctrlKey || e.metaKey) || (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'))) return;
      const k = e.key.toLowerCase();
      if (k !== 'z' && k !== 'y') return;
      e.preventDefault();
      if (k === 'y' || e.shiftKey) keys.current.redo();
      else keys.current.undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [cols, rows] = [map.rows[0].length, map.rows.length];
  const [boxW, boxH] = mapBox(cols, rows);
  const problems = useMemo(() => mapProblems(map), [map]);
  const errors = problems.filter((p) => p.level === 'error');
  const wrong = useMemo(() => new Set(problems.filter((p) => p.level === 'error').flatMap((p) => (p.at ?? []).map((c) => c.join(',')))), [problems]);
  const faded = useMemo(() => new Set(KINDS.filter((k) => !thingUsed(k, map.play))), [map.play]);
  const unused = KINDS.filter((k) => faded.has(k) && map.things?.some((l) => l.includes(MAP_THINGS[k])));
  const twoOnly = basesOf(map).length > 2 && ROLE_GOALS.includes(map.play.objective);
  const size = sizeOfMap(map);

  const notes = notesOf(map);
  /** The note whose hexes are being pointed out. */
  const picking = typeof tool === 'object' && 'note' in tool ? tool.note : null;
  const picked = notes.find((n) => n.id === picking)?.when.at ?? [];
  const pick = (id: string) => { setNoted(null); setTool({ note: id }); setMoving(false); setPage('draw'); };
  const endPick = () => { setNoted(picking); setTool('props'); setPage('about'); };

  // ---------------------------------------------------------------- the brush
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ from: PlayerMap; x: number; y: number } | null>(null);
  /** The point in the drawing's own units (the drawing keeps its proportions, so it may be smaller than its box). */
  const point = (e: { clientX: number; clientY: number }): [number, number] => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [at.x, at.y];
  };
  const draw = (x: number, y: number) => {
    const cell = cellAt(x, y, cols, rows);
    if (!cell || tool === 'props' || (typeof tool === 'object' && 'note' in tool)) return;
    latest.current = stroke(latest.current, tool, cell, { wide, mirror });
    setMap(latest.current);
  };
  const onDown = (e: React.PointerEvent) => {
    if (moving || e.button !== 0 || !e.isPrimary) return;
    svg.current!.setPointerCapture(e.pointerId);
    const [x, y] = point(e);
    if (tool === 'props') {
      const cell = cellAt(x, y, cols, rows);
      if (cell && open.some((c) => c.join() === cell.join())) setAsked(cell);
      return;
    }
    if (picking) {
      const cell = cellAt(x, y, cols, rows);
      if (cell) commit(toggleNoteHex(map, picking, cell, mirror));
      return;
    }
    drag.current = { from: map, x, y };
    draw(x, y);
  };
  const onMove = (e: React.PointerEvent) => {
    const [x, y] = point(e);
    if (e.pointerType === 'mouse' && !moving) {
      const cell = cellAt(x, y, cols, rows);
      if (cell?.join() !== hover?.join()) setHover(cell);
    }
    const d = drag.current;
    // A thing is put down once a touch; the ground, the eraser and the bases follow the pointer.
    if (!d || !e.isPrimary || (typeof tool === 'object' && 'thing' in tool)) return;
    const steps = Math.max(1, Math.ceil(Math.hypot(x - d.x, y - d.y) / 40));
    for (let i = 1; i <= steps; i++) draw(d.x + ((x - d.x) * i) / steps, d.y + ((y - d.y) * i) / steps);
    [d.x, d.y] = [x, y];
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.from === latest.current) return;
    setPast((p) => [...p.slice(1 - UNDO_STEPS), d.from]);
    setFuture([]);
  };

  /** The hexes that have a window. */
  const open = useMemo(() => map.rows.flatMap((l, r) => [...l].flatMap((_, c): Cell[] => { const place = placeAt(map, [r, c]); return place && PLACE_PROPS[place] ? [[r, c]] : []; })), [map]);
  const settled = useMemo(() => new Set([...(map.cells ?? []).map((c) => c.at.join()), ...basesOf(map).filter((t) => map.start?.[t]).map((t) => baseCell(map, t).join())]), [map]);
  const shown = hover && !moving ? [hover, ...mirrorCells(map, mirror, hover).map((x) => x.cell)] : [];
  const setPlan = (p: Partial<MapPlan>) => {
    const tier = p.tier ?? map.play.tier;
    const objective = p.objective ?? map.play.objective;
    commit({ ...map, play: { tier, objective: goalsOf(tier).includes(objective) ? objective : 'crystals' } });
  };
  const play = () => {
    const why = whyNoGame(map, map.play);
    setCannot(why);
    if (why) return setPage('about');
    flush();
    onPlay(map);
  };
  const toolBtn = (t: Hand, name: string, text: string, picture: React.ReactNode, dim = false) => (
    <button key={name} className={`map-tool${sameTool(tool, t) ? ' on' : ''}${dim ? ' dim' : ''}`} aria-pressed={sameTool(tool, t)} title={`${name}. ${text}${dim ? ' Nie występuje na wybranym poziomie albo w wybranym celu.' : ''}`} data-tool={typeof t === 'string' ? t : Object.values(t)[0]} onClick={() => { setTool(t); setMoving(false); }}>
      {picture}
      <span>{name}</span>
    </button>
  );
  const tile = (art: string | undefined, tint: string, sign = '') => <span className="map-tool-hex" style={art ? { backgroundImage: `url(${asset(`tiles/${art}.jpg`)})` } : { background: tint === 'transparent' ? 'repeating-linear-gradient(45deg, #2A241A 0 5px, #15110A 5px 10px)' : tint }}>{sign}</span>;

  return (
    <div className="screen slate screen-enter map-editor" data-step="mapEditor" data-page={page}>
      <div className="map-bar">
        <button className="btn plate parch btn-bar" data-editor-back onClick={() => { flush(); onBack(); }}>← Moje mapy</button>
        <b className="map-bar-name">{map.name}</b>
        <div className="map-bar-group">
          <button className="btn plate parch btn-bar" disabled={!past.length} onClick={undo} title="Cofnij (Ctrl+Z)" aria-label="Cofnij" data-undo>↶</button>
          <button className="btn plate parch btn-bar" disabled={!future.length} onClick={redo} title="Ponów (Ctrl+Y)" aria-label="Ponów" data-redo>↷</button>
        </div>
        <div className="map-bar-group" role="group" aria-label="Powiększenie">
          <button className="btn plate parch btn-bar" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)} title="Pomniejsz" aria-label="Pomniejsz" data-zoom-out>−</button>
          <button className="btn plate parch btn-bar" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)} title="Powiększ" aria-label="Powiększ" data-zoom-in>+</button>
          <button className={chip(moving)} aria-pressed={moving} disabled={zoom === 0} onClick={() => setMoving(!moving)} title="Przesuwanie powiększonej mapy palcem, bez rysowania." data-move>Przesuń</button>
        </div>
        <div className="map-bar-group map-pages">
          <button className={chip(page === 'draw')} aria-pressed={page === 'draw'} onClick={() => setPage('draw')} data-page-draw>Rysuj</button>
          <button className={chip(page === 'about')} aria-pressed={page === 'about'} onClick={() => setPage('about')} data-page-about>Opis i test{errors.length > 0 ? ' ⚠' : ''}</button>
        </div>
        <button className="btn prim btn-bar map-play" disabled={errors.length > 0} onClick={play} title={errors.length ? 'Najpierw popraw błędy mapy.' : 'Zagraj na tej mapie.'} data-editor-play>Zagraj</button>
      </div>

      <div className="map-work">
        <Frame className="map-palette" innerClass="slate scroll">
          <div className="map-tools">
            <div className="lbl">Pole</div>
            {toolBtn('props', 'Ustawienia pola', 'Dotknij strażników, osady, skrzyni, skarbu albo bazy: określisz, kto pilnuje, co jest w środku i co już stoi.', <span className="map-tool-icon map-props">✦</span>)}
            <div className="lbl">Teren</div>
            {GROUNDS.map((g) => toolBtn({ ground: g.ch }, g.name, g.text, tile(g.art, g.tint, g.ch === '.' ? '?' : '')))}
            <div className="lbl">Bazy i Drzewo</div>
            {MARKS.map((m) => toolBtn({ mark: m.mark }, m.name, m.text, tile(m.art, m.ring)))}
            {THING_GROUPS.map((g) => [
              <div key={g.name} className="lbl">{g.name}</div>,
              ...g.kinds.map((k) => toolBtn({ thing: k }, THINGS[k].name, THINGS[k].text, <svg className="map-tool-icon" viewBox="-34 -34 68 68" aria-hidden="true"><ThingMark kind={k} size={66} /></svg>, faded.has(k))),
            ])}
            <div className="lbl">Gumka</div>
            {toolBtn('erase', 'Usuń obiekt', 'Zabiera obiekt z pola, teren zostaje.', <span className="map-tool-icon map-eraser">✕</span>)}
          </div>
        </Frame>

        <div className="map-middle">
          <div className="map-options">
            <button className={chip(wide)} aria-pressed={wide} onClick={() => setWide(!wide)} title="Teren i gumka obejmują też sześć pól dookoła." data-wide>Gruby pędzel</button>
            <span className="map-bar-group" role="group" aria-label="Symetria">
              {MIRRORS.map(([m, name, text]) => <button key={m} className={chip(mirror === m)} aria-pressed={mirror === m} title={text} onClick={() => setMirror(m)} data-mirror={m}>{name}</button>)}
            </span>
            {(['width', 'height'] as const).map((what) => (
              <span key={what} className="map-bar-group map-size">
                <button className="btn plate parch btn-tiny" disabled={!canResize(map, what, -1)} onClick={() => commit(resize(map, what, -1))} aria-label={what === 'width' ? 'Węższa mapa' : 'Niższa mapa'} data-resize={`${what}-`}>−</button>
                <span>{what === 'width' ? `Szerokość ${cols}` : `Wysokość ${rows}`}</span>
                <button className="btn plate parch btn-tiny" disabled={!canResize(map, what, 1)} onClick={() => commit(resize(map, what, 1))} aria-label={what === 'width' ? 'Szersza mapa' : 'Wyższa mapa'} data-resize={`${what}+`}>+</button>
              </span>
            ))}
          </div>
          {picking && (
            <div className="map-picking" data-note-picking>
              <span>{`Dotknij pól, które wywołają komunikat. Wskazane pola: ${picked.length}`}</span>
              <button className="btn prim btn-small" onClick={endPick} data-note-picked>Gotowe</button>
            </div>
          )}
          <div className={`map-view scroll${zoom ? ' zoomed' : ''}`}>
            <svg
              ref={svg}
              viewBox={`0 0 ${boxW.toFixed(1)} ${boxH.toFixed(1)}`}
              className="map-svg"
              data-map-canvas
              style={{ ...(zoom ? { width: ZOOMS[zoom] * (cols + 0.5), flex: 'none' } : { width: '100%', height: '100%' }), touchAction: moving ? 'auto' : 'none', cursor: moving ? 'grab' : 'crosshair' }}
              role="img"
              aria-label={`Mapa: ${map.name}`}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={() => setHover(null)}
            >
              <GroundFills />
              <MapCells map={map} faded={faded} wrong={wrong} settled={settled} />
              {tool === 'props' && open.map(([r, c]) => { const [x, y] = cellCentre(r, c); return <circle key={`o${r},${c}`} cx={x} cy={y} r={HEX_R * 0.84} className="map-open" />; })}
              {notes.flatMap((n) => (n.when.at ?? []).map(([r, c]) => { const [x, y] = cellCentre(r, c); return <text key={`${n.id}:${r},${c}`} x={x - HEX_R * 0.42} y={y + HEX_R * 0.62} fontSize={26} className="map-badge">❝</text>; }))}
              {picked.map(([r, c]) => { const [x, y] = cellCentre(r, c); return <circle key={`p${r},${c}`} cx={x} cy={y} r={HEX_R * 0.8} className="map-picked" data-picked={`${r},${c}`} />; })}
              {shown.map(([r, c]) => {
                const [x, y] = cellCentre(r, c);
                return <circle key={`${r},${c}`} cx={x} cy={y} r={HEX_R * 0.78} className="map-hover" />;
              })}
            </svg>
          </div>
        </div>

        <Frame className="map-about" innerClass="slate scroll">
          <div className="map-form">
            <label>
              <span className="lbl">Nazwa</span>
              <input type="text" maxLength={MAP_LIMITS.name} value={map.name} data-map-name onChange={(e) => setMap(setOpening({ ...map, name: e.target.value }, openingOf(map)?.text ?? ''))} />
            </label>
            <label>
              <span className="lbl">Krótki opis</span>
              <input type="text" maxLength={MAP_LIMITS.summary} value={map.summary} data-map-summary onChange={(e) => setMap({ ...map, summary: e.target.value })} />
            </label>
            <label>
              <span className="lbl">Opowieść na początek gry</span>
              <textarea rows={4} maxLength={MAP_LIMITS.story} value={openingOf(map)?.text ?? ''} data-map-story placeholder="Pokaże się w pierwszej rundzie. Możesz zostawić puste." onChange={(e) => setMap(setOpening(map, e.target.value))} />
            </label>
            <div className="map-plan">
              <label>
                <span className="lbl">Poziom</span>
                <select value={map.play.tier} data-map-tier onChange={(e) => setPlan({ tier: e.target.value as MapPlan['tier'] })}>
                  {Object.entries(PLAN_NAMES).map(([t, name]) => <option key={t} value={t}>{name}</option>)}
                </select>
              </label>
              <label>
                <span className="lbl">Cel</span>
                <select value={map.play.objective} data-map-goal onChange={(e) => setPlan({ objective: e.target.value as MapPlan['objective'] })}>
                  {goalsOf(map.play.tier).map((o) => <option key={o} value={o}>{OBJECTIVES[o].name}</option>)}
                </select>
              </label>
            </div>
            <div data-notes>
              <span className="lbl">Komunikaty w trakcie gry</span>
              {notes.map((n) => (
                <button key={n.id} className="map-note-row" onClick={() => setNoted(n.id)} data-note={n.id}><b>{noteTitle(n)}</b><small translate="no">{n.lines?.find((l) => l.text.trim())?.text ?? '…'}</small></button>
              ))}
              <div className="map-starts">
                <button className="btn plate parch btn-small" disabled={notes.length >= MAP_LIMITS.notes} onClick={() => { const next = addNote(map); commit(next.map); setNoted(next.id); }} data-note-add>Dodaj komunikat</button>
              </div>
              <div className="map-note">Słowa narratora albo rozmowa postaci po wybranym zdarzeniu: rundzie, wejściu na pole albo walce.</div>
            </div>
            <div>
              <span className="lbl">Warunki startowe</span>
              <div className="map-starts">
                {basesOf(map).map((t, i) => (
                  <button key={t} className="btn plate parch btn-small" onClick={() => setAsked(baseCell(map, t))} data-start-of={t}><i style={{ background: BASE_RINGS[i] }} />{BASE_COLOURS[i]}{settled.has(baseCell(map, t).join()) ? ' ✦' : ''}</button>
                ))}
              </div>
              <div className="map-note">Skarby, złoto, surowce i gotowe budynki każdej strony.</div>
            </div>
            <div className="map-note"><b>{`Wielkość: ${MAP_SIZE_NAMES[size]} (${SIZE_CODES[size]})`}</b><br />Zależy od liczby pól, po których można chodzić.</div>

            <div className="lbl">Sprawdzenie</div>
            <div data-map-problems>
              {!stored && <p className="map-problem error">Nie udało się zapisać mapy w tej przeglądarce. Pobierz ją jako plik na liście map.</p>}
              {cannot && <p className="map-problem error">{cannot}</p>}
              {problems.map((p) => <p key={p.text} className={`map-problem ${p.level}`}>{p.text}</p>)}
              {unused.length > 0 && <p className="map-problem warning">{`Na tym poziomie i w tym celu nie wystąpią: ${unused.map((k) => THINGS[k].name).join(', ')}.`}</p>}
              {twoOnly && <p className="map-problem warning">W tym celu grają dokładnie dwie strony: z trzeciej i czwartej bazy nikt nie zagra.</p>}
              {!problems.length && !unused.length && !twoOnly && <p className="map-problem ok">Mapa jest gotowa do gry.</p>}
            </div>

            <div className="lbl">Próba z botami</div>
            <div className="map-note">{trial.sides > 2 ? `Boty na poziomie Równy bój grają ${trial.games} partii: po jednym z każdej bazy, na zmianę.` : `Dwa boty na poziomie Równy bój grają ${trial.games} partii, na zmianę po obu stronach.`}</div>
            {trial.running
              ? <button className="btn plate parch btn-bar" onClick={trial.stop} data-trial-stop>Przerwij</button>
              : <button className="btn plate parch btn-bar" disabled={errors.length > 0} onClick={trial.start} data-trial-start>Rozegraj próbę</button>}
            {trial.failed && <p className="map-problem error">Próby nie udało się rozegrać na tej mapie.</p>}
            {trial.result && (
              <div data-trial-result data-games={trial.result.games}>
                <progress max={trial.games} value={trial.result.games} />
                <div>{`Partie: ${trial.result.games} z ${trial.games}`}</div>
                <div>{[...trial.result.wins.map((n, i) => `${BASE_COLOURS[i]}: ${n}`), ...(trial.result.draws ? [`Bez zwycięzcy: ${trial.result.draws}`] : [])].join(' · ')}</div>
                {trial.result.games > 0 && <div>{`Średnio rund: ${Math.round(trial.result.rounds / trial.result.games)}`}</div>}
                {trial.result.games >= trial.games && <p className="map-problem ok">{trialVerdict(trial.result)}</p>}
              </div>
            )}
          </div>
        </Frame>
      </div>
      <Modal open={noted !== null && notes.some((n) => n.id === noted)} onClose={() => setNoted(null)}>
        {notes.filter((n) => n.id === noted).map((n) => (
          <MapNoteDialog
            key={n.id}
            map={map}
            note={n}
            onChange={(x) => setMap(setNote(map, x))}
            onPick={() => pick(n.id)}
            onDelete={() => { commit(setNotes(map, notes.filter((x) => x.id !== n.id))); setNoted(null); }}
            onClose={() => setNoted(null)}
          />
        ))}
      </Modal>
      <Modal open={asked !== null} onClose={() => setAsked(null)}>
        {asked && (
          <MapCellDialog
            map={map}
            cell={asked}
            mirrored={hasPartner(map, asked, mirror)}
            onProps={(props) => commit(setProps(map, asked, props, mirror))}
            onStart={(side, start) => commit(setStart(map, side, start, mirror))}
            onEverySide={(side) => commit(sameForAll(map, side))}
            onClose={() => setAsked(null)}
          />
        )}
      </Modal>
    </div>
  );
}
