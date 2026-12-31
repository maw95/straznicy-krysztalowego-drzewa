// The options of a running game, in sections: the game, the sound, the look and the language, the save; the keyboard shortcuts stand on their own.

import { useState, type ReactNode } from 'react';
import { isDigital, type GameState } from '../engine/types';
import { BOT_SPEEDS, type BotSpeed, type RoomView } from '../online/api';
import { idleMotion, setIdleMotion } from './idleMotion';
import { ANIM_SPEED_NAMES, ANIM_SPEEDS, animSpeedLevel, setAnimSpeedLevel } from './animSpeed';
import { banterOn, setBanterOn } from './BattleBanter';
import { Frame, GameButton, Modal, Ribbon } from './common';
import { InstallHint } from './InstallHint';
import { LanguageSwitch } from './LanguageSwitch';
import { music } from './music';
import { sfx } from './sfx';
import { setShareGames, shareGames } from './shareGames';
import { chosenUiScale, setUiScale, UI_SCALES, uiScalesHere } from './uiScale';

/** The shortcuts of the game: the key and what it does. */
const SHORTCUTS: Array<[string, string]> = [
  ['Spacja', 'koniec tury albo aktywacji'], ['U', 'cofnij'], ['F', 'przewiń boty'], ['D', 'dziennik'], ['R', 'zasady'], ['Z', 'zdolność'],
  ['S', 'skarby'], ['Ctrl', 'zasięg wskazanej jednostki'], ['Tab', 'drugi bohater'], ['B', 'zgłoś błąd'], ['Esc', 'zamknij okno'],
];

function Section({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`well options-section ${className}`}>
      <h3 className="lbl">{title}</h3>
      {children}
    </section>
  );
}

/** Options and test tools. Online, the bot pace belongs to the room and only its owner sets it. */
export function OptionsDialog(props: {
  open: boolean;
  onClose: () => void;
  game: GameState;
  room: RoomView | null;
  isOwner: boolean;
  onRoomSpeed: (speed: BotSpeed) => void;
  speed: BotSpeed;
  onSpeed: (speed: BotSpeed) => void;
  autoplay: boolean;
  onAutoplay: (on: boolean) => void;
  figures: boolean;
  onFigures: (on: boolean) => void;
  onRules: () => void;
  onLog: () => void;
  /** Keeps the game under a name (offline games only; undefined online). */
  /** False: the save was not kept. */
  onSaveGame?: (name: string) => boolean | void;
  defaultSaveName: string;
  onLeave: () => void;
  onReport: () => void;
}) {
  const { room } = props;
  const [banter, setBanter] = useState(banterOn);
  const [sharing, setSharing] = useState(shareGames);
  const [animLevel, setAnimLevel] = useState(animSpeedLevel());
  const [idle, setIdle] = useState(idleMotion());
  const [scale, setScale] = useState(chosenUiScale());
  const [saveName, setSaveName] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const scales = uiScalesHere();
  /** The bot pace as a slider over the three speeds (slow, normal, fast). */
  const speeds = (value: BotSpeed, onChange: (s: BotSpeed) => void, disabled = false): ReactNode => (
    <>
      <input type="range" min={0} max={BOT_SPEEDS.length - 1} step={1} value={BOT_SPEEDS.indexOf(value)} disabled={disabled} data-bot-speed onChange={(e) => onChange(BOT_SPEEDS[Number(e.target.value)])} />
      <b>{value}</b>
    </>
  );
  return (
    <Modal open={props.open} onClose={props.onClose}>
      <div>
        <Frame crest style={{ width: 'min(860px, calc(94 * var(--vw)))' }} innerStyle={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 17 }}>
          <Ribbon>Opcje</Ribbon>
          <div className="options-grid">
            <Section title="Gra">
              {room ? (
                <label className="option-row" title={props.isOwner ? 'Tempo ruchów komputera dla wszystkich w pokoju' : 'Tempo ustawia założyciel pokoju'}>
                  <span>Tempo botów (cały pokój)</span> {speeds(room.botSpeed, props.onRoomSpeed, !props.isOwner)}
                </label>
              ) : (
                <label className="option-row"><span>Tempo botów</span> {speeds(props.speed, props.onSpeed)}</label>
              )}
              <label className="option-row" title="Szybsze animacje skracają walki: ruchy, ciosy i efekty trwają krócej">
                <span>Szybkość animacji</span>
                <input type="range" min={0} max={ANIM_SPEEDS.length - 1} step={1} value={animLevel} data-anim-speed onChange={(e) => (setAnimLevel(Number(e.target.value)), setAnimSpeedLevel(Number(e.target.value)))} />
                <b>{ANIM_SPEED_NAMES[animLevel]}</b>
              </label>
              <label title="Wyłącz na słabszym komputerze albo żeby oszczędzać baterię"><input type="checkbox" checked={idle} data-idle-switch onChange={(e) => { setIdle(e.target.checked); setIdleMotion(e.target.checked); }} /> Stojące postacie się ruszają</label>
              {!room && <label><input type="checkbox" checked={props.autoplay} onChange={(e) => props.onAutoplay(e.target.checked)} /> Autoplay: boty grają także za ludzi</label>}
              <label title="Krótkie kwestie dwóch bohaterów na początku ich bitwy"><input type="checkbox" checked={banter} data-banter-switch onChange={(e) => { setBanter(e.target.checked); setBanterOn(e.target.checked); }} /> Rozmowy bohaterów przed bitwą</label>
              <label title="Same ustawienia i ruchy, bez nazw graczy: służą do wyrównywania sił i uczenia komputera. Gry online serwer zapisuje zawsze.">
                <input type="checkbox" checked={sharing} data-share-switch onChange={(e) => { setSharing(e.target.checked); setShareGames(e.target.checked); }} /> Wysyłaj skończone gry twórcy
              </label>
            </Section>
            <Section title="Dźwięk">
              <label className="option-row">
                <span>Muzyka</span>
                <input type="range" min={0} max={1} step={0.05} value={music.volume} onChange={(e) => music.setVolume(Number(e.target.value))} />
                <input type="checkbox" aria-label="Muzyka włączona" checked={!music.muted} onChange={() => music.toggleMute()} />
              </label>
              <label className="option-row">
                <span>Efekty</span>
                <input type="range" min={0} max={1} step={0.05} value={sfx.volume} onChange={(e) => sfx.setVolume(Number(e.target.value))} onPointerUp={() => sfx.play('sword_hit')} />
                <input type="checkbox" aria-label="Efekty włączone" checked={!sfx.muted} onChange={() => sfx.toggleMute()} />
              </label>
            </Section>
            <Section title="Wygląd i język">
              {/* Phones and small windows have room for 100% only. */}
              {scales.length > 1 && (
                <div className="option-row" role="group" aria-label="Wielkość interfejsu">
                  <span>Wielkość interfejsu</span>
                  <span className="scale-choice">
                    {UI_SCALES.map((s) => (
                      <button key={s} className={`count-chip ${scale === s ? 'on' : ''}`} data-ui-scale={s} aria-pressed={scale === s} disabled={!scales.includes(s)} title={scales.includes(s) ? undefined : 'Okno gry jest na to za małe'}
                        onClick={() => { setScale(s); setUiScale(s); }}>{Math.round(s * 100)}%</button>
                    ))}
                  </span>
                </div>
              )}
              <div className="option-row"><span>Język</span> <LanguageSwitch inline /></div>
              <InstallHint />
              {!isDigital(props.game.rules) && (
                <label title="Na słabszym komputerze albo telefonie możesz wrócić do okrągłych portretów">
                  <input type="checkbox" checked={props.figures} onChange={(e) => props.onFigures(e.target.checked)} /> Figurki 3D na planszy
                </label>
              )}
            </Section>
            {props.onSaveGame && (
              <Section title="Zapis">
                <input type="text" value={saveName} maxLength={40} placeholder={props.defaultSaveName} aria-label="Nazwa zapisu" onChange={(e) => { setSaveName(e.target.value); setSaved(null); }} style={{ fontSize: 17, padding: '5px 10px', width: '100%', boxSizing: 'border-box' }} />
                <GameButton icon="zapis" data-save-game onClick={() => { const n = saveName.trim() || props.defaultSaveName; if (props.onSaveGame!(n) !== false) setSaved(n); }}>Zapisz grę</GameButton>
                {saved && <span style={{ color: '#8FE3A0', fontSize: 15 }}>Zapisano: {saved}</span>}
              </Section>
            )}
            <Section title="Skróty klawiszowe" className="key-hints">
              <div className="shortcut-list">{SHORTCUTS.map(([key, what]) => <span key={key}><kbd>{key}</kbd> {what}</span>)}</div>
            </Section>
          </div>
          <div className="gb-row">
            <GameButton icon="zasady" onClick={props.onRules}>Zasady i karty</GameButton>
            <GameButton icon="dziennik" data-open-log title="Dziennik zdarzeń (D)" onClick={props.onLog}>Dziennik</GameButton>
            <GameButton icon="blad" title="Opisz błąd — zapisze się razem z partią (B)" data-open-report onClick={props.onReport}>Zgłoś błąd</GameButton>
            <GameButton kind="danger" icon="wyjscie" data-leave onClick={props.onLeave}>Wyjdź z gry</GameButton>
          </div>
        </Frame>
      </div>
    </Modal>
  );
}
