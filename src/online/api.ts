// The game server (repo straznicy-krysztalowego-drzewa-backend): accounts over HTTP, rooms and games over a WebSocket.
// `npm run dev` talks to a server started locally (make dev in the backend repo); the built game to Fly.io.
// VITE_SERVER_URL overrides both.

import type { FactionId, MapSize } from '../engine/data';
import type { PlayerMap } from '../engine/playerMaps';
import type { CustomLayer, CustomRules } from '../engine/presets';
import type { BattleMode, BotLevel, Level, GameState, MapShape, ObjectiveId } from '../engine/types';

export const SERVER_URL: string =
  import.meta.env.VITE_SERVER_URL ?? (import.meta.env.DEV ? 'http://localhost:8080' : 'https://straznicy-backend.fly.dev');

export interface User {
  id: number;
  nick: string;
}

export interface SeatView {
  faction: FactionId;
  heroId: string;
  bot: boolean;
  /** A bot of a digital rivalry: its level (an older server leaves it out: Równy bój). */
  botLevel?: BotLevel;
  player: (User & { online: boolean }) | null;
  /** A bot plays for the absent player until they come back. */
  botTakeover: boolean;
}

/** The computer's pace, slowest first (the same names in the game's options and in an online room). */
export const BOT_SPEEDS = ['wolno', 'normalnie', 'szybko'] as const;
export type BotSpeed = (typeof BOT_SPEEDS)[number];

export interface RoomView {
  code: string;
  ownerId: number;
  status: 'lobby' | 'playing' | 'over';
  mode: 'coop' | 'pvp' | 'arena';
  mapSize: MapSize;
  level: Level;
  /** The difficulty of all the bots of a digital rivalry (an older server leaves it out: it is read from the bots' seats). */
  botLevel?: BotLevel;
  /** The digital edition at the table (a server that does not know editions leaves it out: the board edition). */
  digital?: boolean;
  /** The digital edition's level and what "Wyprawa" lets the owner pick (a server without levels leaves them out: "Przygoda"). */
  tier?: 'adventure' | 'expedition' | 'kingdom' | 'economy' | 'realm' | 'empire' | 'custom';
  objective?: ObjectiveId;
  shape?: MapShape;
  customMapId?: string;
  /** A player's own map, whole (a server without them leaves it out). */
  customMap?: PlayerMap;
  /** Coop, goal Boss: no Horde heroes (an older server leaves it out). */
  noHorde?: boolean;
  /** Arena: 6 = the full 6 on 6 match (a server before 0.3.0 leaves it out: 3 on 3). */
  arenaSize?: 6;
  /** Tier "Własne" only (a server without it leaves them out): hero growth, the kind of battles and the rule switches. Games of this tier do not count for the ranking. */
  growth?: boolean;
  layer?: CustomLayer;
  battleMode?: BattleMode;
  rules?: CustomRules;
  /** The computer's pace in this room, set by the owner (the same names as in the game's options). */
  botSpeed: BotSpeed;
  /** Opened from a saved game: the table is locked, only the seats are taken (an older server leaves it out). */
  resumed?: boolean;
  seats: SeatView[];
  members: Array<User & { online: boolean }>;
  /** The disconnected player whose turn it is: their seat and when a bot takes over (ms since epoch). */
  waiting: { seat: number; until: number } | null;
  /** Simultaneous turns (backlog 109): `false` = the owner switched them off (a server without them leaves it out: on or unknown). */
  simTurns?: false;
  /** In a simultaneous round: the nicks of the players whose group is still playing (for the ones already done). */
  simWaiting?: string[];
}

/** The table the room owner sends: the same choices as the setup screen, levels only. */
export interface TableConfig {
  mode: RoomView['mode'];
  mapSize: RoomView['mapSize'];
  level: RoomView['level'];
  /** The difficulty of all the bots of a digital rivalry; missing = "Równy bój". The bots' seats carry it too (an older server reads only those). */
  botLevel?: BotLevel;
  digital: boolean;
  tier: 'adventure' | 'expedition' | 'kingdom' | 'economy' | 'realm' | 'empire' | 'custom';
  objective: ObjectiveId;
  shape: MapShape;
  customMapId?: string;
  /** Shape 'custom' with a player's own map (backlog 120): the map itself; its id is `PLAYER_MAP_ID`. */
  customMap?: PlayerMap;
  noHorde?: boolean;
  growth?: boolean;
  layer?: CustomLayer;
  battleMode?: BattleMode;
  rules?: CustomRules;
  /** Arena: 6 = the full 6 on 6 match (the server must know it, else it plays 3 on 3). */
  arenaSize?: 6;
  /** A ready scenario (scenarios.ts) the table was made from: only for the wizard to come back to it (the server reads the tier, goal and map). */
  scenario?: string;
  /** Simultaneous turns at a digital rivalry (backlog 109): missing = on; only `false` is sent. */
  simTurns?: boolean;
  /** `botLevel`: a bot of a digital rivalry (backlog 94); missing = Równy bój. */
  seats: Array<{ faction: FactionId; heroId: string; bot: boolean; botLevel?: BotLevel }>;
}

/** Where a player online is: in the menu, in a room before the start (or after the end), or playing. */
export interface PlayerOnline extends User {
  status: 'menu' | 'room' | 'game';
}

export interface Invitation {
  from: User;
  code: string;
  expiresAt: number;
}

export interface RankingRow {
  place: number;
  id: number;
  nick: string;
  points: number;
  games: number;
  /** Share of won games, 0–100. */
  winRate: number;
}

export type ServerMessage =
  | { type: 'hello'; user: User; version: string }
  | { type: 'players'; players: PlayerOnline[] }
  | { type: 'generalChat'; messages: Array<{ from: string; text: string }> }
  | { type: 'generalChatMessage'; from: string; text: string }
  | { type: 'invite'; from: User; code: string; expiresAt: number; now?: number }
  | { type: 'inviteGone'; code: string }
  | { type: 'inviteSent'; to: User; expiresAt: number }
  | { type: 'inviteEnded'; to: User; reason: 'accepted' | 'declined' | 'expired' }
  | { type: 'pong' }
  | { type: 'room'; room: RoomView }
  | { type: 'game'; state: GameState }
  | { type: 'chat'; from: string; text: string }
  | { type: 'left' }
  | { type: 'saves'; saves: SavedGameInfo[] }
  | { type: 'saved'; name: string }
  | { type: 'error'; code: string; message: string };

// ------------------------------------------------------------------ accounts

const TOKEN_KEY = 'skd-online-token';

export function savedToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Private mode: the player logs in again next time.
  }
}

/** A refusal from the server, with its Polish message. */
export class ServerError extends Error {
  /** `status`: the HTTP answer's, missing when there was none. */
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

/** An abort signal after `ms` (undefined in an old browser that has none: the request then waits as before). */
const timeout = (ms: number): AbortSignal | undefined => (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(ms) : undefined);

async function request<T>(path: string, init: RequestInit = {}, ms = REQUEST_MS): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${SERVER_URL}${path}`, { signal: timeout(ms), ...init, headers: { 'content-type': 'application/json', ...init.headers } });
  } catch {
    throw new ServerError('Brak połączenia z serwerem gry. Spróbuj za chwilę.');
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new ServerError(body?.error?.message ?? 'Serwer gry odpowiedział błędem.', response.status);
  return body as T;
}

export async function signIn(kind: 'login' | 'register', nick: string, password: string): Promise<{ token: string; user: User }> {
  const result = await request<{ token: string; user: User }>(`/auth/${kind}`, { method: 'POST', body: JSON.stringify({ nick, password }) });
  saveToken(result.token);
  return result;
}

/** The player of the saved session, or null when there is none or it has expired; throws when the server is unreachable. */
export async function currentUser(): Promise<User | null> {
  const token = savedToken();
  if (!token) return null;
  const response = await fetch(`${SERVER_URL}/auth/me`, { signal: timeout(REQUEST_MS), headers: { authorization: `Bearer ${token}` } }).catch(() => {
    throw new ServerError('Brak połączenia z serwerem gry. Spróbuj za chwilę.');
  });
  if (response.status === 401) {
    saveToken(null);
    return null;
  }
  if (!response.ok) throw new ServerError('Serwer gry odpowiedział błędem.');
  return ((await response.json()) as { user: User }).user;
}

export async function signOut() {
  const token = savedToken();
  saveToken(null);
  if (token) await request('/auth/logout', { method: 'POST', headers: { authorization: `Bearer ${token}` } }).catch(() => undefined);
}

const withToken = (): RequestInit => ({ method: 'POST', headers: { authorization: `Bearer ${savedToken() ?? ''}` } });

/** Another password; the other devices are logged out, this one stays. */
export const changePassword = (password: string, newPassword: string): Promise<void> => request('/auth/password', { ...withToken(), body: JSON.stringify({ password, newPassword }) });

/** Ends every session of the player, this one too. */
export async function signOutEverywhere(): Promise<void> {
  await request('/auth/logout-all', { ...withToken(), body: '{}' });
  saveToken(null);
}

/** Removes the account with its saves and results. */
export async function deleteAccount(password: string): Promise<void> {
  await request('/auth/delete', { ...withToken(), body: JSON.stringify({ password }) });
  saveToken(null);
}

// ------------------------------------------------------------------ the connection

export type ClientMessage =
  | { type: 'ping' }
  | { type: 'createRoom' }
  | { type: 'joinRoom'; code: string }
  | { type: 'leaveRoom' }
  | { type: 'configure'; table: TableConfig }
  | { type: 'takeSeat'; seat: number }
  | { type: 'leaveSeat'; seat: number }
  | { type: 'start' }
  | { type: 'action'; action: unknown }
  | { type: 'handToBot'; seat: number }
  | { type: 'botSpeed'; speed: RoomView['botSpeed'] }
  | { type: 'chat'; text: string }
  | { type: 'generalChat'; text: string }
  | { type: 'invite'; userId: number }
  | { type: 'inviteReply'; code: string; accept: boolean }
  | { type: 'saveGame'; name: string }
  | { type: 'listSaves' }
  | { type: 'loadSave'; id: number }
  | { type: 'deleteSave'; id: number };

/** A game saved on this account (the owner's), as the server lists it. */
export interface SavedGameInfo {
  id: number;
  name: string;
  savedAt: string;
  summary: string;
}

export interface OnlineState {
  user: User;
  connected: boolean;
  /** The connection dropped and a new attempt is scheduled (not after the session expired, another tab or idling). */
  reconnecting: boolean;
  room: RoomView | null;
  game: GameState | null;
  chat: Array<{ from: string; text: string }>;
  /** Chat messages received so far (the list above keeps only the last 100), for the unread count. */
  chatReceived: number;
  /** Everyone online (this player too), with where they are. */
  players: PlayerOnline[];
  generalChat: Array<{ from: string; text: string }>;
  /** Invitations to this player waiting for an answer. */
  invitations: Invitation[];
  /** The games saved on this account (newest first); null until the list has been asked for. */
  saves: SavedGameInfo[] | null;
  /** Short notes for this player (an invitation sent, declined…), each shown for a few seconds. */
  notices: Array<{ id: number; text: string }>;
  /** The server closed the connection after a long time without activity; reconnect() opens it again. */
  idle: boolean;
  /** The same account connected in another tab or on another device, which took the game over; reconnect() takes it back. */
  replaced: boolean;
  error: string | null;
}

const RECONNECT_MS = [500, 1000, 2000, 4000, 8000];
/** During an online game the connection is checked this often, and an answer to a check is waited for this long (a sleeping server is woken only by a new connection). */
const HEARTBEAT_MS = 25_000;
const ANSWER_MS = 10_000;
/** A request with no answer for this long has failed (the server may first have to wake up). */
const REQUEST_MS = 25_000;

/**
 * The open connection to the server. It reconnects by itself after a drop (or a server restart),
 * and the server puts the player back into their room.
 */
export class OnlineSession {
  state: OnlineState;
  private socket: WebSocket | null = null;
  private listeners = new Set<() => void>();
  private attempts = 0;
  private closed = false;

  constructor(user: User) {
    this.state = { user, connected: false, reconnecting: false, room: null, game: null, chat: [], chatReceived: 0, saves: null, players: [], generalChat: [], invitations: [], notices: [], idle: false, replaced: false, error: null };
    this.open();
    // A phone back from sleep or on another network may hold a connection that only looks open.
    if (typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', this.wake);
      window.addEventListener('online', this.wake);
      this.heartbeat = window.setInterval(() => this.state.room?.status === 'playing' && this.check(), HEARTBEAT_MS);
    }
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  private gameListeners = new Set<(state: GameState) => void>();
  /** Every game state the server sends, one by one (the plain `state.game` only keeps the last of several that arrive together). */
  onGameState(listener: (state: GameState) => void) {
    this.gameListeners.add(listener);
    return () => void this.gameListeners.delete(listener);
  }

  send(message: ClientMessage) {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message));
    else this.update({ error: this.state.reconnecting ? 'Brak połączenia z serwerem — łączę ponownie…' : 'Brak połączenia z serwerem.' });
  }

  clearError() {
    this.update({ error: null });
  }

  close() {
    this.closed = true;
    this.socket?.close();
    window.clearInterval(this.heartbeat);
    window.clearTimeout(this.silence);
    document.removeEventListener('visibilitychange', this.wake);
    window.removeEventListener('online', this.wake);
  }

  private heartbeat = 0;
  /** Runs out when the server has not answered a ping; any message from it stops it. */
  private silence = 0;
  private readonly wake = () => {
    if (document.visibilityState === 'visible') this.check();
  };

  /** Asks the server for a sign of life; without one the connection is dropped and opened again (the browser itself may take minutes to notice). */
  private check() {
    const socket = this.socket;
    if (this.closed || this.silence || socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ type: 'ping' } satisfies ClientMessage));
    this.silence = window.setTimeout(() => {
      this.silence = 0;
      if (this.closed || this.socket !== socket) return;
      this.socket = null;
      socket.close();
      this.retry();
    }, ANSWER_MS);
  }

  private retry() {
    const delay = RECONNECT_MS[Math.min(this.attempts++, RECONNECT_MS.length - 1)];
    this.update({ connected: false, reconnecting: true });
    window.setTimeout(() => !this.closed && this.open(), delay);
  }

  /** After the idle disconnect: connect again (the server puts the player back where they were). */
  reconnect() {
    if (this.state.connected) return;
    this.update({ idle: false, replaced: false, error: null });
    this.open();
  }

  answerInvitation(invitation: Invitation, accept: boolean) {
    this.update({ invitations: this.state.invitations.filter((i) => i.code !== invitation.code) });
    this.send({ type: 'inviteReply', code: invitation.code, accept });
  }

  private notice(text: string) {
    const id = Date.now() + Math.random();
    this.update({ notices: [...this.state.notices, { id, text }] });
    window.setTimeout(() => !this.closed && this.update({ notices: this.state.notices.filter((n) => n.id !== id) }), 5000);
  }

  private update(patch: Partial<OnlineState>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener();
  }

  private open() {
    const url = `${SERVER_URL.replace(/^http/, 'ws')}/ws?token=${encodeURIComponent(savedToken() ?? '')}`;
    const socket = new WebSocket(url);
    this.socket = socket;
    socket.onopen = () => {
      this.attempts = 0;
      this.update({ connected: true, reconnecting: false, error: null });
    };
    socket.onmessage = (event) => {
      let message: ServerMessage;
      try {
        message = JSON.parse(event.data) as ServerMessage;
      } catch {
        return; // not one of ours: ignore it rather than break the connection handler
      }
      this.receive(message);
    };
    socket.onclose = (event) => {
      if (this.socket !== socket) return;
      this.update({ connected: false, reconnecting: false });
      // 4401: the session expired; 4000: the same account connected elsewhere (another tab).
      if (this.closed) return;
      if (event.code === 4401) return this.update({ error: 'Sesja wygasła — zaloguj się ponownie.' });
      if (event.code === 4000) return this.update({ replaced: true, error: 'Gra jest otwarta w innej karcie albo na innym urządzeniu.' });
      // 4002: nothing happened for a long time (outside a game) — the player reconnects with one click.
      if (event.code === 4002) return this.update({ idle: true, players: [], invitations: [] });
      this.retry();
    };
  }

  /** Between the server's greeting and its list of players: whether it has put the player back into a room. */
  private back: 'waiting' | 'inside' | null = null;

  private receive(message: ServerMessage) {
    window.clearTimeout(this.silence);
    this.silence = 0;
    switch (message.type) {
      case 'hello':
        this.back = 'waiting';
        return;
      case 'room':
        if (this.back) this.back = 'inside';
        return this.update({ room: message.room, game: message.room.status === 'lobby' ? null : this.state.game });
      case 'game':
        for (const l of [...this.gameListeners]) l(message.state);
        return this.update({ game: message.state });
      case 'chat':
        return this.update({ chat: [...this.state.chat.slice(-99), { from: message.from, text: message.text }], chatReceived: this.state.chatReceived + 1 });
      case 'left':
        return this.update({ room: null, game: null, chat: [] });
      case 'saves':
        return this.update({ saves: message.saves });
      case 'saved':
        return this.notice(`Zapisano: ${message.name}.`);
      case 'error':
        return this.update({ error: message.message });
      case 'players': {
        // The greeting is followed by the player's room, if they still have one, and then by this list: no room means it was left or closed meanwhile.
        const gone = this.back === 'waiting' && this.state.room !== null;
        this.back = null;
        return this.update({ players: message.players, ...(gone ? { room: null, game: null, chat: [], error: 'Pokój został zamknięty podczas przerwy w połączeniu.' } : {}) });
      }
      case 'generalChat':
        return this.update({ generalChat: message.messages });
      case 'generalChatMessage':
        return this.update({ generalChat: [...this.state.generalChat.slice(-99), { from: message.from, text: message.text }] });
      case 'invite':
        chime();
        // The countdown runs on this computer's clock (the server's may be a little off): the time left, as sent.
        return this.update({
          invitations: [
            ...this.state.invitations.filter((i) => i.code !== message.code),
            { from: message.from, code: message.code, expiresAt: Date.now() + Math.max(0, message.expiresAt - (message.now ?? message.expiresAt - 60_000)) },
          ],
        });
      case 'inviteGone':
        return this.update({ invitations: this.state.invitations.filter((i) => i.code !== message.code) });
      case 'inviteSent':
        return this.notice(`Zaproszenie wysłane: ${message.to.nick}.`);
      case 'inviteEnded':
        return this.notice(
          message.reason === 'accepted'
            ? `${message.to.nick} dołącza do pokoju.`
            : message.reason === 'declined'
              ? `${message.to.nick} odrzuca zaproszenie.`
              : `Zaproszenie dla ${message.to.nick} wygasło.`,
        );
    }
  }
}

/** A short two-note chime for an incoming invitation (no sound file needed). */
function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.16 + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.4);
    });
    window.setTimeout(() => void ctx.close(), 1000);
  } catch {
    // No audio (or not allowed yet): the invitation still shows.
  }
}

// ------------------------------------------------------------------ the player's own maps on the account

export interface AccountMap {
  key: string;
  /** When it was last changed (ms since epoch). */
  at: number;
  map: unknown;
}

const asPlayer = (init: RequestInit = {}): RequestInit => {
  const token = savedToken();
  if (!token) throw new ServerError('Nie jesteś zalogowany.');
  return { ...init, headers: { authorization: `Bearer ${token}` } };
};

export async function accountMaps(): Promise<AccountMap[]> {
  try {
    return (await request<{ maps: AccountMap[] }>('/maps', asPlayer())).maps;
  } catch (e) {
    // A server from before the map editor.
    if (e instanceof ServerError && e.status === 404) throw new ServerError('Serwer gry nie przyjmuje jeszcze map. Spróbuj po jego aktualizacji.', 404);
    throw e;
  }
}

export const putAccountMap = ({ key, at, map }: AccountMap): Promise<null> => request(`/maps/${encodeURIComponent(key)}`, asPlayer({ method: 'PUT', body: JSON.stringify({ at, map }) }));

export const deleteAccountMap = (key: string): Promise<null> => request(`/maps/${encodeURIComponent(key)}`, asPlayer({ method: 'DELETE' }));

// ------------------------------------------------------------------ ranking

export async function fetchRanking(arena6 = false): Promise<{ top: RankingRow[]; me: RankingRow | null }> {
  const token = savedToken();
  return request(arena6 ? '/ranking?arena=6' : '/ranking', { headers: token ? { authorization: `Bearer ${token}` } : {} });
}

/** One line of a campaign's hall of fame on the server: a player's best score of each scenario added up. */
export interface CampaignHallRow {
  place: number;
  nick: string;
  /** Scenarios won. */
  won: number;
  points: number;
}

/** The hall of fame of a campaign on the server: the top 10 and the asking player's own line when it is lower. */
export async function fetchCampaignHall(campaignId: string): Promise<{ top: CampaignHallRow[]; me: CampaignHallRow | null }> {
  const token = savedToken();
  return request(`/campaign-hall?campaign=${encodeURIComponent(campaignId)}`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
}

/**
 * A finished offline game, for the ranking: the server replays it and scores it itself. A won campaign scenario also goes to the campaign's hall of
 * fame (`campaign`: the scenario's score and the player's points in that campaign now). `keep` false: the server does not keep the game's moves.
 */
export async function submitResult(setup: unknown, actions: unknown[], keep = true): Promise<{ counted: true; fresh: boolean; won: boolean; points: number; campaign?: { score: number; points: number } } | { counted: false; reason: string }> {
  const token = savedToken();
  if (!token) throw new ServerError('Nie jesteś zalogowany.');
  return request('/results', { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify({ setup, actions, version: __APP_VERSION__, ...(keep ? {} : { keep }) }) });
}

/** A finished offline game of somebody without an account, for the study of balance (shareGames.ts). */
export async function submitGame(setup: unknown, actions: unknown[]): Promise<void> {
  await request('/games', { method: 'POST', body: JSON.stringify({ setup, actions, version: __APP_VERSION__ }) }, 60_000);
}

/** The Expedition's run of the day: the ranking of a date (`points` = the run's score, `games` = stages cleared). */
export async function fetchDaily(day: string): Promise<{ top: RankingRow[]; me: RankingRow | null }> {
  const token = savedToken();
  return request(`/daily?day=${encodeURIComponent(day)}`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
}

/** The end of the run of the day: the stages cleared (the server keeps the player's best of the date). */
export async function submitDaily(day: string, cleared: number): Promise<{ counted: true }> {
  const token = savedToken();
  if (!token) throw new ServerError('Nie jesteś zalogowany.');
  return request('/daily', { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify({ day, cleared }) });
}

// ------------------------------------------------------------------ bug reports and feedback

/**
 * "Zgłoś błąd" (`bug`: the save file with the report) and "Dla testerów" (`feedback`: the tester's journal)
 * go straight to the server, logged in or not; an online game's own actions are added by the server.
 */
export async function submitReport(kind: 'bug' | 'feedback', data: object, roomCode?: string): Promise<void> {
  const token = savedToken();
  await request('/reports', {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: JSON.stringify({ kind, version: __APP_VERSION__, data, ...(roomCode ? { roomCode } : {}) }),
    // A journal of games is a few megabytes: a slow connection needs its time.
  }, 120_000);
}
