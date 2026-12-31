// Background music: a playlist per game situation, with crossfades (docs/muzyka/README.txt).
//   menu      — Sylvan Waltz (menu version) once, then Sylvan Waltz (map version) looping
//   adventure — Sylvan Waltz (map) and Maddie's Mirror in turn
//   journey   — Medieval: Exploration: the map of a campaign and of the Tournament, and their screens in the menu
//   battle    — Fantasy Choir 1 and 2, Crystal Oath and Gambit in turn; guardian — Fantasy Choir 3 and Determined Pursuit
//   boss      — Epic Boss Battle and Dragon Cathedral in turn: a boss of the map, the Boss of the goal and the last stage of the Tournament
//   siege     — Iron Gate: a battle for a settlement with its walls
//   ritual    — Defeat (loop version);
//   victory   — A Legend Will Rise, once, on the end screen; defeat — Medieval: Defeat, once, when the people at this screen lost
// Distinct tracks hand over with a crossfade a few seconds before the end; a lone track loops
// natively (its file is cut for that). Going from the menu to the map keeps the Sylvan Waltz
// playing instead of restarting it. Battles and guardian fights continue the rotation, so the
// next fight opens with the other track.
// Browsers block audio until the first user gesture, so playback starts on the first click/tap
// anywhere. Volume and mute are remembered in localStorage.

import type { FactionId } from '../engine/data';
import { asset } from './common';

/** `faction:<id>`: the theme of a faction's land; it plays instead of the map music in the faction's settlement and while the hero stands on its land. */
export type Theme = 'menu' | 'adventure' | 'journey' | 'battle' | 'guardian' | 'boss' | 'siege' | 'ritual' | 'victory' | 'defeat' | 'none' | `faction:${FactionId}` | `town:${FactionId}`;

interface Playlist {
  /** Played once before the loop. */
  intro?: string;
  /** Played in turn; a single track loops on its own. */
  loop: string[];
  /** Play the list once and stop. */
  once?: boolean;
  /** Always start with the first track (no rotation between visits): the later tracks are only a continuation. */
  fromStart?: boolean;
}

const M = (f: string) => `music/${f}.mp3`;
const PLAYLISTS: Record<Exclude<Theme, 'none' | `faction:${FactionId}` | `town:${FactionId}`>, Playlist> = {
  menu: { intro: M('menu-sylvan-waltz'), loop: [M('map-sylvan-waltz')] },
  adventure: { loop: [M('map-sylvan-waltz'), M('map-maddies-mirror')] },
  journey: { loop: [M('journey-medieval-exploration')] },
  battle: { loop: [M('battle-fantasy-choir-1'), M('battle-crystal-oath'), M('battle-fantasy-choir-2'), M('battle-gambit')] },
  guardian: { loop: [M('guardian-fantasy-choir-3'), M('guardian-determined-pursuit')] },
  boss: { loop: [M('boss-epic-battle'), M('boss-dragon-cathedral')] },
  siege: { loop: [M('siege-iron-gate')] },
  ritual: { loop: [M('ritual-defeat-loop')] },
  victory: { loop: [M('dawn-victory-a-legend-will-rise')], once: true },
  defeat: { loop: [M('defeat-medieval')], once: true },
};

/**
 * The music of a faction's land (the tracks of the factions that have them; a faction without tracks plays the map music). A new faction's tracks are a new
 * entry here: backlog "G4 for a faction" includes them.
 */
export const FACTION_MUSIC: Partial<Record<FactionId, string[]>> = {
  undead: [M('undead-graveyard'), M('undead-kokopelli')],
  frost: [M('frost-snow-ashes'), M('frost-rising-moon')],
  sands: [M('sands-eternal-sands'), M('sands-ma-kali')],
  // Mystery Forest is the theme; Dark Forest only follows it after its four minutes.
  swarm: [M('swarm-mystery-forest'), M('swarm-dark-forest')],
  horde: [M('horde-laments-of-the-war'), M('horde-colossus')],
  herds: [M('herds-steppe-drums'), M('herds-wandering-herd')],
  tides: [M('tides-tidewater-harp'), M('tides-conch-horn-march')],
  clans: [M('clans-anvil-hall'), M('clans-hammer-march')],
  free: [M('free-campfire-lute'), M('free-enchanted-festival')],
};
/** The Dawn Covenant's land has the map music (it is its own); only its settlement has tracks. */
export const TOWN_MUSIC: Partial<Record<FactionId, string[]>> = { dawn: [M('dawn-old-tower-inn'), M('dawn-crystal-morning')] };
/** The theme of a faction's land, or null when the faction has no music of its own. */
export const factionTheme = (race: FactionId): Theme | null => (FACTION_MUSIC[race]?.length ? `faction:${race}` : null);
/** The theme of a faction's settlement window: its land's, or the settlement's own. */
export const townTheme = (race: FactionId): Theme => (TOWN_MUSIC[race] ? `town:${race}` : (factionTheme(race) ?? 'adventure'));
/** Factions whose land music always starts with its first track. */
const FROM_START: ReadonlySet<FactionId> = new Set<FactionId>(['swarm']);
const playlistOf = (theme: Exclude<Theme, 'none'>): Playlist => (theme.startsWith('town:') ? { loop: TOWN_MUSIC[theme.slice(5) as FactionId] ?? [] } : theme.startsWith('faction:') ? { loop: FACTION_MUSIC[theme.slice(8) as FactionId] ?? [], fromStart: FROM_START.has(theme.slice(8) as FactionId) } : PLAYLISTS[theme as keyof typeof PLAYLISTS]);

/** The file a theme starts with (for preloading it before it is needed). */
export function firstTrack(theme: Exclude<Theme, 'none'>): string {
  const list = playlistOf(theme);
  return list.intro ?? list.loop[0];
}

/** Crossfade between two different tracks (README: 2–4 s). */
const CROSSFADE_MS = 3000;
/** Files mastered louder than the rest of the music are played quieter. */
const GAIN: Record<string, number> = {
  // The battle and guardian tracks brought to the level of the quietest of them (about -14 LUFS, measured 24.12.2026), so the rotation does not jump.
  'music/battle-fantasy-choir-2.mp3': 0.71,
  'music/battle-crystal-oath.mp3': 0.92,
  'music/battle-gambit.mp3': 0.85,
  'music/siege-iron-gate.mp3': 0.97,
  'music/guardian-fantasy-choir-3.mp3': 0.76,
  'music/guardian-determined-pursuit.mp3': 0.87,
  'music/dawn-victory-a-legend-will-rise.mp3': 0.56,
  'music/ritual-defeat-loop.mp3': 0.52,
};
/** Fade when the situation changes (map → battle and so on). */
const SWITCH_MS = 1200;
const STORE_KEY = 'skd-music';

function load(): { volume: number; muted: boolean } {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? '');
    if (typeof v.volume === 'number' && typeof v.muted === 'boolean') return v;
  } catch {
    // no saved settings
  }
  return { volume: 0.5, muted: false };
}

interface Voice {
  audio: HTMLAudioElement;
  file: string;
  /** Position in the playlist's loop; -1 = the intro. */
  pos: number;
  /** The next track has already been started. */
  handedOver: boolean;
  /** Current fade, cancelled when a new one starts. */
  fadeId: number;
  /** Fading out for good. */
  leaving?: boolean;
}

class MusicPlayer {
  private settings = load();
  private theme: Theme = 'none';
  private current: Voice | null = null;
  private unlocked = false;
  private listeners = new Set<() => void>();
  /** Where each rotating playlist starts next time (battles alternate between fights). */
  private rotation: Partial<Record<Theme, number>> = {};
  private fades = 0;
  /** Every track with a sound element that may still play: at most one of them is `current`, the rest are on their way out. */
  private voices = new Set<Voice>();

  get volume() {
    return this.settings.volume;
  }
  get muted() {
    return this.settings.muted;
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(this.settings));
    } catch {
      // storage unavailable: settings last for this session only
    }
    this.listeners.forEach((fn) => fn());
  }

  private target(file: string) {
    return this.settings.muted ? 0 : this.settings.volume * (GAIN[file] ?? 1);
  }

  setVolume(v: number) {
    this.settings.volume = Math.max(0, Math.min(1, v));
    this.applyVolume();
    this.save();
  }

  toggleMute() {
    this.settings.muted = !this.settings.muted;
    this.applyVolume();
    this.save();
  }

  private applyVolume() {
    if (!this.current) return;
    this.current.fadeId = ++this.fades;
    this.current.audio.volume = this.target(this.current.file);
  }

  /** Called once from a user gesture. */
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    const t = this.theme;
    this.theme = 'none';
    this.play(t);
  }

  play(theme: Theme) {
    if (theme === this.theme) return;
    const previous = this.theme;
    this.theme = theme;
    if (!this.unlocked || typeof Audio === 'undefined') return;
    if (theme === 'none') {
      this.stopCurrent(SWITCH_MS);
      return;
    }
    const list = playlistOf(theme);
    // Menu → map: the Sylvan Waltz already playing simply carries on into the map playlist.
    const carry = this.current && previous !== 'none' && !list.intro ? list.loop.indexOf(this.current.file) : -1;
    if (this.current && carry >= 0) {
      this.current.pos = carry;
      this.current.audio.loop = this.loopsAlone(list);
      return;
    }
    this.stopCurrent(SWITCH_MS);
    if (list.intro) this.start(list.intro, -1, SWITCH_MS);
    else {
      const pos = list.fromStart ? 0 : (this.rotation[theme] ?? 0) % list.loop.length;
      this.start(list.loop[pos], pos, SWITCH_MS);
    }
  }

  private loopsAlone(list: Playlist) {
    return list.loop.length === 1 && !list.once;
  }

  private start(file: string, pos: number, fadeMs: number) {
    const list = playlistOf(this.theme as Exclude<Theme, 'none'>);
    const audio = new Audio(asset(file));
    audio.volume = 0;
    audio.loop = pos >= 0 && this.loopsAlone(list);
    const voice: Voice = { audio, file, pos, handedOver: false, fadeId: 0 };
    this.current = voice;
    this.voices.add(voice);
    if (pos >= 0 && list.loop.length > 1) this.rotation[this.theme] = pos + 1;
    audio.addEventListener('timeupdate', () => this.watch(voice));
    // Safety net: a track that ends without a handover (e.g. metadata came late) moves on now.
    audio.addEventListener('ended', () => {
      if (this.current === voice && !voice.handedOver) this.next(voice, 0);
    });
    Promise.resolve(audio.play()).catch(() => {
      // Autoplay refused: the next gesture retries the current theme via unlock().
      // The refused element is silenced for good: a browser may let it play later by itself, under the track that took its place.
      this.drop(voice);
      if (this.current === voice) {
        this.current = null;
        this.unlocked = false;
      }
    });
    this.fade(voice, this.target(file), fadeMs);
  }

  /** Starts the crossfade into the next track a few seconds before this one ends. */
  private watch(voice: Voice) {
    if (this.current !== voice || voice.handedOver || voice.audio.loop) return;
    const left = voice.audio.duration - voice.audio.currentTime;
    if (Number.isFinite(left) && left <= CROSSFADE_MS / 1000) this.next(voice, CROSSFADE_MS);
  }

  private next(voice: Voice, fadeMs: number) {
    if (this.theme === 'none') return;
    const list = playlistOf(this.theme);
    voice.handedOver = true;
    if (list.once && voice.pos >= list.loop.length - 1) return;
    const pos = voice.pos < 0 ? 0 : (voice.pos + 1) % list.loop.length;
    this.leave(voice, fadeMs);
    this.start(list.loop[pos], pos, fadeMs);
  }

  private stopCurrent(fadeMs: number) {
    const old = this.current;
    this.current = null;
    // Two pieces of music never play on together: whatever is not on its way out yet goes with the current track.
    for (const v of this.voices) if (v === old || !v.leaving) this.leave(v, fadeMs);
  }

  /** Fades a track out and stops it; the timer stops it also where no animation frame comes (a hidden tab). */
  private leave(voice: Voice, fadeMs: number) {
    voice.handedOver = true;
    voice.leaving = true;
    this.fade(voice, 0, fadeMs, () => this.drop(voice));
    if (fadeMs > 0) setTimeout(() => this.drop(voice), fadeMs + 200);
  }

  private drop(voice: Voice) {
    voice.fadeId = -1;
    voice.audio.pause();
    this.voices.delete(voice);
  }

  /** Development only: a hot-replaced module must not leave its music playing under the new one's. */
  silence() {
    this.theme = 'none';
    this.current = null;
    for (const v of [...this.voices]) this.drop(v);
  }

  private fade(voice: Voice, to: number, ms: number, done?: () => void) {
    const id = (voice.fadeId = ++this.fades);
    const a = voice.audio;
    const from = a.volume;
    const t0 = performance.now();
    if (ms <= 0) {
      a.volume = to;
      done?.();
      return;
    }
    const step = (now: number) => {
      if (voice.fadeId !== id) return;
      const k = Math.min(1, (now - t0) / ms);
      // Equal-power curves keep the loudness steady while two tracks overlap.
      const w = to > from ? Math.sin((k * Math.PI) / 2) : 1 - Math.cos((k * Math.PI) / 2);
      a.volume = Math.max(0, Math.min(1, from + (to - from) * w));
      if (k < 1) requestAnimationFrame(step);
      else done?.();
    };
    requestAnimationFrame(step);
  }
}

export const music = new MusicPlayer();
if (import.meta.hot) import.meta.hot.dispose(() => music.silence());
