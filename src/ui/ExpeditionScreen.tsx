// "Ekspedycja" in the menu: a roguelike run of 6 on 6 arena battles (src/engine/expedition.ts). The home page (profile, new run, the run of the day, the run in
// progress), the page of a run (the stages, the relics held, "Walcz"), and the end of a battle (the choice of a relic, or the end of the run).

import { useEffect, useRef, useState } from 'react';
import { UNITS } from '../engine/data';
import { expeditionHeroes, expeditionSetup, factionOfHero, newRun, opponentOf, personTeam, RELIC_BY_ID, relicOffer, runOf, runScore, STAGES, stageOf, today, dailySeed, type Run } from '../engine/expedition';
import { FACTION_PACKS } from '../engine/factions';
import type { FactionId } from '../engine/data';
import type { GameState, SetupOptions } from '../engine/types';
import type { SaveFile } from './saves';
import { fetchDaily, savedToken, submitDaily } from '../online/api';
import type { RankingRow } from '../online/api';
import { asset, Frame, Ribbon, GameButton } from './common';
import { FactionPanel, FactionPicks, HeroPicks, SeatPart, supportsOf, UnitLook } from './setupShared';
import { dailyDone, finishRun, readBattle, readProfile, readRun, saveRun } from './expeditionRun';
import { StatText } from './markers';

const heroName = (id: string) => UNITS[id]?.name ?? id;
const factionName = (f: FactionId) => FACTION_PACKS[f].name;
const seedNow = () => Math.floor(Math.random() * 900000) + 1000;

export function ExpeditionScreen({ onStart, onLoad, onBack }: { onStart: (setup: SetupOptions) => void; onLoad: (save: SaveFile) => void; onBack: () => void }) {
  const [profile] = useState(readProfile);
  const [run, setRun] = useState<Run | null>(readRun);
  const [hero, setHero] = useState('goldDragon');
  /** The unit in the lower right window: the hero chosen, or the one pointed at. */
  const [look, setLook] = useState(hero);
  const race = factionOfHero(hero);
  const groups = groupByFaction(expeditionHeroes());
  const heroesOf = (f: FactionId) => groups.find(([g]) => g === f)![1];
  const pickHero = (h: string) => {
    setHero(h);
    setLook(h);
  };
  const day = today();
  const doneToday = dailyDone(profile, day);

  const begin = (r: Run) => {
    saveRun(r);
    setRun(r);
  };
  /** A battle left half-way goes on from where it stood (no fresh try); otherwise the stage starts. */
  const fight = (r: Run) => {
    const kept = readBattle(r);
    if (kept) onLoad(kept);
    else onStart(expeditionSetup(r));
  };

  if (run && !run.lost) return <RunPage run={run} battleKept={readBattle(run) !== null} onFight={() => fight(run)} onAbandon={() => { finishRun(run); setRun(null); }} onBack={onBack} />;

  return (
    <div className="main-row setup-row exp-choice" data-expedition style={{ position: 'relative', width: '100%', maxWidth: 1400 }}>
      <div className="grow exp-main">
        <Frame crest className="fp-frame" innerClass="slate scroll" innerStyle={{ padding: '14px 26px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Ribbon style={{ width: 'min(520px, 90vw)', alignSelf: 'center' }}>Ekspedycja</Ribbon>
          <div className="exp-intro">
            Osiem bitew na arenie 6 na 6 pod rząd, jedno życie. Po każdej wygranej wybierasz jedną z trzech relikwii, a komputer z każdą bitwą rośnie w siłę. Grasz dowolnym bohaterem, a na każdym etapie stajesz przeciw losowej innej frakcji. Ostatnia bitwa to boss: przywódca jednej z nich.
          </div>
          <Trail reached={profile.bestCleared} />
          <div className="exp-profile" data-expedition-profile>
            <span>{'Wyprawy:'} <b>{profile.runs}</b></span>
            <span>Ukończone: <b>{profile.finished}</b></span>
            <span>{'Najdalej:'} <b>{profile.bestCleared}/{STAGES}</b> {'etapów'}</span>
          </div>
          <SeatPart title="Frakcja">
            <FactionPicks label="Frakcja" data-expedition-factions="" offered={groups.map(([f]) => f)} chosen={race} onPick={(f) => pickHero(heroesOf(f)[0])} />
          </SeatPart>
          <SeatPart title="Bohater">
            <HeroPicks data-expedition-heroes="" race={race} heroes={heroesOf(race)} chosen={hero} isTaken={() => false} onPick={pickHero} onLook={setLook} />
          </SeatPart>
          <div className="exp-buttons">
            <button className="btn plate parch wizard-nav" onClick={onBack}>← Wstecz</button>
            <GameButton kind="main" icon="kompas" data-expedition-new data-enter onClick={() => begin(newRun(seedNow(), hero))}>Nowa wyprawa</GameButton>
          </div>
          <div className="well exp-daily">
            <div className="exp-daily-about">
              <b className="exp-daily-title">{`Wyprawa dnia (${day})`}</b>
              <span>Kto gra dziś tą samą frakcją, spotyka tych samych przeciwników.</span>
              {doneToday !== null && <span>{`Twój najlepszy wynik: ${doneToday}/${STAGES}`}</span>}
            </div>
            <GameButton icon="puchar" data-expedition-daily onClick={() => begin(newRun(dailySeed(day), hero, day))}>Wyprawa dnia</GameButton>
            <DailyBoard day={day} />
          </div>
        </Frame>
      </div>
      <div className="side faction-side">
        <Frame className="fp-frame" innerClass="slate scroll" innerStyle={{ padding: '14px 18px' }}>
          <FactionPanel race={race} look={look} onLook={setLook} tavern={false} commanders={[]} supports={supportsOf(race)} />
        </Frame>
        <Frame className="fp-frame look" innerClass="slate scroll" innerStyle={{ padding: '14px 18px' }}>
          <UnitLook unitId={look} digital />
        </Frame>
      </div>
    </div>
  );
}

/** The road of a run: its stages with their names, up to the boss; the ones ever cleared shine. */
function Trail({ reached }: { reached: number }) {
  return (
    <ol className="exp-trail" data-expedition-trail>
      {Array.from({ length: STAGES }, (_, i) => stageOf(i)).map((s) => (
        <li key={s.index} className={`${s.index < reached ? 'done' : ''} ${s.boss ? 'boss' : ''}`}>
          <i>{s.boss ? <img src={asset('ui/menu/boss.webp')} alt="" /> : s.index + 1}</i>
          <span>{s.name}</span>
        </li>
      ))}
    </ol>
  );
}

function RunPage({ run, battleKept, onFight, onAbandon, onBack }: { run: Run; battleKept: boolean; onFight: () => void; onAbandon: () => void; onBack: () => void }) {
  const stage = stageOf(run.cleared);
  const foe = opponentOf(run, stage.index);
  return (
    <div data-expedition-run>
      <Frame crest style={{ width: 'min(1060px, 96vw)' }} innerClass="slate scroll" innerStyle={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Ribbon style={{ width: 'min(520px, 90vw)', alignSelf: 'center' }}>{run.daily ? `Wyprawa dnia ${run.daily}` : 'Wyprawa'}</Ribbon>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
          {Array.from({ length: STAGES }, (_, i) => (
            <span key={i} data-stage={i} data-state={i < run.cleared ? 'done' : i === run.cleared ? 'current' : 'todo'} className="plate parch" style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 17, outline: i === run.cleared ? '3px solid #9EE4FF' : undefined, opacity: i > run.cleared ? 0.55 : 1 }}>
              {i < run.cleared ? '✓' : i + 1}
            </span>
          ))}
        </div>
        <div style={{ textAlign: 'center', fontSize: 20 }}>
          {`Etap ${stage.index + 1} z ${STAGES}:`} <b>{stage.name}</b>{stage.boss ? ` ${'(bitwa z bossem)'}` : ''}
        </div>
        <div style={{ textAlign: 'center', fontSize: 16 }}>
          {`${heroName(run.hero)} (${factionName(factionOfHero(run.hero))}) kontra ${heroName(foe.hero)} (${factionName(foe.faction)})`}
        </div>
        <div data-expedition-relics style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
          <b>{`Relikwie (${run.relics.length}):`}</b>
          {run.relics.length === 0 ? <span style={{ color: 'var(--muted)' }}>Jeszcze żadnych: pierwsza czeka po pierwszej wygranej.</span> : run.relics.map((id, i) => <span key={i}>• <b>{RELIC_BY_ID[id].name}</b>{': '}<StatText text={RELIC_BY_ID[id].text} /></span>)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch wizard-nav" onClick={onBack}>← Do menu</button>
          <button className="btn plate parch" data-expedition-abandon style={{ padding: '6px 18px' }} onClick={onAbandon}>Porzuć wyprawę</button>
          <GameButton kind="main" icon="miecze" data-enter data-expedition-fight onClick={onFight}>{battleKept ? 'Wróć do bitwy' : 'Walcz'}</GameButton>
        </div>
      </Frame>
    </div>
  );
}

/** The end of a battle of the run: after a win, the choice of a relic (or the end of the run after the last stage); after a loss, the end of the run. */
export function ExpeditionOver({ state, onStart, onMenu }: { state: GameState; onStart: (setup: SetupOptions) => void; onMenu: () => void }) {
  const run = runOf(state.setup)!;
  const won = state.winner === personTeam(state.setup);
  const boss = opponentOf(run, STAGES - 1).hero;
  const complete = won && run.cleared + 1 >= STAGES;
  const ended = !won || complete;
  const [picked, setPicked] = useState<string | null>(null);
  const counted = useRef(false);
  const cleared = won ? run.cleared + 1 : run.cleared;
  // The run is over: the profile takes it, and the day's result goes to the ranking (once: the saved run is dropped by finishRun, so a second pass finds none).
  useEffect(() => {
    if (!ended || counted.current) return;
    counted.current = true;
    const saved = readRun();
    if (!saved || saved.seed !== run.seed) return;
    finishRun({ ...run, cleared });
    if (run.daily && savedToken()) submitDaily(run.daily, cleared).catch(() => undefined);
  }, [ended, run, cleared]);
  const offer = won && !complete ? relicOffer(run, run.cleared) : [];
  const next = (relic: string) => {
    const r: Run = { ...run, cleared: run.cleared + 1, relics: [...run.relics, relic] };
    saveRun(r);
    onStart(expeditionSetup(r));
  };
  return (
    <div data-expedition-over={ended ? (won ? 'complete' : 'lost') : 'won'}>
      <Frame crest style={{ width: 'min(760px, 94vw)' }} innerStyle={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon style={{ width: 'min(520px, 88vw)', alignSelf: 'center' }}>{complete ? 'Wyprawa ukończona' : won ? `Etap ${run.cleared + 1}: zwycięstwo` : 'Koniec wyprawy'}</Ribbon>
        {ended ? (
          <div style={{ fontSize: 19, lineHeight: 1.45, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ margin: 0 }}>{complete ? `${heroName(boss)} pada, a Ekspedycja dobiegła końca.` : `Wyprawa kończy się na etapie ${run.cleared + 1} z ${STAGES}.`}</p>
            <p style={{ margin: 0 }}>{`Przeszedłeś etapów: ${cleared} · wynik: ${runScore(cleared)} pkt.`}</p>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 18 }}>Wybierz relikwię, która zostanie z Tobą do końca wyprawy:</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }} data-relic-offer>
              {offer.map((r) => (
                <button key={r.id} className="btn plate parch tile-btn" data-relic={r.id} aria-pressed={picked === r.id} onClick={() => setPicked(r.id)} style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 4, padding: '10px 12px', textAlign: 'left', outline: picked === r.id ? '3px solid #9EE4FF' : undefined }}>
                  <b style={{ fontSize: 19 }}>{r.name}</b>
                  <span style={{ fontSize: 15 }}><StatText text={r.text} /></span>
                </button>
              ))}
            </div>
          </>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch" data-expedition-menu style={{ padding: '6px 20px' }} onClick={onMenu}>Do menu</button>
          {!ended && <button className="btn prim btn-big" data-enter data-expedition-next disabled={picked === null} onClick={() => picked && next(picked)}>Następny etap →</button>}
        </div>
      </Frame>
    </div>
  );
}

/** The ranking of the run of the day (online players only). */
function DailyBoard({ day }: { day: string }) {
  const [rows, setRows] = useState<RankingRow[] | null>(null);
  useEffect(() => {
    if (!savedToken()) return;
    let live = true;
    fetchDaily(day).then((d) => live && setRows(d.top)).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [day]);
  if (!rows) return <div className="exp-daily-note">Ranking wyprawy dnia widzą zalogowani gracze online.</div>;
  return (
    <div data-daily-board className="exp-daily-board">
      <div className="lbl">{`Ranking dnia ${day}`}</div>
      {rows.length === 0 ? <div className="exp-daily-note">Nikt jeszcze nie ukończył dziś wyprawy dnia.</div> : <div className="exp-daily-rows">{rows.map((r) => <div key={r.id}>{`${r.place}. ${r.nick}: ${r.points} pkt`} ({r.games}/{STAGES} {'etapów'})</div>)}</div>}
    </div>
  );
}

/** The heroes of the run's choice by faction (the order of the list kept). */
function groupByFaction(heroes: string[]): [FactionId, string[]][] {
  const rows = new Map<FactionId, string[]>();
  for (const h of heroes) {
    const f = factionOfHero(h);
    rows.set(f, [...(rows.get(f) ?? []), h]);
  }
  return [...rows];
}
