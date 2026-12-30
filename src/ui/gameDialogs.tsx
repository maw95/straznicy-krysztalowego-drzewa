// Pieces of the App screen that need nothing but their props: the music theme, the controls and layers
// every screen has, and the small game dialogs (confirm, "since your last turn", a found treasure,
// a card, the options) and the end-of-game effects.

import { banterOn, setBanterOn } from './BattleBanter';
import { UNIT_QUOTES } from '../content/quotes';
import { StatText } from './markers';
import { InstallHint } from './InstallHint';
import { LanguageSwitch } from './LanguageSwitch';
import { QuietTitles } from './QuietTitles';
import { useEffect, useState, type ReactNode } from 'react';
import { ITEMS, raceOfHero, UNITS, type FactionId, type ItemKind } from '../engine/data';
import { activeHero, ritualFormed } from '../engine/game';
import { raceOf } from '../engine/teams';
import { GROWTH, levelOf, skillRank, type SkillId } from '../engine/growth';
import { isDigital, type GameState, type HeroState } from '../engine/types';
import type { BotSpeed, RoomView } from '../online/api';
import { BOT_SPEEDS } from '../online/api';
import { COMPACT_QUERY, Frame, GameButton, Modal, Ribbon, SvgDefs, useMedia } from './common';
import { CardFor, hoverCard } from './hover';
import { DetailsLayer } from './details';
import { FullscreenButton } from './fullscreen';
import { SkillCard, XpBar, XpIcon } from './growthUi';
import { factionTheme, music, type Theme } from './music';
import { sfx } from './sfx';
import { RulesDialog } from './RulesDialog';
import { TreasureCard } from './TreasureCard';
import { TreasureReveal } from './CardBack';
import { UnitCard } from './UnitCard';
import { ANIM_SPEED_NAMES, ANIM_SPEEDS, animSpeedLevel, setAnimSpeedLevel } from './animSpeed';
import { FightPill } from './fightBadges';
import type { FightLevel } from '../engine/difficulty';

/**
 * The music for what is on screen: menu, map, battle, a guardian fight or the ritual (the victory music at the end of the game, whoever won). On the map a faction with music of its
 * own plays it in its settlement (`settlementRace`, while the settlement window is open) and while the active hero stands on a tile of its land.
 */
export function musicTheme(game: GameState | null, settlementRace: FactionId | null = null): Theme {
  if (!game) return 'menu';
  if (game.phase === 'over') return 'victory';
  if (game.setup.mode === 'arena') return game.phase === 'battle' ? 'battle' : 'none';
  if (game.phase === 'battle' && (game.battle?.stage === 'fight' || game.battle?.stage === 'deploy')) return game.battle.kind === 'neutral' ? 'guardian' : 'battle';
  // The counter only drops at the end of the round, so the ritual music also needs the ritual to still stand (the dragon beaten in the middle of the round silenced it).
  if (game.ritual > 0 && ritualFormed(game)) return 'ritual';
  if (settlementRace) return factionTheme(settlementRace) ?? 'adventure';
  const hero = activeHero(game);
  const land = hero && game.tiles[hero.pos]?.side;
  return (land && factionTheme(raceOf(game, land))) || 'adventure';
}

/** What every screen has: the music and full-screen buttons, an error note, the rules and the card/details layers. */
export function AppChrome({ error, onDismissError, showRules, onCloseRules, showLang = false }: { error: string | null; onDismissError: () => void; showRules: boolean; onCloseRules: () => void; showLang?: boolean }) {
  return (
    <>
      <SvgDefs />
      <button
        className="corner-btn music-btn"
        title={music.muted ? 'Włącz muzykę' : 'Wycisz muzykę'}
        aria-label={music.muted ? 'Włącz muzykę' : 'Wycisz muzykę'}
        onClick={() => {
          music.unlock();
          music.toggleMute();
        }}
      >
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 12V3.6l7-1.6v8.4" />
            <ellipse cx="4.3" cy="12.2" rx="1.8" ry="1.5" fill="currentColor" />
            <ellipse cx="11.3" cy="10.6" rx="1.8" ry="1.5" fill="currentColor" />
            {music.muted && <path d="M2 2l12 12.4" />}
          </g>
        </svg>
      </button>
      <FullscreenButton />
      <QuietTitles />
      {showLang && <LanguageSwitch />}
      {error && (
        <div className="plate parch" role="alert" style={{ position: 'fixed', left: '50%', top: 18, transform: 'translateX(-50%)', padding: '8px 16px', zIndex: 80, fontWeight: 700, color: '#8A1A1A' }} onClick={onDismissError}>
          {error}
        </div>
      )}
      <Modal open={showRules} onClose={onCloseRules}>
        <RulesDialog onClose={onCloseRules} />
      </Modal>
      <DetailsLayer />
    </>
  );
}

export interface Confirmation {
  text: string;
  /** The units met in the announced fight, shown as cards. */
  foes?: string[];
  /** How hard the fight announced in `text` is judged to be. */
  level?: FightLevel | null;
  /** Experience for winning the announced fight. */
  xp?: number | null;
  yes: string;
  onYes: () => void;
}

/** The cards of the units met in a fight: small, so the right button (a long press on a phone) shows each at its full size. */
function FoeCards({ ids }: { ids: string[] }) {
  const compact = useMedia(COMPACT_QUERY);
  const width = compact ? 92 : ids.length > 3 ? 140 : 180;
  return (
    <div className="foe-cards">
      {ids.map((id, i) => (
        <div key={i} data-foe-card={id} {...hoverCard(id)}><CardFor id={id} width={width} /></div>
      ))}
    </div>
  );
}

export function ConfirmDialog({ confirm, onClose }: { confirm: Confirmation | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(confirm)} onClose={onClose} cross={false}>
      {confirm && (
        <div className={`sheet sheet-window ${confirm.foes?.length ? 'foes-window' : ''}`}>
          <div style={{ fontSize: 20, lineHeight: 1.35 }}><StatText text={confirm.text} /></div>
          {confirm.foes && confirm.foes.length > 0 && <FoeCards ids={confirm.foes} />}
          {confirm.level && <FightPill level={confirm.level} size={17} />}
          {confirm.xp ? <div data-fight-xp className="fight-prize"><span>Za wygraną:</span><span>{confirm.xp}</span><XpIcon size={36} /></div> : null}
          <div className="gb-row">
            <GameButton onClick={onClose}>Anuluj</GameButton>
            <GameButton
              kind="main"
              data-enter
              autoFocus
              onClick={() => {
                const go = confirm.onYes;
                onClose();
                go();
              }}
            >
              {confirm.yes}
            </GameButton>
          </div>
        </div>
      )}
    </Modal>
  );
}

/** A freshly found treasure turning over in front of the player. */
export function FoundTreasure({ kind, open, onClose }: { kind: ItemKind | null; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open}>
      {kind && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }} onClick={onClose}>
          <Ribbon style={{ width: 'min(360px, 90vw)' }}>Znaleziono skarb!</Ribbon>
          <TreasureReveal kind={kind} width={Math.min(300, window.innerWidth - 60)} />
          <button className="btn prim" data-enter autoFocus style={{ padding: '6px 26px', fontSize: 18 }} onClick={onClose}>
            Do ekwipunku
          </button>
        </div>
      )}
    </Modal>
  );
}

/** A hero reached a level: three skills to choose from. */
export function SkillDialog({ hero, onChoose, earned = [] }: { hero: HeroState | null; onChoose: (skill: SkillId) => void; /** The latest experience this hero earned, newest last ("+2 PD: wygrana walka z bohaterem"): the answer to "why did I level up?". */ earned?: string[] }) {
  // The rules of experience are long: they open under the "?" so the cards stay on the screen, also on a phone.
  const [why, setWhy] = useState(false);
  return (
    <Modal open={Boolean(hero?.offer?.length)}>
      {hero?.offer && (
        <div className="skill-dialog">
          <Ribbon style={{ width: 'min(420px, 90vw)' }}>Poziom {levelOf(hero)}: wybierz umiejętność</Ribbon>
          <div className="skill-dialog-hero">
            <b>{UNITS[hero.id].name}</b>
            <XpBar hero={hero} />
            <button className="btn plate parch skill-dialog-why" data-xp-why-open aria-expanded={why} aria-label="Skąd się bierze doświadczenie?" title="Skąd się bierze doświadczenie?" onClick={() => setWhy(!why)}>?</button>
          </div>
          {why && (
            <div className="skill-dialog-rules" data-xp-why>
              {earned.length > 0 ? <>Ostatnio: <b>{earned.join('; ')}</b>. </> : null}
              PD dają: wygrana walka tyle, ile siły mieli pokonani (dwa słabe stwory ok. +2, strażnik z eskortą ok. +3, boss +4 i więcej), przegrana walka, którą bohater przeżył, +{GROWTH.xp.lost}, każdy znaleziony skarb +{GROWTH.xp.treasure}, kapliczka +2.
            </div>
          )}
          <div className="skill-dialog-cards">
            {hero.offer.map((s) => (
              <SkillCard key={s} faction={raceOfHero(hero.id)} skill={s} rank={skillRank(hero, s) + 1} raise={skillRank(hero, s) > 0} onChoose={onChoose} />
            ))}
          </div>
          <div className="skill-dialog-note">Umiejętność zostaje bohaterowi do końca gry.</div>
        </div>
      )}
    </Modal>
  );
}

/** A Łowca skarbów beat a guardian: the treasures to choose from. */
export function TreasureDialog({ hero, onChoose }: { hero: HeroState | null; onChoose: (kind: ItemKind) => void }) {
  const pick = hero?.treasurePick;
  return (
    <Modal open={Boolean(pick?.kinds.length)}>
      {hero && pick && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, maxWidth: 'min(960px, 94vw)' }}>
          <Ribbon style={{ width: 'min(460px, 90vw)' }}>Skarb strażnika: wybierz {pick.take > 1 ? `(jeszcze ${pick.take})` : 'jeden'}</Ribbon>
          <div style={{ fontSize: 18 }}>{UNITS[hero.id].name}</div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            {pick.kinds.map((k) => (
              <button key={k} className="treasure-pick" onClick={() => onChoose(k)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }} aria-label={ITEMS[k].name}>
                <TreasureCard kind={k} width={Math.min(220, (window.innerWidth - 60) / 2)} />
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** "Wyjdź z gry": save under a name and leave, leave without saving, or stay. Online games cannot be saved yet, so they only get leave / stay. */
export function LeaveDialog({ open, canSave, note, defaultName, onSaveAndLeave, onLeave, onClose }: { open: boolean; canSave: boolean; note?: string; defaultName: string; onSaveAndLeave: (name: string) => void; onLeave: () => void; onClose: () => void }) {
  const [name, setName] = useState(defaultName);
  useEffect(() => {
    if (open) setName(defaultName);
  }, [open, defaultName]);
  return (
    <Modal open={open} onClose={onClose} cross={false}>
      {open && (
        <div className="sheet sheet-window">
          <div style={{ fontSize: 22, lineHeight: 1.35 }}>Czy na pewno chcesz wyjść z gry?</div>
          {note && <div style={{ fontSize: 16, lineHeight: 1.35, color: 'var(--muted)' }}>{note}</div>}
          {canSave && (
            <input type="text" value={name} maxLength={40} aria-label="Nazwa zapisu" onChange={(e) => setName(e.target.value)} style={{ width: '100%', fontSize: 18, padding: '6px 10px', boxSizing: 'border-box' }} />
          )}
          <div className="gb-row">
            <GameButton onClick={onClose}>Anuluj</GameButton>
            <GameButton kind="danger" icon="wyjscie" onClick={onLeave} data-leave-nosave>Wyjdź bez zapisu</GameButton>
            {canSave && <GameButton kind="main" icon="zapis" data-enter autoFocus onClick={() => onSaveAndLeave(name)} data-leave-save>Zapisz i wyjdź</GameButton>}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** A unit's card, or a treasure's (`item:<kind>`), large; a click closes it. */
export function CardDialog({ card, onClose }: { card: string | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(card)} onClose={onClose}>
      {card && (
        <div onClick={onClose}>
          {card.startsWith('item:') ? <TreasureCard kind={card.slice(5) as ItemKind} width={Math.min(360, window.innerWidth - 40)} /> : <UnitCard unitId={card} width={Math.min(360, window.innerWidth - 40)} />}
          {UNIT_QUOTES[card] && <blockquote className="lore-quote on-dark" data-unit-quote>{UNIT_QUOTES[card]}</blockquote>}
        </div>
      )}
    </Modal>
  );
}

/** Falling petals for a Dawn victory, a dark fog for a Horde one (only once the end screen is due, not over the last blow). */
export function VictoryEffects({ game, show = true }: { game: GameState; show?: boolean }) {
  if (game.phase !== 'over' || !show) return null;
  if (game.winner === 'horde') return <div className="defeat-fog" style={{ zIndex: 49 }} />;
  if (game.winner !== 'dawn') return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 49, pointerEvents: 'none', overflow: 'hidden' }}>
      <div className="victory-rays" />
      {Array.from({ length: 26 }, (_, i) => (
        <span key={i} className="petal" style={{ left: `${(i * 37) % 100}%`, ['--px' as string]: `${((i * 23) % 120) - 60}px`, ['--pr' as string]: `${200 + i * 30}deg`, ['--pd' as string]: `${6 + (i % 5)}s`, ['--pdl' as string]: `${-(i * 0.6)}s` } as React.CSSProperties} />
      ))}
    </div>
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
  const [animLevel, setAnimLevel] = useState(animSpeedLevel());
  const [saveName, setSaveName] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  /** The bot pace as a slider over the three speeds (slow, normal, fast). */
  const speeds = (value: BotSpeed, onChange: (s: BotSpeed) => void, disabled = false): ReactNode => (
    <>
      <input type="range" min={0} max={BOT_SPEEDS.length - 1} step={1} value={BOT_SPEEDS.indexOf(value)} disabled={disabled} data-bot-speed onChange={(e) => onChange(BOT_SPEEDS[Number(e.target.value)])} style={{ flex: 1 }} />
      <b style={{ minWidth: 80 }}>{value}</b>
    </>
  );
  return (
    <Modal open={props.open} onClose={props.onClose}>
      <div>
        <Frame crest style={{ width: 'min(560px, 94vw)' }} innerStyle={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 17 }}>
          <Ribbon>Opcje</Ribbon>
          {room ? (
            <label style={{ display: 'flex', alignItems: 'center', gap: 10 }} title={props.isOwner ? 'Tempo ruchów komputera dla wszystkich w pokoju' : 'Tempo ustawia założyciel pokoju'}>
              Tempo botów (dla całego pokoju) {speeds(room.botSpeed, props.onRoomSpeed, !props.isOwner)}
            </label>
          ) : (
            <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>Tempo botów {speeds(props.speed, props.onSpeed)}</label>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10 }} title="Szybsze animacje skracają walki: ruchy, ciosy i efekty trwają krócej">
            Szybkość animacji
            <input type="range" min={0} max={ANIM_SPEEDS.length - 1} step={1} value={animLevel} data-anim-speed onChange={(e) => (setAnimLevel(Number(e.target.value)), setAnimSpeedLevel(Number(e.target.value)))} style={{ flex: 1 }} />
            <b style={{ minWidth: 110 }}>{ANIM_SPEED_NAMES[animLevel]}</b>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            Muzyka
            <input type="range" min={0} max={1} step={0.05} value={music.volume} onChange={(e) => music.setVolume(Number(e.target.value))} style={{ flex: 1 }} />
            <input type="checkbox" checked={!music.muted} onChange={() => music.toggleMute()} /> włączona
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            Efekty
            <input type="range" min={0} max={1} step={0.05} value={sfx.volume} onChange={(e) => sfx.setVolume(Number(e.target.value))} onPointerUp={() => sfx.play('sword_hit')} style={{ flex: 1 }} />
            <input type="checkbox" checked={!sfx.muted} onChange={() => sfx.toggleMute()} /> włączone
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>Język <LanguageSwitch inline /></div>
          <InstallHint />
          {!room && <label><input type="checkbox" checked={props.autoplay} onChange={(e) => props.onAutoplay(e.target.checked)} /> Autoplay: boty grają także za ludzi</label>}
          <label title="Krótkie kwestie dwóch bohaterów na początku ich bitwy"><input type="checkbox" checked={banter} data-banter-switch onChange={(e) => { setBanter(e.target.checked); setBanterOn(e.target.checked); }} /> Rozmowy bohaterów przed bitwą</label>
          {!isDigital(props.game.rules) && (
            <label title="Na słabszym komputerze albo telefonie możesz wrócić do okrągłych portretów">
              <input type="checkbox" checked={props.figures} onChange={(e) => props.onFigures(e.target.checked)} /> Figurki 3D na planszy
            </label>
          )}
          <div className="key-hints" style={{ fontSize: 14, color: 'var(--muted)' }}>Skróty: Spacja — koniec tury/aktywacji · U — cofnij · F — przewiń boty · D — dziennik · R — zasady · Z — zdolność · S — skarby · Ctrl na jednostce — jej zasięg · Esc — zamknij</div>
          {props.onSaveGame && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input type="text" value={saveName} maxLength={40} placeholder={props.defaultSaveName} aria-label="Nazwa zapisu" onChange={(e) => { setSaveName(e.target.value); setSaved(null); }} style={{ flex: 1, minWidth: 160, fontSize: 17, padding: '5px 10px' }} />
              <GameButton icon="zapis" data-save-game onClick={() => { const n = saveName.trim() || props.defaultSaveName; if (props.onSaveGame!(n) !== false) setSaved(n); }}>Zapisz grę</GameButton>
              {saved && <span style={{ color: '#8FE3A0', fontSize: 15 }}>Zapisano: {saved}</span>}
            </div>
          )}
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
