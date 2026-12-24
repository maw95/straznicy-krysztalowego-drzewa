import { useEffect, useRef, useState } from 'react';
import { heroPool, MAX_PVP_PLAYERS, FACTION_NAMES, mapSizeName, UNITS, type FactionId } from '../engine/data';
import { CUSTOM_MAPS } from '../engine/customMaps';
import { OBJECTIVES } from '../engine/objectives';
import { anyFactionGoal, assignSlots, ROLE_GOALS } from '../engine/teams';
import { defaultCustom, resolveTier, TIERS } from '../engine/presets';
import { blockReason, optionBlock, playersPerSide } from '../engine/blocks';
import { currentUser, fetchRanking, OnlineSession, savedToken, signIn, signOut, type Invitation, type OnlineState, type PlayerOnline, type RankingRow, type RoomView, type TableConfig, type User } from '../online/api';
import { useOnline } from '../online/useOnline';
import { Logo, useCoverArt } from './Logo';
import { asset, FACTION_RING, Frame, Portrait, Ribbon } from './common';
import { AccountDialog } from './AccountDialog';
import { BotLevelPicker } from './BotLevelPicker';
import { BOARD_LEVELS, choice, LEVELS, openFactions, ROLE_NAMES, SEAT_TINT, SHAPE_NAMES, Tip } from './setupShared';
import { NewGameWizard } from './NewGameWizard';
import { type Mode } from '../engine/types';

/** Links of the main menu that do not depend on the account. */
export interface MenuLinks {
  onRules: () => void;
  onIntro: () => void;
  onChangelog: () => void;
  onCredits: () => void;
  onTesters: () => void;
}

/**
 * The start of the game: with a saved session straight into the online menu, otherwise a choice —
 * log in, create an account, or play without one (only on this computer). The online menu has new rooms,
 * the ranking, players online with "Zaproś" and the general chat; a room shows its table before the start.
 * The game itself is played on the usual screens (App), once the room starts.
 */
export function OnlineScreen({ intent, preset, session, onSession, onLocalGame, onOffline, links }: { intent: 'new' | 'load'; preset?: { mode: Mode; digital: boolean }; session: OnlineSession | null; onSession: (s: OnlineSession | null) => void; onLocalGame: () => void; onOffline: () => void; links: MenuLinks }) {
  const cover = useCoverArt();
  // Only a saved session needs the server before anything shows; without one the welcome comes at once.
  const [checking, setChecking] = useState(!session && savedToken() !== null);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // A saved session logs in by itself.
  useEffect(() => {
    if (session || savedToken() === null) return;
    let live = true;
    setChecking(true);
    setProblem(null);
    currentUser()
      .then((user) => live && user && onSession(new OnlineSession(user)))
      .catch((e: Error) => live && setProblem(e.message))
      .finally(() => live && setChecking(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  return (
    <div className="screen slate screen-enter setup-screen" data-step="online" style={{ alignItems: 'center', paddingTop: 16, gap: 14 }}>
      <img src={cover} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 38%', opacity: 0.3 }} />
      <h1 style={{ margin: 0, lineHeight: 0, position: 'relative' }}>
        <Logo style={{ height: 'clamp(70px, 11vh, 110px)' }} />
      </h1>
      <div className="menu-links" data-menu-links style={{ position: 'relative' }}>
        <button className="btn plate parch" style={{ padding: '6px 14px', fontSize: 16 }} onClick={links.onRules}>Zasady i karty</button>
        <button className="btn plate parch" style={{ padding: '6px 14px', fontSize: 16 }} onClick={links.onIntro}>Wprowadzenie</button>
        <button className="btn plate parch btn-testers" style={{ padding: '6px 14px', fontSize: 16 }} onClick={links.onTesters} title="Uwagi o grze i zgłoszone błędy — prosto do twórcy">Dla testerów</button>
      </div>
      {session ? (
        <Home intent={intent} preset={preset} session={session} onSignOut={() => onSession(null)} onLocalGame={onLocalGame} links={links} />
      ) : checking ? (
        <Frame crest style={{ width: 'min(420px, 94vw)', position: 'relative' }} innerStyle={{ padding: 26, textAlign: 'center', fontSize: 19 }}>
          Łączenie z serwerem gry…
        </Frame>
      ) : (
        <Welcome problem={problem} onRetry={() => setAttempt((a) => a + 1)} onUser={(user) => onSession(new OnlineSession(user))} onOffline={onOffline} />
      )}
    </div>
  );
}

/** Log in, create an account, or play without one (only on this computer: no online play, no ranking). */
function Welcome({ problem, onRetry, onUser, onOffline }: { problem: string | null; onRetry: () => void; onUser: (u: User) => void; onOffline: () => void }) {
  const [kind, setKind] = useState<'login' | 'register'>('login');
  const [nick, setNick] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(problem);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      onUser((await signIn(kind, nick, password)).user);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };
  return (
    <Frame crest style={{ width: 'min(460px, 94vw)', position: 'relative' }} innerStyle={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Ribbon style={{ width: 'min(340px, 80vw)', alignSelf: 'center' }}>Witaj, Strażniku!</Ribbon>
      <div style={{ fontSize: 17, textAlign: 'center', lineHeight: 1.35 }}>Zaloguj się, żeby grać ze znajomymi przez internet i walczyć o miejsce w rankingu.</div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className={choice(kind === 'login')} style={{ padding: '4px 16px', fontSize: 17 }} onClick={() => setKind('login')}>Logowanie</button>
        <button className={choice(kind === 'register')} style={{ padding: '4px 16px', fontSize: 17 }} onClick={() => setKind('register')}>Nowe konto</button>
      </div>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 18 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Nick
          <input type="text" value={nick} autoFocus autoComplete="username" maxLength={kind === 'register' ? 16 : undefined} onChange={(e) => setNick(e.target.value)} style={{ fontSize: 18, padding: '6px 10px' }} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Hasło
          <input type="password" value={password} autoComplete={kind === 'login' ? 'current-password' : 'new-password'} onChange={(e) => setPassword(e.target.value)} style={{ fontSize: 18, padding: '6px 10px' }} />
        </label>
        {kind === 'register' && <div style={{ fontSize: 15, color: 'var(--muted)' }}>Nick: 3–16 znaków (litery, cyfry, „_”, „-”). Hasło: co najmniej 8 znaków. Konta nie da się odzyskać — zapamiętaj hasło.</div>}
        {error && (
          <div role="alert" style={{ color: '#F08A7A', fontWeight: 700 }}>
            {error}{' '}
            {error === problem && (
              <button type="button" className="btn plate parch" style={{ padding: '2px 10px', fontSize: 15 }} onClick={onRetry}>
                Spróbuj ponownie
              </button>
            )}
          </div>
        )}
        <button type="submit" className="btn prim" disabled={busy || !nick.trim() || !password} style={{ padding: '8px 24px', fontSize: 21, alignSelf: 'center' }}>
          {kind === 'login' ? 'Zaloguj' : 'Załóż konto'}
        </button>
      </form>
      <div style={{ borderTop: '1px solid rgba(243, 210, 122, 0.25)', paddingTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <button className="btn plate parch" style={{ padding: '6px 18px', fontSize: 17 }} onClick={onOffline}>
          Graj bez konta
        </button>
        <div style={{ fontSize: 14, color: 'var(--muted)', textAlign: 'center' }}>Tylko na tym komputerze: z botami albo z kimś przy jednym ekranie. Bez gry online i bez rankingu.</div>
      </div>
    </Frame>
  );
}

function Home({ intent, preset, session, onSignOut, onLocalGame, links }: { intent: 'new' | 'load'; preset?: { mode: Mode; digital: boolean }; session: OnlineSession; onSignOut: () => void; onLocalGame: () => void; links: MenuLinks }) {
  const online = useOnline(session);
  const [account, setAccount] = useState(false);
  const [code, setCode] = useState('');
  const [joining, setJoining] = useState(false);
  /** The saved games of this account instead of the table menu ("Wczytaj grę" → "Przez internet"). */
  const [loading, setLoading] = useState(intent === 'load');
  useEffect(() => {
    if (loading && online.connected) session.send({ type: 'listSaves' });
  }, [loading, online.connected, session]);
  /** The new-game wizard is open; the table it makes is sent once the room it asked for exists. */
  const [wizard, setWizard] = useState(false);
  const pending = useRef<TableConfig | null>(null);
  const { room, user } = online;
  useEffect(() => {
    if (pending.current && room && room.ownerId === user.id) {
      session.send({ type: 'configure', table: pending.current });
      pending.current = null;
    }
  }, [room, user.id, session]);

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 1300, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 17, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span>
          Zalogowano jako <b style={{ color: '#F3D27A' }}>{user.nick}</b>
        </span>
        <span title={online.connected ? 'Połączono z serwerem' : 'Łączenie z serwerem…'} style={{ color: online.connected ? '#8FE3A0' : '#F0B35A' }}>
          {online.connected ? '● połączono' : online.idle || online.replaced ? '● rozłączono' : '● łączenie…'}
        </span>
        <button className="btn plate parch" data-my-account style={{ padding: '3px 12px', fontSize: 15 }} onClick={() => setAccount(true)}>Moje konto</button>
        <button
          className="btn plate parch"
          style={{ padding: '3px 12px', fontSize: 15 }}
          onClick={() => {
            session.close();
            void signOut();
            onSignOut();
          }}
        >
          Wyloguj
        </button>
      </div>
      <AccountDialog open={account} nick={user.nick} onClose={() => setAccount(false)} onGone={() => { session.close(); onSignOut(); }} />
      {online.error && (
        <div className="plate parch" role="alert" style={{ padding: '6px 14px', fontWeight: 700, color: '#8A1A1A', cursor: 'pointer' }} onClick={() => session.clearError()}>
          {online.error}
        </div>
      )}
      {room ? (
        <RoomLobby session={session} room={room} me={user} online={online} />
      ) : loading ? (
        <Frame crest style={{ width: 'min(900px, 96vw)', position: 'relative' }} innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Ribbon style={{ width: 'min(520px, 90vw)', alignSelf: 'center' }}>Zapisane gry online</Ribbon>
          <div data-wizard-page="load-online" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {online.saves === null && <i style={{ color: 'var(--muted)', textAlign: 'center' }}>Wczytywanie…</i>}
            {online.saves?.length === 0 && <div style={{ textAlign: 'center', color: 'var(--muted)', fontStyle: 'italic' }}>Brak zapisanych gier. W trakcie partii, jako założyciel pokoju, zapiszesz ją w Opcjach („Zapisz grę”) albo przy wyjściu z gry.</div>}
            {online.saves?.map((n) => (
              <div key={n.id} className="well" style={{ padding: '8px 14px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <b style={{ color: '#F3D27A' }}>{n.name}</b>
                  <div style={{ fontSize: 14, color: 'var(--muted)' }}>{new Date(n.savedAt.replace(' ', 'T') + 'Z').toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' })} · {n.summary}</div>
                </div>
                <button className="btn prim" style={{ padding: '6px 18px', fontSize: 17 }} disabled={!online.connected} onClick={() => session.send({ type: 'loadSave', id: n.id })}>Wczytaj</button>
                <button className="btn plate parch" style={{ padding: '6px 12px', fontSize: 15 }} aria-label={`Usuń zapis ${n.name}`} disabled={!online.connected} onClick={() => session.send({ type: 'deleteSave', id: n.id })}>Usuń</button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button className="btn prim r" style={{ height: 48, padding: '0 34px', fontSize: 20 }} onClick={() => (intent === 'load' ? onLocalGame() : setLoading(false))}>← Wstecz</button>
          </div>
        </Frame>
      ) : wizard ? (
        <NewGameWizard
          online
          mode={preset?.mode}
          digital={preset?.digital}
          onBack={() => setWizard(false)}
          onFinish={(table) => {
            pending.current = table;
            setWizard(false);
            session.send({ type: 'createRoom' });
          }}
        />
      ) : (
        <div className="main-row setup-row" style={{ width: '100%', gap: 16 }}>
          <Frame crest className="grow" innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <Ribbon style={{ width: 'min(380px, 80vw)' }}>Graj ze znajomymi</Ribbon>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn prim" style={{ height: 66, padding: '0 44px', fontSize: 26 }} disabled={!online.connected} onClick={() => setWizard(true)}>
                Nowa gra
              </button>
              <button className="btn btn-join" style={{ height: 66, padding: '0 44px', fontSize: 26 }} disabled={!online.connected} aria-pressed={joining} onClick={() => setJoining((j) => !j)}>
                Dołącz do gry
              </button>
              <button className="btn plate parch" style={{ height: 66, padding: '0 34px', fontSize: 24 }} disabled={!online.connected} onClick={() => setLoading(true)}>
                Wczytaj grę
              </button>
            </div>
            <div style={{ fontSize: 15, color: 'var(--muted)', marginTop: -6 }}>Kliknij „Zaproś” przy graczu z listy obok: pokój założy się sam. Albo wpisz kod od znajomego po kliknięciu „Dołącz do gry”.</div>
            {joining && (
              <form
                style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  session.send({ type: 'joinRoom', code });
                }}
              >
                <span className="lbl">Kod pokoju</span>
                <input type="text" autoFocus value={code} placeholder="np. SMOK-4821" aria-label="Kod pokoju" onChange={(e) => setCode(e.target.value.toUpperCase())} style={{ fontSize: 18, padding: '5px 10px', width: 160, letterSpacing: 1 }} />
                <button type="submit" className="btn plate parch" disabled={!online.connected || !code.trim()} style={{ padding: '5px 16px', fontSize: 17 }}>Dołącz</button>
              </form>
            )}
            <RankingTable me={user} refreshKey={room === null && online.connected} />
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', width: '100%' }}>
              <button className="btn prim r" style={{ height: 48, padding: '0 34px', fontSize: 20 }} onClick={onLocalGame}>← Wstecz</button>
              <div style={{ display: 'flex', gap: 14 }}>
                <button className="app-version" title="Historia zmian" onClick={links.onChangelog}>Wersja {__APP_VERSION__}</button>
                <button className="app-version" title="Autorzy muzyki, grafiki i gry" onClick={links.onCredits}>Autorzy</button>
              </div>
            </div>
          </Frame>
          <Frame className="side" style={{ width: 'min(360px, 94vw)', flex: 'none' }} innerClass="slate scroll" innerStyle={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
            <PlayersOnline session={session} online={online} />
            <ChatBox title="Czat ogólny" messages={online.generalChat} onSend={(text) => session.send({ type: 'generalChat', text })} />
          </Frame>
        </div>
      )}
    </div>
  );
}

const STATUS_LABEL: Record<PlayerOnline['status'], string> = { menu: 'w menu', room: 'w pokoju', game: 'w grze' };
const STATUS_COLOR: Record<PlayerOnline['status'], string> = { menu: '#8FE3A0', room: '#9EE4FF', game: '#F0B35A' };

/** Everyone online, with where they are and "Zaproś" (not for those playing or already in your room). */
function PlayersOnline({ session, online }: { session: OnlineSession; online: OnlineState }) {
  const inRoom = new Set(online.room?.members.map((m) => m.id) ?? []);
  const others = online.players.filter((p) => p.id !== online.user.id);
  const roomStarted = online.room !== null && online.room.status !== 'lobby';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div className="lbl">Gracze online ({others.length})</div>
      <div className="scroll" style={{ maxHeight: 220, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {others.length === 0 && <i style={{ color: 'var(--muted)', fontSize: 16 }}>Nikogo poza Tobą — podeślij znajomym link do gry.</i>}
        {others.map((p) => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17 }}>
            <span style={{ color: STATUS_COLOR[p.status] }}>●</span>
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.nick}</span>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{inRoom.has(p.id) ? 'w Twoim pokoju' : STATUS_LABEL[p.status]}</span>
            {!inRoom.has(p.id) && !roomStarted && (
              <button className="btn prim" style={{ padding: '2px 10px', fontSize: 14 }} disabled={p.status === 'game' || !online.connected} title={p.status === 'game' ? `${p.nick} właśnie gra` : `Zaproś ${p.nick} do pokoju`} onClick={() => session.send({ type: 'invite', userId: p.id })}>
                Zaproś
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const TROPHY = ['zloty', 'srebrny', 'brazowy'] as const;
const PODIUM_COLOR = ['#F3D27A', '#DDE3EA', '#E0A270'];

/** The top 10 by points; places 1–3 bigger, in gold, silver and bronze, with a cup. Your own place below, if lower. */
function RankingTable({ me, refreshKey }: { me: User; refreshKey: unknown }) {
  const [arena6, setArena6] = useState(false);
  const [data, setData] = useState<{ top: RankingRow[]; me: RankingRow | null } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    setData(null);
    fetchRanking(arena6)
      .then((d) => live && setData(d))
      .catch((e: Error) => live && setProblem(e.message));
    return () => {
      live = false;
    };
  }, [refreshKey, arena6]);
  const row = (r: RankingRow, own = false) => {
    const podium = r.place <= 3 ? r.place - 1 : -1;
    const style: React.CSSProperties = podium >= 0 ? { color: PODIUM_COLOR[podium], fontWeight: 800, fontSize: 19 } : { fontSize: 17 };
    return (
      <tr key={`${r.id}${own ? '-me' : ''}`} style={{ ...style, background: r.id === me.id ? 'rgba(158, 228, 255, 0.12)' : undefined }}>
        <td style={{ textAlign: 'right', paddingRight: 8 }}>{r.place}.</td>
        <td>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {podium >= 0 && <img src={asset(`ui/puchar_${TROPHY[podium]}.png`)} alt={`${r.place}. miejsce`} style={{ width: 28, height: 28 }} />}
            {r.nick}
            {r.id === me.id && <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 500 }}>(Ty)</span>}
          </span>
        </td>
        <td style={{ textAlign: 'right' }}>{r.points}</td>
        <td style={{ textAlign: 'right' }}>{r.games}</td>
        <td style={{ textAlign: 'right' }}>{r.winRate}%</td>
      </tr>
    );
  };
  return (
    <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
      <Ribbon style={{ width: 'min(300px, 70vw)', alignSelf: 'center' }}>Ranking</Ribbon>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button className={`btn${arena6 ? '' : ' prim'}`} aria-pressed={!arena6} onClick={() => setArena6(false)}>Gra i arena 3 na 3</button>
        <button className={`btn${arena6 ? ' prim' : ''}`} aria-pressed={arena6} onClick={() => setArena6(true)}>Arena 6 na 6</button>
      </div>
      <div className="well" style={{ padding: '8px 14px' }}>
        {!data ? (
          <i style={{ color: 'var(--muted)' }}>{problem ?? 'Wczytywanie…'}</i>
        ) : data.top.length === 0 ? (
          <i style={{ color: 'var(--muted)' }}>Nikt jeszcze nie skończył gry — możesz być pierwszy!</i>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.6 }}>
            <thead>
              <tr className="lbl" style={{ textAlign: 'right' }}>
                <th />
                <th style={{ textAlign: 'left' }}>Gracz</th>
                <th>Punkty</th>
                <th>Gry</th>
                <th>Wygrane</th>
              </tr>
            </thead>
            <tbody>
              {data.top.map((r) => row(r))}
              {data.me && (
                <>
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', lineHeight: 1 }}>⋯</td>
                  </tr>
                  {row(data.me, true)}
                </>
              )}
            </tbody>
          </table>
        )}
      </div>
      {data && !data.top.some((r) => r.id === me.id) && !data.me && <div style={{ fontSize: 14, color: 'var(--muted)', textAlign: 'center' }}>Skończ pierwszą grę, żeby trafić do rankingu.</div>}
    </div>
  );
}

/** One line about each setting of the table, for the room's header. */
function tableSummary(t: TableConfig): string[] {
  const parts = [t.digital ? 'Wersja cyfrowa' : 'Wersja planszowa'];
  if (t.digital && t.mode !== 'arena') parts.push(TIERS[t.tier].name);
  parts.push(t.mode === 'coop' ? 'Kooperacja' : t.mode === 'pvp' ? (t.digital ? 'Potyczka' : 'Rywalizacja') : t.arenaSize === 6 ? 'Arena 6 na 6' : 'Arena');
  if (t.digital && t.mode !== 'arena' && t.tier !== 'adventure') {
    parts.push(`Cel: ${OBJECTIVES[t.objective].name}`);
    parts.push(t.shape === 'custom' ? (t.customMap ? `Mapa gracza: ${t.customMap.name}` : `Mapa gotowa: ${CUSTOM_MAPS[t.customMapId ?? '']?.name ?? '?'}`) : `Mapa losowa: ${SHAPE_NAMES[t.shape]}`);
  }
  else if (t.customMap) parts.push(`Mapa gracza: ${t.customMap.name}`);
  if (t.mode !== 'arena' && !(t.shape === 'custom' && t.tier !== 'adventure')) parts.push(`Wielkość: ${mapSizeName(t.mapSize, !t.digital)}`);
  parts.push(`Gracze: ${t.seats.length}`);
  if (t.digital && t.mode === 'pvp') parts.push(t.simTurns === false ? 'Tury po kolei' : 'Tury jednoczesne');
  if (t.level === 'zero' && t.digital) parts.push('Poziom I');
  // A digital rivalry has its levels at the bots (backlog 94).
  else if (!(t.digital && t.mode === 'pvp')) parts.push(`${t.mode === 'arena' ? 'Komputer' : 'Trudność'}: ${(t.digital ? LEVELS : BOARD_LEVELS).find(([l]) => l === t.level)?.[1] ?? t.level}`);
  return parts;
}

function RoomLobby({ session, room, me, online }: { session: OnlineSession; room: RoomView; me: User; online: OnlineState }) {
  const owner = room.ownerId === me.id;
  const locked = room.resumed === true;
  const table: TableConfig = { mode: room.mode, mapSize: room.mapSize, level: room.level, digital: room.digital === true, tier: room.tier ?? 'adventure', objective: room.objective ?? 'crystals', shape: room.shape ?? 'triangle', ...(room.customMapId ? { customMapId: room.customMapId } : {}), ...(room.customMap ? { customMap: room.customMap } : {}), ...(room.noHorde ? { noHorde: true } : {}), ...(room.simTurns === false ? { simTurns: false } : {}), ...(room.arenaSize === 6 ? { arenaSize: 6 as const } : {}), ...(room.tier === 'custom' ? { growth: room.growth === true, ...(room.layer ? { layer: room.layer } : {}), battleMode: room.battleMode ?? 'arena', rules: room.rules ?? defaultCustom(room.level, room.mode).rules } : {}), seats: room.seats.map(({ faction, heroId, bot, botLevel }) => ({ faction, heroId, bot, ...(bot && botLevel ? { botLevel } : {}) })) };
  const configure = (patch: Partial<TableConfig>) => session.send({ type: 'configure', table: { ...table, ...patch } });
  const updateSeat = (i: number, patch: Partial<TableConfig['seats'][number]>) => configure({ seats: table.seats.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  /** The factions a seat may take: Przymierze and Horda, and in a digital rivalry for the goals made for any number of sides all the others (the server checks the same). */
  const offered: readonly FactionId[] = (table.mode === 'pvp' && table.digital && anyFactionGoal(table.objective ?? 'crystals', table.tier ?? 'adventure')) || (table.mode === 'arena' && table.digital) ? openFactions() : (['dawn', 'horde'] as const);
  /** The goals with two roles: the role of each seat (a table of Przymierze and Horda keeps the faction as the side, any other the order of the factions; the server does the same). */
  const roleGoal = table.mode === 'pvp' && table.digital && ROLE_GOALS.includes(table.objective ?? 'crystals') ? (table.objective ?? 'crystals') as 'crystals' | 'survival' : null;
  const classicSeats = room.seats.every((s) => s.faction === 'dawn' || s.faction === 'horde');
  const seatRoles = roleGoal ? (classicSeats ? room.seats.map((s) => s.faction) : assignSlots(room.seats.map((s) => s.faction as FactionId))) : [];
  /** The digital arena lets both players pick a faction (never the same one: picking the other seat's faction swaps the two). */
  const arenaPick = (i: number, faction: FactionId) => {
    const pool = (f: FactionId) => heroPool(f, table.seats.length)[0];
    const mine = table.seats[i].faction;
    configure({ seats: table.seats.map((s, j) => (j === i ? { ...s, faction, heroId: pool(faction) } : s.faction === faction ? { ...s, faction: mine, heroId: pool(mine) } : s)) });
  };
  const takenBy = (heroId: string, i: number) => table.seats.some((s, j) => j !== i && s.heroId === heroId);
  const ready = room.seats.every((s) => s.bot || s.player);
  // The blocks of the wizard (backlog 103): the online table holds the start of a ready level, the custom settings only warn. Its seats are fixed when it is made.
  const shapeNow = resolveTier(table.tier ?? 'adventure', { objective: table.objective ?? 'crystals', shape: table.shape ?? 'triangle', customMapId: table.customMapId, growth: false }).shape;
  const block = table.digital && room.mode !== 'arena' && shapeNow !== 'custom' ? optionBlock({ objective: (table.tier === 'adventure' ? 'crystals' : table.objective) ?? 'crystals', size: room.mapSize, shape: shapeNow, perSide: playersPerSide({ mode: room.mode, seats: room.seats }) }) : null;
  const blocked = Boolean(block) && table.tier !== 'custom';
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);

  if (editing) return <NewGameWizard online initial={table} onBack={() => setEditing(false)} onFinish={(t) => { session.send({ type: 'configure', table: { ...t, ...(table.simTurns === false ? { simTurns: false } : {}) } }); setEditing(false); }} />;

  return (
    <div className="main-row setup-row" style={{ width: '100%', gap: 16 }}>
      <Frame crest className="grow" innerClass="slate scroll" innerStyle={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div className="lbl">Kod pokoju</div>
          <b style={{ fontSize: 30, letterSpacing: 2, color: '#F3D27A' }}>{room.code}</b>
          <button
            className="btn plate parch"
            style={{ padding: '3px 12px', fontSize: 15 }}
            onClick={() => {
              void navigator.clipboard?.writeText(room.code).then(() => setCopied(true));
            }}
          >
            {copied ? 'Skopiowano' : 'Kopiuj'}
          </button>
          <span style={{ fontSize: 15, color: 'var(--muted)' }}>Zaproś graczy z listy obok albo podaj im ten kod (w menu: „Dołącz do gry”).</span>
        </div>
        {!owner && <div style={{ fontSize: 15, color: 'var(--muted)' }}>Stół ustawia założyciel pokoju: {room.members.find((m) => m.id === room.ownerId)?.nick}.</div>}
        <div className="well" data-table-summary style={{ padding: '8px 14px', display: 'flex', gap: '4px 16px', flexWrap: 'wrap', alignItems: 'center', fontSize: 16 }}>
          {tableSummary(table).map((p) => <span key={p}>{p}</span>)}
          {owner && !locked && <button className="btn plate parch" style={{ padding: '3px 12px', fontSize: 15, marginLeft: 'auto' }} onClick={() => setEditing(true)}>Zmień ustawienia</button>}
          {locked && <b style={{ marginLeft: 'auto', color: '#F3D27A' }} data-resumed>Zapisana gra: ustawień nie można zmienić</b>}
        </div>
        {owner && !locked && room.mode === 'pvp' && room.digital && (
          <Tip text="Dopóki strony nie mogą się spotkać, grają naraz i nie czekają na siebie. Po kontakcie para gra już po kolei. Wyłącz, jeśli wolisz zwykłą kolejkę od początku.">
            <label data-sim-turns style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, cursor: 'pointer' }}>
              <input type="checkbox" checked={table.simTurns !== false} onChange={(e) => configure({ simTurns: e.target.checked })} />
              Tury jednoczesne, dopóki strony są daleko od siebie
            </label>
          </Tip>
        )}
        <div className="lbl" style={{ marginTop: 6 }}>Miejsca przy stole</div>
        {room.seats.map((s, i) => {
          const mine = s.player?.id === me.id;
          const edit = owner && !locked;
          const pickFaction = (f: FactionId) => room.mode === 'arena' ? arenaPick(i, f) : updateSeat(i, { faction: f, heroId: heroPool(f, room.mode === 'pvp' && room.digital ? MAX_PVP_PLAYERS : room.seats.length).find((h) => !takenBy(h, i))! });
          const pickable = edit && (room.mode === 'pvp' || (room.mode === 'arena' && room.digital)) && !roleGoal;
          return (
            <div key={i} className="well seat-row" style={{ background: SEAT_TINT[s.faction], transition: 'background 0.35s' }}>
              <div className="seat-head">
                <span className="seat-crest"><img src={asset(`cards/crests/${s.faction}.png`)} alt="" title={FACTION_NAMES[s.faction]} style={{ width: 46, height: 46, objectFit: 'contain', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.5))' }} /></span>
                {roleGoal && (seatRoles[i] === 'dawn' || seatRoles[i] === 'horde') && <b className="lbl" data-seat-role={seatRoles[i]} style={{ minWidth: 130 }}>{ROLE_NAMES[roleGoal][seatRoles[i] as 'dawn' | 'horde']}</b>}
                {edit ? (
                  <select value={s.bot ? 'bot' : 'human'} aria-label="Kto gra" onChange={(e) => updateSeat(i, { bot: e.target.value === 'bot' })}>
                    <option value="human">Człowiek</option>
                    <option value="bot">Bot</option>
                  </select>
                ) : s.bot && <i style={{ color: 'var(--muted)' }}>Bot</i>}
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, fontSize: 18 }}>
                  {s.bot ? null : s.player ? (
                    <>
                      <b>{s.player.nick}{mine ? ' (Ty)' : ''}</b>
                      {mine && <button className="btn plate parch" style={{ padding: '3px 12px', fontSize: 15 }} onClick={() => session.send({ type: 'leaveSeat', seat: i })}>Zwolnij</button>}
                    </>
                  ) : (
                    <button className="btn prim" style={{ padding: '4px 16px', fontSize: 17 }} onClick={() => session.send({ type: 'takeSeat', seat: i })}>Zajmij miejsce</button>
                  )}
                </div>
              </div>
              {s.bot && room.mode === 'pvp' && room.digital && <BotLevelPicker value={s.botLevel} seat={i} onChange={edit ? (botLevel) => updateSeat(i, { botLevel }) : undefined} />}
              {pickable && (
                <div className="seat-picks" role="group" aria-label="Frakcja" data-seat-factions={i}>
                  {offered.map((f) => (
                    <Tip key={f} text={FACTION_NAMES[f]}>
                      <button className={`pick-btn ${s.faction === f ? 'on' : ''}`} aria-label={`Frakcja: ${FACTION_NAMES[f]}`} aria-pressed={s.faction === f} data-faction={f} onClick={() => pickFaction(f)}>
                        <img src={asset(`cards/crests/${f}.png`)} alt="" />
                      </button>
                    </Tip>
                  ))}
                </div>
              )}
              <div className="seat-picks" role="group" aria-label="Bohater" data-seat-heroes={i}>
                {(edit ? heroPool(s.faction, room.mode === 'pvp' && room.digital ? MAX_PVP_PLAYERS : room.seats.length) : [s.heroId]).map((h) => (
                  <button key={h} className="btn" title={UNITS[h].name} aria-label={`Bohater: ${UNITS[h].name}`} disabled={!edit || takenBy(h, i)} onClick={() => updateSeat(i, { heroId: h })} style={{ background: 'none', border: 0, padding: 0 }}>
                    <Portrait unitId={h} size={46} ring={FACTION_RING[s.faction as FactionId]} glow={s.heroId === h ? '0 0 0 3px #9EE4FF, 0 0 10px 3px rgba(158,228,255,0.6)' : undefined} dim={takenBy(h, i)} />
                  </button>
                ))}
                <div style={{ fontWeight: 700, color: '#F3D27A', marginLeft: 6 }}>{UNITS[s.heroId].name}</div>
              </div>
            </div>
          );
        })}
        <div style={{ fontSize: 15, color: 'var(--muted)' }}>Możesz zająć kilka miejsc — zagrasz nimi na zmianę przy tym samym komputerze.</div>
        {block && (
          <div role="alert" className={`table-block${blocked ? '' : ' warn'}`} data-table-block={blocked ? 'hold' : 'warn'}>
            {blockReason(block).map((line) => <span key={line}>{line}</span>)}
            {blocked && <span>{block.players === 1 ? 'Załóż stół z co najmniej dwoma graczami (albo botami) po każdej stronie.' : block.players === 2 ? 'Załóż stół z jednym graczem na stronę albo z inną mapą.' : 'Załóż stół z inną mapą albo innym celem.'}</span>}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', marginTop: 6 }}>
          <button className="btn plate parch btn-wide" onClick={() => session.send({ type: 'leaveRoom' })}>Wyjdź z pokoju</button>
          {owner ? (
            <button className="btn prim" disabled={!ready || blocked} title={blocked ? 'Ta mapa z tym celem jest zablokowana dla tego stołu.' : ready ? undefined : 'Każde miejsce musi zająć gracz albo komputer.'} style={{ height: 54, padding: '0 36px', fontSize: 23 }} onClick={() => session.send({ type: 'start' })}>
              Rozpocznij grę
            </button>
          ) : (
            <div style={{ fontSize: 17, color: 'var(--muted)', alignSelf: 'center' }}>Grę rozpocznie założyciel pokoju.</div>
          )}
        </div>
      </Frame>
      <Frame style={{ width: 'min(340px, 94vw)', flex: 'none' }} innerClass="slate scroll" innerStyle={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
        <div className="lbl">W pokoju</div>
        {room.members.map((m) => (
          <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17 }}>
            <span style={{ color: m.online ? '#8FE3A0' : '#8A8A8A' }}>●</span>
            <span>{m.nick}</span>
            {m.id === room.ownerId && <span style={{ fontSize: 14, color: 'var(--muted)' }}>(założyciel)</span>}
          </div>
        ))}
        <PlayersOnline session={session} online={online} />
        <ChatBox title="Czat pokoju" messages={online.chat} onSend={(text) => session.send({ type: 'chat', text })} height={200} />
      </Frame>
    </div>
  );
}

/** A chat (the room's or the general one): messages live only while the server runs (no history is kept). */
export function ChatBox({ title = 'Czat', messages: chat, onSend, height = 260 }: { title?: string; messages: Array<{ from: string; text: string }>; onSend: (text: string) => void; height?: number }) {
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [chat.length]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minHeight: 0 }}>
      <div className="lbl">{title}</div>
      <div className="well scroll" style={{ height, padding: '6px 10px', fontSize: 16, lineHeight: 1.35 }}>
        {chat.length === 0 && <i style={{ color: 'var(--muted)' }}>Na razie cisza.</i>}
        {chat.map((m, i) => (
          <div key={i}>
            <b style={{ color: '#F3D27A' }}>{m.from}:</b> {m.text}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        style={{ display: 'flex', gap: 8 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onSend(text);
          setText('');
        }}
      >
        <input type="text" value={text} maxLength={300} aria-label="Wiadomość" placeholder="Napisz…" onChange={(e) => setText(e.target.value)} style={{ flex: 1, minWidth: 0, fontSize: 16, padding: '4px 8px' }} />
        <button type="submit" className="btn prim" style={{ padding: '4px 14px', fontSize: 16 }}>Wyślij</button>
      </form>
    </div>
  );
}

/**
 * Over every screen while logged in: invitations to accept or decline (with a countdown), short notes
 * (an invitation sent, declined…) and, after a long idle time, the way back online.
 */
export function OnlineOverlay({ session, onAccept }: { session: OnlineSession; onAccept: (i: Invitation) => void }) {
  const online = useOnline(session);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!online.invitations.length) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [online.invitations.length]);
  return (
    <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 90, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', pointerEvents: 'none' }}>
      {online.notices.map((n) => (
        <div key={n.id} className="plate parch" role="status" style={{ padding: '6px 14px', fontSize: 16, fontWeight: 700 }}>
          {n.text}
        </div>
      ))}
      {(online.idle || online.replaced) && (
        <div className="plate parch" role="status" style={{ padding: '8px 14px', fontSize: 16, display: 'flex', gap: 10, alignItems: 'center', pointerEvents: 'auto' }}>
          {online.replaced ? 'Gra jest otwarta w innej karcie albo na innym urządzeniu.' : 'Rozłączono po dłuższej bezczynności.'}
          <button className="btn prim" style={{ padding: '3px 12px', fontSize: 15 }} onClick={() => session.reconnect()}>
            {online.replaced ? 'Graj tutaj' : 'Połącz ponownie'}
          </button>
        </div>
      )}
      {online.invitations.map((i) => (
        <Frame key={i.code} crest style={{ width: 'min(340px, 92vw)', pointerEvents: 'auto' }} innerStyle={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 19 }}>
            <b style={{ color: '#F3D27A' }}>{i.from.nick}</b> zaprasza Cię do gry
          </div>
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Zaproszenie wygaśnie za {Math.min(60, Math.max(0, Math.ceil((i.expiresAt - now) / 1000)))} s</div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn plate parch" style={{ padding: '5px 16px', fontSize: 17 }} onClick={() => session.answerInvitation(i, false)}>
              Odrzuć
            </button>
            <button className="btn prim" autoFocus style={{ padding: '5px 20px', fontSize: 18 }} onClick={() => onAccept(i)}>
              Dołącz
            </button>
          </div>
        </Frame>
      ))}
    </div>
  );
}
