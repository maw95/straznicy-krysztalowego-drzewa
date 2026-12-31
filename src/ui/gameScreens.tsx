// The screens and windows between the map and the battle: choosing the supports, handing the seat over, the end of a game, the log, the banner of a
// player who has lost the connection and the request to turn the phone. They only show what App.tsx gives them.

import { raceOf, teamsOf } from '../engine/teams';
import { StatText } from './markers';
import { Fragment, useEffect, useRef, useState } from 'react';
import { heroLabel } from '../engine/realm';
import { FACTION_NAMES, supportTier, UNITS, type TeamId } from '../engine/data';
import { UNIT_POTENTIAL } from '../engine/unitPotential';
import { controlCounts, objectiveOf, OBJECTIVES } from '../engine/objectives';
import { type GameState, type LogEntry } from '../engine/types';
import { Frame, Seal, FACTION_RING, Portrait, Ribbon, asset, landPicture, teamFaction, useMedia, GameButton, type SealName } from './common';
import { FightPill } from './fightBadges';
import type { FightLevel } from '../engine/difficulty';
import { UnitCard } from './UnitCard';
import { supportSlots, teamSlotParts } from '../engine/kingdom';
import { type OnlineState } from '../online/api';
import { viewHeight, viewWidth } from './uiScale';

export function SupportSelect({ state, faction, level, onPick }: { state: GameState; faction: TeamId; /** How hard the fight looks (only for the side that started it). */ level: FightLevel | null; onPick: (ids: string[]) => void }) {
  // From the weakest to the strongest: by level, then by strength in battle.
  const pool = [...state.factions[faction].supportsAlive].sort((a, b) => supportTier(a) - supportTier(b) || (UNIT_POTENTIAL[a] ?? 0) - (UNIT_POTENTIAL[b] ?? 0));
  const [picked, setPicked] = useState<string[]>([]);
  // Two supports in the other levels; the team's places in level 3.
  const n = Math.min(supportSlots(state, faction), pool.length);
  // The places are the faction's, not the fighting hero's own: a commander at level 1 leads as many supports as the main hero.
  const parts = state.kingdom && state.rules.arenaSize !== 6 ? teamSlotParts(state, faction) : null;
  const places = parts && [`${parts.base} na start`, ...parts.levels.map((l) => `+1 za bohatera na ${l}. poziomie`), ...(parts.barracks ? ['+1 za rozbudowane koszary'] : [])];
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-n));
  // A phone held sideways is lower than the cards: they shrink to the height that is left under the title and above the button (a card is about 1.5 times as tall as wide).
  const low = useMedia('(max-height: 560px)');
  const cardW = low ? Math.max(90, Math.min(200, (viewHeight() - 175) / 1.5)) : Math.min(200, (viewWidth() - 120) / 2);
  return (
    <div>
      <Frame crest={!low} style={{ width: 'min(760px, calc(94 * var(--vw)))' }} innerStyle={{ padding: low ? '8px 18px' : 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: low ? 8 : 14 }}>
        <Ribbon side={teamFaction(state, faction)} style={{ width: 'min(420px, calc(94 * var(--vw)))' }}>{n === 2 ? 'Wybierz dwóch pomocników' : `Wybierz pomocników do bitwy (${n})`}</Ribbon>
        {level && <FightPill level={level} size={17} />}
        {places && places.length > 1 && !low && <div data-team-places style={{ fontSize: 15, color: 'var(--muted)', textAlign: 'center' }}><span>Miejsca w drużynie:</span>{places.map((t) => <span key={t}>{' '}<span className="team-place">{t}</span></span>)}</div>}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          {pool.map((id) => (
            <button key={id} className="btn" onClick={() => toggle(id)} style={{ background: 'none', border: 0, padding: 4, borderRadius: 12, boxShadow: picked.includes(id) ? '0 0 0 3px #9EE4FF, 0 0 16px 4px rgba(158,228,255,0.6)' : 'none' }}>
              <UnitCard unitId={id} width={cardW} />
            </button>
          ))}
        </div>
        <GameButton kind="main" icon="rog" data-enter disabled={picked.length !== n} onClick={() => onPick(picked)}>
          Do bitwy!
        </GameButton>
      </Frame>
    </div>
  );
}

export function Handoff({ state, playerId, note, onConfirm }: { state: GameState; playerId: string; note?: string; onConfirm: () => void }) {
  const player = state.players.find((p) => p.id === playerId)!;
  const hero = Object.values(state.heroes).find((h) => h.playerId === playerId && h.alive) ?? Object.values(state.heroes).find((h) => h.playerId === playerId)!;
  return (
    // Opaque from the first frame: nothing of the map (the next player's secrets) may show through, not even while it fades in.
    <div className="overlay slate handoff" data-handoff>
      <img src={asset(landPicture(raceOf(state, player.faction)))} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px 80px rgba(4,8,10,0.92)' }} />
      {[-1, 1].map((d) => (
        <svg key={d} className="hide-mobile" aria-hidden="true" width="120" height="120" viewBox="0 0 60 60" style={{ position: 'absolute', top: -6, left: `calc(50% + ${d * 360}px - 48px)`, filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.7))' }}>
          <image href={asset(`cards/crests/${raceOf(state, player.faction)}.png`)} x="0" y="0" width="60" height="60" />
        </svg>
      ))}
      <Frame crest style={{ width: 'min(480px, calc(94 * var(--vw)))' }} innerStyle={{ padding: '26px 30px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
        <div className="lbl">Runda {state.round}</div>
        <Ribbon side={teamFaction(state, player.faction)} style={{ width: 340, height: 48 }}>Przekaż urządzenie</Ribbon>
        <Portrait unitId={hero.id} size={124} ring={FACTION_RING[raceOf(state, player.faction)]} glow="0 0 0 2px #1E1204, 0 0 34px 10px rgba(158,228,255,0.28)" />
        <div>
          <div style={{ fontSize: 18, color: 'var(--muted)' }}>Teraz tura</div>
          <div style={{ fontWeight: 800, fontSize: 28, color: '#F3D27A', textShadow: '0 2px 0 #1E1204' }}>{player.name} — {heroLabel(hero)}</div>
        </div>
        <div style={{ fontSize: 18, lineHeight: 1.35, maxWidth: 360 }}>{note ?? `Pozostali gracze, odwróćcie wzrok. Na ekranie pojawią się ukryte skarby frakcji: ${FACTION_NAMES[raceOf(state, player.faction)]}.`}</div>
        <button className="btn prim" style={{ height: 54, padding: '0 26px', fontSize: 20, marginTop: 6 }} onClick={onConfirm}>
          Jestem {player.name} — pokaż turę
        </button>
      </Frame>
    </div>
  );
}

/** The name of a side: its race, numbered for the third and fourth side so two sides of one race can be told apart. */
const teamLabel = (state: GameState, t: TeamId) => `${FACTION_NAMES[raceOf(state, t)]}${t === 'third' ? ' (3)' : t === 'fourth' ? ' (4)' : ''}`;

export function GameOver({ state, online, rankingNote, onNew, onLog }: { state: GameState; online: boolean; rankingNote: string | null; onNew: () => void; onLog: () => void }) {
  const s = state.stats;
  /** With more than two sides the figures are given in the order of the sides; with two it is "Świtu / Hordy" as before. */
  const many = teamsOf(state).length > 2;
  return (
    <div className={state.winner === 'horde' ? 'quake' : undefined}>
      <Frame crest style={{ width: 'min(620px, calc(94 * var(--vw)))' }} innerStyle={{ padding: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
        {state.winner && (
          <img data-winner-crest={state.winner} src={asset(`cards/crests/${state.winner === 'neutral' ? 'neutral' : raceOf(state, state.winner)}.png`)} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }}
            style={{ display: 'block', width: 'min(150px, calc(22 * var(--vh)))', height: 'min(150px, calc(22 * var(--vh)))', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))', marginBottom: -4 }} />
        )}
        <Ribbon side={teamFaction(state, state.winner)} style={{ width: 460, height: 50 }}>{state.winner ? `Wygrywa: ${state.winner === 'neutral' ? FACTION_NAMES.neutral : teamLabel(state, state.winner)}` : 'Remis'}</Ribbon>
        <div style={{ fontSize: 20 }}>{state.endReason}</div>
        {state.setup.mode === 'arena' ? (
          <div className="well" style={{ padding: '12px 18px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4px 24px', fontSize: 17, textAlign: 'left', width: '100%' }}>
            <span>Rundy bitwy</span><b>{state.lastBattle?.rounds ?? 0}</b>
            {(['dawn', 'horde'] as TeamId[]).map((f) => (
              <Fragment key={f}>
                <span>Ocaleli: {FACTION_NAMES[raceOf(state, f)]}</span>
                <b>{state.lastBattle ? state.lastBattle.units.filter((u) => u.side === f && u.alive).map((u) => UNITS[u.defId].name).join(', ') || '—' : '—'}</b>
              </Fragment>
            ))}
          </div>
        ) : (
        <div className="well" style={{ padding: '12px 18px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4px 24px', fontSize: 17, textAlign: 'left', width: '100%' }}>
          <span>Rundy</span><b>{state.round}</b>
          <span>Bitwy (w tym ze strażnikami)</span><b>{s.battles} ({s.neutralBattles})</b>
          <span>{many ? 'Polegli bohaterowie (strony po kolei)' : 'Polegli bohaterowie Świtu / Hordy'}</span><b>{teamsOf(state).map((t) => s.heroDeaths[t]).join(' / ')}</b>
          <span>{many ? 'Polegli pomocnicy (strony po kolei)' : 'Polegli pomocnicy Świtu / Hordy'}</span><b>{teamsOf(state).map((t) => s.supportDeaths[t]).join(' / ')}</b>
          <span>{many ? 'Znalezione skarby (strony po kolei)' : 'Znalezione skarby Świtu / Hordy'}</span><b>{teamsOf(state).map((t) => s.treasuresCollected[t]).join(' / ')}</b>
          {state.control ? <><span>{many ? 'Punkty kontrolne (strony po kolei)' : 'Punkty kontrolne (Świt / Horda)'}</span><b>{teamsOf(state).map((t) => controlCounts(state)[t]).join(' / ')}</b></> : objectiveOf(state) !== 'crystals' ? <><span>{OBJECTIVES[objectiveOf(state)].progress(state)[0]?.label}</span><b>{OBJECTIVES[objectiveOf(state)].progress(state)[0]?.value}</b></> : <><span>Kryształy przy Drzewie</span><b>{state.factions.dawn.delivered} / {state.crystalsNeeded}</b></>}
        </div>
        )}
        {rankingNote && <div style={{ fontSize: 17, color: '#F3D27A' }}>{rankingNote}</div>}
        <div style={{ display: 'flex', gap: 12 }}>
          <GameButton icon="dziennik" onClick={onLog}>Dziennik</GameButton>
          <GameButton kind="main" icon="korona" onClick={onNew}>{online ? 'Wyjdź z pokoju' : 'Nowa gra'}</GameButton>
        </div>
      </Frame>
    </div>
  );
}

/** The seal of each kind of entry; a new round has the painted hourglass instead. */
const LOG_SEAL: Record<Exclude<LogEntry['kind'], 'round'>, SealName> = {
  info: 'info', move: 'move', battle: 'battle', damage: 'battle', death: 'death', item: 'item', crystal: 'crystal', victory: 'victory', ability: 'ability',
};

export function LogDialog({ entries }: { entries: LogEntry[] }) {
  const end = useRef<HTMLDivElement>(null);
  // A block body on purpose: newer Chromium returns a Promise from scrollIntoView(), and an effect
  // must return nothing or a cleanup function (React would call the Promise and crash on close).
  useEffect(() => {
    end.current?.scrollIntoView();
  }, []);
  return (
    <div>
      <Frame paper style={{ width: 'min(720px, calc(94 * var(--vw)))', height: 'calc(80 * var(--vh))' }} innerStyle={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Ribbon>Dziennik zdarzeń</Ribbon>
        <div className="scroll" style={{ flex: 1 }}>
          {entries.map((l, i) => (
            <div key={i} className={`log-line ${l.kind}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '2px 0' }}>
              {l.kind === 'round' ? <img src={asset('ikony/przyciski/klepsydra.webp')} alt="" width={20} height={20} style={{ flex: 'none', objectFit: 'contain' }} /> : <Seal name={LOG_SEAL[l.kind]} />}
              <span style={{ color: 'var(--muted)', flex: 'none' }}>[{l.round}]</span>
              <span><StatText text={l.text} /></span>
            </div>
          ))}
          <div ref={end} />
        </div>
      </Frame>
    </div>
  );
}

/** A disconnected player whose turn it is: the countdown to the bot taking over, and "Oddaj botowi". */
export function WaitingBanner({ room, canHand, onHand }: { room: NonNullable<OnlineState['room']>; canHand: boolean; onHand: (seat: number) => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const waiting = room.waiting!;
  const left = Math.max(0, Math.ceil((waiting.until - now) / 1000));
  const nick = room.seats[waiting.seat]?.player?.nick ?? 'gracza';
  return (
    <div className="plate parch" role="status" style={{ position: 'fixed', left: '50%', top: 18, transform: 'translateX(-50%)', padding: '8px 16px', zIndex: 80, display: 'flex', gap: 14, alignItems: 'center', fontSize: 17 }}>
      <span>
        Czekamy na <b>{nick}</b> — bot przejmie za {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </span>
      {canHand && (
        <GameButton kind="main" icon="automat" small onClick={() => onHand(waiting.seat)}>
          Oddaj botowi
        </GameButton>
      )}
    </div>
  );
}

/** A phone held upright in a game: asks to turn it sideways (the map, the arena and the panels need the width). A small link plays on anyway. */
export function RotatePrompt() {
  const upright = useMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 700px)');
  const [ignored, setIgnored] = useState(false);
  // Where the browser allows it (Android in full screen), keep the screen sideways while the game is on.
  useEffect(() => {
    try {
      void (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape')?.catch(() => {});
    } catch {
      /* not supported: the prompt below does the job */
    }
    return () => {
      try { screen.orientation?.unlock?.(); } catch { /* ignore */ }
    };
  }, []);
  if (!upright || ignored) return null;
  return (
    <div className="rotate-prompt" role="alert" data-rotate-prompt>
      <svg aria-hidden="true" width="96" height="96" viewBox="0 0 96 96" className="rotate-icon">
        <rect x="30" y="12" width="36" height="64" rx="7" fill="none" stroke="#F3D27A" strokeWidth="4" />
        <circle cx="48" cy="68" r="3" fill="#F3D27A" />
        <path d="M70 30c10 6 14 16 12 26M82 56l-2-9m2 9l8-5" fill="none" stroke="#9EE4FF" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div style={{ fontSize: 24, fontWeight: 800, color: '#F3D27A' }}>Obróć telefon poziomo</div>
      <div style={{ fontSize: 17 }}>Mapa i plansza bitwy potrzebują szerokiego ekranu: wszystko zmieści się bez przewijania.</div>
      <button className="btn plate parch" style={{ padding: '6px 16px', fontSize: 16 }} onClick={() => setIgnored(true)}>Graj w pionie</button>
    </div>
  );
}
