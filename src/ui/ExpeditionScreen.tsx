// "Turniej" in the menu: a roguelike run of 6 on 6 arena battles (src/engine/expedition.ts). The home page (profile, new run, the run of the day, the run in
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
import { ArenaCardsContext, UnitCard } from './UnitCard';
import { HpScaleContext } from './statScale';
import { HP_SCALE } from '../engine/data';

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
          <Ribbon style={{ width: 'min(520px, 90vw)', alignSelf: 'center' }}>Turniej</Ribbon>
          <div className="exp-intro">
            Osiem bitew na arenie 6 na 6 pod rząd, jedno życie. Po każdej wygranej wybierasz jedną z trzech relikwii, a komputer z każdą bitwą rośnie w siłę. Grasz dowolnym bohaterem, a na każdym etapie stajesz przeciw losowej innej frakcji. Ostatnia bitwa to boss: przywódca jednej z nich.
          </div>
          <Trail reached={profile.bestCleared} />
          <div className="exp-profile" data-expedition-profile>
            <span>{'Turnieje:'} <b>{profile.runs}</b></span>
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
            <GameButton kind="main" icon="kompas" data-expedition-new data-enter onClick={() => begin(newRun(seedNow(), hero))}>Nowy turniej</GameButton>
          </div>
          <div className="well exp-daily">
            <div className="exp-daily-about">
              <b className="exp-daily-title">{`Turniej dnia (${day})`}</b>
              <span>Kto gra dziś tą samą frakcją, spotyka tych samych przeciwników.</span>
              {doneToday !== null && <span>{`Twój najlepszy wynik: ${doneToday}/${STAGES}`}</span>}
            </div>
            <GameButton icon="puchar" data-expedition-daily onClick={() => begin(newRun(dailySeed(day), hero, day))}>Turniej dnia</GameButton>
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

/** The road of a run: its stages with their names, up to the boss; the ones cleared shine, the one to play now glows. Nothing to click: the stages come in order. */
function Trail({ reached, current = -1 }: { reached: number; current?: number }) {
  return (
    <ol className="exp-trail" data-expedition-trail>
      {Array.from({ length: STAGES }, (_, i) => stageOf(i)).map((s) => {
        const state = s.index === current ? 'current' : s.index < reached ? 'done' : 'todo';
        return (
          <li key={s.index} data-stage={s.index} data-state={state} aria-current={state === 'current' ? 'step' : undefined} className={`${state} ${s.boss ? 'boss' : ''}`}>
            <i>{s.boss ? <img src={asset('ui/menu/boss.webp')} alt="" /> : ROMAN[s.index]}</i>
            <span>{s.name}</span>
          </li>
        );
      })}
    </ol>
  );
}
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/** The portrait of a relic in its golden ring. */
const RelicPicture = ({ id }: { id: string }) => <img className="relic-picture" src={asset(`ikony/relikwie/${id}.webp`)} alt="" />;

/** The page between the battles of a run: the road, the two heroes who meet now, and the relics held. All of it in the letters of the titles. */
function RunPage({ run, battleKept, onFight, onAbandon, onBack }: { run: Run; battleKept: boolean; onFight: () => void; onAbandon: () => void; onBack: () => void }) {
  const stage = stageOf(run.cleared);
  const foe = opponentOf(run, stage.index);
  const side = (hero: string, faction: FactionId) => (
    <div className="tour-side" data-tour-hero={hero}>
      {/* The numbers of the battle to come: the 6 on 6 arena with its own Życie. */}
      <ArenaCardsContext.Provider value={6}>
        <HpScaleContext.Provider value={HP_SCALE}>
          <UnitCard unitId={hero} width={Math.round(Math.max(118, Math.min(210, window.innerWidth * 0.3, (window.innerHeight - 665) / 1.36)))} digital />
        </HpScaleContext.Provider>
      </ArenaCardsContext.Provider>
      <span className="tour-faction"><img src={asset(`cards/crests/${faction}.png`)} alt="" />{factionName(faction)}</span>
    </div>
  );
  /** The same relic held twice stands once, with its number. */
  const held = [...new Set(run.relics)].map((id) => ({ relic: RELIC_BY_ID[id], times: run.relics.filter((r) => r === id).length }));
  return (
    <div data-expedition-run className="tour">
      <Frame crest style={{ width: 'min(1060px, 96vw)' }} innerClass="slate scroll" innerStyle={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon style={{ width: 'min(520px, 90vw)', alignSelf: 'center' }}>{run.daily ? `Turniej dnia ${run.daily}` : 'Turniej'}</Ribbon>
        <Trail reached={run.cleared} current={run.cleared} />
        <div className="tour-stage">
          {`Etap ${stage.index + 1} z ${STAGES}:`} <b>{stage.name}</b>{stage.boss ? ` ${'(bitwa z bossem)'}` : ''}
        </div>
        <div className="tour-meeting">
          {side(run.hero, factionOfHero(run.hero))}
          <div className="tour-versus"><img src={asset('ikony/przyciski/miecze.webp')} alt="" /><span>przeciwko</span></div>
          {side(foe.hero, foe.faction)}
        </div>
        <div className="tour-relics" data-expedition-relics>
          <h3>{'Relikwie'}</h3>
          {held.length === 0 ? <p>Jeszcze żadnych: pierwsza czeka po pierwszej wygranej.</p> : (
            <ul>
              {held.map(({ relic, times }) => (
                <li key={relic.id} data-relic-held={relic.id}>
                  <RelicPicture id={relic.id} />
                  <div><b>{relic.name}{times > 1 ? ` ×${times}` : ''}</b><span><StatText text={relic.text} /></span></div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="tour-buttons">
          <button className="btn plate parch wizard-nav" onClick={onBack}>← Do menu</button>
          <button className="btn plate parch" data-expedition-abandon style={{ padding: '6px 18px' }} onClick={onAbandon}>Porzuć turniej</button>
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
    <div className="tour" data-expedition-over={ended ? (won ? 'complete' : 'lost') : 'won'}>
      <Frame crest style={{ width: 'min(760px, 94vw)' }} innerStyle={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon style={{ width: 'min(520px, 88vw)', alignSelf: 'center' }}>{complete ? 'Turniej ukończony' : won ? `Etap ${run.cleared + 1}: zwycięstwo` : 'Koniec Turnieju'}</Ribbon>
        {ended ? (
          <div style={{ fontSize: 19, lineHeight: 1.45, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ margin: 0 }}>{complete ? `${heroName(boss)} pada, a Turniej dobiegł końca.` : `Turniej kończy się na etapie ${run.cleared + 1} z ${STAGES}.`}</p>
            <p style={{ margin: 0 }}>{`Przeszedłeś etapów: ${cleared} · wynik: ${runScore(cleared)} pkt.`}</p>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 18 }}>Wybierz relikwię, która zostanie z Tobą do końca turnieju:</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }} data-relic-offer>
              {offer.map((r) => (
                <button key={r.id} className="btn plate parch tile-btn relic-offer" data-relic={r.id} aria-pressed={picked === r.id} onClick={() => setPicked(r.id)}>
                  <RelicPicture id={r.id} />
                  <b>{r.name}</b>
                  <span><StatText text={r.text} /></span>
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
  if (!rows) return <div className="exp-daily-note">Ranking turnieju dnia widzą zalogowani gracze online.</div>;
  return (
    <div data-daily-board className="exp-daily-board">
      <div className="lbl">{`Ranking dnia ${day}`}</div>
      {rows.length === 0 ? <div className="exp-daily-note">Nikt jeszcze nie ukończył dziś turnieju dnia.</div> : <div className="exp-daily-rows">{rows.map((r) => <div key={r.id}>{`${r.place}. ${r.nick}: ${r.points} pkt`} ({r.games}/{STAGES} {'etapów'})</div>)}</div>}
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
